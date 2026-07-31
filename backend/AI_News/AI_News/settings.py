import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

# Build paths inside the project like this: BASE_DIR / 'subdir'.
BASE_DIR = Path(__file__).resolve().parent.parent


# Quick-start development settings - unsuitable for production
# See https://docs.djangoproject.com/en/5.2/howto/deployment/checklist/

_INSECURE_SECRET_KEY_FALLBACK = 'django-insecure-dev-only-change-me-in-production'

# SECURITY WARNING: keep the secret key used in production secret!
# Falls back to an obviously-insecure dev key (Django's own generated-project
# convention) so `manage.py` commands work without a .env file locally; any
# real deployment must set SECRET_KEY via the environment.
SECRET_KEY = os.getenv('SECRET_KEY', _INSECURE_SECRET_KEY_FALLBACK)

# SECURITY WARNING: don't run with debug turned on in production!
DEBUG = os.getenv('DEBUG', 'False') == 'True'

if not DEBUG and SECRET_KEY == _INSECURE_SECRET_KEY_FALLBACK:
    raise RuntimeError(
        'SECRET_KEY is not set. Refusing to run with the insecure dev fallback while DEBUG=False.'
    )

ALLOWED_HOSTS = os.getenv('ALLOWED_HOSTS', 'localhost,127.0.0.1').split(',')

if not DEBUG:
    # Off by default: the bundled docker-compose deployment terminates on
    # plain HTTP (no TLS in nginx.conf), and forcing these on unconditionally
    # would break login (browsers drop Secure cookies over HTTP) or create a
    # redirect loop. Flip these on via .env once a real TLS-terminating
    # proxy/certificate is in front of the app.
    SECURE_SSL_REDIRECT = os.getenv('SECURE_SSL_REDIRECT', 'False') == 'True'
    SESSION_COOKIE_SECURE = os.getenv('SESSION_COOKIE_SECURE', 'False') == 'True'
    CSRF_COOKIE_SECURE = os.getenv('CSRF_COOKIE_SECURE', 'False') == 'True'
    SECURE_HSTS_SECONDS = int(os.getenv('SECURE_HSTS_SECONDS', '0'))
    SECURE_HSTS_INCLUDE_SUBDOMAINS = SECURE_HSTS_SECONDS > 0
    SECURE_HSTS_PRELOAD = SECURE_HSTS_SECONDS > 0


# Application definition

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'django_filters',
    'corsheaders',
    'accounts',
    'ai_agent',
    'news',
    'graphrag',
]

AUTH_USER_MODEL = 'accounts.CustomUser'

MIDDLEWARE = [
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'corsheaders.middleware.CorsMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework.authentication.SessionAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    # Scoped per-view via ScopedRateThrottle (login/register/chat) - keyed by
    # IP for anonymous requests, guards against brute-force/enumeration on
    # auth and unbounded cost on the (paid, when live) chat endpoint.
    'DEFAULT_THROTTLE_RATES': {
        'login': '10/min',
        'register': '5/hour',
        'chat': '30/min',
    },
}

# The Vite dev server runs on a different origin than Django in local dev;
# credentials (session cookie) must be explicitly allowed for the SPA to
# authenticate. In prod, nginx serves both same-origin so this is moot.
CORS_ALLOWED_ORIGINS = os.getenv(
    'CORS_ALLOWED_ORIGINS', 'http://localhost:8080,http://127.0.0.1:8080'
).split(',')
CORS_ALLOW_CREDENTIALS = True
CSRF_TRUSTED_ORIGINS = os.getenv(
    'CSRF_TRUSTED_ORIGINS', 'http://localhost:8080,http://127.0.0.1:8080'
).split(',')

# Celery (RSS ingestion scheduling)
CELERY_BROKER_URL = os.getenv('CELERY_BROKER_URL', 'redis://localhost:6379/0')
CELERY_RESULT_BACKEND = os.getenv('CELERY_RESULT_BACKEND', 'redis://localhost:6379/0')
CELERY_ACCEPT_CONTENT = ['json']
CELERY_TASK_SERIALIZER = 'json'
CELERY_RESULT_SERIALIZER = 'json'
CELERY_TIMEZONE = 'UTC'

# AI summarization/chat (ai_agent app). Falls back to a deterministic,
# no-network mock mode whenever no key is configured, so the feature is
# fully demoable without live credentials.
OPENAI_API_KEY = os.getenv('OPENAI_API_KEY', '')
LLM_PROVIDER = os.getenv('LLM_PROVIDER') or ('openai' if OPENAI_API_KEY else 'mock')

# GraphRAG (graphrag app) - knowledge-graph-backed retrieval for chat context
# and article recommendations. Same mock-fallback convention as above: entity
# extraction, community summarization, and embeddings all run through a
# deterministic, no-network mock path whenever no key is configured.
GEMINI_API_KEY = os.getenv('GEMINI_API_KEY', '')
GRAPHRAG_LLM_PROVIDER = os.getenv('GRAPHRAG_LLM_PROVIDER') or ('gemini' if GEMINI_API_KEY else 'mock')
GRAPHRAG_CHROMA_PATH = os.getenv('GRAPHRAG_CHROMA_PATH', str(BASE_DIR / '.chroma'))

ROOT_URLCONF = 'AI_News.urls'

TEMPLATES = [
    {
        'BACKEND': 'django.template.backends.django.DjangoTemplates',
        'DIRS': [],
        'APP_DIRS': True,
        'OPTIONS': {
            'context_processors': [
                'django.template.context_processors.request',
                'django.contrib.auth.context_processors.auth',
                'django.contrib.messages.context_processors.messages',
            ],
        },
    },
]

WSGI_APPLICATION = 'AI_News.wsgi.application'


# Database
# https://docs.djangoproject.com/en/5.2/ref/settings/#databases

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': os.getenv('DB_NAME'),
        'USER': os.getenv('DB_USER'),
        'PASSWORD': os.getenv('DB_PASSWORD'),
        'HOST': os.getenv('DB_HOST'),
        'PORT': os.getenv('DB_PORT'),
    }
}


# Password validation
# https://docs.djangoproject.com/en/5.2/ref/settings/#auth-password-validators

AUTH_PASSWORD_VALIDATORS = [
    {
        'NAME': 'django.contrib.auth.password_validation.UserAttributeSimilarityValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.MinimumLengthValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.CommonPasswordValidator',
    },
    {
        'NAME': 'django.contrib.auth.password_validation.NumericPasswordValidator',
    },
]


# Internationalization
# https://docs.djangoproject.com/en/5.2/topics/i18n/

LANGUAGE_CODE = 'en-us'

TIME_ZONE = 'UTC'

USE_I18N = True

USE_TZ = True


# Static files (CSS, JavaScript, Images)
# https://docs.djangoproject.com/en/5.2/howto/static-files/

STATIC_URL = 'static/'
STATIC_ROOT = BASE_DIR / 'staticfiles'
STORAGES = {
    'default': {
        'BACKEND': 'django.core.files.storage.FileSystemStorage',
    },
    'staticfiles': {
        'BACKEND': 'whitenoise.storage.CompressedManifestStaticFilesStorage',
    },
}

MEDIA_URL = '/media/'
MEDIA_ROOT = BASE_DIR / 'media'

# Default primary key field type
# https://docs.djangoproject.com/en/5.2/ref/settings/#default-auto-field

DEFAULT_AUTO_FIELD = 'django.db.models.BigAutoField'
