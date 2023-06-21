import { useState, useEffect, LegacyRef, ReactNode, useRef } from "react";

import useMemoryState from "../hooks/useMemoryState";

import TextArea from "../components/ui/TextArea";
import Message from "../components/Message";
import MessageHeader from "../components/MessageHeader";
import Button from "../components/ui/Button";

import { useSelector } from "react-redux";
import { RootState } from "../redux/store";

import { ContactInfo, HTTPSTATUS, event, id, message } from "../types";

export default function Messages({
  sendWSMessage,
  setMessages,
  contactInfo,
  id,
  children,
  joined
}: {
  sendWSMessage: (value: message | event) => void;
  setMessages: React.Dispatch<React.SetStateAction<Map<id, ContactInfo>>>;
  contactInfo: ContactInfo;
  id: number;
  children: ReactNode;
  joined: boolean;
}) {
  const authState = useSelector((state: RootState) => state.auth);
  const [pageNumber, setPageNumber] = useMemoryState<number | null>(`pageNumber${id}`, 1);
  const [loadingMessages, setLoadingMessages] = useState<boolean>(false);
  const messagesList = useRef<HTMLDivElement | undefined>(undefined);

  const scrollToBottom = () => {
    if (!messagesList.current) return;

    messagesList.current.scroll(0, messagesList.current.scrollHeight);
  };

  const onScroll = (e: React.UIEvent<HTMLDivElement, UIEvent>) => {
    if (e.currentTarget.scrollTop > 1 || !pageNumber || loadingMessages) return;

    loadData();
  };

  const sendMessage = () => {
    const text_area = document.querySelector(".text-input") as HTMLTextAreaElement;

    if (text_area.value && text_area.value.length > 0) {
      const message = {
        type: "message",
        id,
        chat_contact: id,
        content: text_area.value,
        sender: authState.user_id as number,
        created_at: new Date()
      };

      setMessages((profiles) => {
        const contactinfo = profiles.get(id) as ContactInfo;
        const messages = contactinfo.messages;

        messages.push(message);
        contactinfo.messages = messages;
        profiles.set(id, contactinfo);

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

    if (data.next && pageNumber) setPageNumber(pageNumber + 1);
    else setPageNumber(null);

    setMessages((profiles) => {
      const contactinfo = profiles.get(id) as ContactInfo;
      const messages = contactinfo.messages;

      messages.push(...data.results);
      contactinfo.messages = messages;
      profiles.set(id, contactinfo);

      return new Map(profiles);
    });

    setLoadingMessages(false);
  };

  const line_height = 30;
  const max_height = 120;

  useEffect(() => {
    scrollToBottom();
  }, [contactInfo.messages.length, contactInfo.isWriting]);

  useEffect(() => {
    const text_area = document.querySelector(".text-input") as HTMLTextAreaElement;
    let is_writing = false;
    let writing_event_timer: number;

    if (pageNumber === 1) loadData().then(scrollToBottom);

    const onKeyPress = (e: KeyboardEvent) => {
      clearTimeout(writing_event_timer);
      if (is_writing === false) {
        // started writing
        is_writing = true;
        sendWSMessage({
          type: "event",
          name: "writing",
          id,
          status: true
        } as unknown as event);
      }
      writing_event_timer = setTimeout(() => {
        // finished writing
        is_writing = false;
        sendWSMessage({
          type: "event",
          name: "writing",
          id,
          status: false
        } as unknown as event);
      }, 1800);

      if (e.key === "Enter" && !e.shiftKey) return sendMessage(), e.stopPropagation(), e.preventDefault();
      const c = (text_area.value.match(/\n/g) || []).length;
      text_area.style.height = `${Math.min(line_height + c * line_height, max_height)}px`;
      text_area.scroll(0, text_area.scrollHeight);
    };

    text_area?.addEventListener("keyup", onKeyPress);

    return () => {
      sendWSMessage({
        type: "event",
        name: "writing",
        id,
        status: false
      } as unknown as event);
      text_area?.removeEventListener("keyup", onKeyPress);
    };
  }, []);

  return (
    <div className="h-full w-full flex flex-col">
      <MessageHeader />
      <div
        ref={messagesList as LegacyRef<HTMLDivElement> | undefined}
        onScroll={onScroll}
        className="flex-1 overflow-x-hidden overflow-y-auto"
      >
        <ul className="h-full w-full flex flex-col items-start gap-2 px-2 py-2">
          {contactInfo.messages
            // @ts-expect-error because you can subtract dates
            .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
            .map((message, i) => (
              <Message message={message} key={i} />
            ))}
          {contactInfo.isWriting && (
            <div className="event-writing rounded-md">
              <div className="ball ball-1 rounded-full"></div>
              <div className="ball ball-2 rounded-full"></div>
              <div className="ball ball-3 rounded-full"></div>
            </div>
          )}
        </ul>
      </div>
      {children}
      {joined && (
        <div className="my-1 h-max w-full flex gap-1 flex-row px-1">
          <TextArea className="py-1 text-input w-full mt-2" max_length={200} />
          <Button className="bg-white !text-black h-full text-sm" onClick={sendMessage}>
            Send
          </Button>
        </div>
      )}
    </div>
  );
}
