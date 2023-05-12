from django.db import models  
from django.forms import fields  
from .models import Profile  
from django import forms  
  
  
class ProfileForm(forms.ModelForm):  
    class Meta:
        # To specify the model to be used to create form  
        model = Profile
        # It includes all the fields of model  
        fields = '__all__'  