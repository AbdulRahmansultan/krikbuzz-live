
from django.db import transaction
from django.db.models import Count, Sum

from matches.models import Match, Innings, BallDelivery
from .models import Prediction


POINTS_FOR_CORRECT_PREDICTION = 10


def get_run_bucket(total_runs):
    """Convert an over's total runs into a prediction bucket."""

    if total_runs <= 5:
        return "0-5"

    if total_runs <= 10:
        return "6-10"

    return "11+"


@transaction.atomic
def score_over(match_id, innings_id, over_number):
    """
    Score all unscored predictions for a completed over.

    An over is complete when it contains at least six legal deliveries.
    """

    # Validate the match and innings relationship.
    match = Match.objects.get(id=match_id)

    innings = Innings.objects.select_for_update().get(
        id=innings_id,
        match=match
    )

    # Get deliveries belonging to this over.
    deliveries = BallDelivery.objects.filter(
        match=match,
        innings=innings,
        over_number=over_number
    )

    # An over must have six legal deliveries.
    legal_balls = deliveries.filter(is_legal=True).count()

    if legal_balls < 6:
        return {
            "success": False,
            "message": "This over is not completed yet.",
            "legal_balls": legal_balls,
        }

    # Calculate total runs, including extras.
    totals = deliveries.aggregate(
        batter_runs=Sum("batter_runs"),
        extras=Sum("extras"),
    )

    total_runs = (
        (totals["batter_runs"] or 0)
        + (totals["extras"] or 0)
    )

    actual_bucket = get_run_bucket(total_runs)

    # Lock predictions to prevent duplicate scoring.
    predictions = Prediction.objects.select_for_update().filter(
        match=match,
        innings=innings,
        over_number=over_number,
        is_scored=False,
    )

    scored_count = 0
    correct_count = 0

    for prediction in predictions:
        if prediction.bucket == actual_bucket:
            prediction.points = POINTS_FOR_CORRECT_PREDICTION
            correct_count += 1
        else:
            prediction.points = 0

        prediction.is_scored = True

        prediction.save(
            update_fields=["points", "is_scored"]
        )

        scored_count += 1

    return {
        "success": True,
        "match_id": match.id,
        "innings_id": innings.id,
        "over_number": over_number,
        "total_runs": total_runs,
        "actual_bucket": actual_bucket,
        "scored_predictions": scored_count,
        "correct_predictions": correct_count,
        "points_per_correct_prediction": POINTS_FOR_CORRECT_PREDICTION,
    }
