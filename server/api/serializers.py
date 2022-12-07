from . import models
from rest_framework.serializers import ModelSerializer

class PostSerializer(ModelSerializer):
    class Meta:
        model = models.Post
        fields = ["id", "author", "post_data", "posted_time", "post_last_update"]


class LikeSerializer(ModelSerializer):
    class Meta:
        model = models.Like
        fields = ["id", "post_id", "user_id"]