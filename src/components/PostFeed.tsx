import NewPost from "./NewPost";
import Post from "./Post";

export default function PostFeed() {
    const x = [
        {
            author: "abderrahmane khettabi",
            text_feed:
                "salam kidayr knt wa7d nhar ghadi ou l9it jour lorem ipsum 124 kfdf sdfnsl lkqsnf n njdkqfn jn kqsnf",
            posted_at: new Date()
        },
        {
            author: "abderrahmane khettabi",
            text_feed:
                "salam kidayr knt wa7d nhar ghadi ou l9it jour lorem ipsum 124 kfdf sdfnsl lkqsnf n njdkqfn jn kqsnf njkqsf njsqf nksq nqjnkfdkjn fjknsdf knsd kidayr ksdnf jknsdf kjnsdjkbfkjsbQFB",
            posted_at: new Date()
        },
        {
            author: "abderrahmane khettabi",
            text_feed:
                "salam kidayr knt wa7d nhar ghadi ou l9it jour lorem ipsum 124 kfdf sdfnsl lkqsnf n njdkqfn jn kqsnf njkqsf njsqf nksq nqjnkfdkjn fjknsdf knsd kidayr ksdnf jknsdf kjnsdjkbfkjsbQFBQSKDLFLQBFLB jbqsdfl lqsdfbqlsdfbsqbd jb blqsldbf lb lbqsdjf bsqjdf blbh",
            posted_at: new Date()
        }
    ];

    return (
        <ul className="h-full min-w-[100%] md:w-[50%] lg:w-[30%] overflow-x-hidden overflow-y-auto flex flex-col gap-4 justify-start items-center p-4 bg-green-500 rounded-lg shadow-md">
            <NewPost />
            {x.map(({ author, text_feed, posted_at }, i) => {
                return <Post author={author} text={text_feed} post_time={posted_at} key={i} />;
            })}
        </ul>
    );
}
