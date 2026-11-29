from django.db.models.deletion import ProtectedError
from django.shortcuts import get_object_or_404
from rest_framework.exceptions import ValidationError
from rest_framework.permissions import IsAuthenticated
from rest_framework.viewsets import ModelViewSet

from accounts.permissions import IsAdminRole
from courses.models import Lesson

from .models import Choice, Question, Quiz
from .serializers import (
    AdminChoiceSerializer,
    AdminQuestionSerializer,
    AdminQuizSerializer,
)


class AdminQuizContentViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminRole]

    def perform_destroy(self, instance):
        try:
            instance.delete()
        except ProtectedError:
            raise ValidationError({
                "detail": "Data ini sudah dipakai dalam riwayat jawaban Student."
            })


class AdminQuizViewSet(AdminQuizContentViewSet):
    serializer_class = AdminQuizSerializer

    def get_queryset(self):
        lesson = get_object_or_404(Lesson, pk=self.kwargs["lesson_id"])
        return lesson.quizzes.prefetch_related("questions__choices").order_by("id")

    def perform_create(self, serializer):
        lesson = get_object_or_404(Lesson, pk=self.kwargs["lesson_id"])
        serializer.save(lesson=lesson)


class AdminQuestionViewSet(AdminQuizContentViewSet):
    serializer_class = AdminQuestionSerializer

    def get_queryset(self):
        return Question.objects.filter(quiz_id=self.kwargs["quiz_id"])

    def perform_create(self, serializer):
        quiz = get_object_or_404(Quiz, pk=self.kwargs["quiz_id"])
        serializer.save(quiz=quiz)


class AdminChoiceViewSet(AdminQuizContentViewSet):
    serializer_class = AdminChoiceSerializer

    def get_queryset(self):
        return Choice.objects.filter(question_id=self.kwargs["question_id"])

    def perform_create(self, serializer):
        question = get_object_or_404(Question, pk=self.kwargs["question_id"])
        serializer.save(question=question)