from django.urls import path

from learning.views import EnrollCourseView

from .views import CourseDetailView, CourseListView

urlpatterns = [
    path("", CourseListView.as_view(), name="course-list"),
    path("<int:pk>/", CourseDetailView.as_view(), name="course-detail"),
    path("<int:course_id>/enroll/", EnrollCourseView.as_view(), name="course-enroll"),
]