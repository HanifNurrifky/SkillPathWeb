from rest_framework import serializers

from .models import Choice, Question, Quiz, QuizAttempt


class QuizSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = Quiz
        fields = ["id", "title"]


class ChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ["id", "text"]


class QuestionSerializer(serializers.ModelSerializer):
    choices = ChoiceSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ["id", "text", "choices"]


class QuizDetailSerializer(serializers.ModelSerializer):
    questions = QuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ["id", "title", "passing_score", "questions"]


class SubmittedAnswerSerializer(serializers.Serializer):
    question_id = serializers.IntegerField(min_value=1)
    choice_id = serializers.IntegerField(min_value=1)


class QuizSubmissionSerializer(serializers.Serializer):
    answers = SubmittedAnswerSerializer(many=True, allow_empty=False)


class QuizAttemptSerializer(serializers.ModelSerializer):
    quiz_id = serializers.IntegerField(read_only=True)

    class Meta:
        model = QuizAttempt
        fields = ["id", "quiz_id", "score", "submitted_at"]

class AdminChoiceSerializer(serializers.ModelSerializer):
    class Meta:
        model = Choice
        fields = ["id", "text", "is_correct"]


class AdminQuestionSerializer(serializers.ModelSerializer):
    choices = AdminChoiceSerializer(many=True, read_only=True)

    class Meta:
        model = Question
        fields = ["id", "text", "order", "choices"]


class AdminQuizSerializer(serializers.ModelSerializer):
    passing_score = serializers.IntegerField(
        min_value=0, max_value=100, required=False
    )
    questions = AdminQuestionSerializer(many=True, read_only=True)

    class Meta:
        model = Quiz
        fields = ["id", "title", "passing_score", "questions"]