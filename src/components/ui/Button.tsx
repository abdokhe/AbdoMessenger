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
      className={"text-xl bg-white text-white px-1 md:px-4 rounded-lg font-bold" + " " + className}
    >
      {value}
      {children}
    </button>
  );
}
