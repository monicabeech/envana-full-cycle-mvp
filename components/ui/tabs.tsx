import * as React from 'react';

type TabsContextValue = {
  value: string;
  setValue: (value: string) => void;
};

const TabsContext = React.createContext<TabsContextValue | undefined>(undefined);

type TabsProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
};

export const Tabs: React.FC<TabsProps> = ({
  value,
  defaultValue,
  onValueChange,
  children,
  className = '',
}) => {
  const [internalValue, setInternalValue] = React.useState<string>(
    defaultValue || ''
  );

  const isControlled = value !== undefined;
  const currentValue = isControlled ? (value as string) : internalValue;

  const setValue = (next: string) => {
    if (!isControlled) {
      setInternalValue(next);
    }
    if (onValueChange) {
      onValueChange(next);
    }
  };

  return (
    <TabsContext.Provider value={{ value: currentValue, setValue }}>
      <div className={className}>{children}</div>
    </TabsContext.Provider>
  );
};

type TabsListProps = {
  children: React.ReactNode;
  className?: string;
};

export const TabsList: React.FC<TabsListProps> = ({
  children,
  className = '',
}) => {
  return (
    <div
      className={`
        inline-flex items-center gap-2
        rounded-full border border-envana-line bg-white/80
        px-1 py-1 shadow-sm
        backdrop-blur
        ${className}
      `}
    >
      {children}
    </div>
  );
};

type TabsTriggerProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  value: string;
  children: React.ReactNode;
  className?: string;
  active?: boolean; // ignored, but keeps TS happy with existing usage
};

export const TabsTrigger: React.FC<TabsTriggerProps> = ({
  value,
  children,
  className = '',
  active, // eslint-disable-line @typescript-eslint/no-unused-vars
  onClick,
  ...rest
}) => {
  const ctx = React.useContext(TabsContext);
  if (!ctx) {
    throw new Error('TabsTrigger must be used within <Tabs>');
  }

  const isActive = ctx.value === value;

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    ctx.setValue(value);
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <button
      type="button"
      data-state={isActive ? 'active' : 'inactive'}
      onClick={handleClick}
      className={`
        tab-pill
        ${isActive ? 'tab-pill-active' : 'tab-pill-inactive'}
        ${className}
      `}
      {...rest}
    >
      {children}
    </button>
  );
};

type TabsContentProps = {
  value: string;
  children: React.ReactNode;
  className?: string;
  active?: boolean; // ignored, for compatibility
};

export const TabsContent: React.FC<TabsContentProps> = ({
  value,
  children,
  className = '',
}) => {
  const ctx = React.useContext(TabsContext);
  if (!ctx) return null;

  if (ctx.value !== value) return null;

  return <div className={className}>{children}</div>;
};
