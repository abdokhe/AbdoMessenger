import { ReactNode } from "react";

interface ErrorTextProps {
  children?: ReactNode;
  // errorMessage?: string;
}

export default function ErrorText({ children }: ErrorTextProps) {
  return <span className="text-red-500 font-bold">{children}</span>;
}
