import Button from "./Button";
import TextArea from "./TextArea";

export default function NewPost() {
    return (
        <div className="w-full h-[160px] bg-green-200 rounded-2xl flex flex-col justify-start items-center px-2 py-4">
            <TextArea className={"min-h-[80px] shadow-sm max-h-[60px] w-[90%]"} />
            <Button className="my-4">create new post</Button>
        </div>
    );
}
