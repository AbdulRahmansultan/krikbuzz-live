from django.db import models
from django.contrib.auth.models import User
# Create your models here.

class UserProfile(models.Model):

    ROLE_CHOICES = [
        ('fan', 'Fan'),
        ('admin', 'Admin'),
    ]

    user = models. OneToOneField (
        User,
        on_delete=models.CASCADE,
        related_name='profile'
    )

    name = models.CharField(max_length=100)

    role = models.CharField(
        max_length=10,
        choices=ROLE_CHOICES,
        default='fan'
    )


    created_at = models.DateTimeField(auto_now_add=True)


    def __str__(self):
        return self.user.username