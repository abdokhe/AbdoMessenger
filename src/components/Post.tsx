import OpenableTypography from "./OpenableTypography";

interface PostProps {
    post_time: Date;
    text: string;
    author: string;
}

export default function Post({ post_time, text, author }: PostProps) {
    return (
        <div
            className={
                "w-full h-fit bg-white flex flex-col items-start justify-center rounded-md shadow-[0 1px 2px rgba(0, 0, 0, 0.2)] !text-black px-2 py-2"
            }
        >
            <span className="font-extrabold mx-2">
                Posted by <span className="text-green-600">{author}</span>
            </span>
            <div className="font-semibold w-full h-fit relative">
                <OpenableTypography dir="rtl">{text}</OpenableTypography>
            </div>
            <span className="font-semibold text-center w-full">
                posted at <span className="font-bold">{post_time.toLocaleDateString()}</span>
            </span>
        </div>
    );
}
