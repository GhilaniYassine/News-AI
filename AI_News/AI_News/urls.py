from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from . import main_views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', main_views.home, name='home'),
    path('about/', main_views.about, name='about'),
    path('login/', main_views.login_view, name='login'),
    path('signup/', main_views.signup_view, name='signup'),
    path('news/', main_views.news_view, name='news'),
    # Future app URLs will go here
    # path('accounts/', include('accounts.urls')),
    # path('dashboard/', include('dashboard.urls')),
    # path('ai/', include('ai_agent.urls')),
]

# Serve static files during development
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)