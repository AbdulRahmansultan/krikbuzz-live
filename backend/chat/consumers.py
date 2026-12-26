from channels.generic.websocket import AsyncJsonWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth.models import AnonymousUser

from matches.models import Match
from accounts.models import UserProfile

from .models import ChatMessage
from .services import moderate_message, check_chat_rate_limit


class MatchChatConsumer(AsyncJsonWebsocketConsumer):

    async def connect(self):
        self.match_id = self.scope["url_route"]["kwargs"]["match_id"]
        self.group_name = f"chat_{self.match_id}"

        user = self.scope["user"]

        if isinstance(user, AnonymousUser) or not user.is_authenticated:
            await self.close(code=4001)
            return

        is_fan = await self.is_fan(user.id)

        if not is_fan:
            await self.close(code=4003)
            return

        match_exists = await self.match_exists(self.match_id)

        if not match_exists:
            await self.close(code=4004)
            return

        await self.channel_layer.group_add(
            self.group_name,
            self.channel_name
        )

        await self.accept()

    async def disconnect(self, close_code):
        if hasattr(self, "group_name"):
            await self.channel_layer.group_discard(
                self.group_name,
                self.channel_name
            )

    async def receive_json(self, content, **kwargs):
        message = content.get("message", "")

        if not isinstance(message, str):
            await self.send_json({
                "type": "error",
                "message": "Message must be text."
            })
            return

        message = message.strip()

        if not message or len(message) > 500:
            await self.send_json({
                "type": "error",
                "message": "Message must contain 1 to 500 characters."
            })
            return

        allowed, reason = moderate_message(message)

        if not allowed:
            await self.send_json({
                "type": "moderation_error",
                "message": reason
            })
            return

        user = self.scope["user"]

        if not await self.check_rate_limit(user.id):
            await self.send_json({
                "type": "rate_limit_error",
                "message": "Maximum 5 messages every 10 seconds."
            })
            return

        chat_message = await self.save_message(
            self.match_id,
            user.id,
            message
        )

        await self.channel_layer.group_send(
            self.group_name,
            {
                "type": "chat_message",
                "message_data": chat_message
            }
        )

    async def chat_message(self, event):
        await self.send_json({
            "type": "chat_message",
            "message": event["message_data"]
        })

    @database_sync_to_async
    def is_fan(self, user_id):
        return UserProfile.objects.filter(
            user_id=user_id,
            role="fan"
        ).exists()

    @database_sync_to_async
    def match_exists(self, match_id):
        return Match.objects.filter(id=match_id).exists()

    @database_sync_to_async
    def check_rate_limit(self, user_id):
        return check_chat_rate_limit(user_id)

    @database_sync_to_async
    def save_message(self, match_id, user_id, message):
        chat = ChatMessage.objects.create(
            match_id=match_id,
            user_id=user_id,
            message=message
        )

        display_name = (
            UserProfile.objects
            .filter(user_id=user_id)
            .values_list("name", flat=True)
            .first()
        )

        display_name = (display_name or "").strip() or "Fan"

        return {
            "id": chat.id,
            "match": chat.match_id,
            "user": chat.user_id,
            "username": display_name,
            "message": chat.message,
            "created_at": chat.created_at.isoformat()
        }