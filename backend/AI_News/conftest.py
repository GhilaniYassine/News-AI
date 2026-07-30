import pytest


@pytest.fixture(autouse=True, scope='session')
def _celery_eager_mode():
    """Run Celery tasks synchronously in tests - no broker needed."""
    from AI_News.celery import app

    app.conf.task_always_eager = True
    app.conf.task_eager_propagates = True


@pytest.fixture(autouse=True)
def _reset_throttle_cache():
    """DRF's ScopedRateThrottle state persists in Django's cache across
    tests in the same process - without this, tests that call a throttled
    endpoint (login/register/chat) several times would trip each other's
    rate limits depending on run order."""
    from django.core.cache import cache

    cache.clear()
    yield
    cache.clear()
