from django.urls import path

from .admin_quiz_views import (
    AdminChoiceViewSet,
    AdminQuestionViewSet,
    AdminQuizViewSet,
)

edit_actions = {"patch": "partial_update", "delete": "destroy"}

urlpatterns = [
    path(
        "lessons/<int:lesson_id>/quizzes/",
        AdminQuizViewSet.as_view({"get": "list", "post": "create"}),
    ),
    path(
        "lessons/<int:lesson_id>/quizzes/<int:pk>/",
        AdminQuizViewSet.as_view(edit_actions),
    ),
    path(
        "quizzes/<int:quiz_id>/questions/",
        AdminQuestionViewSet.as_view({"post": "create"}),
    ),
    path(
        "quizzes/<int:quiz_id>/questions/<int:pk>/",
        AdminQuestionViewSet.as_view(edit_actions),
    ),
    path(
        "questions/<int:question_id>/choices/",
        AdminChoiceViewSet.as_view({"post": "create"}),
    ),
    path(
        "questions/<int:question_id>/choices/<int:pk>/",
        AdminChoiceViewSet.as_view(edit_actions),
    ),
]