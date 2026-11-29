from django.urls import path

from learning.views import EnrollCourseView

from .views import CourseDetailView, CourseListView

from courses.views import LessonCompletionView, LessonDetailView
from learning.views import MyEnrollmentsView

urlpatterns = [
    path("", CourseListView.as_view(), name="course-list"),
    path("<int:pk>/", CourseDetailView.as_view(), name="course-detail"),
    path("<int:course_id>/enroll/", EnrollCourseView.as_view(), name="course-enroll"),
    path("api/lessons/<int:pk>/completion/", LessonCompletionView.as_view(), name="lesson-completion"),
    path("api/me/enrollments/", MyEnrollmentsView.as_view(), name="my-enrollments"),
]