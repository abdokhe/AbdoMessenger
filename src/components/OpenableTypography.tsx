import { useEffect, useRef, useState, ReactNode } from "react";

interface OpenableTypographyProps {
    dir: string;
    children: ReactNode;
}

export default function OpenableTypography({ dir, children }: OpenableTypographyProps) {
    const ref = useRef<HTMLSpanElement>();
    const [needed, setNeeded] = useState(true);
    const [open, setOpen] = useState(false);

    const onClick = () => {
        setOpen(!open);
    };

    useEffect(() => {
        const span = ref.current as HTMLSpanElement;

        // removing
        span.classList.remove("max-h-[3rem]");
        span.classList.remove("text-ellipsis");
        span.classList.remove("whitespace-nowrap");
        span.style.maxHeight = "max-content";
        span.style.textOverflow = "initial";
        span.style.whiteSpace = "normal";

        const overflowing = 48 <= span.scrollHeight;
        setNeeded(overflowing);

        // adding
        if (overflowing) {
            span.classList.add("max-h-[3rem]");
            span.classList.add("text-ellipsis");
            span.classList.add("whitespace-nowrap");
        }

        span.style.maxHeight = "";
        span.style.textOverflow = "";
        span.style.whiteSpace = "";
    }, []);

    return (
        <>
            <span
                className={`max-h-${!open ? "max mb-3" : "[3rem] mt-2"} 
                ${!open ? "text-ellipsis whitespace-nowrap" : ""} 
                overflow-y-hidden overflow-x-hidden`}
                ref={ref as any}
                dir={dir}
            >
                {children}
                {needed && (
                    <span
                        className="font-extrabold text-slate-500 mx-2 cursor-pointer"
                        onClick={onClick}
                    >
                        {open ? "click to show less" : "click to show more"}
                    </span>
                )}
            </span>
        </>
    );
}
