from django.contrib import admin
from . import models

# Register your models here.
admin.site.register(models.UserProfile)
admin.site.register(models.ChatContact)
admin.site.register(models.ChatMember)
admin.site.register(models.Message)
