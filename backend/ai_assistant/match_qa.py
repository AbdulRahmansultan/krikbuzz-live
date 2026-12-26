
from django.db.models import Sum

from matches.models import Match, Innings, BallDelivery
from .services import generate_match_answer


def answer_match_question(match_id, question):
    question = question.strip().lower()

    if not question:
        return {
            "success": False,
            "answer": "Please enter a question.",
        }

    try:
        match = Match.objects.get(id=match_id)
    except Match.DoesNotExist:
        return {
            "success": False,
            "answer": "Match not found.",
        }

    innings = (
        Innings.objects
        .filter(match=match)
        .order_by("-id")
        .first()
    )

    if not innings:
        return {
            "success": False,
            "answer": "No innings data is available yet.",
        }

    balls = BallDelivery.objects.filter(innings=innings)

    top_scorer = (
        balls.exclude(batter_name="")
        .values("batter_name")
        .annotate(total_runs=Sum("batter_runs"))
        .order_by("-total_runs")
        .first()
    )

    verified_context = f"""
Match: {match}
Batting team: {innings.batting_team}
Bowling team: {innings.bowling_team}
Total runs: {innings.total_runs}
Total wickets: {innings.total_wickets}
Overs: {innings.overs_display}
Current run rate: {innings.run_rate}
Top scorer: {
    top_scorer['batter_name'] if top_scorer else 'Unavailable'
}
Top scorer runs: {
    top_scorer['total_runs'] if top_scorer else 'Unavailable'
}
"""

    try:
        answer = generate_match_answer(
            question=question,
            verified_context=verified_context,
        )

        if not answer:
            return {
                "success": False,
                "answer": "I couldn't generate an answer right now.",
            }

        return {
            "success": True,
            "answer": answer,
        }

    except Exception:
        return {
            "success": False,
            "answer": "The match assistant is temporarily unavailable.",
        }
