import { ReactNode } from "react";

interface MessagesDisplayerProps {
    children: ReactNode;
}

export default function MessagesDisplayer({ children }: MessagesDisplayerProps) {
    return (
        <div className="message-display flex-1 overflow-x-hidden overflow-y-auto py-2">
            <ul className="h-full w-full flex flex-col items-start gap-2 px-2">{children}</ul>
        </div>
    );
}
