"""Logika bisnis PathAI: cek akses materi, rakit prompt, panggil AI, simpan riwayat.

View hanya memanggil `answer_question`; semua keputusan ada di sini.
"""
from __future__ import annotations

from django.conf import settings
from django.db import transaction

from courses.models import Course, Lesson
from learning.models import Enrollment

from .fallback import chat_with_fallback
from .models import ChatConversation, ChatMessage
from .prompts import build_messages
from .providers.registry import get_providers

TITLE_MAX = 60


class ChatServiceError(Exception):
    """Error yang dipetakan langsung ke respons HTTP oleh view."""

    status_code = 400

    def __init__(self, detail: str):
        super().__init__(detail)
        self.detail = detail


class LessonNotAccessible(ChatServiceError):
    status_code = 404

    def __init__(self):
        super().__init__("Materi tidak ditemukan atau belum bisa kamu akses.")


class ConversationNotFound(ChatServiceError):
    status_code = 404

    def __init__(self):
        super().__init__("Percakapan tidak ditemukan.")


def get_accessible_lesson(user, lesson_id: int) -> Lesson:
    """Admin boleh semua materi. Peserta hanya materi dari kursus terbit
    yang sudah ia ikuti (Enrollment). Selain itu 404 agar ID tidak bocor."""
    try:
        lesson = Lesson.objects.select_related("module__course").get(pk=lesson_id)
    except Lesson.DoesNotExist:
        raise LessonNotAccessible()

    if user.is_admin_role:
        return lesson

    course = lesson.module.course
    if course.status != Course.Status.PUBLISHED:
        raise LessonNotAccessible()
    if not Enrollment.objects.filter(user=user, course=course).exists():
        raise LessonNotAccessible()
    return lesson


def _history_from_db(conversation: ChatConversation) -> list[dict]:
    limit = getattr(settings, "PATHAI_HISTORY_LIMIT", 8)
    rows = list(conversation.messages.order_by("-created_at", "-id")[:limit])
    rows.reverse()
    return [
        {
            "role": "user" if m.sender == ChatMessage.Sender.USER else "assistant",
            "content": m.content,
        }
        for m in rows
    ]


def _get_conversation(user, lesson: Lesson, conversation_id):
    if conversation_id is None:
        return None
    try:
        conversation = ChatConversation.objects.get(pk=conversation_id, user=user)
    except ChatConversation.DoesNotExist:
        raise ConversationNotFound()
    if conversation.lesson_id not in (None, lesson.id):
        raise ChatServiceError("Percakapan ini milik materi lain.")
    return conversation


def answer_question(
    *,
    user,
    lesson_id: int,
    message: str,
    conversation_id: int | None = None,
    client_history: list[dict] | None = None,
) -> dict:
    lesson = get_accessible_lesson(user, lesson_id)
    save_history = getattr(settings, "PATHAI_SAVE_HISTORY", False)

    conversation = None
    if save_history:
        conversation = _get_conversation(user, lesson, conversation_id)
        history = _history_from_db(conversation) if conversation else []
    else:
        # Mode tanpa simpan: konteks dikirim frontend, tidak ada yang disimpan.
        history = client_history or []

    messages = build_messages(lesson, history, message)
    result = chat_with_fallback(
        messages,
        get_providers(),
        max_tokens=getattr(settings, "PATHAI_MAX_TOKENS", 700),
        temperature=getattr(settings, "PATHAI_TEMPERATURE", 0.3),
    )

    if save_history:
        with transaction.atomic():
            if conversation is None:
                conversation = ChatConversation.objects.create(
                    user=user, lesson=lesson, title=message[:TITLE_MAX]
                )
            ChatMessage.objects.create(
                conversation=conversation,
                sender=ChatMessage.Sender.USER,
                content=message,
            )
            ChatMessage.objects.create(
                conversation=conversation,
                sender=ChatMessage.Sender.AI,
                content=result.text,
                provider=result.provider,
                model=result.model,
            )

    return {
        "answer": result.text,
        "provider": result.provider,
        "model": result.model,
        "conversation_id": conversation.id if conversation else None,
    }
