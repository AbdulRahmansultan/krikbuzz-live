
import logging
from threading import Thread

from django.db import transaction, close_old_connections
from django.core.exceptions import ValidationError

from asgiref.sync import async_to_sync
from channels.layers import get_channel_layer

from .models import Match, Innings, BallDelivery

logger = logging.getLogger(__name__)


def generate_ai_commentary_in_background(ball_id, ball_data):
    """
    Generate Gemini commentary without blocking live scoring.
    """

    close_old_connections()

    try:
        from ai_assistant.services import generate_ball_commentary

        ai_commentary = generate_ball_commentary(ball_data)

        if not ai_commentary:
            logger.warning("Gemini returned empty commentary for ball %s", ball_id)
            return

        updated = BallDelivery.objects.filter(id=ball_id).update(
            ai_commentary=ai_commentary
        )

        if not updated:
            return

        ball = BallDelivery.objects.only("match_id", "seq").get(id=ball_id)

        event = {
            "type": "ai_commentary_update",
            "seq": ball.seq,
            "ai_commentary": ai_commentary,
        }

        channel_layer = get_channel_layer()

        async_to_sync(channel_layer.group_send)(
            f"match_{ball.match_id}",
            event
        )

        logger.info("AI commentary generated for ball %s", ball_id)

    except Exception:
        logger.exception(
            "Background AI commentary failed for ball %s",
            ball_id
        )

    finally:
        close_old_connections()


def start_ai_commentary(ball_id, ball_data):
    """
    Start Gemini in a separate daemon thread.
    """

    thread = Thread(
        target=generate_ai_commentary_in_background,
        args=(ball_id, ball_data),
        daemon=True
    )

    thread.start()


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

    # Prepare live ball event.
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

    # Capture only the data needed by the background worker.
    ball_data = {
        'batter_name': batter_name,
        'bowler_name': bowler_name,
        'over_number': over_number,
        'batter_runs': batter_runs,
        'extras': extras,
        'extra_type': extra_type,
        'is_wicket': is_wicket,
        'wicket_type': wicket_type,
    }

    # Everything starts only after the database transaction commits.
    def after_commit():
        try:
            async_to_sync(channel_layer.group_send)(
                group_name,
                event
            )
        except Exception:
            logger.exception("Live ball broadcast failed for ball %s", ball.id)

        start_ai_commentary(ball.id, ball_data)

    transaction.on_commit(after_commit)

    return ball
