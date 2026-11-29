"""Penyimpan status cooldown provider.

Provider yang baru kena limit (429) tidak dicoba lagi selama beberapa saat,
supaya tiap pertanyaan tidak membuang waktu menunggu provider yang pasti gagal.
"""
from __future__ import annotations

import time


class DjangoCacheCooldown:
    """Cooldown di cache Django (LocMem saat dev; pakai Redis/Memcached bila
    backend dijalankan dengan banyak worker agar cooldown dibagi bersama)."""

    PREFIX = "pathai:cooldown:"

    def is_active(self, key: str) -> bool:
        from django.core.cache import cache

        return cache.get(self.PREFIX + key) is not None

    def start(self, key: str, seconds: int) -> None:
        from django.core.cache import cache

        if seconds > 0:
            cache.set(self.PREFIX + key, 1, timeout=seconds)


class MemoryCooldown:
    """Versi in-memory tanpa Django, untuk tes."""

    def __init__(self, clock=time.monotonic):
        self._until: dict[str, float] = {}
        self._clock = clock

    def is_active(self, key: str) -> bool:
        return self._until.get(key, 0) > self._clock()

    def start(self, key: str, seconds: int) -> None:
        if seconds > 0:
            self._until[key] = self._clock() + seconds
