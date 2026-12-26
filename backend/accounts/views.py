
from django.db import transaction
from .permissions import IsFanOrAdmin, IsAdmin
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated

from rest_framework_simplejwt.tokens import RefreshToken

from .serializers import SignupSerializer, LoginSerializer
from .permissions import IsFanOrAdmin


def user_response(user):
    profile = user.profile

    return {
        "id": user.id,
        "name": profile.name,
        "email": user.email,
        "role": profile.role,
    }


@api_view(["POST"])
@permission_classes([AllowAny])
def signup(request):
    serializer = SignupSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    with transaction.atomic():
        user = serializer.save()
        refresh = RefreshToken.for_user(user)

    return Response(
        {
            "token": str(refresh.access_token),
            "refresh": str(refresh),
            "user": user_response(user)
        },
        status=status.HTTP_201_CREATED
    )


@api_view(["POST"])
@permission_classes([AllowAny])
def login(request):
    serializer = LoginSerializer(data=request.data)

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    user = serializer.validated_data["user"]
    refresh = RefreshToken.for_user(user)

    return Response(
        {
            "token": str(refresh.access_token),
            "refresh": str(refresh),
            "user": user_response(user)
        },
        status=status.HTTP_200_OK
    )


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsFanOrAdmin])
def profile(request):
    return Response(
        user_response(request.user),
        status=status.HTTP_200_OK
    )

# Admin-only endpoint
@api_view(["GET"])
@permission_classes([IsAuthenticated, IsAdmin])
def admin_dashboard(request):
    return Response(
        {
            "message": "Welcome to the admin dashboard.",
            "user": request.user.email,
            "role": request.user.profile.role
        },
        status=status.HTTP_200_OK
    )