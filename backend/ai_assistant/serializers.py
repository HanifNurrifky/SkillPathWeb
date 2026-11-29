from django.conf import settings
from rest_framework import serializers

from .models import ChatConversation, ChatMessage

HISTORY_ITEM_MAX_CHARS = 4000
HISTORY_MAX_ITEMS = 20


class HistoryItemSerializer(serializers.Serializer):
    role = serializers.ChoiceField(choices=["user", "assistant"])
    content = serializers.CharField(max_length=HISTORY_ITEM_MAX_CHARS)


class ChatRequestSerializer(serializers.Serializer):
    lesson_id = serializers.IntegerField(min_value=1)
    message = serializers.CharField()
    conversation_id = serializers.IntegerField(min_value=1, required=False)
    # Dipakai hanya saat PATHAI_SAVE_HISTORY=0 (frontend membawa konteks sendiri).
    history = HistoryItemSerializer(many=True, required=False)

    def validate_history(self, value):
        if len(value) > HISTORY_MAX_ITEMS:
            raise serializers.ValidationError(
                f"Riwayat maksimal {HISTORY_MAX_ITEMS} pesan."
            )
        return value

    def validate_message(self, value):
        limit = getattr(settings, "PATHAI_MAX_MESSAGE_LENGTH", 1000)
        if len(value) > limit:
            raise serializers.ValidationError(
                f"Pertanyaan maksimal {limit} karakter."
            )
        return value


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ["id", "sender", "content", "created_at"]


class ConversationSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatConversation
        fields = ["id", "lesson", "title", "created_at"]


class ConversationDetailSerializer(ConversationSerializer):
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta(ConversationSerializer.Meta):
        fields = ConversationSerializer.Meta.fields + ["messages"]
