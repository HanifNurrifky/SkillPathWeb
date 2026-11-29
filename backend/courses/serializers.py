from rest_framework import serializers

from .models import Course, Lesson, Module

from learning.serializers import QuizSummarySerializer


class CourseListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ["id", "title", "description"]

class LessonSummarySerializer(serializers.ModelSerializer):
    quizzes = QuizSummarySerializer(many=True, read_only=True)

    class Meta:
        model = Lesson
        fields = ["id", "title", "quizzes"]


class ModuleSerializer(serializers.ModelSerializer):
    lessons = LessonSummarySerializer(many=True, read_only=True)

    class Meta:
        model = Module
        fields = ["id", "title", "lessons"]


class CourseDetailSerializer(serializers.ModelSerializer):
    modules = ModuleSerializer(many=True, read_only=True)

    class Meta:
        model = Course
        fields = ["id", "title", "description", "modules"]

class LessonDetailSerializer(serializers.ModelSerializer):
    quizzes = QuizSummarySerializer(many=True, read_only=True)

    class Meta:
        model = Lesson
        fields = ["id", "title", "content", "quizzes"]

class AdminCourseSerializer(serializers.ModelSerializer):
    class Meta:
        model = Course
        fields = ["id", "title", "description", "status"]

class AdminLessonSerializer(serializers.ModelSerializer):
    class Meta:
        model = Lesson
        fields = ["id", "title", "content", "order"]


class AdminModuleSerializer(serializers.ModelSerializer):
    lessons = AdminLessonSerializer(many=True, read_only=True)

    class Meta:
        model = Module
        fields = ["id", "title", "order", "lessons"]


class AdminCourseDetailSerializer(AdminCourseSerializer):
    modules = AdminModuleSerializer(many=True, read_only=True)

    class Meta(AdminCourseSerializer.Meta):
        fields = ["id", "title", "description", "status", "modules"]