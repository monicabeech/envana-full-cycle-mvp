import * as React from 'react';

export type CardProps = React.HTMLAttributes<HTMLDivElement> & {
  className?: string;
  children: React.ReactNode;
};

export const Card = ({ children, className = '', ...props }: CardProps) => {
  return (
    <div
      {...props}
      className={`
        rounded-xl border border-envana-line
        bg-envana-card text-envana-ink
        shadow-sm
        transition
        ${className}
      `}
    >
      {children}
    </div>
  );
};

export type CardContentProps = {
  className?: string;
  children: React.ReactNode;
};

export const CardContent = ({
  children,
  className = '',
}: CardContentProps) => {
  return (
    <div className={`p-4 md:p-5 ${className}`}>
      {children}
    </div>
  );
};
