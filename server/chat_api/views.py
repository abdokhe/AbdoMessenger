from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken

from rest_framework.decorators import api_view, permission_classes
from rest_framework.request import Request
from rest_framework.response import Response
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.views import APIView

from . import serializers
from . import models

import json

class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)

        # Add custom claims
        token['username'] = user.username
        # ...

        return token

class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer


@api_view(["POST"])
def signupView(request: Request):
    image = request.FILES.get("image") # type: ignore
    serialized_user = serializers.UserSerializer(data=request.data) # type: ignore

    if serialized_user.is_valid():
        user: models.User = serialized_user.save()

        # setting the provided password
        user.is_active = True
        user.set_password(request.data["password"]) # type: ignore
        user.save()

        if (image):
            profile = models.UserProfile.objects.get(user=user)
            profile.image = image # type: ignore
            profile.save()

        refresh = RefreshToken.for_user(user)

        return Response(data={
            "success": True,
            "refresh": str(refresh),
            "access": str(refresh.access_token),
        }, status=status.HTTP_201_CREATED)

    return Response(data={
        "success": False,
        "errors": serialized_user.errors
    }, status=status.HTTP_400_BAD_REQUEST)

@permission_classes([IsAuthenticated])
class ContactList(APIView):
    """
    List all contacts, or create a new contact.
    """
    def get(self, request: Request, format=None):
        contacts = models.ChatContact.objects.filter(members=request.user)
        # print(contacts.first().chatmember_set.all())
        serializer = serializers.ContactSerializer(contacts, many=True,)

        return Response(serializer.data)

    def post(self, request: Request, format=None):
        image = request.FILES.get("image") # type:ignore
        users = json.loads(request.data["users"]) # type:ignore

        contact = models.ChatContact.objects.create(name=request.data["name"], uploaded_image=image) # type:ignore

        for id in users:
            user = models.User.objects.get(id=id)
            
            models.ChatMember.objects.create(user=user, chatcontact=contact)

        # group creator
        admin = models.User.objects.get(id=request.user.id)
        models.ChatMember.objects.create(user=admin, chatcontact=contact, is_admin = True, joined = True)

        contact.save()


        return Response(status=status.HTTP_201_CREATED)

from django.http import Http404
@permission_classes([IsAuthenticated])
class ContactRUD(APIView):
    """
    Retrieve, update or delete a contact instance.
    """
    def get_object(self, pk):
        try:
            return models.ChatContact.objects.get(pk=pk)
        except models.ChatContact.DoesNotExist:
            raise Http404

    def get(self, request, pk, format=None):
        contact = self.get_object(pk)
        serializer = serializers.ContactSerializer(contact)
        return Response(serializer.data)

    def put(self, request, pk, invitation, format=None):
        if invitation == "accept":
            contact = self.get_object(pk)
            member = contact.chatmember_set.get(user=request.user) # type:ignore
            member.joined = True
            member.save()

            return Response(status=status.HTTP_200_OK)

            # for adding a contact
            # contact = self.get_object(pk)
            # serializer = serializers.ContactSerializer(contact, data=request.data)
            
            # if serializer.is_valid():
            #     serializer.save()
            #     return Response(serializer.data)
            # return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
        else:
            contact = self.get_object(pk)

            contact.members.remove(id=request.user.id) # type:ignore

            return Response(status=status.HTTP_200_OK)
            

    def delete(self, request, pk, format=None):
        contact = self.get_object(pk)
        contact.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)

from rest_framework.pagination import PageNumberPagination
@permission_classes([IsAuthenticated])
class MessageList(APIView):
    """
    List all contacts, or create a new contact.
    """
    serializer_class = serializers.MessageSerializer

    def get(self, request, contact_chat, format=None):
        contact = models.ChatContact(id=contact_chat)

        if contact.members.filter(username=request.user.username).first() != None:
            messages = models.Message.objects.filter(chat_contact=contact_chat).order_by("-created_at")
            paginator = PageNumberPagination()
            page = paginator.paginate_queryset(request=request, queryset=messages)
            serializer = serializers.MessageSerializer(page, many=True)

            return paginator.get_paginated_response(serializer.data)
        
        return Response(data={"error": "you can't see theese messages they are not yours!"}, status=status.HTTP_404_NOT_FOUND)

@permission_classes([IsAuthenticated])
class UserExist(APIView):
    def post(self, request: Request, format=None):
        data = request.data
        type = data.get("type") # type:ignore
        query = data.get("query") # type:ignore

        req_user = request.user

        if req_user.username == query or req_user.id == query: return Response({"error": "you can't add your self twice!"}, status=404)

        try:
            if type == "username":
                user = models.User.objects.get(username=query)
                serializer = serializers.UserSerializer(user)

                return Response(serializer.data, status=202) 
            elif type == "id":
                user = models.User.objects.get(id=query)
                serializer = serializers.UserSerializer(user)

                return Response(serializer.data, status=202)
        except:
            return Response({"error": "user not found"}, status=404)


# @permission_classes([IsAuthenticated])
# class ActiveStatus(APIView):
#     def post(self, request: Request, format=None):
#         status = request.data.get("online")
#         print(request.user)
