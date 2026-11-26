from django.contrib import admin
from django.urls import include, path

from courses.views import LessonCompletionView, LessonDetailView
from learning.views import MyEnrollmentsView

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/auth/", include("accounts.urls")),
    path("api/courses/", include("courses.urls")),
    path("api/lessons/<int:pk>/", LessonDetailView.as_view(), name="lesson-detail"),
    path("api/lessons/<int:pk>/completion/", LessonCompletionView.as_view(), name="lesson-completion"),
    path("api/me/enrollments/", MyEnrollmentsView.as_view(), name="my-enrollments"),
]