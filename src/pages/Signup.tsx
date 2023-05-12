import { useDispatch, useSelector } from "react-redux";
import Input from "../components/ui/Input";
import PasswordInput from "../components/ui/PasswordInput";
import SubmitButton from "../components/ui/SubmitButton";
import ImageInput from "../components/ui/ImageInput";
import Title from "../components/ui/Title";
import { RootState } from "../redux/store";
import { Link, Navigate } from "react-router-dom";
import { ChangeEvent, FormEvent, useState } from "react";
import { HTTPSTATUS, JWTAPIresponse, JWTDecodedContent } from "../types";
import jwt_decode from "jwt-decode";
import { changeState } from "../redux/AuthSlice";

interface FieldsErrors {
  username: string[];
  email: string[];
  image: string[];
  password: string[];
  secondPassword: string[];
}

export default function SignUp() {
  const authState = useSelector((state: RootState) => state.auth);
  const dispatch = useDispatch();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [img, setImg] = useState<File | undefined>(undefined);
  const [password, setPassword] = useState("");
  const [secondPassword, setSecondPassword] = useState("");

  const [errors, setErrors] = useState<FieldsErrors>({
    username: [],
    email: [],
    image: [],
    password: [],
    secondPassword: []
  });

  // const [usernameErrors, setUsernameErrors] = useState<string[]>([]);
  // const [emailErrors, setEmailErrors] = useState<string[]>([]);
  // const [imgErrors, setImgErrors] = useState<string[]>([]);
  // const [passwordErrors, setPasswordErrors] = useState<string[]>([]);
  // const [secondPasswordErrors, setSecondPasswordErrors] = useState<string[]>([]);

  const onSubmit = async (e: FormEvent) => {
    e.stopPropagation();
    e.preventDefault();

    if (password !== secondPassword) {
      setErrors((Errors) => ({
        ...Errors,
        secondPassword: ["the password doesn't equal to the suplied one"]
      }));

      return;
    }
    setErrors((Errors) => ({
      ...Errors,
      secondPassword: []
    }));

    if (username && password && email) {
      const user_name = username;
      const form_data = new FormData();

      form_data.append("username", username);
      form_data.append("email", email);
      if (img) form_data.append("image", img);
      form_data.append("password", password);

      const req = await fetch("http://127.0.0.1:8000/api/signup/", {
        method: "POST",
        // headers: {
        //     "Content-Type": "multipart/form-data"
        // },
        body: form_data
      });
      const data: JWTAPIresponse = await req.json();
      if (req.status !== HTTPSTATUS.SuccessCreated) {
        // cleaning the previous errors
        for (const key in errors) {
          setErrors((Errors) => {
            const err = { ...Errors };
            err[key as keyof FieldsErrors] = [];
            return err;
          });
        }
        // adding the errors
        for (const key in data.errors) {
          if (key in errors) {
            setErrors((Errors) => {
              const err = { ...Errors };
              err[key as keyof FieldsErrors] = data.errors[key];
              return err;
            });
          }
        }
        return;
      }

      //   if (!data.success) return;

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
    }
  };

  return (
    <>
      {authState.authenticated ? (
        <Navigate to="/" replace />
      ) : (
        <>
          <form
            onSubmit={onSubmit}
            // method="POST"
            // action="http://127.0.0.1:8000/api/signup/"
            className="min-h-[400px] w-[80%] md:w-[50%] lg:w-[30%] flex flex-col gap-4 justify-center items-center p-4 bg-green-500 rounded-lg shadow-md"
          >
            <div className="flex items-end gap-2">
              <Title>SignUp</Title> <span className="text-white"> or </span>{" "}
              <Link className="text-white font-bold" to="/login">
                {" "}
                login
              </Link>
            </div>
            <Input setValue={setUsername} placeHolder={"username"} name="username" errors={errors.username} />
            <Input setValue={setEmail} placeHolder={"email"} name="email" errors={errors.email} />
            <PasswordInput
              setValue={setPassword}
              minValue={8}
              maxValue={30}
              placeHolder={"password"}
              name="password"
              errors={errors.password}
            />
            <PasswordInput
              setValue={setSecondPassword}
              minValue={8}
              maxValue={30}
              placeHolder={"rewrite password here"}
              name="password"
              errors={errors.secondPassword}
            />
            <ImageInput
              accept="image/jpeg,image/png,image/gif"
              className="text-sm text-white
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-full file:border-0
                            file:text-sm file:font-semibold
                            file:bg-white file:text-green-700
                            hover:file:bg-violet-100"
              setFileImage={(e) => setImg(e)}
              name="image"
              errors={errors.image}
            />
            <SubmitButton>Sign Up</SubmitButton>
          </form>
        </>
      )}
    </>
  );
}
