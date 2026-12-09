import type { InputHTMLAttributes, TextareaHTMLAttributes } from "react";

type InputProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "placeholder" | "className"
> & {
  name: string;
  label: string;
  wrapperClassName?: string;
};

export function FloatingField({
  name,
  label,
  id = name,
  type = "text",
  required = true,
  wrapperClassName = "",
  ...props
}: InputProps) {
  return (
    <div className={`floating-field ${wrapperClassName}`}>
      <input
        {...props}
        id={id}
        name={name}
        type={type}
        placeholder=" "
        required={required}
        className="field h-11 bg-[#FAFAFA] px-3 focus:bg-[#EDF0E2]"
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}

type TextareaProps = Omit<
  TextareaHTMLAttributes<HTMLTextAreaElement>,
  "placeholder" | "className"
> & {
  name: string;
  label: string;
};

export function FloatingTextarea({
  name,
  label,
  id = name,
  required = true,
  ...props
}: TextareaProps) {
  return (
    <div className="floating-field">
      <textarea
        {...props}
        id={id}
        name={name}
        placeholder=" "
        required={required}
        className="field h-auto min-h-36 resize-y bg-[#FAFAFA] px-3 focus:bg-[#EDF0E2]"
      />
      <label htmlFor={id}>{label}</label>
    </div>
  );
}
