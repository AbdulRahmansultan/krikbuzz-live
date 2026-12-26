
from django.contrib import admin
from django.urls import path, include

from rest_framework_simplejwt.views import TokenRefreshView

urlpatterns = [
    path("admin/", admin.site.urls),

    path("api/matches/", include("matches.urls")),
    path("api/auth/", include("accounts.urls")),
    path("api/matches/", include("predictions.urls")),

    # Fan chat API
    path("api/", include("chat.urls")),

    path(
        "api/token/refresh/",
        TokenRefreshView.as_view(),
        name="token_refresh"
    ),
    path("api/ai/", include("ai_assistant.urls")),
]
