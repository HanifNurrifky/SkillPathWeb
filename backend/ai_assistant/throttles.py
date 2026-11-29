from rest_framework.throttling import UserRateThrottle


class PathAIThrottle(UserRateThrottle):
    """Batas pertanyaan per pengguna (PATHAI_RATE_LIMIT). Melindungi kuota free tier."""

    scope = "pathai"
