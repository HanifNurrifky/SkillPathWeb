from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsStudentRole
from courses.models import Course

from .models import Enrollment, LessonProgress, QuizAttempt

from django.db.models import Count, Q


class EnrollCourseView(APIView):
    permission_classes = [IsAuthenticated, IsStudentRole]

    def post(self, request, course_id):
        course = get_object_or_404(
            Course,
            pk=course_id,
            status=Course.Status.PUBLISHED,
        )
        enrollment, created = Enrollment.objects.get_or_create(
            user=request.user,
            course=course,
        )
        response_status = status.HTTP_201_CREATED if created else status.HTTP_200_OK

        return Response(
            {
                "id": enrollment.id,
                "course_id": enrollment.course_id,
                "status": enrollment.status,
            },
            status=response_status,
        )

class MyEnrollmentsView(APIView):
    permission_classes = [IsAuthenticated, IsStudentRole]

    def get(self, request):
        enrollments = (
            Enrollment.objects.filter(
                user=request.user,
                status="active",
                course__status=Course.Status.PUBLISHED,
            )
            .select_related("course")
            .annotate(
                total_lessons=Count("course__modules__lessons", distinct=True),
                completed_lessons=Count(
                    "course__modules__lessons",
                    filter=Q(
                        course__modules__lessons__progress_records__user=request.user,
                        course__modules__lessons__progress_records__is_completed=True,
                    ),
                    distinct=True,
                ),
            )
            .order_by("course__title", "course_id")
        )

        results = []
        for enrollment in enrollments:
            total = enrollment.total_lessons
            completed = enrollment.completed_lessons
            results.append({
                "course_id": enrollment.course_id,
                "title": enrollment.course.title,
                "total_lessons": total,
                "completed_lessons": completed,
                "progress_percent": round(completed * 100 / total, 2) if total else 0,
            })

        return Response(results)


class CourseProgressView(APIView):
    """Status enroll + daftar id materi yang sudah selesai pada satu course."""

    permission_classes = [IsAuthenticated, IsStudentRole]

    def get(self, request, course_id):
        enrolled = Enrollment.objects.filter(
            user=request.user, course_id=course_id, status="active"
        ).exists()
        completed_ids = list(
            LessonProgress.objects.filter(
                user=request.user,
                is_completed=True,
                lesson__module__course_id=course_id,
            ).values_list("lesson_id", flat=True)
        )
        return Response({"enrolled": enrolled, "completed_lesson_ids": completed_ids})


class MyAttemptsView(APIView):
    """Riwayat semua percobaan kuis milik user yang login."""

    permission_classes = [IsAuthenticated, IsStudentRole]

    def get(self, request):
        attempts = (
            QuizAttempt.objects.filter(user=request.user)
            .select_related("quiz__lesson__module__course")
            .order_by("-submitted_at")
        )
        return Response([
            {
                "id": a.id,
                "quiz_id": a.quiz_id,
                "quiz_title": a.quiz.title,
                "course_id": a.quiz.lesson.module.course_id,
                "course_title": a.quiz.lesson.module.course.title,
                "score": a.score,
                "passing_score": a.quiz.passing_score,
                "submitted_at": a.submitted_at,
            }
            for a in attempts
        ])
