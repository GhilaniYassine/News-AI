from django.shortcuts import render

def home(request):
    """Home page view"""
    return render(request, 'home.html')

def about(request):
    """About page view"""
    return render(request, 'about.html')

def login_view(request):
    """Login page view"""
    return render(request, 'login.html')

def signup_view(request):
    """Signup page view"""
    return render(request, 'signup.html')

def news_view(request):
    """News page view"""
    return render(request, 'news.html')