import { useEffect, useState } from "react";

import { Navigate } from "react-router-dom";

import ContactsList from "../components/ContactsList";
import Contact from "../components/Contact";
import Button from "../components/ui/Button";
import CreateContact from "../components/CreateContact";

import { useSelector, useDispatch } from "react-redux";
import { RootState } from "../redux/store";

import { ContactInfo, HTTPSTATUS, TContact, event, id, message } from "../types";
import Messages from "../one-use-components/Messages";
import { changeState, initialState } from "../redux/AuthSlice";

export default function Home() {
  const [websocket, setWS] = useState<WebSocket | undefined>(undefined);
  const [messages, setMessages] = useState<Map<id, ContactInfo>>(new Map());
  const [contacts, setContacts] = useState<TContact[]>([]);
  const [currentChatId, setCurrentChatId] = useState<number | undefined>(undefined);
  const authState = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  const connect = () => {
    websocket?.close();

    const ws = new WebSocket(`ws://127.0.0.1:8000/ws/chat/?token=${authState.access_token}`);

    ws.onclose = () => {
      websocket?.close();
    };

    ws.onmessage = (e) => {
      const json_data = JSON.parse(e.data);

      if (json_data["type"] === "message") {
        const message: message = json_data.data;
        const contact_id = message.chat_contact;

        setMessages((contacts_messages) => {
          const contactinfo = contacts_messages.get(contact_id) as ContactInfo;
          const messages = contactinfo.messages;

          // to not have duplicated messages
          if (messages.length === 0) return contacts_messages;

          messages.push(message);
          contactinfo.messages = messages;
          contacts_messages.set(contact_id, contactinfo);

          return new Map(contacts_messages);
        });

        // change last message for contact
        setContacts((contacts) => {
          contacts.map((contact) => {
            if (contact.id === contact_id) contact.last_message = message;
            return contact;
          });

          return [...contacts];
        });
      } else if (json_data["type"] === "event") {
        const contact_id = json_data.room_id;

        setMessages((contacts_messages) => {
          const contactinfo = contacts_messages.get(contact_id) as ContactInfo;

          contactinfo.isWriting = json_data.status as boolean;
          contacts_messages.set(contact_id, contactinfo);

          return new Map(contacts_messages);
        });
        // change last message for contact
        setContacts((contacts) => {
          const contactinfo = messages.get(contact_id) as ContactInfo;

          contacts.map((contact) => {
            if (contact.id === contact_id) {
              if (json_data.status)
                contact.last_message = {
                  content: "writing"
                } as message;
              else contact.last_message = contactinfo.messages[contactinfo.messages.length - 1];
            }
            return contact;
          });

          return [...contacts];
        });
      }
    };

    ws.onopen = () => {
      setWS(ws);
    };
  };

  useEffect(() => {
    if (websocket && websocket.readyState !== websocket.CLOSED) return;

    connect();
    window.addEventListener("online", () => (websocket?.close(), connect()));

    const loadData = async (tries = 0) => {
      if (!authState.access_token) {
        setTimeout(() => loadData(), 5000);
        return;
      }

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

      data.map((contact) => {
        const user = contact.members.filter((member) => member.user === authState.user_id)[0];
        contact.joined = user.joined;
        messages.set(contact.id, { messages: [], isWriting: false });
        return contact;
      });

      setContacts(data);
    };

    loadData();

    return () => websocket && websocket.close();
  }, []);

  if (!authState.authenticated) return <Navigate replace to="/login" />;
  return (
    <div className="h-full w-full flex flex-row gap-2 bg-green-300 shadow-md px-1">
      {/* contacts list */}
      <div className="bg-red-500 flex-1">
        <div className="h-24 bg-white flex justify-between items-center p-3">
          <div className="flex">
            <div className="h-14 min-w-[3.5rem] rounded-full bg-slate-200"></div>
            <span className="w-fit max-h-min m-auto text-xl px-2 bg-slate-200 rounded-sm">{authState.user_name}</span>
          </div>
          <Button
            onClick={() => dispatch(changeState(initialState))}
            className="h-12 px-2 bg-red-500 inline-flex items-center gap-2"
          >
            Log Out{" "}
            <svg xmlns="http://www.w3.org/2000/svg" fill="white" height="1em" viewBox="0 0 512 512">
              <path d="M377.9 105.9L500.7 228.7c7.2 7.2 11.3 17.1 11.3 27.3s-4.1 20.1-11.3 27.3L377.9 406.1c-6.4 6.4-15 9.9-24 9.9c-18.7 0-33.9-15.2-33.9-33.9l0-62.1-128 0c-17.7 0-32-14.3-32-32l0-64c0-17.7 14.3-32 32-32l128 0 0-62.1c0-18.7 15.2-33.9 33.9-33.9c9 0 17.6 3.6 24 9.9zM160 96L96 96c-17.7 0-32 14.3-32 32l0 256c0 17.7 14.3 32 32 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32l-64 0c-53 0-96-43-96-96L0 128C0 75 43 32 96 32l64 0c17.7 0 32 14.3 32 32s-14.3 32-32 32z" />
            </svg>
          </Button>
        </div>
        <ContactsList>
          <CreateContact access_token={authState.access_token as string} />

          {contacts.length === 0 && (
            <div className="h-full w-full flex items-center justify-center">
              <span className="select-none text-3xl text-white">No contacts add contacts.</span>
            </div>
          )}

          {contacts.map((contact, i) => (
            <Contact
              currentChatId={currentChatId}
              setCurrentChatId={setCurrentChatId}
              key={i}
              name={contact.name}
              room_id={contact.id}
              user_id={authState.user_id as number}
              is_connected={true} // TODO: Prob
              last_connected={new Date()}
              last_message={contact.last_message}
              img={"http://127.0.0.1:8000/media/" + (contact.image ? contact.image : "default.jpg")} // TODO: Prob
            />
          ))}
        </ContactsList>
      </div>
      {/* Messages */}
      <div className="bg-red-500 flex-[2_2_0%]">
        {contacts === undefined && (
          <div className="h-full w-full flex items-center justify-center">
            <span className="select-none text-3xl text-white">No contacts selected or empty.</span>
          </div>
        )}
        {contacts.map((contact, i) => {
          if (contact.id === currentChatId)
            return (
              <Messages
                key={i}
                sendWSMessage={(value) => {
                  if (!websocket) return;

                  // change last message for contact
                  if (value.type === "message")
                    setContacts((contacts) => {
                      contacts.map((contact) => {
                        if ((value as message).chat_contact === contact.id) contact.last_message = value as message;

                        return contact;
                      });

                      return [...contacts];
                    });
                  websocket.send(JSON.stringify(value));
                }}
                setMessages={setMessages}
                id={contact.id}
                contactInfo={messages.get(contact.id) as ContactInfo}
                joined={contact.joined}
              >
                {!contact.joined && (
                  <div className="h-10 w-full bg-white flex justify-around items-center py-1">
                    <Button
                      className="!text-green-500 !flex-1"
                      onClick={() => {
                        fetch(`http://127.0.0.1:8000/api/contacts/${contact.id}/accept`, {
                          method: "PUT",
                          headers: {
                            Authorization: `Bearer ${authState.access_token}`
                          }
                        }).then(() => {
                          setContacts((contacts) => {
                            contacts.map((c) => {
                              if (c.id === contact.id) return (c.joined = true), c;
                            });

                            return contacts;
                          });
                        });
                      }}
                    >
                      accept
                    </Button>
                    <div className="h-full w-[2px] bg-gray-400"></div>
                    <Button
                      className="!text-red-500 !flex-1"
                      onClick={() => {
                        fetch(`http://127.0.0.1:8000/api/contacts/${contact.id}/decline`, {
                          method: "PUT",
                          headers: {
                            Authorization: `Bearer ${authState.access_token}`
                          }
                        }).then(() => {
                          setContacts((contacts) => {
                            contacts = contacts.filter((c) => c.id !== contact.id);

                            return contacts;
                          });
                        });
                      }}
                    >
                      decline
                    </Button>
                  </div>
                )}
              </Messages>
            );
        })}
      </div>
    </div>
  );
}
