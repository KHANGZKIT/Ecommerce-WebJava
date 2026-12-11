import React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "brand"
    | "hero"
    | "secondary"
    | "accent"
    | "soft"
    | "destructive"
    | "ghost"
    | "outline";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export function Button({
  children,
  className = "",
  variant = "primary",
  size = "md",
  isLoading = false,
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles =
    "inline-flex items-center justify-center font-semibold transition-colors duration-150 cursor-pointer select-none whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C10007] focus-visible:ring-offset-2 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none";

  const variantStyles: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary:
      "bg-[#C10007] text-white hover:bg-[#9F0712] border border-[#C10007] hover:border-[#9F0712]",
    brand:
      "bg-[#C10007] text-white hover:bg-[#9F0712] border border-[#C10007]",
    hero:
      "bg-[#C10007] text-white hover:bg-[#9F0712] border border-[#C10007]",
    secondary:
      "bg-white text-[#1A1A1A] hover:border-[#C10007] hover:text-[#C10007] border border-[#E5E5E5]",
    accent:
      "bg-[#0A0A0A] text-white hover:bg-[#262626] border border-[#0A0A0A]",
    soft:
      "bg-[#FEF2F2] text-[#C10007] hover:bg-[#FEE2E2] border border-[#FECACA]",
    destructive:
      "bg-[#DC2626] text-white hover:bg-[#B91C1C] border border-[#DC2626]",
    ghost:
      "bg-transparent text-[#666666] hover:text-[#1A1A1A] hover:bg-[#F5F5F5] border border-transparent",
    outline:
      "bg-white text-[#C10007] hover:bg-[#C10007] hover:text-white border border-[#C10007]",
  };

  const sizeStyles = {
    sm: "text-xs px-3.5 py-1.5 rounded-[4px] min-h-[34px] gap-1.5",
    md: "text-sm px-4 py-2 rounded-[6px] min-h-[40px] gap-2",
    lg: "text-sm px-6 py-2.5 rounded-[6px] min-h-[46px] gap-2",
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      disabled={disabled || isLoading}
      {...props}
    >
      {isLoading ? (
        <span className="inline-flex items-center gap-2">
          <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
          <span>{children}</span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}
