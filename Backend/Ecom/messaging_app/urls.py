from django.urls import path

from . import views

urlpatterns = [
    path("messaging/conversations/", views.my_conversations, name="messaging-conversations"),
    path("messaging/start/", views.start_conversation, name="messaging-start"),
    path(
        "messaging/conversations/<int:conversation_id>/",
        views.conversation_detail,
        name="messaging-conversation-detail",
    ),
    path(
        "messaging/conversations/<int:conversation_id>/read/",
        views.mark_read,
        name="messaging-mark-read",
    ),
]