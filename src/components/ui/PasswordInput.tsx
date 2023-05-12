import ErrorText from "./ErrorText";

interface PasswordInputProps {
  setValue?: (value: any) => any;
  minValue?: number;
  maxValue?: number;
  name?: string;
  placeHolder?: string;
  errors?: string[];
}

export default function PasswordInput({ setValue, placeHolder, name, minValue, maxValue, errors }: PasswordInputProps) {
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (setValue) setValue(e.target.value);
  };
  return (
    <div className="flex flex-col">
      <input
        type={"password"}
        onChange={onChange}
        name={name}
        minLength={minValue}
        maxLength={maxValue}
        className={"rounded-md px-2 py-1"}
        placeholder={placeHolder}
      />
      {errors?.map((message, i) => {
        return <ErrorText key={i}>{message}</ErrorText>;
      })}
    </div>
  );
}
