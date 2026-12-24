
from django.urls import path
from . import views

urlpatterns = [
    path('', views.get_matches, name='get_matches'),
    path('<int:match_id>/balls/', views.get_match_balls, name='get_match_balls'),
    path(
    '<int:match_id>/balls/create/',
    views.create_ball,
    name='create_ball'
    ),
    path(
    '<int:match_id>/score/',
    views.get_live_score,
    name='get_live_score'
    ),
]
