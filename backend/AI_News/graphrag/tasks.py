from celery import shared_task

from news.models import Article

from .ingest import ingest_article


@shared_task
def build_article_graph(article_id):
    """Chained off ingestion (news/tasks.py::fetch_feed), same as
    summarize_article - keeps /api/articles/ reads fast by doing the
    entity/relation extraction + embedding work off the request path."""
    try:
        article = Article.objects.get(pk=article_id)
    except Article.DoesNotExist:
        return
    ingest_article(article)
