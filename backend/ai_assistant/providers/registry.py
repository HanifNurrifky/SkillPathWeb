"""Membangun daftar provider dari settings.PATHAI_PROVIDERS (urutan = prioritas)."""
from __future__ import annotations

from django.conf import settings

from .base import ChatProvider, ProviderConfig
from .openai_compatible import OpenAICompatibleProvider


def get_providers() -> list[ChatProvider]:
    timeout = getattr(settings, "PATHAI_TIMEOUT_SECONDS", 20)
    providers: list[ChatProvider] = []
    for entry in getattr(settings, "PATHAI_PROVIDERS", []):
        config = ProviderConfig(
            name=entry["name"],
            base_url=entry["base_url"],
            api_key=entry["api_key"],
            model=entry["model"],
            timeout=timeout,
            extra_headers=entry.get("extra_headers", {}),
        )
        providers.append(OpenAICompatibleProvider(config))
    return providers
