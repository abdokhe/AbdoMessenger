import ErrorText from "./ErrorText";

interface InputProps {
  setValue?: (value: any) => any;
  name?: string;
  placeHolder?: string;
  className?: string;
  errors?: string[];
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void | boolean;
  autoComplete?: string;
  required?: boolean;
}

export default function Input({
  setValue,
  placeHolder,
  errors,
  className,
  onKeyDown,
  name,
  autoComplete,
  required
}: InputProps) {
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (setValue) setValue(e.target.value);
  };
  return (
    <div className="flex flex-col">
      <input
        autoComplete={autoComplete}
        type={"text"}
        onChange={onChange}
        name={name}
        placeholder={placeHolder}
        onKeyDown={onKeyDown}
        className={"rounded-md px-2 py-1 " + className}
        required={required}
      />
      {errors?.map((message, i) => {
        return <ErrorText key={i}>{message}</ErrorText>;
      })}
    </div>
  );
}
