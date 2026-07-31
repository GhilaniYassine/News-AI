from django.core.management.base import BaseCommand

from graphrag.community import build_communities


class Command(BaseCommand):
    help = 'Rebuild knowledge-graph communities (Louvain over EntityRelation) and their summaries.'

    def handle(self, *args, **options):
        created = build_communities()
        self.stdout.write(self.style.SUCCESS(f'Built {created} communities.'))
