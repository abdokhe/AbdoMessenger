import { message } from "../types";
import "./index.css";

interface MessageProps {
    message: message;
}

export default function Message({ message }: MessageProps) {
    const CURRENT_USER_ID = "K3J2N4KJB234B_23JB42K3B4_23JK423JB4K23JB";
    return (
        <div
            className={`max-h-[10rem] w-full flex flex-col ${
                CURRENT_USER_ID === message.sender_id ? "right" : "left"
            }`}
        >
            <div className="message h-fit w-fit max-w-[50%] bg-white px-3 py-2 rounded-md shadow-md">
                {message.content}
            </div>
            <div>
                <span className="select-none">
                    {message.sent_time.toLocaleDateString()}{" "}
                    {message.sent_time.toLocaleTimeString()}
                </span>
            </div>
        </div>
    );
}
