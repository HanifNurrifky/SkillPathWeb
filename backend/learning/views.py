from django.shortcuts import get_object_or_404
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsStudentRole
from courses.models import Course

from django.db.models import Count, Max, Q

from .models import Enrollment, LessonProgress, QuizAttempt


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
                "description": enrollment.course.description,
                "category": enrollment.course.category,
                "enrolled_at": enrollment.enrolled_at,
                "total_lessons": total,
                "completed_lessons": completed,
                "progress_percent": round(completed * 100 / total, 2) if total else 0,
            })

        return Response(results)


class StudentCourseDetailView(APIView):
    """GET /api/me/courses/<course_id>/ - detail kursus yang diikuti: modul, materi
    beserta status selesai, dan daftar kuis. Hanya untuk peserta yang sudah enroll."""

    permission_classes = [IsAuthenticated, IsStudentRole]

    def get(self, request, course_id):
        enrollment = get_object_or_404(
            Enrollment.objects.select_related("course"),
            user=request.user,
            course_id=course_id,
            status="active",
            course__status=Course.Status.PUBLISHED,
        )
        course = enrollment.course

        completed_ids = set(
            LessonProgress.objects.filter(
                user=request.user,
                is_completed=True,
                lesson__module__course=course,
            ).values_list("lesson_id", flat=True)
        )
        attempt_stats = {
            row["quiz_id"]: row
            for row in QuizAttempt.objects.filter(
                user=request.user, quiz__lesson__module__course=course
            )
            .values("quiz_id")
            .annotate(best=Max("score"), total=Count("id"))
        }

        modules, quizzes, total_lessons = [], [], 0
        for module in course.modules.prefetch_related("lessons__quizzes__questions"):
            lessons = []
            for lesson in module.lessons.all():
                total_lessons += 1
                lessons.append({
                    "id": lesson.id,
                    "title": lesson.title,
                    "is_completed": lesson.id in completed_ids,
                })
                for quiz in sorted(lesson.quizzes.all(), key=lambda q: q.id):
                    stats = attempt_stats.get(quiz.id)
                    quizzes.append({
                        "id": quiz.id,
                        "title": quiz.title,
                        "lesson_id": lesson.id,
                        "lesson_title": lesson.title,
                        "question_count": len(quiz.questions.all()),
                        "passing_score": quiz.passing_score,
                        "best_score": stats["best"] if stats else None,
                        "attempt_count": stats["total"] if stats else 0,
                    })
            modules.append({"id": module.id, "title": module.title, "lessons": lessons})

        completed = len(completed_ids)
        return Response({
            "id": course.id,
            "title": course.title,
            "description": course.description,
            "category": course.category,
            "total_lessons": total_lessons,
            "completed_lessons": completed,
            "progress_percent": round(completed * 100 / total_lessons, 2) if total_lessons else 0,
            "modules": modules,
            "quizzes": quizzes,
        })


class MyQuizAttemptsView(APIView):
    """GET /api/me/attempts/ - semua hasil kuis milik peserta (terbaru dulu)."""

    permission_classes = [IsAuthenticated, IsStudentRole]

    def get(self, request):
        attempts = QuizAttempt.objects.filter(user=request.user).select_related(
            "quiz__lesson__module__course"
        )
        return Response([
            {
                "id": attempt.id,
                "quiz_id": attempt.quiz_id,
                "quiz_title": attempt.quiz.title,
                "course_id": attempt.quiz.lesson.module.course_id,
                "course_title": attempt.quiz.lesson.module.course.title,
                "score": attempt.score,
                "passing_score": attempt.quiz.passing_score,
                "passed": attempt.score >= attempt.quiz.passing_score,
                "submitted_at": attempt.submitted_at,
            }
            for attempt in attempts
        ])
