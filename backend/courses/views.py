from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.permissions import AllowAny

from .models import Course
from .serializers import CourseDetailSerializer, CourseListSerializer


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