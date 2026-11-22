from django.conf import settings
from django.db import models

from courses.models import Lesson


class Enrollment(models.Model):
    """Pendaftaran peserta ke kursus (KF-06)."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="enrollments",
    )
    course = models.ForeignKey(
        "courses.Course",
        on_delete=models.CASCADE,
        related_name="enrollments",
    )
    enrolled_at = models.DateTimeField(auto_now_add=True)
    status = models.CharField(max_length=20, default="active")

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "course"], name="unique_enrollment"
            ),
        ]

    def __str__(self) -> str:
        return f"{self.user} -> {self.course}"


class LessonProgress(models.Model):
    """Status selesai per materi untuk tiap peserta (KF-08, KF-09)."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="lesson_progress",
    )
    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE,
        related_name="progress_records",
    )
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "lesson"], name="unique_lesson_progress"
            ),
        ]

    def __str__(self) -> str:
        return f"{self.user} - {self.lesson} ({'selesai' if self.is_completed else 'belum'})"


class Quiz(models.Model):
    """Kuis yang melekat pada sebuah materi (KF-10)."""

    lesson = models.ForeignKey(
        Lesson,
        on_delete=models.CASCADE,
        related_name="quizzes",
    )
    title = models.CharField(max_length=200)
    passing_score = models.PositiveIntegerField(default=70)

    def __str__(self) -> str:
        return self.title


class Question(models.Model):
    """Soal pilihan ganda (KF-10, KF-18)."""

    quiz = models.ForeignKey(
        Quiz,
        on_delete=models.CASCADE,
        related_name="questions",
    )
    text = models.TextField()
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ["order", "id"]

    def __str__(self) -> str:
        return self.text[:60]


class Choice(models.Model):
    """Pilihan jawaban untuk sebuah soal (KF-10, KF-18)."""

    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        related_name="choices",
    )
    text = models.CharField(max_length=500)
    is_correct = models.BooleanField(default=False)

    def __str__(self) -> str:
        return self.text


class QuizAttempt(models.Model):
    """Satu kali pengerjaan kuis oleh peserta (KF-11)."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="quiz_attempts",
    )
    quiz = models.ForeignKey(
        Quiz,
        on_delete=models.CASCADE,
        related_name="attempts",
    )
    score = models.PositiveIntegerField(default=0)
    submitted_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-submitted_at"]

    def __str__(self) -> str:
        return f"{self.user} - {self.quiz} ({self.score})"


class Answer(models.Model):
    """Jawaban peserta untuk satu soal dalam satu percobaan (KF-11)."""

    attempt = models.ForeignKey(
        QuizAttempt,
        on_delete=models.CASCADE,
        related_name="answers",
    )
    question = models.ForeignKey(
        Question,
        on_delete=models.CASCADE,
        related_name="answers",
    )
    choice = models.ForeignKey(
        Choice,
        on_delete=models.CASCADE,
        related_name="answers",
    )

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["attempt", "question"], name="unique_answer_per_question"
            ),
        ]

    def __str__(self) -> str:
        return f"Attempt {self.attempt_id} - Q{self.question_id}"
