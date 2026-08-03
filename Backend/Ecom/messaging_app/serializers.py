from rest_framework import serializers

from .models import Conversation, Message


class MessageSerializer(serializers.ModelSerializer):
    sender_name = serializers.CharField(source="sender.username", read_only=True)
    sender_role = serializers.CharField(source="sender.role", read_only=True)

    class Meta:
        model = Message
        fields = [
            "id",
            "sender",
            "sender_name",
            "sender_role",
            "body",
            "is_read",
            "created_at",
        ]
        read_only_fields = ["sender", "is_read", "created_at"]


class ConversationSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.username", read_only=True)
    customer_email = serializers.EmailField(source="customer.email", read_only=True)
    product_id = serializers.IntegerField(source="product.id", read_only=True)
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_price = serializers.DecimalField(
        source="product.price", max_digits=10, decimal_places=2, read_only=True
    )
    product_image = serializers.ImageField(source="product.image", read_only=True)
    last_message = serializers.SerializerMethodField()
    unread_count = serializers.SerializerMethodField()

    class Meta:
        model = Conversation
        fields = [
            "id",
            "customer",
            "customer_name",
            "customer_email",
            "product_id",
            "product_name",
            "product_price",
            "product_image",
            "status",
            "last_message",
            "unread_count",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields

    def get_last_message(self, obj):
        last = obj.messages.last()
        if not last:
            return None
        return {
            "body": last.body,
            "sender_role": last.sender.role,
            "created_at": last.created_at.isoformat(),
        }

    def get_unread_count(self, obj):
        user = self.context.get("request").user
        if not user or not user.is_authenticated:
            return 0
        return obj.messages.exclude(sender=user).filter(is_read=False).count()


class ConversationDetailSerializer(serializers.ModelSerializer):
    customer_name = serializers.CharField(source="customer.username", read_only=True)
    product_id = serializers.IntegerField(source="product.id", read_only=True)
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_price = serializers.DecimalField(
        source="product.price", max_digits=10, decimal_places=2, read_only=True
    )
    product_image = serializers.ImageField(source="product.image", read_only=True)
    messages = MessageSerializer(many=True, read_only=True)

    class Meta:
        model = Conversation
        fields = [
            "id",
            "customer_name",
            "product_id",
            "product_name",
            "product_price",
            "product_image",
            "status",
            "messages",
            "created_at",
            "updated_at",
        ]
        read_only_fields = fields
