from django.core.management.base import BaseCommand

from news.models import Feed
from news.seed_feeds import SEED_FEEDS


class Command(BaseCommand):
    help = 'Idempotently loads the built-in list of RSS feeds into the database.'

    def handle(self, *args, **options):
        created = 0
        updated = 0
        for entry in SEED_FEEDS:
            feed, was_created = Feed.objects.update_or_create(
                url=entry['url'],
                defaults={'name': entry['name'], 'category': entry['category']},
            )
            if was_created:
                created += 1
            else:
                updated += 1

        self.stdout.write(self.style.SUCCESS(
            f'Seeded {len(SEED_FEEDS)} feeds ({created} created, {updated} already existed).'
        ))
