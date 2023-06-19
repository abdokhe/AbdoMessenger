from . import models
from rest_framework import serializers

class UserProfileSerializer(serializers.ModelSerializer):
   image = serializers.ImageField(max_length=None, allow_empty_file=False, allow_null=False, use_url=True, required=False)
   username = serializers.CharField(source="user.username")

   class Meta:
      model = models.UserProfile
      fields = ("user", "image", "online", "username")


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.User
        fields = ("id", "last_login", "username", "date_joined")

class ChatMemberSerializer(serializers.ModelSerializer):
    # last_login = serializers.DateTimeField(source="user.last_login")
    username = serializers.CharField(source="user.username")
    date_joined = serializers.DateTimeField(source="user.date_joined")
    class Meta:
        model = models.ChatMember
        fields = ("id", "username", "user", "joined", "joined_at", "is_admin", "date_joined")
        extra_kwargs = {
          'joined': {'required': True, 'allow_null': False},
          'is_admin': {'required': True, 'allow_null': False},
        }

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Message
        fields = "__all__"

class ContactSerializer(serializers.ModelSerializer):
    members = ChatMemberSerializer(many=True, source="chatmember_set")
    last_message = MessageSerializer()
    uploaded_image = serializers.ImageField(max_length=None, allow_empty_file=True, allow_null=True, use_url=True, required=False)

    class Meta:
        model = models.ChatContact
        fields = ("id", "name", "members", "uploaded_image", "last_message", "image", "created_at")
