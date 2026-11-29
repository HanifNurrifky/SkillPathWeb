import os
from pathlib import Path
import dj_database_url

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")

SECRET_KEY = os.environ.get("DJANGO_SECRET_KEY", "dev-only-ganti-di-env")
DEBUG = os.environ.get("DJANGO_DEBUG", "1") == "1"
ALLOWED_HOSTS = os.environ.get("DJANGO_ALLOWED_HOSTS", "localhost,127.0.0.1").split(",")

INSTALLED_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    # pihak ketiga
    "rest_framework",
    "rest_framework.authtoken",
    "corsheaders",
    # aplikasi SkillPath
    "accounts",
    "courses",
    "learning",
    "ai_assistant",
]

MIDDLEWARE = [
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
]

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"

# Basis data: PostgreSQL sesuai rancangan (bagian 2.4 dan 3.3).
# DB_ENGINE=sqlite hanya untuk tes cepat di mesin tanpa PostgreSQL.
if os.environ.get("DB_ENGINE") == "sqlite":
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.sqlite3",
            "NAME": BASE_DIR / "db.sqlite3",
        }
    }
elif os.environ.get("DATABASE_URL"):
    DATABASES = {
        "default": dj_database_url.parse(
            os.environ["DATABASE_URL"],
            conn_max_age=0,    # serverless: biar pooler Supabase yang mengatur koneksi
            ssl_require=True,  # Supabase mewajibkan SSL
        ),
    }
    # Transaction pooler tidak mendukung prepared statement dan server-side cursor.
    DATABASES["default"]["DISABLE_SERVER_SIDE_CURSORS"] = True
    DATABASES["default"].setdefault("OPTIONS", {})["prepare_threshold"] = None
else:
    DATABASES = {
        "default": {
            "ENGINE": "django.db.backends.postgresql",
            "NAME": os.environ.get("DB_NAME", "skillpath"),
            "USER": os.environ.get("DB_USER", "postgres"),
            "PASSWORD": os.environ.get("DB_PASSWORD", "postgres"),
            "HOST": os.environ.get("DB_HOST", "localhost"),
            "PORT": os.environ.get("DB_PORT", "5432"),
        }
    }

# Pengguna kustom: role Student / Admin (KF-03)
AUTH_USER_MODEL = "accounts.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator"},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

LANGUAGE_CODE = "id"
TIME_ZONE = "Asia/Jakarta"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"   # agar CSS Django admin ikut terdeploy

# Admin Django di balik HTTPS Vercel
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
CSRF_TRUSTED_ORIGINS = [
    o for o in os.environ.get("CSRF_TRUSTED_ORIGINS", "").split(",") if o
]

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# REST API: autentikasi dengan token (cocok untuk React yang berjalan di port terpisah)
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": [
        "rest_framework.authentication.TokenAuthentication",
    ],
    "DEFAULT_PERMISSION_CLASSES": [
        "rest_framework.permissions.IsAuthenticated",
    ],
    "DEFAULT_THROTTLE_CLASSES": [
        "rest_framework.throttling.AnonRateThrottle",
        "rest_framework.throttling.UserRateThrottle",
    ],
    "DEFAULT_THROTTLE_RATES": {
        "anon": "30/minute",
        "user": "120/minute",
        "pathai": os.environ.get("PATHAI_RATE_LIMIT", "10/minute"),
    },
}

CORS_ALLOWED_ORIGINS = os.environ.get(
    "CORS_ALLOWED_ORIGINS", "http://localhost:5173"
).split(",")

# Pengaturan PathAI (bagian 2.7). Kunci API hanya dibaca di backend.
#
# Provider dicoba berurutan sesuai PATHAI_PROVIDER_ORDER; bila satu kena limit
# atau error, otomatis pindah ke berikutnya. Hanya provider yang punya
# <NAMA>_API_KEY yang aktif. Tiap provider boleh punya beberapa model
# (pisahkan dengan koma di <NAMA>_MODEL); tiap model dihitung terpisah.
# Semua provider di sini memakai format API OpenAI (/chat/completions).
# Provider lain (mis. Cerebras) cukup ditambah di PATHAI_PROVIDER_ORDER beserta
# <NAMA>_API_KEY, <NAMA>_BASE_URL, dan <NAMA>_MODEL.
_PATHAI_PROVIDER_DEFAULTS = {
    "gemini": {
        "base_url": "https://generativelanguage.googleapis.com/v1beta/openai",
        "model": "gemini-3.1-flash-lite",
    },
    "openrouter": {
        "base_url": "https://openrouter.ai/api/v1",
        "model": "meta-llama/llama-3.3-70b-instruct:free",
    },
    "groq": {
        "base_url": "https://api.groq.com/openai/v1",
        "model": "llama-3.3-70b-versatile",
    },
}


def _load_pathai_providers():
    order = os.environ.get("PATHAI_PROVIDER_ORDER", "gemini,openrouter,groq")
    providers = []
    for name in (n.strip().lower() for n in order.split(",")):
        if not name:
            continue
        prefix = name.upper()
        defaults = _PATHAI_PROVIDER_DEFAULTS.get(name, {})
        api_key = os.environ.get(f"{prefix}_API_KEY", "").strip()
        base_url = os.environ.get(f"{prefix}_BASE_URL", defaults.get("base_url", ""))
        models = os.environ.get(f"{prefix}_MODEL", defaults.get("model", ""))
        if not (api_key and base_url):
            continue
        for model in (m.strip() for m in models.split(",")):
            if model:
                providers.append(
                    {
                        "name": name,
                        "base_url": base_url,
                        "api_key": api_key,
                        "model": model,
                    }
                )
    return providers


PATHAI_PROVIDERS = _load_pathai_providers()
PATHAI_TIMEOUT_SECONDS = int(os.environ.get("PATHAI_TIMEOUT_SECONDS", "20"))
PATHAI_MAX_MESSAGE_LENGTH = int(os.environ.get("PATHAI_MAX_MESSAGE_LENGTH", "1000"))
PATHAI_SAVE_HISTORY = os.environ.get("PATHAI_SAVE_HISTORY", "0") == "1"  # KF-17
PATHAI_HISTORY_LIMIT = int(os.environ.get("PATHAI_HISTORY_LIMIT", "8"))  # pesan konteks
PATHAI_MAX_LESSON_CHARS = int(os.environ.get("PATHAI_MAX_LESSON_CHARS", "12000"))
PATHAI_MAX_TOKENS = int(os.environ.get("PATHAI_MAX_TOKENS", "700"))  # panjang jawaban
PATHAI_TEMPERATURE = float(os.environ.get("PATHAI_TEMPERATURE", "0.3"))
