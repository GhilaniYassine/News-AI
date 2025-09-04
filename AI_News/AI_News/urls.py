from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from . import main_views
from accounts.views import dashboard_view, client_dashboard_view

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', main_views.home, name='home'),
    path('about/', main_views.about, name='about'),
    path('news/', main_views.news_view, name='news'),
    # Future app URLs will go here
    path('accounts/', include('accounts.urls')),
    path('dashboard/', dashboard_view, name='dashboard'),
    path('client-dashboard/', client_dashboard_view, name='client_dashboard'),
    path('', include('accounts.urls')),  # For root URLs

]

# Serve static files during development
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)