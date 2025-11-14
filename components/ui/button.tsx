import * as React from "react";

type ButtonVariant = "solid" | "outline";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  className?: string;
  variant?: ButtonVariant;
};

export const Button: React.FC<ButtonProps> = ({
  className = "",
  variant = "solid",
  children,
  ...props
}) => {
  const base =
    "inline-flex items-center justify-center rounded-full px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 disabled:cursor-not-allowed";

  const solid =
    "bg-envana-accent text-white hover:bg-[#e54b52]";
  const outline =
    "border border-envana-line bg-white text-envana-ink hover:bg-envana-accent-soft";

  const variantClass = variant === "outline" ? outline : solid;

  return (
    <button
      {...props}
      className={`${base} ${variantClass} ${className}`}
    >
      {children}
    </button>
  );
};
