interface TextAreaProps {
    setValue?: (value: any) => any;
    name?: string;
    placeHolder?: string;
    className?: string;
    ref?: React.MutableRefObject<HTMLTextAreaElement | null>;
    max_length?: number;
}

import "./index.css";

export default function TextArea({
    setValue,
    placeHolder,
    className,
    name,
    ref,
    max_length
}: TextAreaProps) {
    const onChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (setValue) setValue(e.target.value);
    };
    return (
        <textarea
            onChange={onChange}
            name={name}
            placeholder={placeHolder}
            maxLength={max_length}
            className={"text-area rounded-md px-2 py-1 " + className}
            ref={ref}
        ></textarea>
    );
}
