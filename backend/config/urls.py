from django.contrib import admin
from django.urls import include, path

from courses.views import (LessonCompletionView, LessonDetailView, 
                           AdminCourseListView, AdminCourseDetailView,
                           AdminModuleViewSet, AdminLessonViewSet)

from learning.views import MyEnrollmentsView, MyQuizAttemptsView, StudentCourseDetailView
from learning.quiz_views import QuizAttemptsView, QuizDetailView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/ai/", include("ai_assistant.urls")),
    path("api/courses/", include("courses.urls")),
    path("api/lessons/<int:pk>/", LessonDetailView.as_view(), name="lesson-detail"),
    path("api/lessons/<int:pk>/completion/", LessonCompletionView.as_view(), name="lesson-completion"),
    path("api/me/enrollments/", MyEnrollmentsView.as_view(), name="my-enrollments"),
    path("api/me/courses/<int:course_id>/", StudentCourseDetailView.as_view(), name="my-course-detail"),
    path("api/me/attempts/", MyQuizAttemptsView.as_view(), name="my-attempts"),
    path("api/quizzes/<int:pk>/", QuizDetailView.as_view(), name="quiz-detail"),
    path("api/quizzes/<int:pk>/attempts/", QuizAttemptsView.as_view(), name="quiz-attempts"),
    path("api/admin/courses/", AdminCourseListView.as_view(), name="admin-course-list"),
    path("api/admin/courses/<int:pk>/", AdminCourseDetailView.as_view(), name="admin-course-detail"),
    path("api/admin/courses/<int:course_id>/modules/", AdminModuleViewSet.as_view({"post": "create"})),
    path("api/admin/courses/<int:course_id>/modules/<int:pk>/", AdminModuleViewSet.as_view({"patch": "partial_update"})),
    path("api/admin/modules/<int:module_id>/lessons/", AdminLessonViewSet.as_view({"post": "create"})),
    path("api/admin/modules/<int:module_id>/lessons/<int:pk>/", AdminLessonViewSet.as_view({"patch": "partial_update"})),
    path("api/admin/", include("learning.admin_quiz_urls")),
]