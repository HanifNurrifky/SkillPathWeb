"""Orchestrator: coba provider berurutan sampai ada yang berhasil."""
from __future__ import annotations

import logging

from .providers.base import ChatProvider, ProviderError, ProviderResponse
from .providers.cooldown import DjangoCacheCooldown

logger = logging.getLogger(__name__)


class NoProviderConfigured(Exception):
    """Tidak ada provider yang punya API key di .env."""


class AllProvidersFailed(Exception):
    """Semua provider gagal. `attempts` berisi [(key, pesan_error), ...]."""

    def __init__(self, attempts):
        super().__init__("; ".join(f"{k}: {m}" for k, m in attempts))
        self.attempts = attempts


def chat_with_fallback(
    messages: list[dict],
    providers: list[ChatProvider],
    *,
    cooldown=None,
    max_tokens: int = 700,
    temperature: float = 0.3,
) -> ProviderResponse:
    if not providers:
        raise NoProviderConfigured("PATHAI_PROVIDERS kosong; isi API key di .env")

    cooldown = cooldown or DjangoCacheCooldown()

    # Lewati provider yang sedang cooldown. Kalau semuanya sedang cooldown,
    # tetap coba semuanya: lebih baik mencoba daripada langsung menyerah.
    candidates = [p for p in providers if not cooldown.is_active(p.key)]
    if not candidates:
        candidates = list(providers)

    attempts: list[tuple[str, str]] = []
    for provider in candidates:
        try:
            result = provider.chat(
                messages, max_tokens=max_tokens, temperature=temperature
            )
        except ProviderError as exc:
            attempts.append((provider.key, str(exc)))
            cooldown.start(provider.key, exc.cooldown_seconds)
            log = logger.error if exc.log_level == "error" else logger.warning
            log(
                "PathAI: provider %s gagal (%s: %s), mencoba berikutnya",
                provider.key,
                exc.__class__.__name__,
                exc,
            )
            continue

        if attempts:
            logger.info("PathAI: berhasil lewat %s setelah fallback", provider.key)
        return result

    raise AllProvidersFailed(attempts)
