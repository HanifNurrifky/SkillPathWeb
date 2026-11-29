"""Kontrak dasar untuk penyedia AI (provider) PathAI.

Semua provider punya satu method `chat(messages)` dan melempar subclass
`ProviderError` bila gagal, sehingga orchestrator (fallback.py) tahu
apakah harus pindah ke provider berikutnya dan berapa lama provider itu
di-skip (cooldown).
"""
from __future__ import annotations

from dataclasses import dataclass, field


class ProviderError(Exception):
    """Dasar semua kegagalan provider."""

    #: berapa detik provider di-skip setelah error ini
    cooldown_seconds = 30
    #: tingkat log: "warning" (wajar, mis. limit) atau "error" (perlu dibenahi)
    log_level = "warning"

    def __init__(self, message: str, *, cooldown_seconds: int | None = None):
        super().__init__(message)
        if cooldown_seconds is not None:
            self.cooldown_seconds = cooldown_seconds


class ProviderRateLimited(ProviderError):
    """HTTP 429: kuota/limit free tier habis."""

    cooldown_seconds = 60


class ProviderUnavailable(ProviderError):
    """HTTP 5xx, timeout, koneksi gagal, atau respons tidak bisa dibaca."""

    cooldown_seconds = 30


class ProviderConfigError(ProviderError):
    """HTTP 401/403/404: API key salah, akses ditolak, atau model tidak ada.

    Perlu dibenahi di .env, jadi dicatat sebagai ERROR dan di-skip lama.
    """

    cooldown_seconds = 600
    log_level = "error"


class ProviderBadRequest(ProviderError):
    """HTTP 4xx lain (400/413/422), mis. konteks terlalu panjang untuk model ini."""

    cooldown_seconds = 0


@dataclass(frozen=True)
class ProviderConfig:
    name: str  # mis. "gemini", "openrouter", "groq"
    base_url: str
    api_key: str
    model: str
    timeout: int = 20
    extra_headers: dict = field(default_factory=dict)

    @property
    def key(self) -> str:
        """Identitas unik untuk cooldown: limit biasanya per model."""
        return f"{self.name}/{self.model}"


@dataclass(frozen=True)
class ProviderResponse:
    text: str
    provider: str
    model: str


class ChatProvider:
    """Antarmuka umum. Turunkan kelas ini untuk API yang tidak kompatibel OpenAI."""

    def __init__(self, config: ProviderConfig):
        self.config = config

    @property
    def key(self) -> str:
        return self.config.key

    def chat(
        self,
        messages: list[dict],
        *,
        max_tokens: int = 700,
        temperature: float = 0.3,
    ) -> ProviderResponse:
        raise NotImplementedError
