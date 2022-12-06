interface PasswordInputProps {
    setValue?: (value: any) => any;
    name?: string;
    placeHolder?: string;
}

export default function PasswordInput({ setValue, placeHolder, name }: PasswordInputProps) {
    const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (setValue) setValue(e.target.value);
    };
    return (
        <input
            type={"password"}
            onChange={onChange}
            name={name}
            className={"rounded-md px-2 py-1"}
            placeholder={placeHolder}
        />
    );
}
