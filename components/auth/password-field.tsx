"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export function PasswordField({
  name,
  label,
  placeholder,
  autoComplete,
  minLength,
}: {
  name: string;
  label: string;
  placeholder: string;
  autoComplete: string;
  minLength?: number;
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="floating-field">
      <input
        id={name}
        name={name}
        type={visible ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder=" "
        aria-describedby={minLength ? `${name}-hint` : undefined}
        minLength={minLength}
        required
        className="field h-11 bg-[#FAFAFA] px-3 pr-12 focus:bg-[#EDF0E2]"
      />
      <label htmlFor={name}>{label}</label>
      {minLength && (
        <span id={`${name}-hint`} className="sr-only">
          {placeholder}
        </span>
      )}
      <button
        type="button"
        aria-label={`${visible ? "Masquer" : "Afficher"} : ${label}`}
        aria-pressed={visible}
        onClick={() => setVisible(!visible)}
        className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-r-md text-gray-500 hover:text-black focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {visible ? (
          <EyeOff size={19} aria-hidden="true" />
        ) : (
          <Eye size={19} aria-hidden="true" />
        )}
      </button>
    </div>
  );
}
