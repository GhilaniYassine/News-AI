from django.shortcuts import render

def home_view(request):
    """Home page view"""
    return render(request, 'home.html')

def about_view(request):
    """About page view"""
    return render(request, 'about.html')

def news_view(request):
    """News page view - placeholder for now"""
    context = {
        'news_articles': []  # Placeholder for future news data
    }
    return render(request, 'news.html', context)
