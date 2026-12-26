
from django.shortcuts import get_object_or_404
from django.db import transaction, IntegrityError
from django.db.models import Sum, Count, Q

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from matches.models import Match, Innings
from accounts.permissions import IsFan
from .models import Prediction
from .serializers import PredictionSerializer


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsFan])
def create_prediction(request, match_id):
    match = get_object_or_404(Match, id=match_id)

    serializer = PredictionSerializer(
        data=request.data,
        context={"match": match}
    )

    if not serializer.is_valid():
        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    innings = serializer.validated_data["innings"]
    over_number = serializer.validated_data["over_number"]

    if innings.match_id != match.id:
        return Response(
            {"error": "This innings does not belong to this match."},
            status=status.HTTP_400_BAD_REQUEST
        )

    try:
        with transaction.atomic():
            # Lock the innings so a prediction cannot race with a ball
            # being recorded for the same innings.
            locked_innings = (
                Innings.objects
                .select_for_update()
                .get(id=innings.id, match=match)
            )

            if locked_innings.status != "in_progress":
                return Response(
                    {"error": "Predictions are allowed only for an active innings."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            legal_balls = locked_innings.legal_balls
            current_over = (legal_balls // 6) + 1

            # If the current over has started, predict the following over.
            # If it has not started, predict the current over.
            if legal_balls % 6 == 0:
                target_over = current_over
            else:
                target_over = current_over + 1

            if over_number != target_over:
                return Response(
                    {
                        "error": "You can predict only the next available over.",
                        "available_over": target_over,
                        "requested_over": over_number
                    },
                    status=status.HTTP_400_BAD_REQUEST
                )

            already_predicted = Prediction.objects.filter(
                user=request.user,
                match=match,
                innings=locked_innings,
                over_number=over_number
            ).exists()

            if already_predicted:
                return Response(
                    {"error": "You have already predicted this over."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            prediction = serializer.save(
                user=request.user,
                match=match,
                innings=locked_innings
            )

        return Response(
            {
                "message": "Prediction submitted successfully.",
                "prediction": PredictionSerializer(prediction).data
            },
            status=status.HTTP_201_CREATED
        )

    except IntegrityError:
        # The database constraint is the final protection against duplicates.
        return Response(
            {"error": "You have already predicted this over."},
            status=status.HTTP_400_BAD_REQUEST
        )


@api_view(["GET"])
@permission_classes([IsAuthenticated, IsFan])
def get_leaderboard(request, match_id):
    match = get_object_or_404(Match, id=match_id)

    players = list(
        Prediction.objects
        .filter(match=match, is_scored=True)
        .values(
            "user__id",
            "user__username",
            "user__first_name"
        )
        .annotate(
            total_points=Sum("points"),
            # Exact predictions earn 10 points.
            # Adjacent predictions earn 3 points.
            correct_predictions=Count(
                "id",
                filter=Q(points=10)
            ),
            scored_predictions=Count("id")
        )
        .order_by("-total_points", "user__id")
    )

    leaderboard = []
    current_user = None

    for rank, player in enumerate(players, start=1):
        player_data = {
            "rank": rank,
            "user_id": player["user__id"],
            "username": player["user__username"],
            "name": player["user__first_name"],
            "total_points": player["total_points"] or 0,
            "correct_predictions": player["correct_predictions"],
            "scored_predictions": player["scored_predictions"]
        }

        if player["user__id"] == request.user.id:
            current_user = player_data

        if rank <= 10:
            leaderboard.append(player_data)

    return Response(
        {
            "match_id": match.id,
            "match_title": match.title,
            "total_players": len(players),
            "leaderboard": leaderboard,
            "current_user": current_user
        },
        status=status.HTTP_200_OK
    )
