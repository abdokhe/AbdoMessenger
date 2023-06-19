import { id, message } from "../types";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";

interface ContactProps {
  currentChatId: number | undefined;
  setCurrentChatId: React.Dispatch<React.SetStateAction<number | undefined>>;
  img: string;
  is_connected?: boolean;
  last_connected?: Date;
  user_id: id;
  room_id: id;
  name: string;
  last_message?: message;
}

export default function Contact({
  currentChatId,
  setCurrentChatId,
  img,
  is_connected,
  last_connected,
  user_id,
  room_id,
  last_message,
  name
}: ContactProps) {
  const [isSelected, setSelected] = useState(false);

  useEffect(() => {
    if (currentChatId === room_id) {
      setSelected(true);
    } else {
      setSelected(false);
    }
  }, [currentChatId, room_id]);

  return (
    <Link
      to={`/chats/${room_id}`}
      onClick={() => {
        setCurrentChatId(room_id);
      }}
    >
      <div
        className={`min-h-[5rem] rounded-sm shadow-md w-full flex flex-row items-center bg-white px-2 ${
          isSelected && "opacity-75"
        }`}
      >
        <div className="h-12 w-12 rounded-full border-slate-500 border-2 overflow-hidden">
          <img className="h-full w-full object-cover" src={img} alt="profile pic" />
        </div>
        <span className="mx-2 text-xl">{name}</span>
        {!is_connected && <span className="mx-1">{last_connected?.toLocaleTimeString()}</span>}
        {last_message && (
          <span className="text-sm">
            {/*// TODO: look here */}
            {last_message.sender === user_id ? "you" : "other"}: <span className="text-xs">{last_message.content}</span>
          </span>
        )}
        <span className="ml-auto mr-1">
          <div className={`h-3 w-3 rounded-full ${is_connected ? "bg-green-500" : "bg-red-500"}`}></div>
        </span>
      </div>
    </Link>
  );
}
