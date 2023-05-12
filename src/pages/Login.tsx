import { FormEvent, useState } from "react";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import SubmitButton from "../components/ui/SubmitButton";
import Title from "../components/ui/Title";
import { HTTPSTATUS, JWTAPIresponse, JWTDecodedContent } from "../types";
import { useDispatch, useSelector } from "react-redux";
import { changeState } from "../redux/AuthSlice";
import jwt_decode from "jwt-decode";
import { Link, Navigate } from "react-router-dom";
import { RootState } from "../redux/store";
import ErrorText from "../components/ui/ErrorText";

function Login() {
  const dispatch = useDispatch();

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const authState = useSelector((state: RootState) => state.auth);

  const onSubmit = async (e: FormEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (!username || !password) return;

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

    const data: JWTAPIresponse = await req.json();

    if (req.status !== HTTPSTATUS.SuccessOK) {
      data.detail && setError(data.detail);

      return;
    }

    const user_info: JWTDecodedContent = jwt_decode(data.access);

    dispatch(
      changeState({
        authenticated: true,
        user_name,
        user_id: user_info.user_id,
        access_token: data.access,
        refresh_token: data.refresh
      })
    );
  };

  return (
    <>
      {authState.authenticated ? (
        <Navigate to="/" replace />
      ) : (
        <>
          <form
            onSubmit={onSubmit}
            className="min-h-[250px] w-[80%] md:w-[50%] lg:w-[30%] flex flex-col gap-4 justify-center items-center p-4 bg-green-500 rounded-lg shadow-md"
          >
            <div className="flex items-end gap-2">
              <Title>Login</Title> <span className="text-white"> or </span>{" "}
              <Link className="text-white font-bold" to="/signup">
                {" "}
                signup
              </Link>
            </div>
            <Input setValue={setUsername} placeHolder={"username"} name="username" />
            <PasswordInput setValue={setPassword} placeHolder={"password"} name="password" />
            <ErrorText>{error}</ErrorText>
            <SubmitButton>Login</SubmitButton>
          </form>
        </>
      )}
    </>
  );
}

export default Login;
