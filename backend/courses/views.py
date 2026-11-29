from django.db import transaction
from django.db.models import Count
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework.exceptions import ValidationError
from rest_framework.generics import (
    ListAPIView,
    ListCreateAPIView,
    RetrieveAPIView,
    RetrieveUpdateAPIView,
)
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.viewsets import ModelViewSet

from accounts.permissions import IsAdminRole, IsStudentRole
from learning.models import LessonProgress

from .models import Course, Lesson, Module
from .serializers import (
    AdminCourseDetailSerializer,
    AdminCourseSerializer,
    AdminLessonSerializer,
    AdminModuleSerializer,
    CourseDetailSerializer,
    CourseListSerializer,
    LessonDetailSerializer,
)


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
    queryset = Course.objects.annotate(students_count=Count("enrollments", distinct=True))


class AdminCourseDetailView(RetrieveUpdateAPIView):
    permission_classes = [IsAuthenticated, IsAdminRole]
    serializer_class = AdminCourseDetailSerializer
    queryset = Course.objects.annotate(
        students_count=Count("enrollments", distinct=True)
    ).prefetch_related("modules__lessons")


class AdminModuleViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminRole]
    serializer_class = AdminModuleSerializer

    def get_queryset(self):
        return Module.objects.filter(course_id=self.kwargs["course_id"])

    def perform_create(self, serializer):
        course = get_object_or_404(Course, pk=self.kwargs["course_id"])
        serializer.save(course=course)


class AdminLessonViewSet(ModelViewSet):
    permission_classes = [IsAuthenticated, IsAdminRole]
    serializer_class = AdminLessonSerializer

    def get_queryset(self):
        return Lesson.objects.filter(module_id=self.kwargs["module_id"])

    def perform_create(self, serializer):
        module = get_object_or_404(Module, pk=self.kwargs["module_id"])
        serializer.save(module=module)