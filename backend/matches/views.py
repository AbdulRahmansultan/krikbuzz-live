
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404
from .models import Match,BallDelivery,Innings
from .serializers import MatchSerializer,BallDeliverySerializer
from django.core.exceptions import ValidationError
from .services import record_ball
from rest_framework.permissions import IsAuthenticated
from rest_framework.permissions import AllowAny

@api_view(['GET'])
def get_matches(request):
    matches = Match.objects.select_related(
        'home_team',
        'away_team'
    ).all()

    serializer = MatchSerializer(matches, many=True)

    return Response(
        serializer.data,
        status=status.HTTP_200_OK
    )




@api_view(['GET'])
def get_match_balls(request, match_id):
    match = get_object_or_404(Match, id=match_id)

    since = request.query_params.get('since', '0')


    try:
        since = int(since)

        if since < 0:
            raise ValueError
    except (ValueError, TypeError):
        return Response(
            {'error': 'since must be a non-negative integer'},
            status=status.HTTP_400_BAD_REQUEST

        )

    balls = BallDelivery.objects.filter(
        match=match,
        seq__gt=since
    ).select_related(
        'innings'
    ).order_by('seq')

    serializer = BallDeliverySerializer(balls, many=True)

    return Response(
        {
            'ball': serializer.data
        },
        status=status.HTTP_200_OK
    )


@api_view(['POST'])
@permission_classes([IsAuthenticated])
def create_ball(request, match_id):

    required_fields = [
        'innings',
        'batter_runs',
        'extras',
        'extra_type',
        'is_wicket'
    ]

    for field in required_fields:
        if field not in request.data:
            return Response(
                {'error': f'{field} is required.'},
                status=status.HTTP_400_BAD_REQUEST
            )

    try:
        ball = record_ball(
            match_id=match_id,
            innings_id=request.data['innings'],
            batter_runs=int(request.data['batter_runs']),
            extras=int(request.data['extras']),
            extra_type=request.data['extra_type'],
            is_wicket=request.data['is_wicket'],
            wicket_type=request.data.get('wicket_type', ''),
            batter_name=request.data.get('batter_name', ''),
            bowler_name=request.data.get('bowler_name', ''),
            commentary=request.data.get('commentary', '')
        )

        return Response(
            {
                'message': 'Ball recorded successfully.',
                'ball': BallDeliverySerializer(ball).data
            },
            status=status.HTTP_201_CREATED
        )

    except Match.DoesNotExist:
        return Response(
            {'error': 'Match not found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    except Innings.DoesNotExist:
        return Response(
            {'error': 'Innings not found for this match.'},
            status=status.HTTP_404_NOT_FOUND
        )

    except (ValidationError, ValueError) as error:
        return Response(
            {'error': str(error)},
            status=status.HTTP_400_BAD_REQUEST
        )

    
@api_view(['GET'])
@permission_classes([AllowAny])
def get_live_score(request, match_id):

    match = get_object_or_404(
        Match.objects.select_related('home_team', 'away_team'),
        id=match_id
    )

    innings = match.innings.filter(
        status='in_progress'
    ).select_related(
        'batting_team',
        'bowling_team'
    ).first()

    if not innings:
        return Response(
            {'error': 'No active innings found.'},
            status=status.HTTP_404_NOT_FOUND
        )

    return Response({
        'match_id': match.id,
        'match_title': match.title,
        'status': match.status,
        'innings': {
            'id': innings.id,
            'batting_team': innings.batting_team.name,
            'bowling_team': innings.bowling_team.name,
            'runs': innings.total_runs,
            'wickets': innings.total_wickets,
            'overs': innings.overs_display,
            'run_rate': innings.run_rate
        }
    }, status=status.HTTP_200_OK)