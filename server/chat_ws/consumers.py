import json

from chat_api import models
from chat_api import serializers

from channels.generic.websocket import AsyncWebsocketConsumer
from asgiref.sync import sync_to_async


class ChatConsumer(AsyncWebsocketConsumer):
    service_group_name = "chat_service"
    
    async def connect(self):
        # Join room group
        await self.channel_layer.group_add(self.service_group_name, self.channel_name) # type:ignore

        await self.accept()

    async def disconnect(self, close_code):
        # Leave room group
        await self.channel_layer.group_discard(self.service_group_name, self.channel_name) # type:ignore

    # Receive message from WebSocket
    async def receive(self, text_data):
        # Join room group
        # await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        json_data = json.loads(text_data)
        type = json_data["type"]
        
        if type == "message":
            message = json_data["content"]
            # get the chat room instance
            contact_instance = await sync_to_async(models.ChatContact.objects.get)(id=json_data["id"])
            
            # save the message in the db
            message: models.Message = await sync_to_async(models.Message.objects.create)(chat_contact=contact_instance, content=message, sender=self.scope["user"])
            
            # no don't resend it back
            # await self.send(text_data=json.dumps({"message": message}))
            # Send message to room group
            
            await self.channel_layer.group_send( # type:ignore
                self.service_group_name, {"type": "messaging_service", "message_id": message.id, "sender_id": self.scope["user"].id, "room_id": json_data["id"]}
            )
        elif type == "event":
            await self.channel_layer.group_send( # type:ignore
                self.service_group_name, {"type": "events_service", "name": json_data["name"], "status": json_data["status"], "sender_id": self.scope["user"].id, "room_id": json_data["id"]}
            )


    # Receive message from room group
    async def messaging_service(self, event):
        ws_user = self.scope["user"]
        is_sender = ws_user.id == event["sender_id"]

        if is_sender: return

        # get the chat room instance
        contact_instance: models.ChatContact = await sync_to_async(models.ChatContact.objects.get)(id=event["room_id"])
        user = await sync_to_async(contact_instance.members.filter)(id=ws_user.id)
        user_exist_in_contact = await sync_to_async(user.exists)()

        if not user_exist_in_contact: return

        message: models.Message = await sync_to_async(models.Message.objects.get)(id=event["message_id"])
        serializer = serializers.MessageSerializer(message)
        
        # Send message to WebSocket
        await self.send(text_data=json.dumps({"type": "message", "data": serializer.data}))
    
    # Receive event from room group
    async def events_service(self, event):
        ws_user = self.scope["user"]
        is_sender = ws_user.id == event["sender_id"]

        if is_sender: return

        # get the chat room instance
        contact_instance: models.ChatContact = await sync_to_async(models.ChatContact.objects.get)(id=event["room_id"])
        user = await sync_to_async(contact_instance.members.filter)(id=ws_user.id)
        user_exist_in_contact = await sync_to_async(user.exists)()

        if not user_exist_in_contact: return

        # if event["name"] == "writing":
        #     if event["status"]:
        #         pass
        #     else:
        #         pass
        
        # Send message to WebSocket
        await self.send(text_data=json.dumps({"type": "event", "name": event["name"], "status": event["status"], "room_id": event["room_id"] }))