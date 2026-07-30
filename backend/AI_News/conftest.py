import pytest


@pytest.fixture(autouse=True, scope='session')
def _celery_eager_mode():
    """Run Celery tasks synchronously in tests - no broker needed."""
    from AI_News.celery import app

    app.conf.task_always_eager = True
    app.conf.task_eager_propagates = True
