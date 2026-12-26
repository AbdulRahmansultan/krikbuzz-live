
from django.db import models
from django.contrib.auth.models import User
from matches.models import Match


class ChatMessage(models.Model):
    match = models.ForeignKey(
        Match,
        on_delete=models.CASCADE,
        related_name="chat_messages"
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="chat_messages"
    )

    message = models.CharField(max_length=500)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at"]
        indexes = [
            models.Index(
                fields=["match", "created_at"],
                name="chat_match_created_idx"
            )
        ]

    def __str__(self):
        return f"{self.user.username}: {self.message[:40]}"
