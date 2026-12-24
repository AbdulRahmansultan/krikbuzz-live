
from django.db import transaction
from django.core.exceptions import ValidationError

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer

from .models import Match, Innings, BallDelivery


@transaction.atomic
def record_ball(
    match_id,
    innings_id,
    batter_runs,
    extras=0,
    extra_type='none',
    is_wicket=False,
    wicket_type='',
    batter_name='',
    bowler_name='',
    commentary=''
):
    # Lock match and innings to prevent concurrent score updates.
    match = Match.objects.select_for_update().get(id=match_id)

    innings = Innings.objects.select_for_update().get(
        id=innings_id,
        match=match
    )

    if innings.status != 'in_progress':
        raise ValidationError("This innings is not active.")

    if batter_runs < 0 or extras < 0:
        raise ValidationError("Runs cannot be negative.")

    is_legal = extra_type not in ['wide', 'no_ball']

    # Allocate the next match-wide delivery sequence.
    last_ball = (
        BallDelivery.objects
        .filter(match=match)
        .order_by('-seq')
        .first()
    )

    next_seq = last_ball.seq + 1 if last_ball else 1

    # Determine the current over.
    over_number = (innings.legal_balls // 6) + 1

    ball = BallDelivery.objects.create(
        match=match,
        innings=innings,
        seq=next_seq,
        batter_name=batter_name,
        bowler_name=bowler_name,
        over_number=over_number,
        batter_runs=batter_runs,
        extras=extras,
        extra_type=extra_type,
        is_legal=is_legal,
        is_wicket=is_wicket,
        wicket_type=wicket_type,
        commentary=commentary
    )

    # Update innings score.
    innings.total_runs += batter_runs + extras

    if is_wicket:
        innings.total_wickets += 1

    if is_legal:
        innings.legal_balls += 1

    innings.save(
        update_fields=[
            'total_runs',
            'total_wickets',
            'legal_balls'
        ]
    )

    # Automatically score predictions after six legal deliveries.
    if is_legal and innings.legal_balls % 6 == 0:
        from predictions.services import score_over

        score_over(
            match_id=match.id,
            innings_id=innings.id,
            over_number=over_number
        )

    # Prepare WebSocket event.
    event = {
        'type': 'ball_update',
        'seq': ball.seq,
        'runs': innings.total_runs,
        'wickets': innings.total_wickets,
        'overs': innings.overs_display,
        'commentary': ball.commentary
    }

    channel_layer = get_channel_layer()
    group_name = f'match_{match.id}'

    # Broadcast after the database transaction commits.
    transaction.on_commit(
        lambda: async_to_sync(channel_layer.group_send)(
            group_name,
            event
        )
    )

    return ball
