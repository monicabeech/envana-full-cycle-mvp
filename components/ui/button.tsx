import * as React from 'react';

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  className?: string;
};

export const Button = ({ className = '', children, ...props }: ButtonProps) => {
  return (
    <button
      {...props}
      className={`
        inline-flex items-center justify-center
        rounded-full px-3 py-1.5 text-sm font-medium
        bg-envana-accent text-white
        hover:bg-[#e54b52]
        disabled:opacity-60 disabled:cursor-not-allowed
        transition-colors
        ${className}
      `}
    >
      {children}
    </button>
  );
};
