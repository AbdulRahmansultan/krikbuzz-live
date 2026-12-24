
from django.shortcuts import get_object_or_404
from django.db.models import Sum, Count, Q

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from matches.models import Match
from .models import Prediction
from .serializers import PredictionSerializer


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_prediction(request, match_id):

    match = get_object_or_404(Match, id=match_id)

    serializer = PredictionSerializer(
        data=request.data,
        context={'match': match}
    )

    if serializer.is_valid():

        innings = serializer.validated_data['innings']
        over_number = serializer.validated_data['over_number']

        if innings.match_id != match.id:
            return Response(
                {'error': 'This innings does not belong to this match.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        if innings.status != 'in_progress':
            return Response(
                {'error': 'Predictions are allowed only for an active innings.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        current_over = (innings.legal_balls // 6) + 1

        if over_number <= current_over:
            return Response(
                {
                    'error': 'Predictions are locked for this over.',
                    'current_over': current_over,
                    'requested_over': over_number
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if Prediction.objects.filter(
            user=request.user,
            match=match,
            innings=innings,
            over_number=over_number
        ).exists():
            return Response(
                {'error': 'You have already predicted this over.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        prediction = serializer.save(
            user=request.user,
            match=match
        )

        return Response(
            {
                'message': 'Prediction submitted successfully.',
                'prediction': PredictionSerializer(prediction).data
            },
            status=status.HTTP_201_CREATED
        )

    return Response(
        serializer.errors,
        status=status.HTTP_400_BAD_REQUEST
    )


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_leaderboard(request, match_id):

    match = get_object_or_404(Match, id=match_id)

    # Aggregate all users who have scored predictions.
    players = list(
        Prediction.objects
        .filter(
            match=match,
            is_scored=True
        )
        .values(
            'user__id',
            'user__username',
            'user__first_name'
        )
        .annotate(
            total_points=Sum('points'),
            correct_predictions=Count(
                'id',
                filter=Q(points__gt=0)
            ),
            scored_predictions=Count('id')
        )
        .order_by('-total_points', 'user__id')
    )

    results = []

    current_user = None

    for rank, player in enumerate(players, start=1):

        player_data = {
            'rank': rank,
            'user_id': player['user__id'],
            'username': player['user__username'],
            'name': player['user__first_name'],
            'total_points': player['total_points'] or 0,
            'correct_predictions': player['correct_predictions'],
            'scored_predictions': player['scored_predictions']
        }

        # Save the logged-in user's ranking.
        if player['user__id'] == request.user.id:
            current_user = player_data

        # Return only the top 10 in the main leaderboard.
        if rank <= 10:
            results.append(player_data)

    return Response(
        {
            'match_id': match.id,
            'match_title': match.title,
            'total_players': len(players),
            'leaderboard': results,
            'current_user': current_user
        },
        status=status.HTTP_200_OK
    )
