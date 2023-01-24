import Input from "../components/Input";
import PasswordInput from "../components/PasswordInput";
import SubmitButton from "../components/SubmitButton";
import Title from "../components/Title";

export default function SignUp() {
    return (
        <form className="h-[300px] w-[80%] md:w-[50%] lg:w-[30%] flex flex-col gap-4 justify-center items-center p-4 bg-green-500 rounded-lg shadow-md">
            <Title>SignUp Page</Title>
            <Input placeHolder={"username"} name="username" />
            <Input placeHolder={"email"} name="email" />
            <PasswordInput placeHolder={"password"} name="password" />
            <SubmitButton>Sign Up</SubmitButton>
        </form>
    );
}
