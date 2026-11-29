from rest_framework.generics import ListAPIView, RetrieveAPIView, ListCreateAPIView, RetrieveUpdateAPIView
from rest_framework.permissions import AllowAny, IsAuthenticated

from accounts.permissions import IsStudentRole, IsAdminRole

from .models import Course, Lesson
from .serializers import CourseDetailSerializer, CourseListSerializer, LessonDetailSerializer, AdminCourseSerializer

from django.db import transaction
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from learning.models import LessonProgress


class CourseListView(ListAPIView):
    permission_classes = [AllowAny]
    serializer_class = CourseListSerializer
    queryset = Course.objects.filter(status=Course.Status.PUBLISHED)

class CourseDetailView(RetrieveAPIView):
    permission_classes = [AllowAny]
    serializer_class = CourseDetailSerializer
    queryset = Course.objects.filter(
        status=Course.Status.PUBLISHED
    ).prefetch_related("modules__lessons")

def accessible_lessons(user):
    return Lesson.objects.filter(
        module__course__status=Course.Status.PUBLISHED,
        module__course__enrollments__user=user,
        module__course__enrollments__status="active",
    )


class LessonDetailView(RetrieveAPIView):
    permission_classes = [IsAuthenticated, IsStudentRole]
    serializer_class = LessonDetailSerializer

    def get_queryset(self):
        return accessible_lessons(self.request.user)


class LessonCompletionView(APIView):
    permission_classes = [IsAuthenticated, IsStudentRole]

    def put(self, request, pk):
        lesson = get_object_or_404(accessible_lessons(request.user), pk=pk)

        if not isinstance(request.data, dict) or request.data.get("is_completed") is not True:
            raise ValidationError({"is_completed": "Kirim nilai true."})

        with transaction.atomic():
            progress, _ = LessonProgress.objects.select_for_update().get_or_create(
                user=request.user,
                lesson=lesson,
                defaults={"is_completed": True, "completed_at": timezone.now()},
            )

            if not progress.is_completed or progress.completed_at is None:
                progress.is_completed = True
                progress.completed_at = timezone.now()
                progress.save(update_fields=["is_completed", "completed_at"])

        return Response({
            "lesson_id": lesson.id,
            "is_completed": progress.is_completed,
            "completed_at": progress.completed_at,
        })

class AdminCourseListView(ListCreateAPIView):
    permission_classes = [IsAuthenticated, IsAdminRole]
    serializer_class = AdminCourseSerializer
    queryset = Course.objects.all()


class AdminCourseDetailView(RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated, IsAdminRole]
    serializer_class = AdminCourseSerializer
    queryset = Course.objects.all()