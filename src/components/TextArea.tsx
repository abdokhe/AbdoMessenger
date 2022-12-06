interface TextAreaProps {
    setValue?: (value: any) => any;
    name?: string;
    placeHolder?: string;
    className?: string;
}

export default function TextArea({ setValue, placeHolder, className, name }: TextAreaProps) {
    const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (setValue) setValue(e.target.value);
    };
    return (
        <textarea
            onChange={onChange}
            name={name}
            placeholder={placeHolder}
            className={"rounded-md px-2 py-1 " + className}
        />
    );
}
