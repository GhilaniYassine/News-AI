from django.urls import path

from . import views

urlpatterns = [
    path('csrf/', views.CSRFView.as_view(), name='auth_csrf'),
    path('register/', views.RegisterView.as_view(), name='auth_register'),
    path('login/', views.LoginView.as_view(), name='auth_login'),
    path('logout/', views.LogoutView.as_view(), name='auth_logout'),
    path('me/', views.MeView.as_view(), name='auth_me'),
]
