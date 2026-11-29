from django.conf import settings
from django.db import models


class ChatConversation(models.Model):
    """Satu sesi percakapan dengan PathAI (KF-12, KF-17)."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="chat_conversations",
    )
    lesson = models.ForeignKey(
        "courses.Lesson",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="chat_conversations",
    )
    title = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title or f"Percakapan {self.pk}"


class ChatMessage(models.Model):
    """Satu pesan dalam percakapan. Sender: user atau ai (KF-13, KF-15)."""

    class Sender(models.TextChoices):
        USER = "user", "Pengguna"
        AI = "ai", "PathAI"

    conversation = models.ForeignKey(
        ChatConversation,
        on_delete=models.CASCADE,
        related_name="messages",
    )
    sender = models.CharField(max_length=10, choices=Sender.choices)
    content = models.TextField()
    # Diisi hanya untuk pesan AI: provider/model yang benar-benar menjawab.
    provider = models.CharField(max_length=50, blank=True)
    model = models.CharField(max_length=100, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["created_at", "id"]

    def __str__(self) -> str:
        return f"{self.get_sender_display()}: {self.content[:50]}"
