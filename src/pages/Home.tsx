import PostFeed from "../components/PostFeed";
import Title from "../components/Title";

export default function Home() {
    return (
        <div className="h-[500px] w-[50%] bg-green-300 rounded-2xl shadow-md mx-2 px-4 py-2 flex flex-col justify-start items-center gap-2">
            <Title className="text-center">Post Feed Explore and talk</Title>
            <PostFeed />
        </div>
    );
}
