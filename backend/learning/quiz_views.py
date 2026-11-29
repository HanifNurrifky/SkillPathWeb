from django.db import transaction
from rest_framework import status
from rest_framework.exceptions import ValidationError
from rest_framework.generics import GenericAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.permissions import IsStudentRole
from courses.views import accessible_lessons

from .models import Answer, Choice, Quiz, QuizAttempt
from .serializers import QuizAttemptSerializer, QuizDetailSerializer, QuizSubmissionSerializer


class QuizAccessView(GenericAPIView):
    permission_classes = [IsAuthenticated, IsStudentRole]

    def get_queryset(self):
        return Quiz.objects.filter(
            lesson__in=accessible_lessons(self.request.user)
        )


class QuizDetailView(QuizAccessView):
    serializer_class = QuizDetailSerializer

    def get_queryset(self):
        return super().get_queryset().prefetch_related("questions__choices")

    def get(self, request, pk):
        return Response(self.get_serializer(self.get_object()).data)


class QuizAttemptsView(QuizAccessView):
    serializer_class = QuizAttemptSerializer

    def get(self, request, pk):
        quiz = self.get_object()
        attempts = quiz.attempts.filter(user=request.user)
        return Response(self.get_serializer(attempts, many=True).data)

    def post(self, request, pk):
        quiz = self.get_object()
        submission = QuizSubmissionSerializer(data=request.data)
        submission.is_valid(raise_exception=True)

        answers = submission.validated_data["answers"]
        submitted = {
            answer["question_id"]: answer["choice_id"] for answer in answers
        }
        question_ids = set(quiz.questions.values_list("id", flat=True))

        if not question_ids:
            raise ValidationError({"answers": "Kuis ini belum memiliki soal."})
        if set(submitted) != question_ids or len(submitted) != len(answers):
            raise ValidationError({"answers": "Jawab setiap soal tepat satu kali."})

        choices = Choice.objects.in_bulk(submitted.values())
        selected_choices = []
        for question_id, choice_id in submitted.items():
            choice = choices.get(choice_id)
            if choice is None or choice.question_id != question_id:
                raise ValidationError({
                    "answers": f"Pilihan jawaban tidak valid untuk soal {question_id}."
                })
            selected_choices.append(choice)

        correct_count = sum(choice.is_correct for choice in selected_choices)
        score = round(correct_count * 100 / len(question_ids))

        with transaction.atomic():
            attempt = QuizAttempt.objects.create(
                user=request.user, quiz=quiz, score=score
            )
            Answer.objects.bulk_create([
                Answer(attempt=attempt, question_id=choice.question_id, choice=choice)
                for choice in selected_choices
            ])

        return Response(
            self.get_serializer(attempt).data,
            status=status.HTTP_201_CREATED,
        )