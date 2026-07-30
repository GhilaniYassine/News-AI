"""Seed list of RSS feeds for `manage.py seed_feeds`.

Every URL here was spot-checked (HTTP 200) at the time this list was
compiled. Feeds occasionally move or get retired — `Feed.last_fetch_status`
on each row reflects the most recent real fetch outcome, so a dead one
shows up there rather than silently vanishing.
"""

from news.models import Category

SEED_FEEDS = [
    # Tech
    {'name': 'TechCrunch', 'url': 'https://techcrunch.com/feed/', 'category': Category.TECH},
    {'name': 'The Verge', 'url': 'https://www.theverge.com/rss/index.xml', 'category': Category.TECH},
    {'name': 'Ars Technica', 'url': 'https://feeds.arstechnica.com/arstechnica/index', 'category': Category.TECH},
    {'name': 'Wired', 'url': 'https://www.wired.com/feed/rss', 'category': Category.TECH},
    {'name': 'Engadget', 'url': 'https://www.engadget.com/rss.xml', 'category': Category.TECH},
    {'name': 'TechRadar', 'url': 'https://www.techradar.com/rss', 'category': Category.TECH},
    {'name': 'ZDNet', 'url': 'https://www.zdnet.com/news/rss.xml', 'category': Category.TECH},
    {'name': 'Mashable', 'url': 'https://mashable.com/feeds/rss/all', 'category': Category.TECH},

    # Finance
    {'name': 'CNBC', 'url': 'https://www.cnbc.com/id/10001147/device/rss/rss.html', 'category': Category.FINANCE},
    {'name': 'WSJ Markets', 'url': 'https://feeds.a.dj.com/rss/RSSMarketsMain.xml', 'category': Category.FINANCE},
    {'name': 'Investing.com', 'url': 'https://www.investing.com/rss/news.rss', 'category': Category.FINANCE},
    {'name': 'MarketWatch', 'url': 'https://www.marketwatch.com/rss/topstories', 'category': Category.FINANCE},
    {'name': 'Forbes Business', 'url': 'https://www.forbes.com/business/feed/', 'category': Category.FINANCE},
    {'name': 'The Economist - Finance', 'url': 'https://www.economist.com/finance-and-economics/rss.xml', 'category': Category.FINANCE},
    {'name': 'Financial Times', 'url': 'https://www.ft.com/rss/home', 'category': Category.FINANCE},

    # World
    {'name': 'BBC World News', 'url': 'http://feeds.bbci.co.uk/news/world/rss.xml', 'category': Category.WORLD},
    {'name': 'The Guardian - World', 'url': 'https://www.theguardian.com/world/rss', 'category': Category.WORLD},
    {'name': 'NYT World', 'url': 'https://rss.nytimes.com/services/xml/rss/nyt/World.xml', 'category': Category.WORLD},
    {'name': 'Al Jazeera', 'url': 'https://www.aljazeera.com/xml/rss/all.xml', 'category': Category.WORLD},
    {'name': 'AP Top News', 'url': 'https://apnews.com/hub/ap-top-news?output=rss', 'category': Category.WORLD},
    {'name': 'NPR World', 'url': 'https://www.npr.org/rss/rss.php?id=1004', 'category': Category.WORLD},
    {'name': 'CBS News World', 'url': 'https://www.cbsnews.com/latest/rss/world', 'category': Category.WORLD},

    # Health
    {'name': 'WHO News', 'url': 'https://www.who.int/rss-feeds/news-english.xml', 'category': Category.HEALTH},
    {'name': 'ScienceDaily - Health', 'url': 'https://www.sciencedaily.com/rss/health_medicine.xml', 'category': Category.HEALTH},
    {'name': 'STAT News', 'url': 'https://www.statnews.com/feed/', 'category': Category.HEALTH},
    {'name': 'NPR Health', 'url': 'https://www.npr.org/rss/rss.php?id=1128', 'category': Category.HEALTH},
    {'name': 'NYT Health', 'url': 'https://rss.nytimes.com/services/xml/rss/nyt/Health.xml', 'category': Category.HEALTH},
    {'name': 'Healthline', 'url': 'https://www.healthline.com/rss/health-news', 'category': Category.HEALTH},
    {'name': 'The Guardian - Health', 'url': 'https://www.theguardian.com/society/health/rss', 'category': Category.HEALTH},

    # Culture
    {'name': 'The Guardian - Culture', 'url': 'https://www.theguardian.com/culture/rss', 'category': Category.CULTURE},
    {'name': 'NYT Arts', 'url': 'https://rss.nytimes.com/services/xml/rss/nyt/Arts.xml', 'category': Category.CULTURE},
    {'name': 'Pitchfork', 'url': 'https://pitchfork.com/rss/news/', 'category': Category.CULTURE},
    {'name': 'Rolling Stone', 'url': 'https://www.rollingstone.com/feed/', 'category': Category.CULTURE},
    {'name': 'Variety', 'url': 'https://variety.com/feed/', 'category': Category.CULTURE},
    {'name': 'The Hollywood Reporter', 'url': 'https://www.hollywoodreporter.com/feed/', 'category': Category.CULTURE},
    {'name': 'Consequence', 'url': 'https://consequence.net/feed/', 'category': Category.CULTURE},

    # Sports
    {'name': 'ESPN', 'url': 'https://www.espn.com/espn/rss/news', 'category': Category.SPORTS},
    {'name': 'NYT Sports', 'url': 'https://rss.nytimes.com/services/xml/rss/nyt/Sports.xml', 'category': Category.SPORTS},
    {'name': 'The Guardian - Sport', 'url': 'https://www.theguardian.com/sport/rss', 'category': Category.SPORTS},
    {'name': 'BBC Sport', 'url': 'https://feeds.bbci.co.uk/sport/rss.xml', 'category': Category.SPORTS},
    {'name': 'Sky Sports', 'url': 'https://www.skysports.com/rss/12040', 'category': Category.SPORTS},
    {'name': 'Yahoo Sports', 'url': 'https://sports.yahoo.com/rss/', 'category': Category.SPORTS},

    # Environment
    {'name': 'The Guardian - Environment', 'url': 'https://www.theguardian.com/environment/rss', 'category': Category.ENVIRONMENT},
    {'name': 'Yale Environment 360', 'url': 'https://e360.yale.edu/feed.xml', 'category': Category.ENVIRONMENT},
    {'name': 'ScienceDaily - Earth & Climate', 'url': 'https://www.sciencedaily.com/rss/earth_climate.xml', 'category': Category.ENVIRONMENT},
    {'name': 'NASA Climate', 'url': 'https://climate.nasa.gov/rss/news.rss', 'category': Category.ENVIRONMENT},
    {'name': 'The Independent - Environment', 'url': 'https://www.independent.co.uk/environment/rss', 'category': Category.ENVIRONMENT},
    {'name': 'Phys.org - Earth News', 'url': 'https://phys.org/rss-feed/earth-news/', 'category': Category.ENVIRONMENT},

    # Science
    {'name': 'NYT Science', 'url': 'https://rss.nytimes.com/services/xml/rss/nyt/Science.xml', 'category': Category.SCIENCE},
    {'name': 'Nature', 'url': 'https://www.nature.com/nature.rss', 'category': Category.SCIENCE},
    {'name': 'Phys.org', 'url': 'https://phys.org/rss-feed/', 'category': Category.SCIENCE},
    {'name': 'Live Science', 'url': 'https://www.livescience.com/feeds/all', 'category': Category.SCIENCE},
    {'name': 'Space.com', 'url': 'https://www.space.com/feeds/all', 'category': Category.SCIENCE},
    {'name': 'Smithsonian - Science & Nature', 'url': 'https://www.smithsonianmag.com/rss/science-nature/', 'category': Category.SCIENCE},
]
