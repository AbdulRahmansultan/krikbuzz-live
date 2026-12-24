from django.urls import path
from . import views

urlpatterns = [
    path(
        '<int:match_id>/',
        views.create_prediction,
        name='create_prediction'
    ),
    path(
        '<int:match_id>/leaderboard/',
        views.get_leaderboard,
        name='get_leaderboard'
    ),
]