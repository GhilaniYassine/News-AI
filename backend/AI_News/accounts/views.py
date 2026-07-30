from django.shortcuts import render, redirect
from django.contrib.auth import login, authenticate
from django.contrib.auth.views import LoginView, PasswordResetView
from django.contrib import messages
from django.urls import reverse_lazy
from django.views.generic import CreateView
from .forms import CustomUserCreationForm, CustomAuthenticationForm
from .models import CustomUser
from accounts.permissions import vip_required


class SignUpView(CreateView):
    model = CustomUser
    form_class = CustomUserCreationForm
    template_name = 'signup.html'
    
    def get_success_url(self):
        return reverse_lazy('login')

    def form_valid(self, form):
        # Save the user
        user = form.save()
        
        # Add success message
        messages.success(
            self.request, 
            f'Welcome to AI News, {user.first_name}! Your account has been created successfully.'
        )
        
        # Return redirect response
        return redirect(self.get_success_url())

    def form_invalid(self, form):
        messages.error(self.request, 'Please correct the errors below.')
        return super().form_invalid(form)

class CustomLoginView(LoginView):
    form_class = CustomAuthenticationForm
    template_name = 'login.html'

    def get_success_url(self):
        user = self.request.user
        # Check if user is VIP role
        if user.role == 'vip':
            return reverse_lazy('dashboard')
        else:
            # Default to client dashboard for all other users
            return reverse_lazy('client_dashboard')

    def form_valid(self, form):
        # Set session expiry for 30 days
        self.request.session.set_expiry(30 * 24 * 60 * 60)
        # Add success message
        messages.success(self.request, f'Welcome back, {form.get_user().first_name}!')
        # Call parent form_valid to handle login and redirect
        return super().form_valid(form)

    def form_invalid(self, form):
        messages.error(self.request, 'Invalid email or password. Please try again.')
        return super().form_invalid(form)

class CustomPasswordResetView(PasswordResetView):
    template_name = 'password_reset.html'
    email_template_name = 'password_reset_email.html'
    success_url = reverse_lazy('password_reset_done')
    
    def form_valid(self, form):
        messages.success(self.request, 'Password reset email has been sent to your email address.')
        return super().form_valid(form)

@vip_required
def dashboard_view(request):
    """Dashboard view for VIP users only"""
    if not request.user.is_authenticated:
        return redirect('login')
    
    context = {
        'user': request.user,
    }
    return render(request, 'dashboard.html', context)


def client_dashboard_view(request):
    """Dashboard view for non-VIP users only"""
    if not request.user.is_authenticated:
        return redirect('login')
    
    # Restrict VIP users from accessing client dashboard
    if request.user.role == 'vip':
        messages.warning(request, 'Access denied. VIP users should use the VIP dashboard.')
        return redirect('dashboard')
    
    context = {
        'user': request.user,
    }
    return render(request, 'client_dashboard.html', context)


