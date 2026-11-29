from django.urls import path

from .views import (
    ChatView,
    ConversationDetailView,
    ConversationListView,
    ProviderStatusView,
)

urlpatterns = [
    path("chat/", ChatView.as_view(), name="ai-chat"),
    path("conversations/", ConversationListView.as_view(), name="ai-conversations"),
    path(
        "conversations/<int:pk>/",
        ConversationDetailView.as_view(),
        name="ai-conversation-detail",
    ),
    path("providers/", ProviderStatusView.as_view(), name="ai-providers"),
]
