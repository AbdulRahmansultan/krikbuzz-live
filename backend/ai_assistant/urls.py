
from django.urls import path
from .views import ask_match

urlpatterns = [
    path(
        "matches/<int:match_id>/ask/",
        ask_match,
        name="ask-match",
    ),
]
