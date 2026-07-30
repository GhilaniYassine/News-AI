from django.contrib.auth.models import AbstractUser
from django.db import models


class CustomUser(AbstractUser):
    """Custom User model with role-based permissions"""

    # Role choices
    VISITOR = 'visitor'
    VIP = 'vip'

    ROLE_CHOICES = [
        (VISITOR, 'Visitor'),
        (VIP, 'VIP'),
    ]

    # Use email as username field
    email = models.EmailField(unique=True)
    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default=VISITOR,
        help_text='User role determines access level'
    )

    preferred_categories = models.JSONField(
        default=list,
        blank=True,
        help_text='Category names from news.Category the user picked as interests',
    )

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email

    def is_vip(self):
        """Check if user is VIP"""
        return self.role == self.VIP
