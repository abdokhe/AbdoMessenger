import { FormEvent, useState } from "react";
import Input from "../components/Input";
import PasswordInput from "../components/PasswordInput";
import SubmitButton from "../components/SubmitButton";
import Title from "../components/Title";
import { HTTPSTATUS, JWTDecodedContent } from "../types";
import { useDispatch } from "react-redux";
import { changeState } from "../redux/AuthSlice";
import jwt_decode from "jwt-decode";
import { useNavigate } from "react-router-dom";

function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const onSubmit = async (e: FormEvent) => {
        e.stopPropagation();
        e.preventDefault();

        if (username && password) {
            const user_name = username;
            const req = await fetch("http://127.0.0.1:8000/api/token/", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    username,
                    password
                })
            });

            interface JWTAPIresponse {
                access: string;
                refresh: string;
            }
            const data: JWTAPIresponse = await req.json();
            if (req.status === HTTPSTATUS.SuccessOK) {
                const user_info: JWTDecodedContent = jwt_decode(data.access);

                dispatch(
                    changeState({
                        user_name,
                        user_id: user_info.user_id,
                        access_token: data.access,
                        refresh_token: data.refresh
                    })
                );

                navigate("/");
            }
        }
    };
    return (
        <form
            onSubmit={onSubmit}
            className="h-[250px] w-[80%] md:w-[50%] lg:w-[30%] flex flex-col gap-4 justify-center items-center p-4 bg-green-500 rounded-lg shadow-md"
        >
            <Title>Login Page</Title>
            <Input setValue={setUsername} placeHolder={"username"} name="username" />
            <PasswordInput setValue={setPassword} placeHolder={"password"} name="password" />
            <SubmitButton>Login</SubmitButton>
        </form>
    );
}

export default Login;
