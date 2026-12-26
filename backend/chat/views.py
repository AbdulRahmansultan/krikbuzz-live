
import logging

from django.shortcuts import get_object_or_404
from django.db import transaction

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from matches.models import Match
from accounts.permissions import IsFan

from .models import ChatMessage
from .serializers import ChatMessageSerializer
from .services import moderate_message, check_chat_rate_limit


logger = logging.getLogger(__name__)


def broadcast_chat_message(match_id, message_data):
    """
    Broadcast a saved chat message to every connected
    WebSocket client in this match's chat group.
    """

    try:
        channel_layer = get_channel_layer()

        if channel_layer is None:
            logger.error("Chat broadcast failed: channel layer is unavailable.")
            return

        async_to_sync(channel_layer.group_send)(
            f"chat_{match_id}",
            {
                "type": "chat_message",
                "message_data": message_data,
            }
        )

    except Exception:
        # The database message is already saved.
        # A Redis failure should not turn a successful
        # message submission into an HTTP 500 response.
        logger.exception(
            "Failed to broadcast chat message for match %s",
            match_id
        )


@api_view(["GET", "POST"])
@permission_classes([IsAuthenticated, IsFan])
def match_chat(request, match_id):

    match = get_object_or_404(Match, id=match_id)

    # GET: Retrieve the latest 50 chat messages.
    if request.method == "GET":

        messages = ChatMessage.objects.filter(
            match_id=match.id
        ).select_related(
            "user"
        ).order_by("-created_at")[:50]

        messages = list(reversed(messages))

        serializer = ChatMessageSerializer(
            messages,
            many=True
        )

        return Response(
            {
                "match_id": match.id,
                "total_messages": len(messages),
                "messages": serializer.data
            },
            status=status.HTTP_200_OK
        )

    # POST: Validate a new chat message.
    serializer = ChatMessageSerializer(
        data=request.data
    )

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    message = serializer.validated_data["message"]

    # Moderation.
    allowed, reason = moderate_message(message)

    if not allowed:
        return Response(
            {"error": reason},
            status=422
        )

    # Rate limiting.
    if not check_chat_rate_limit(request.user.id):
        return Response(
            {
                "error": "You can send only 5 messages every 10 seconds."
            },
            status=status.HTTP_429_TOO_MANY_REQUESTS
        )

    # Save the message.
    with transaction.atomic():

        chat_message = serializer.save(
            match=match,
            user=request.user
        )

        message_data = ChatMessageSerializer(
            chat_message
        ).data

        # Broadcast only after the database transaction commits.
        transaction.on_commit(
            lambda: broadcast_chat_message(
                match.id,
                message_data
            )
        )

    return Response(
        {
            "message": "Chat message sent successfully.",
            "chat": message_data
        },
        status=status.HTTP_201_CREATED
    )
