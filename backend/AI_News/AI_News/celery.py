import os

from celery import Celery
from celery.schedules import crontab

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'AI_News.settings')

app = Celery('AI_News')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()

app.conf.beat_schedule = {
    'fetch-all-feeds-daily': {
        'task': 'news.tasks.fetch_all_feeds',
        'schedule': crontab(hour=5, minute=0),
    },
}
