interface InputProps {
    setValue?: (value: any) => any;
    name?: string;
    placeHolder?: string;
    className?: string;
}

export default function Input({ setValue, placeHolder, className, name }: InputProps) {
    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (setValue) setValue(e.target.value);
    };
    return (
        <input
            type={"text"}
            onChange={onChange}
            name={name}
            placeholder={placeHolder}
            className={"rounded-md px-2 py-1 " + className}
        />
    );
}
