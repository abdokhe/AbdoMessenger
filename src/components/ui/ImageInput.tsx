import ErrorText from "./ErrorText";

interface ImageInputProps {
  setFileImage?: (value: File) => void;
  accept?: string;
  name?: string;
  className?: string;
  errors?: string[];
}

export default function ImageInput({ setFileImage, accept, errors, className, name }: ImageInputProps) {
  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (setFileImage && e.target.files) setFileImage(e.target.files[0]);
  };
  return (
    <div className="flex flex-col">
      <input type={"file"} accept={accept} onChange={onChange} name={name} className={"rounded-md " + className} />
      {errors?.map((message, i) => {
        return <ErrorText key={i}>{message}</ErrorText>;
      })}
    </div>
  );
}
