
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status

from accounts.permissions import IsFan
from .match_qa import answer_match_question


@api_view(["POST"])
@permission_classes([IsAuthenticated, IsFan])
def ask_match(request, match_id):
    question = request.data.get("question", "")

    if not isinstance(question, str) or not question.strip():
        return Response(
            {"success": False, "answer": "Please enter a valid question."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if len(question) > 500:
        return Response(
            {"success": False, "answer": "Question must be 500 characters or fewer."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    result = answer_match_question(match_id, question)

    response_status = (
        status.HTTP_200_OK
        if result["success"]
        else status.HTTP_404_NOT_FOUND
        if result["answer"] == "Match not found."
        else status.HTTP_200_OK
    )

    return Response(result, status=response_status)
