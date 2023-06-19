from django.urls import path
from . import views

from rest_framework_simplejwt.views import (
    # TokenObtainPairView,
    TokenRefreshView,
)

urlpatterns = [
    path('token/', views.MyTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('signup/', view=views.signupView, name="signup"),
    # path('snippets/', views.SnippetList.as_view()),
    # path('snippets/<int:pk>/', views.SnippetDetail.as_view()),
    path('contacts/', view=views.ContactList.as_view()),
    path('contacts/<int:pk>/<str:invitation>', view=views.ContactRUD.as_view()),
    path('messages/<int:contact_chat>/', view=views.MessageList.as_view()),
    path('user/', view=views.UserExist.as_view()),
]