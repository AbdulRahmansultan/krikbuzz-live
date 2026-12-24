from django.db import models
from django.contrib.auth.models import User
from matches.models import Match, Innings
# Create your models here.


class Prediction(models.Model):

    BUCKET_CHOICES = [
        ('0-5', '0-5 Runs'),
        ('6-10', '6-10 Runs' ),
        ('11+', '11+ Runs'),
    ]

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='predictions'
    )

    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name='predictions'
    )

    innings = models.ForeignKey(
        Innings,
        on_delete=models.CASCADE,
        related_name='predictions'
    )

    over_number = models.PositiveIntegerField()

    bucket = models.CharField(
        max_length=10,
        choices=BUCKET_CHOICES
    )

    points = models.PositiveIntegerField(default=0)

    is_scored = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)


    class Meta:

        constraints = [
            models.UniqueConstraint(
                fields=[
                    'user',
                    'match',
                    'innings',
                    'over_number'
                ],
                name='unique_user_over_prediction'
            )
        ]

    def __str__(self):
        return f"{self.user.username} - {self.bucket}"