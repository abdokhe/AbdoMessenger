from django.contrib import admin
from . import models

# Register your models here.
admin.site.register(models.Profile)
admin.site.register(models.ChatContact)
admin.site.register(models.ChatMember)
admin.site.register(models.Message)