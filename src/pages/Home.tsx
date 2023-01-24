import { useEffect, useState } from "react";
import UsersProfilesList from "../components/UsersProfilesList";
import UserProfile from "../components/UserProfile";
import MessagesDisplayer from "../components/MessagesDisplayer";
import TextArea from "../components/TextArea";
import Message from "../components/Message";
import Button from "../components/Button";

import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";
import { RootState } from "../redux/store";
import { v4 as uuidv4 } from "uuid";

export default function Home() {
    const authState = useSelector((state: RootState) => state.auth);

    if (
        !authState.access_token &&
        !authState.user_name &&
        !authState.user_id &&
        !authState.refresh_token
    )
        return <Navigate replace to="/login" />;

    return (
        <div className="h-full w-full flex flex-row gap-2 bg-green-300 shadow-md px-1">
            <HomeUserProfiles />
            <HomeMessages />
        </div>
    );
}

import ProfileData from "./data/profiles.json";
function HomeUserProfiles() {
    return (
        <div className="bg-red-500 flex-1">
            <UsersProfilesList>
                {ProfileData.data.users.length === 0 && (
                    <div className="h-full w-full flex items-center justify-center">
                        <span className="select-none text-3xl text-white">
                            No contacts add contacts.
                        </span>
                    </div>
                )}
                {ProfileData.data.users
                    .sort(function (x, y) {
                        // true values first
                        return x.online === y.online ? 0 : x.online ? -1 : 1;
                        // false values first
                        // return (x === y)? 0 : x? 1 : -1;
                    })
                    .map((user_profile, i) => (
                        <UserProfile
                            key={i}
                            user_name={user_profile.name}
                            room_id={user_profile.room_id}
                            user_id={user_profile.id}
                            is_connected={user_profile.online}
                            last_connected={new Date()}
                            last_message={{
                                room_id: "32N42_234KN23",
                                id: "3KNKJN424",
                                sent_time: new Date(),
                                sender_id: user_profile.id,
                                content: "he hates malak"
                            }}
                            img={user_profile.img_url}
                        />
                    ))}
            </UsersProfilesList>
        </div>
    );
}

import MessagesData from "./data/messages.json";
import { message } from "../types";
import MessageHeader from "../components/MessageHeader";
import useAuthenticateFromMemory from "../hooks/useAuthenticateFromMemory";
function HomeMessages() {
    const userState = useSelector((state: RootState) => state.user);
    const [data, setData] = useState<message[]>([]);

    // FOR SETTing the current user id
    // but using constant better
    // const dispatch = useDispatch();

    // useEffect(() => {
    //     dispatch(
    //         changeState({
    //             currentMessagesProfileId: userState.currentMessagesProfileId,
    //             currentUserId: "K3J2N4KJB234B_23JB42K3B4_23JK423JB4K23JB",
    //             currentUserToken: undefined
    //         })
    //     );
    // }, []);

    const sendMessage = () => {
        const text_area = document.querySelector(".text-input") as HTMLTextAreaElement;
        const text_value = text_area.value;

        if (text_value) {
            text_area.value = "";
            console.log(userState.currentMessagesProfileId);
            setData((data) => [
                ...data,
                {
                    content: text_value,
                    id: uuidv4(),
                    sender_id: "LOCAL_USER_ID",
                    sent_time: new Date(),
                    room_id: userState.currentMessagesProfileId as string
                }
            ]);

            const messageDisplay = document.querySelector(".message-display");

            messageDisplay?.scroll(0, messageDisplay.scrollHeight + 500);
        }
    };

    useEffect(() => {
        const text_area = document.querySelector(".text-input") as HTMLTextAreaElement;
        const onKeyPress = (e: KeyboardEvent) => {
            if (e.key === "Enter" && !e.shiftKey) {
                sendMessage();
                e.stopPropagation();
                e.preventDefault();
            }
        };

        text_area?.addEventListener("keypress", onKeyPress);

        return () => {
            text_area?.removeEventListener("keypress", onKeyPress);
        };
    }, [data, userState]);

    return (
        <div className="bg-red-500 flex-[2_2_0%]">
            {userState.currentMessagesProfileId === undefined ? (
                <div className="h-full w-full flex items-center justify-center">
                    <span className="select-none text-3xl text-white">
                        No contacts selected or empty.
                    </span>
                </div>
            ) : (
                <div className="h-full w-full flex flex-col">
                    <MessageHeader />
                    <MessagesDisplayer>
                        {[
                            ...MessagesData.data.filter(
                                (message) => message.room_id === userState.currentMessagesProfileId
                            ),
                            ...data.filter(
                                (message) => message.room_id === userState.currentMessagesProfileId
                            )
                        ].map((message) => (
                            <>
                                <Message
                                    message={{
                                        ...message,
                                        sender_id: message.sender_id,
                                        content: message.content,
                                        sent_time: new Date()
                                    }}
                                />
                            </>
                        ))}
                    </MessagesDisplayer>
                    <div className="w-full flex gap-1 flex-row px-1">
                        <TextArea className="text-input w-full mt-2" max_length={200} />
                        <Button
                            className="bg-white !text-black h-[60px] text-sm"
                            onClick={sendMessage}
                        >
                            Send
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}
