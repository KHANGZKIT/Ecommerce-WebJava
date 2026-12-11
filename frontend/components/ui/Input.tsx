import React from "react";
import { AlertCircle } from "lucide-react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export function Input({
  label,
  error,
  helperText,
  id,
  className = "",
  disabled,
  ...props
}: InputProps) {
  const inputId =
    id || (label ? label.toLowerCase().replace(/\s+/g, "-") : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[#1A1A1A]"
        >
          {label}
        </label>
      )}
      <div className="relative">
        <input
          id={inputId}
          disabled={disabled}
          className={`w-full h-10 px-3.5 bg-white border text-sm text-[#1A1A1A] placeholder:text-[#8C8C8C] rounded-[6px] transition-colors focus:outline-none disabled:bg-[#F5F5F5] disabled:text-[#8C8C8C] disabled:cursor-not-allowed ${
            error
              ? "border-[#DC2626] focus:border-[#DC2626]"
              : "border-[#D9D9D9] hover:border-[#999999] focus:border-[#C10007]"
          } ${className}`}
          {...props}
        />
      </div>
      {error && (
        <div className="flex items-center gap-1.5 text-xs text-[#DC2626] font-medium pt-0.5">
          <AlertCircle className="w-3.5 h-3.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {!error && helperText && (
        <p className="text-xs text-[#666666]">{helperText}</p>
      )}
    </div>
  );
}
