import React, { useEffect, useRef, useState } from "react";
import ContactsList from "../components/ContactsList";
import Contact from "../components/Contact";
import TextArea from "../components/ui/TextArea";
import Message from "../components/Message";
import Button from "../components/ui/Button";
import CreateContact from "../components/CreateContact";

import useMemoryState from "../hooks/useMemoryState";

import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { RootState } from "../redux/store";

interface TContact {
  name: string;
  created_at: Date;
  id: id;
  users: User[];
  last_message: message;
  image: string;
  // username: string;
  // online: boolean;
  // id: number;
  // img_url: string;
  // room_id: number;
}

export default function Home() {
  const [websocket, setWS] = useState<WebSocket | undefined>(undefined);
  const [messages, setMessages] = useState<Map<id, message[]>>(new Map());
  const [profiles, setProfiles] = useState<TContact[]>([]);
  const userState = useSelector((state: RootState) => state.user);

  const connect = (tries = 0) => {
    // /${userState.currentMessagesProfileId}
    const ws = new WebSocket(`ws://127.0.0.1:8000/ws/chat/?token=${authState.access_token}`);

    ws.onclose = () => {
      websocket?.close();
    };

    ws.onmessage = (e) => {
      const json_data = JSON.parse(e.data);
      const message: message = json_data.data;
      const profile_id = message.chat_contact;

      setMessages((profiles) => {
        const messages = profiles.get(profile_id) as message[];

        // to not have duplicated messages
        if (messages.length === 0) return profiles;

        messages.push(message);
        profiles.set(profile_id, messages);

        return new Map(profiles);
      });

      // change last message for contact
      setProfiles((profiles) => {
        profiles.map((profile) => {
          if (profile_id === profile.id) {
            profile.last_message = message;

            return profile;
          }

          return profile;
        });

        return [...profiles];
      });
    };

    ws.onopen = () => {
      setWS(ws);
    };
  };

  useEffect(() => {
    if (websocket && websocket.readyState !== websocket.CLOSED) return;

    window.addEventListener("online", () => connect());

    connect();

    const loadData = async (tries = 0) => {
      const req = await fetch("http://127.0.0.1:8000/api/contacts/", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${authState.access_token}`
        }
      });

      const data: TContact[] = await req.json();
      if (req.status !== HTTPSTATUS.SuccessOK) {
        if (tries < 4) setTimeout(() => loadData(tries++), 5000);
        return;
      }

      data.forEach((contact) => {
        messages.set(contact.id, []);
      });

      setProfiles(data);
    };

    loadData();

    return () => websocket && websocket.close();
  }, []);

  const authState = useSelector((state: RootState) => state.auth);

  if (!authState.authenticated) return <Navigate replace to="/login" />;

  return (
    <div className="h-full w-full flex flex-row gap-2 bg-green-300 shadow-md px-1">
      <div className="bg-red-500 flex-1">
        <ContactsList>
          <CreateContact access_token={authState.access_token as string} />
          {profiles.length === 0 && (
            <div className="h-full w-full flex items-center justify-center">
              <span className="select-none text-3xl text-white">No contacts add contacts.</span>
            </div>
          )}
          {profiles.map((profile, i) => (
            <Contact
              key={i}
              name={profile.users.length === 0 ? profile.users[0].username : profile.name}
              room_id={profile.id}
              user_id={authState.user_id as number}
              is_connected={true} // TODO: Prob
              last_connected={new Date()}
              last_message={profile.last_message}
              img={"http://127.0.0.1:8000/media/" + (profile.image ? profile.image : "default.jpg")} // TODO: Prob
            />
          ))}
        </ContactsList>
      </div>
      <div className="bg-red-500 flex-[2_2_0%]">
        {userState.currentMessagesProfileId === undefined && (
          <div className="h-full w-full flex items-center justify-center">
            <span className="select-none text-3xl text-white">No contacts selected or empty.</span>
          </div>
        )}
        {profiles.map((profile, i) => {
          if (profile.id === userState.currentMessagesProfileId)
            return (
              <Messages
                key={i}
                sendWSMessage={(value) => {
                  if (!websocket) return;

                  // change last message for contact
                  setProfiles((profiles) => {
                    profiles.map((profile) => {
                      if (value.chat_contact === profile.id) {
                        profile.last_message = value;

                        return profile;
                      }

                      return profile;
                    });

                    return [...profiles];
                  });
                  websocket.send(JSON.stringify(value));
                }}
                setMessages={setMessages}
                id={profile.id}
                messages={messages.get(profile.id) as message[]}
              />
            );
        })}
      </div>
    </div>
  );
}

import { HTTPSTATUS, User, id, message } from "../types";
import MessageHeader from "../components/MessageHeader";

function Messages({
  sendWSMessage,
  setMessages,
  messages,
  id
}: {
  sendWSMessage: (value: message) => void;
  setMessages: React.Dispatch<React.SetStateAction<Map<id, message[]>>>;
  messages: message[];
  id: number;
}) {
  const authState = useSelector((state: RootState) => state.auth);
  const [pageNumber, setPageNumber] = useMemoryState<number | null>(`pageNumber${id}`, 1);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);
  const messagesList = useRef<HTMLDivElement | undefined>(undefined);

  const scrollToBottom = () => {
    if (!messagesList.current) return;

    messagesList.current.scroll(0, messagesList.current.scrollHeight * 0.7);
  };

  const onScroll = (e: React.UIEvent<HTMLDivElement, UIEvent>) => {
    if (e.currentTarget.scrollTop > 1 || !pageNumber || loadingMessages) return;

    loadData();
  };

  const sendMessage = () => {
    const text_area = document.querySelector(".text-input") as HTMLTextAreaElement;

    if (text_area.value && text_area.value.length > 3) {
      const message = {
        type: "message",
        id,
        chat_contact: id,
        content: text_area.value,
        sender: authState.user_id as number,
        created_at: new Date()
      };

      setMessages((profiles) => {
        const messages = profiles.get(id) as message[];

        messages.push(message);
        profiles.set(id, messages);

        return new Map(profiles);
      });

      sendWSMessage(message);

      text_area.value = "";
    }
  };

  const loadData = async (tries = 0) => {
    setLoadingMessages(true);

    const req = await fetch(`http://127.0.0.1:8000/api/messages/${id}?page=${pageNumber}`, {
      method: "GET",
      cache: "force-cache",
      headers: {
        Authorization: `Bearer ${authState.access_token}`
      }
    });

    if (req.status !== HTTPSTATUS.SuccessOK) {
      if (tries < 4) setTimeout(() => loadData(tries++), 5000);
      return;
    }

    const data: {
      count: number;
      next: string | null;
      previous: string | null;
      results: message[];
    } = await req.json();

    if (data.next && pageNumber) setPageNumber(pageNumber + 1), console.log("salam");
    else setPageNumber(null);

    setMessages((profiles) => {
      const messages = profiles.get(id) as message[];

      messages.push(...data.results);
      profiles.set(id, messages);

      return new Map(profiles);
    });

    setLoadingMessages(false);
  };

  const line_height = 30;
  const max_height = 120;

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  useEffect(() => {
    if (pageNumber === 1) loadData().then(scrollToBottom);

    const text_area = document.querySelector(".text-input") as HTMLTextAreaElement;

    const onKeyPress = (e: KeyboardEvent) => {
      if (e.key === "Enter" && !e.shiftKey) {
        sendMessage();
        e.stopPropagation();
        e.preventDefault();
      }
      const c = (text_area.value.match(/\n/g) || []).length;
      text_area.style.height = `${Math.min(line_height + c * line_height, max_height)}px`;
      text_area.scroll(0, text_area.scrollHeight);
    };

    text_area?.addEventListener("keyup", onKeyPress);

    return () => {
      text_area?.removeEventListener("keyup", onKeyPress);
    };
  }, []);

  return (
    <div className="h-full w-full flex flex-col">
      <MessageHeader />
      <div ref={messagesList as any} onScroll={onScroll} className="flex-1 overflow-x-hidden overflow-y-auto">
        <ul className="h-full w-full flex flex-col items-start gap-2 px-2 py-2">
          {messages
            // @ts-expect-error because you can subtract dates
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
            .map((message, i) => (
              <Message message={message} key={i} />
            ))}
        </ul>
      </div>
      <div className="my-1 h-max w-full flex gap-1 flex-row px-1">
        <TextArea className="py-1 text-input w-full mt-2" max_length={200} />
        <Button className="bg-white !text-black h-full text-sm" onClick={sendMessage}>
          Send
        </Button>
      </div>
    </div>
  );
}
