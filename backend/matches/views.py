
from django.shortcuts import get_object_or_404
from django.core.exceptions import ValidationError

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from accounts.permissions import IsAdmin

from .models import Match, BallDelivery
from .serializers import MatchSerializer, BallDeliverySerializer
from .services import record_ball


# --------------------------------------------------
# 1. GET ALL MATCHES
# --------------------------------------------------

@api_view(['GET'])
@permission_classes([AllowAny])
def get_matches(request):

    matches = Match.objects.select_related(
        'home_team',
        'away_team'
    ).all().order_by('-start_time', '-created_at')

    serializer = MatchSerializer(matches, many=True)

    return Response(
        {
            'count': matches.count(),
            'matches': serializer.data,
        },
        status=status.HTTP_200_OK
    )


# --------------------------------------------------
# 2. GET MATCH BALLS
# --------------------------------------------------

@api_view(['GET'])
@permission_classes([AllowAny])
def get_match_balls(request, match_id):

    match = get_object_or_404(Match, id=match_id)

    balls = BallDelivery.objects.filter(
        match=match
    ).select_related(
        'innings'
    ).order_by('seq')

    serializer = BallDeliverySerializer(
        balls,
        many=True
    )

    return Response(
        {
            'match_id': match.id,
            'match_title': match.title,
            'total_balls': balls.count(),
            'balls': serializer.data,
        },
        status=status.HTTP_200_OK
    )


# --------------------------------------------------
# 3. CREATE BALL DELIVERY
# --------------------------------------------------

@api_view(['POST'])
@permission_classes([IsAuthenticated, IsAdmin])
def create_ball(request, match_id):

    try:
        ball = record_ball(
            match_id=match_id,
            innings_id=request.data.get('innings'),
            batter_runs=int(request.data.get('batter_runs', 0)),
            extras=int(request.data.get('extras', 0)),
            extra_type=request.data.get('extra_type', 'none'),
            is_wicket=request.data.get('is_wicket', False),
            wicket_type=request.data.get('wicket_type', ''),
            batter_name=request.data.get('batter_name', ''),
            bowler_name=request.data.get('bowler_name', ''),
            commentary=request.data.get('commentary', ''),
        )

        return Response(
            {
                'message': 'Ball recorded successfully.',
                'ball': {
                    'id': ball.id,
                    'match': ball.match_id,
                    'innings': ball.innings_id,
                    'seq': ball.seq,
                    'batter_name': ball.batter_name,
                    'bowler_name': ball.bowler_name,
                    'over_number': ball.over_number,
                    'batter_runs': ball.batter_runs,
                    'extras': ball.extras,
                    'extra_type': ball.extra_type,
                    'is_legal': ball.is_legal,
                    'is_wicket': ball.is_wicket,
                    'wicket_type': ball.wicket_type,
                    'commentary': ball.commentary,
                    'ai_commentary': ball.ai_commentary,
                }
            },
            status=status.HTTP_201_CREATED
        )

    except (ValidationError, ValueError) as error:
        return Response(
            {'error': str(error)},
            status=status.HTTP_400_BAD_REQUEST
        )


# --------------------------------------------------
# 4. GET LIVE SCORE
# --------------------------------------------------

@api_view(['GET'])
@permission_classes([AllowAny])
def get_live_score(request, match_id):

    match = get_object_or_404(
        Match.objects.select_related(
            'home_team',
            'away_team'
        ),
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

    # Get all deliveries for this innings.
    balls = list(
        BallDelivery.objects.filter(
            innings=innings
        ).order_by('seq')
    )

    # Latest match-wide delivery sequence.
    latest_seq = (
        BallDelivery.objects.filter(
            match=match
        ).order_by('-seq')
        .values_list('seq', flat=True)
        .first()
        or 0
    )

    # Calculate batter statistics.
    batter_stats = {}

    for ball in balls:

        name = ball.batter_name.strip()

        if not name:
            continue

        if name not in batter_stats:
            batter_stats[name] = {
                'name': name,
                'runs': 0,
                'balls': 0,
                'fours': 0,
                'sixes': 0,
            }

        batter = batter_stats[name]

        batter['runs'] += ball.batter_runs

        # A wide does not count as a ball faced.
        if ball.extra_type != 'wide':
            batter['balls'] += 1

        if ball.batter_runs == 4:
            batter['fours'] += 1

        if ball.batter_runs == 6:
            batter['sixes'] += 1

    top_batters = sorted(
        batter_stats.values(),
        key=lambda batter: batter['runs'],
        reverse=True
    )[:2]

    for batter in top_batters:

        batter['strike_rate'] = (
            round(
                batter['runs'] * 100 / batter['balls'],
                2
            )
            if batter['balls'] > 0 else 0
        )

    # Find the most recently recorded named bowler.
    last_bowler_ball = next(
        (
            ball for ball in reversed(balls)
            if ball.bowler_name.strip()
        ),
        None
    )

    last_bowler = None

    if last_bowler_ball:

        bowler_name = last_bowler_ball.bowler_name.strip()

        bowler_balls = [
            ball for ball in balls
            if ball.bowler_name.strip() == bowler_name
        ]

        legal_balls = sum(
            1 for ball in bowler_balls
            if ball.is_legal
        )

        # Byes and leg-byes are not charged to the bowler.
        runs_conceded = sum(
            ball.batter_runs
            + (
                ball.extras
                if ball.extra_type in ['wide', 'no_ball']
                else 0
            )
            for ball in bowler_balls
        )

        wickets = sum(
            1 for ball in bowler_balls
            if ball.is_wicket
            and ball.wicket_type != 'run_out'
        )

        last_bowler = {
            'name': bowler_name,
            'overs': f'{legal_balls // 6}.{legal_balls % 6}',
            'runs_conceded': runs_conceded,
            'wickets': wickets,
        }

    return Response(
        {
            'match_id': match.id,
            'match_title': match.title,
            'venue': match.venue,
            'status': match.status,

            # Used by the frontend WebSocket replay.
            'latest_seq': latest_seq,

            'innings': {
                'id': innings.id,
                'batting_team': innings.batting_team.name,
                'bowling_team': innings.bowling_team.name,
                'runs': innings.total_runs,
                'wickets': innings.total_wickets,
                'overs': innings.overs_display,
                'run_rate': innings.run_rate,
            },

            'top_batters': top_batters,
            'last_bowler': last_bowler,
        },
        status=status.HTTP_200_OK
    )
