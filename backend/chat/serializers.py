
from rest_framework import serializers
from .models import ChatMessage


class ChatMessageSerializer(serializers.ModelSerializer):
    username = serializers.CharField(
        source="user.username",
        read_only=True
    )

    class Meta:
        model = ChatMessage
        fields = [
            "id",
            "match",
            "user",
            "username",
            "message",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "match",
            "user",
            "username",
            "created_at",
        ]

    def validate_message(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Message cannot be empty."
            )

        if len(value) > 500:
            raise serializers.ValidationError(
                "Message cannot exceed 500 characters."
            )

        return value

from rest_framework import serializers

from .models import ChatMessage
from accounts.models import UserProfile


class ChatMessageSerializer(serializers.ModelSerializer):
    username = serializers.SerializerMethodField()

    class Meta:
        model = ChatMessage
        fields = [
            "id",
            "match",
            "user",
            "username",
            "message",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "match",
            "user",
            "username",
            "created_at",
        ]

    def get_username(self, obj):
        display_name = (
            UserProfile.objects
            .filter(user_id=obj.user_id)
            .values_list("name", flat=True)
            .first()
        )

        return (display_name or "").strip() or "Fan"

    def validate_message(self, value):
        value = value.strip()

        if not value:
            raise serializers.ValidationError(
                "Message cannot be empty."
            )

        if len(value) > 500:
            raise serializers.ValidationError(
                "Message cannot exceed 500 characters."
            )

        return value
