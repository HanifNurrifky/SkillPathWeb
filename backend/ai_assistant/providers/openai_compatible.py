"""Adapter generik untuk API berformat OpenAI (/chat/completions).

Gemini (lapisan kompatibilitas OpenAI), OpenRouter, dan Groq semuanya
memakai format ini, jadi cukup satu adapter dengan base_url, api_key, dan
model yang berbeda. Menambah penyedia baru = menambah konfigurasi di .env.
"""
from __future__ import annotations

import requests

from .base import (
    ChatProvider,
    ProviderBadRequest,
    ProviderConfigError,
    ProviderRateLimited,
    ProviderResponse,
    ProviderUnavailable,
)

# Batas atas cooldown dari header Retry-After, supaya server nakal
# tidak bisa membuat provider ter-skip berjam-jam.
MAX_RETRY_AFTER = 300


def _retry_after(response: requests.Response) -> int | None:
    raw = response.headers.get("Retry-After")
    if raw and raw.isdigit():
        return min(int(raw), MAX_RETRY_AFTER)
    return None


def _error_for_status(status: int, detail: str, response=None):
    """Petakan kode HTTP ke jenis error provider."""
    msg = f"HTTP {status}: {detail}"
    if status == 429:
        retry = _retry_after(response) if response is not None else None
        return ProviderRateLimited(msg, cooldown_seconds=retry)
    if status in (401, 403, 404):
        return ProviderConfigError(msg)
    if status >= 500:
        return ProviderUnavailable(msg)
    return ProviderBadRequest(msg)


def _short(text: str, limit: int = 200) -> str:
    text = (text or "").strip().replace("\n", " ")
    return text[:limit]


class OpenAICompatibleProvider(ChatProvider):
    def chat(self, messages, *, max_tokens=700, temperature=0.3) -> ProviderResponse:
        cfg = self.config
        url = f"{cfg.base_url.rstrip('/')}/chat/completions"
        headers = {
            "Authorization": f"Bearer {cfg.api_key}",
            "Content-Type": "application/json",
            **cfg.extra_headers,
        }
        payload = {
            "model": cfg.model,
            "messages": messages,
            "max_tokens": max_tokens,
            "temperature": temperature,
        }

        try:
            response = requests.post(
                url, json=payload, headers=headers, timeout=cfg.timeout
            )
        except requests.Timeout as exc:
            raise ProviderUnavailable(f"timeout setelah {cfg.timeout}s") from exc
        except requests.RequestException as exc:
            raise ProviderUnavailable(f"koneksi gagal: {exc.__class__.__name__}") from exc

        if response.status_code != 200:
            raise _error_for_status(
                response.status_code, _short(response.text), response
            )

        try:
            data = response.json()
        except ValueError as exc:
            raise ProviderUnavailable("respons bukan JSON") from exc

        # OpenRouter kadang membalas HTTP 200 dengan {"error": {...}} di body.
        if isinstance(data, dict) and data.get("error") and not data.get("choices"):
            err = data["error"]
            code = err.get("code") if isinstance(err, dict) else None
            message = err.get("message") if isinstance(err, dict) else str(err)
            if isinstance(code, int):
                raise _error_for_status(code, _short(str(message)))
            raise ProviderUnavailable(_short(str(message)))

        try:
            text = data["choices"][0]["message"]["content"]
        except (KeyError, IndexError, TypeError) as exc:
            raise ProviderUnavailable("format respons tidak dikenali") from exc

        if not isinstance(text, str) or not text.strip():
            raise ProviderUnavailable("respons kosong")

        return ProviderResponse(text=text.strip(), provider=cfg.name, model=cfg.model)
