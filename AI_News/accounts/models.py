from django.db import models
from django.contrib.auth.models import AbstractUser

class CustomUser(AbstractUser):
    """
    Custom User model for AI News application
    """
    email = models.EmailField(
        unique=True,
        help_text="Required. Enter a valid email address."
    )
    first_name = models.CharField(
        max_length=30,
        blank=False,
        help_text="Required. Enter your first name."
    )
    last_name = models.CharField(
        max_length=30,
        blank=False,
        help_text="Required. Enter your last name."
    )
    
    # Use email as the username field
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username', 'first_name', 'last_name']
    
    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.email})"
    
    def get_full_name(self):
        """Return the first_name plus the last_name, with a space in between."""
        return f"{self.first_name} {self.last_name}".strip()