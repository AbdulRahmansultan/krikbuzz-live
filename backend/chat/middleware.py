
from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from django.contrib.auth.models import AnonymousUser

from rest_framework_simplejwt.tokens import AccessToken
from rest_framework_simplejwt.exceptions import InvalidToken, TokenError


@database_sync_to_async
def get_user_from_token(token):
    try:
        access_token = AccessToken(token)
        user_id = access_token["user_id"]

        User = get_user_model()

        user = User.objects.get(
            id=user_id,
            is_active=True
        )

        print("JWT DEBUG: Token valid")
        print("JWT DEBUG: User ID:", user.id)
        print("JWT DEBUG: User authenticated:", user.is_authenticated)

        return user

    except (InvalidToken, TokenError) as error:
        print("JWT DEBUG: Invalid or expired token:", type(error).__name__)
        return AnonymousUser()

    except get_user_model().DoesNotExist:
        print("JWT DEBUG: User does not exist")
        return AnonymousUser()

    except Exception as error:
        print("JWT DEBUG: Authentication error:", type(error).__name__)
        return AnonymousUser()


class JWTAuthMiddleware:

    def __init__(self, inner):
        print("JWT MIDDLEWARE INITIALIZED")
        self.inner = inner

    async def __call__(self, scope, receive, send):
        print("JWT MIDDLEWARE CALL EXECUTED")
        print("JWT SCOPE TYPE:", scope.get("type"))
        print("JWT QUERY STRING:", scope.get("query_string"))
        query_string = scope.get(
            "query_string", b""
        ).decode()

        query_params = parse_qs(query_string)

        tokens = query_params.get("token", [])

        print("JWT DEBUG: WebSocket request received")
        print("JWT DEBUG: Token supplied:", bool(tokens))

        if tokens:
            scope["user"] = await get_user_from_token(tokens[0])
        else:
            scope["user"] = AnonymousUser()

        print(
            "JWT DEBUG: Final authenticated:",
            scope["user"].is_authenticated
        )

        return await self.inner(scope, receive, send)


def JWTAuthMiddlewareStack(inner):
    return JWTAuthMiddleware(inner)
