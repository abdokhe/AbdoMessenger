import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { message } from "../types";
import "./ui/index.css";

interface MessageProps {
  message: message;
}

export default function Message({ message }: MessageProps) {
  const { user_id } = useSelector((state: RootState) => state.auth);

  return (
    <div className={`max-h-[10rem] w-full flex flex-col ${user_id === message.sender ? "right" : "left"}`}>
      <div className="message h-fit w-fit max-w-[50%] bg-white px-3 py-2 rounded-md shadow-md">{message.content}</div>
      <div>
        <span className="select-none">
          {new Date(message.created_at).toLocaleDateString()} {new Date(message.created_at).toLocaleTimeString()}
        </span>
      </div>
    </div>
  );
}
