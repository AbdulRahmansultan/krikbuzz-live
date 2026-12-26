from django.urls import path
from . import views

urlpatterns = [
    path(
        "matches/<int:match_id>/chat/",
        views.match_chat,
        name="match_chat"
    ),
]