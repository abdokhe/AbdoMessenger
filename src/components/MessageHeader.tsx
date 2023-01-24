import { useSelector } from "react-redux";
import { RootState } from "../redux/store";
import { useEffect, useState } from "react";

interface userProfile {
    name: string;
    online: boolean;
    id: string;
    img_url: string;
    room_id: string;
}

import ProfileData from "../pages/data/profiles.json";
export default function MessageHeader() {
    const userState = useSelector((state: RootState) => state.user);
    const [currentUser, setCurrentUser] = useState<userProfile | undefined>(undefined);

    useEffect(() => {
        const data = ProfileData.data.users;
        setCurrentUser(
            data.filter(
                (userProfile) => userProfile.room_id === userState.currentMessagesProfileId
            )[0]
        );
    }, [userState]);

    return (
        <>
            {currentUser && (
                <div className="w-full h-16 shadow-md bg-white flex flex-row rounded-sm items-center py-3 px-2">
                    <div className="h-12 w-12 rounded-full border-slate-500 border-2 overflow-hidden">
                        <img
                            className="h-full w-full object-cover"
                            src={currentUser.img_url}
                            alt="profile pic"
                        />
                    </div>
                    <span className="mx-2 text-xl">{currentUser.name}</span>
                    {!currentUser.online && (
                        <span className="mx-1">{new Date().toLocaleTimeString()}</span>
                    )}
                    <span className="ml-auto mr-1">
                        <div
                            className={`h-3 w-3 rounded-full ${
                                currentUser.online ? "bg-green-500" : "bg-red-500"
                            }`}
                        ></div>
                    </span>
                </div>
            )}
        </>
    );
}
