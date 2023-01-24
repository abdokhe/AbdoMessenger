interface ButtonProps {
    onClick?: (e: React.MouseEvent<HTMLButtonElement, MouseEvent>) => void;
    value?: string;
    children?: React.ReactNode;
    className?: string;
}

export default function Button({ onClick, className, value, children }: ButtonProps) {
    return (
        <button
            onClick={onClick}
            className={
                "text-xl bg-green-300 text-white px-1 md:px-4 py-1 rounded-lg font-bold my-2 " +
                className
            }
        >
            {value}
            {children}
        </button>
    );
}
