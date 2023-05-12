from . import models
from rest_framework import serializers

class UserProfileSerializer(serializers.ModelSerializer):
   image = serializers.ImageField(max_length=None, allow_empty_file=False, allow_null=False, use_url=True, required=False)
   username = serializers.CharField(source="user.username")

   class Meta:
      model = models.Profile
      fields = ("user", "image", "online", "username")


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.User
        fields = ("id", "last_login", "username", "date_joined")

class MessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = models.Message
        fields = "__all__"

class ContactSerializer(serializers.ModelSerializer):
    users = UserSerializer(many=True)
    last_message = MessageSerializer()
    uploaded_image = serializers.ImageField(max_length=None, allow_empty_file=True, allow_null=True, use_url=True, required=False)

    class Meta:
        model = models.ChatContact
        fields = ("id", "name", "users", "uploaded_image", "last_message", "image", "created_at")
