import logging

from rest_framework import status
from rest_framework.generics import ListAPIView, RetrieveAPIView
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsAdminRole

from .fallback import AllProvidersFailed, NoProviderConfigured
from .models import ChatConversation
from .providers.cooldown import DjangoCacheCooldown
from .providers.registry import get_providers
from .serializers import (
    ChatRequestSerializer,
    ConversationDetailSerializer,
    ConversationSerializer,
)
from .services import ChatServiceError, answer_question
from .throttles import PathAIThrottle

logger = logging.getLogger(__name__)


class ChatView(APIView):
    """POST /api/ai/chat/ - tanya PathAI soal materi yang sedang dibuka (KF-12, KF-13)."""

    throttle_classes = [PathAIThrottle]

    def post(self, request):
        serializer = ChatRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        try:
            result = answer_question(
                user=request.user,
                lesson_id=data["lesson_id"],
                message=data["message"],
                conversation_id=data.get("conversation_id"),
                client_history=data.get("history"),
            )
        except ChatServiceError as exc:
            return Response({"detail": exc.detail}, status=exc.status_code)
        except NoProviderConfigured:
            logger.error("PathAI belum dikonfigurasi: tidak ada API key di .env")
            return Response(
                {"detail": "PathAI belum dikonfigurasi. Hubungi admin."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        except AllProvidersFailed as exc:
            logger.error("PathAI: semua provider gagal: %s", exc)
            return Response(
                {
                    "detail": "PathAI sedang sibuk atau kuotanya habis. "
                    "Coba lagi beberapa saat."
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(result)


class ConversationListView(ListAPIView):
    """GET /api/ai/conversations/?lesson_id=<id> - daftar riwayat milik sendiri (KF-17)."""

    serializer_class = ConversationSerializer

    def get_queryset(self):
        qs = ChatConversation.objects.filter(user=self.request.user)
        lesson_id = self.request.query_params.get("lesson_id")
        if lesson_id and lesson_id.isdigit():
            qs = qs.filter(lesson_id=int(lesson_id))
        return qs


class ConversationDetailView(RetrieveAPIView):
    """GET /api/ai/conversations/<id>/ - isi percakapan beserta pesannya (KF-17)."""

    serializer_class = ConversationDetailSerializer

    def get_queryset(self):
        return ChatConversation.objects.filter(user=self.request.user).prefetch_related(
            "messages"
        )


class ProviderStatusView(APIView):
    """GET /api/ai/providers/ - khusus Admin: provider terpasang dan status cooldown.

    Berguna saat uji di Postman untuk memastikan .env terbaca. API key tidak ditampilkan.
    """

    permission_classes = [IsAdminRole]

    def get(self, request):
        cooldown = DjangoCacheCooldown()
        return Response(
            [
                {
                    "priority": i + 1,
                    "provider": p.config.name,
                    "model": p.config.model,
                    "cooling_down": cooldown.is_active(p.key),
                }
                for i, p in enumerate(get_providers())
            ]
        )
