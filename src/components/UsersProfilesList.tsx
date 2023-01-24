import { ReactNode } from "react";

export default function UsersProfilesList({ children }: { children: ReactNode }) {
    return (
        <ul className="h-[100%] w-[100%] flex flex-col overflow-x-hidden overflow-y-auto px-2 py-1 gap-2">
            {children}
        </ul>
    );
}
