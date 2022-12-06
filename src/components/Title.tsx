interface TitleProps {
    title?: string;
    children?: React.ReactNode;
    className?: string;
}

export default function Title({ title, children, className }: TitleProps) {
    return (
        <h1 className={"text-3xl text-white font-bold my-2 " + className}>
            {title}
            {children}
        </h1>
    );
}
