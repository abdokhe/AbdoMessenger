import { useState } from "react";
import Input from "./ui/Input";
import Button from "./ui/Button";
import Title from "./ui/Title";
import { User, id } from "../types";
import ErrorText from "./ui/ErrorText";
import ImageInput from "./ui/ImageInput";
import SubmitButton from "./ui/SubmitButton";

export default function CreateContact({ access_token }: { access_token: string }) {
  const [open, setOpen] = useState(false);
  const [groupName, setGroupName] = useState("");
  // const [isPrivate, setPrivate] = useState(false);
  const [img, setImg] = useState<File | undefined>(undefined);
  const [members, setMembers] = useState<Map<id, User>>(new Map());
  const [membersError, setMembersError] = useState<undefined | string>(undefined);

  const getUser = async (user: string) => {
    const id = +user;

    const user_req = await fetch("http://127.0.0.1:8000/api/user/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        type: id ? "id" : "username",
        query: id ? id : user
      })
    });

    const user_data: User & { error: string } = await user_req.json();

    if (!user_req.ok) throw new Error(user_data.error);

    return user_data;
  };

  const createContact = async (e: React.FormEvent<HTMLFormElement>) => {
    e.stopPropagation();
    e.preventDefault();

    // name: ""
    if (!groupName) return;
    // users: []
    if (members.size === 0) return setMembersError("you need at least to add one user");
    const users: id[] = [...members].map((m) => m[0]);
    // image: 🩻
    // is img

    const form_data = new FormData();

    form_data.append("name", groupName);
    form_data.append("users", JSON.stringify(users));
    if (img) form_data.append("uploaded_image", img);

    await fetch("http://127.0.0.1:8000/api/contacts/", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${access_token}`
        // "Content-Type": "multipart/form-data",
      },
      body: form_data
    });
  };

  return (
    <>
      {open && (
        <div
          className="absolute top-0 left-0 w-full h-full flex justify-center items-center !text-black bg-[rgba(0,0,0,0.4)]"
          onClick={(e) => e.currentTarget === e.target && setOpen(!open)}
        >
          <form
            // method="POST"
            // action="http://127.0.0.1:8000/api/contacts/"
            onSubmit={createContact}
            className="flex gap-2 flex-col justify-center items-center min-h-max w-3/6 text-center rounded-md shadow-md bg-white px-2 py-4"
          >
            <Title className="!text-black mb-6">Create a new contact</Title>

            <Title className="!text-black !text-xl">group name:</Title>
            <Input
              className="w-full bg-green-500 placeholder:text-white"
              required={true}
              name="name"
              setValue={setGroupName}
              placeHolder={"group name"}
            />
            {/* <div className="inline-flex gap-4">
              <Title className="!text-black !text-xl">group privacy:</Title>
              <input name={isPrivate ? "public" : "private"} value={isPrivate ? "public" : "private"} />
              <Button className="!bg-green-500 px-2 py-1" onClick={() => setPrivate(!isPrivate)}>
                {isPrivate ? "public" : "private"}
              </Button>
            </div> */}
            <Title className="!text-black !text-xl">group users:</Title>
            <Input
              className="w-full bg-green-500 placeholder:text-white"
              placeHolder={"username or user id"}
              autoComplete={"off"}
              onKeyDown={(e) => {
                if (e.key === "Enter" && e.currentTarget.value) {
                  const username = e.currentTarget.value;

                  getUser(username)
                    .then(
                      (user_data) => (
                        setMembers((m) => {
                          m.set(user_data.id, user_data);

                          return new Map(m);
                        }),
                        setMembersError(undefined),
                        setOpen(false)
                      )
                    )
                    .catch((error: Error) => setMembersError(error.message));
                }
              }}
            />
            <ErrorText>{membersError}</ErrorText>
            <ImageInput
              accept="image/jpeg,image/png,image/gif"
              className="text-sm text-white
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-full file:border-0
                            file:text-sm file:font-semibold
                            file:bg-white file:text-green-700
                            hover:file:bg-violet-100"
              setFileImage={setImg}
              name="image"
              // errors={errors.image}
            />
            <ul className="flex flex-row justify-start items-center gap-2 h-10 w-[90%] overflow-y-hidden overflow-x-auto rounded-md bg-green-500 px-2">
              {members.size}
              {[...members].map(([id, user], i) => (
                <li className="h-fit w-fit bg-white px-2 py-1 rounded-xl" key={i}>
                  <Button
                    className="!px-0 !text-black"
                    onClick={() =>
                      setMembers((m) => {
                        m.delete(id);

                        return new Map(m);
                      })
                    }
                  >
                    x
                  </Button>{" "}
                  {user.username}
                </li>
              ))}
            </ul>
            <SubmitButton className="!bg-green-500 px-2 py-2">create</SubmitButton>
          </form>
        </div>
      )}
      <div
        className="min-h-[5rem] rounded-md shadow-md w-full flex flex-row items-center justify-center bg-white px-2 cursor-pointer"
        onClick={() => setOpen(!open)}
      >
        <span className="text-xl font-bold">Add New Contacts</span>
      </div>
    </>
  );
}
