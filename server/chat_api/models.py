from django.db import models
from django.contrib.auth.models import User
from PIL import Image
import uuid

# Create your models here.
class Profile(models.Model):
    id = models.AutoField(primary_key=True)
    user = models.OneToOneField(User, on_delete=models.CASCADE) # Delete profile when user is deleted
    image = models.ImageField(default='default.jpg', upload_to='profiles_images')
    online = models.BooleanField(default=False)

    def __str__(self):
        return f'{self.user.username} Profile' #show how we want it to be displayed

    # Override the save method of the model
    def save(self, *args, **kwargs):
        super().save()

        img = Image.open(self.image.path) # Open image

        # resize image
        if img.height > 300 or img.width > 300:
            output_size = (300, 300)
            img.thumbnail(output_size) # Resize image
            img.save(self.image.path) # Save it again and override the larger image


class ChatContact(models.Model):
    id = models.AutoField(primary_key=True)
    users = models.ManyToManyField(User)
    created_at = models.DateTimeField(auto_now_add=True)
    name = models.CharField(max_length=150, null=False, blank=False)
    uploaded_image = models.ImageField(upload_to='profiles_images', null=True, blank=True)

    @property
    def image(self):
        if self.uploaded_image:
            return self.uploaded_image.__str__()

        first_user = self.users.first()
        if not first_user:
            return None
        
        profile = Profile.objects.get(user=first_user)
        return profile.image.__str__()

    @property
    def last_message(self):
        last_message = Message.objects.filter(chat_contact=self).order_by("-created_at").first()
        if last_message:
            return last_message
        return None

    def __str__(self) -> str:
        return "Chat Contact {} that has {} user(s)".format(self.id, self.users.all().count())
    
     # Override the save method of the model
    def save(self, *args, **kwargs):
        super().save()

        if self.uploaded_image:
            img = Image.open(self.uploaded_image.path) # Open image

            # resize image
            if img.height > 300 or img.width > 300:
                output_size = (300, 300)
                img.thumbnail(output_size) # Resize image
                img.save(self.uploaded_image.path) # Save it again and override the larger image

class Message(models.Model):
    id = models.AutoField(primary_key=True)
    content = models.CharField(max_length=400, blank=False)
    sender = models.ForeignKey(User, on_delete=models.DO_NOTHING)
    created_at = models.DateTimeField(auto_now_add=True)
    chat_contact = models.ForeignKey(ChatContact, on_delete=models.CASCADE)
