from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response

from products_app.models import Product

from .models import Conversation, Message
from .serializers import (
    ConversationDetailSerializer,
    ConversationSerializer,
    MessageSerializer,
)


class IsAdmin(BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and request.user.role == "admin"


def _is_participant(user, conversation):
    return user == conversation.customer or user.role == "admin"


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def start_conversation(request):
    """Customer: open (or reuse) a conversation about a product and send the
    first message. Body: { product_id, message }."""
    user = request.user
    if user.role == "admin":
        return Response(
            {"error": "Admins cannot start product conversations."},
            status=status.HTTP_403_FORBIDDEN,
        )

    product_id = request.data.get("product_id")
    body = (request.data.get("message") or "").strip()
    if not product_id:
        return Response(
            {"error": "product_id is required."}, status=status.HTTP_400_BAD_REQUEST
        )
    if not body:
        return Response(
            {"error": "message is required."}, status=status.HTTP_400_BAD_REQUEST
        )

    try:
        product = Product.objects.get(pk=product_id)
    except Product.DoesNotExist:
        return Response(
            {"error": "Product not found."}, status=status.HTTP_404_NOT_FOUND
        )

    conversation, created = Conversation.objects.get_or_create(
        customer=user,
        product=product,
    )
    if conversation.status == Conversation.Status.CLOSED:
        conversation.status = Conversation.Status.OPEN
        conversation.save(update_fields=["status"])

    Message.objects.create(conversation=conversation, sender=user, body=body)

    serializer = ConversationDetailSerializer(
        conversation, context={"request": request}
    )
    return Response(serializer.data, status=status.HTTP_201_CREATED)


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def my_conversations(request):
    """Authenticated user: admins see all conversations, customers see their own."""
    user = request.user
    if user.role == "admin":
        conversations = Conversation.objects.all()
    else:
        conversations = Conversation.objects.filter(customer=user)

    serializer = ConversationSerializer(
        conversations, many=True, context={"request": request}
    )
    return Response(serializer.data)


@api_view(["GET", "POST", "DELETE"])
@permission_classes([IsAuthenticated])
def conversation_detail(request, conversation_id):
    """Participant or admin: GET messages, POST to send a message, DELETE to remove the conversation."""
    try:
        conversation = Conversation.objects.get(pk=conversation_id)
    except Conversation.DoesNotExist:
        return Response(
            {"error": "Conversation not found."}, status=status.HTTP_404_NOT_FOUND
        )

    if not _is_participant(request.user, conversation):
        return Response(
            {"error": "Not allowed."}, status=status.HTTP_403_FORBIDDEN
        )

    if request.method == "GET":
        serializer = ConversationDetailSerializer(
            conversation, context={"request": request}
        )
        return Response(serializer.data)

    if request.method == "DELETE":
        conversation.delete()
        return Response(
            {"detail": "Conversation deleted."}, status=status.HTTP_204_NO_CONTENT
        )

    # POST — send a message
    body = (request.data.get("body") or request.data.get("message") or "").strip()
    if not body:
        return Response(
            {"error": "Message cannot be empty."}, status=status.HTTP_400_BAD_REQUEST
        )
    message = Message.objects.create(
        conversation=conversation, sender=request.user, body=body
    )
    return Response(MessageSerializer(message).data, status=status.HTTP_201_CREATED)


@api_view(["POST"])
@permission_classes([IsAuthenticated])
def mark_read(request, conversation_id):
    """Participant or admin: mark all incoming messages as read."""
    try:
        conversation = Conversation.objects.get(pk=conversation_id)
    except Conversation.DoesNotExist:
        return Response(
            {"error": "Conversation not found."}, status=status.HTTP_404_NOT_FOUND
        )

    if not _is_participant(request.user, conversation):
        return Response(
            {"error": "Not allowed."}, status=status.HTTP_403_FORBIDDEN
        )

    updated = conversation.messages.exclude(sender=request.user).filter(
        is_read=False
    ).update(is_read=True)
    return Response({"updated": updated})
