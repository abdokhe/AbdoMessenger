interface SubmitButtonProps {
    title?: string;
    children?: React.ReactNode;
}

export default function SubmitButton({ title, children }: SubmitButtonProps) {
    return (
        <button
            type="submit"
            className="text-xl bg-green-400 text-white px-4 py-1 rounded-lg font-bold my-2"
        >
            {title}
            {children}
        </button>
    );
}
