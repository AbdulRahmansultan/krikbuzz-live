
from django.db import transaction

from .models import Prediction
from matches.models import BallDelivery


def get_run_bucket(total_runs):

    if 0 <= total_runs <= 5:
        return '0-5'

    elif 6 <= total_runs <= 10:
        return '6-10'

    else:
        return '11+'


def calculate_prediction_points(predicted_bucket, actual_bucket):

    buckets = ['0-5', '6-10', '11+']

    predicted_index = buckets.index(predicted_bucket)
    actual_index = buckets.index(actual_bucket)

    difference = abs(predicted_index - actual_index)

    if difference == 0:
        return 10

    elif difference == 1:
        return 3

    return 0


@transaction.atomic
def score_over(innings, over_number):

    # Get all deliveries belonging to this over
    balls = BallDelivery.objects.filter(
        innings=innings,
        over_number=over_number
    )

    if not balls.sxists():
        raise ValueError(
            "Cannot score an over without ball deliveries."
        )
    # check completed lagal deliveries

    legal_ball = balls.filter(is_legal=True).count()

    if legal_ball < 6:
        raise ValueError(
            'Cannot score an incomplete over.'
        )

    # Calculate total runs, including extras
    total_runs = sum(ball.total_runs for ball in balls)

    # Determine actual run bucket
    actual_bucket = get_run_bucket(total_runs)

    # Find all unscored predictions
    predictions = Prediction.objects.select_for_update().filter(
        innings=innings,
        over_number=over_number,
        is_scored=False
    )

    # Award points
    for prediction in predictions:

        points = calculate_prediction_points(
            prediction.bucket,
            actual_bucket
        )

        prediction.points = points
        prediction.is_scored = True

        prediction.save(
            update_fields=['points', 'is_scored']
        )

    return {
        'innings': innings.id,
        'over_number': over_number,
        'total_runs': total_runs,
        'actual_bucket': actual_bucket,
        'scored_predictions': predictions.count()
    }
