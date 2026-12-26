
from django.urls import re_path

from .consumers import MatchConsumer
from chat.consumers import MatchChatConsumer


websocket_urlpatterns = [
    # Live cricket score WebSocket
    re_path(
        r"^ws/matches/(?P<match_id>\d+)/$",
        MatchConsumer.as_asgi()
    ),

    # Match-specific fan chat WebSocket
    re_path(
        r"^ws/chat/(?P<match_id>\d+)/$",
        MatchChatConsumer.as_asgi()
    ),
]
