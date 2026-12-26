
from django.db import transaction
from django.db.models import Sum

from matches.models import Match, Innings, BallDelivery
from .models import Prediction


POINTS_FOR_CORRECT_PREDICTION = 10
POINTS_FOR_ADJACENT_PREDICTION = 3

BUCKET_ORDER = ["0-5", "6-10", "11+"]


def get_run_bucket(total_runs):
    """Convert an over's total runs into a prediction bucket."""

    if total_runs <= 5:
        return "0-5"

    if total_runs <= 10:
        return "6-10"

    return "11+"


def get_prediction_points(predicted_bucket, actual_bucket):
    """Return points based on exact or adjacent bucket prediction."""

    if predicted_bucket not in BUCKET_ORDER:
        return 0

    if predicted_bucket == actual_bucket:
        return POINTS_FOR_CORRECT_PREDICTION

    predicted_index = BUCKET_ORDER.index(predicted_bucket)
    actual_index = BUCKET_ORDER.index(actual_bucket)

    if abs(predicted_index - actual_index) == 1:
        return POINTS_FOR_ADJACENT_PREDICTION

    return 0


@transaction.atomic
def score_over(match_id, innings_id, over_number):
    """
    Score predictions after six legal deliveries.

    Exact bucket: 10 points.
    Adjacent bucket: 3 points.
    Other bucket: 0 points.
    """

    match = Match.objects.get(id=match_id)

    innings = Innings.objects.select_for_update().get(
        id=innings_id,
        match=match
    )

    deliveries = BallDelivery.objects.filter(
        match=match,
        innings=innings,
        over_number=over_number
    )

    legal_balls = deliveries.filter(is_legal=True).count()

    if legal_balls < 6:
        return {
            "success": False,
            "message": "This over is not completed yet.",
            "legal_balls": legal_balls,
        }

    totals = deliveries.aggregate(
        batter_runs=Sum("batter_runs"),
        extras=Sum("extras"),
    )

    total_runs = (
        (totals["batter_runs"] or 0)
        + (totals["extras"] or 0)
    )

    actual_bucket = get_run_bucket(total_runs)

    predictions = Prediction.objects.select_for_update().filter(
        match=match,
        innings=innings,
        over_number=over_number,
        is_scored=False,
    )

    scored_count = 0
    correct_count = 0

    for prediction in predictions:
        points = get_prediction_points(
            prediction.bucket,
            actual_bucket
        )

        prediction.points = points
        prediction.is_scored = True

        prediction.save(
            update_fields=["points", "is_scored"]
        )

        scored_count += 1

        if points == POINTS_FOR_CORRECT_PREDICTION:
            correct_count += 1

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
        "points_per_adjacent_prediction": POINTS_FOR_ADJACENT_PREDICTION,
    }
