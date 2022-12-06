from django.db import models
from django.contrib.auth.models import User

class Post(models.Model):
    id = models.AutoField(primary_key=True)
    author = models.ForeignKey(User, on_delete=models.CASCADE, name="author")
    post_data = models.TextField(max_length=300)
    # likes = models.OneToOneRel(User, on_delete=models.DO_NOTHING, name="likes")
    posted_time = models.DateField(auto_now_add=True, auto_created=True)
    post_last_update = models.DateField(auto_now=True)


class Like(models.Model):
    id = models.AutoField(primary_key=True)
    post_id = models.ForeignKey(Post, on_delete=models.CASCADE)
    user_id = models.ForeignKey(User, on_delete=models.CASCADE)