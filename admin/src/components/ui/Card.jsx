import React from 'react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function Card({
  children,
  className,
  padding = 'md',
  shadow = 'sm',
  border = true,
  ...props
}) {
  const paddings = {
    none: 'p-0',
    sm: 'p-4',
    md: 'p-5 sm:p-6',
    lg: 'p-6 sm:p-8',
  };

  const shadows = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md shadow-black/20',
    lg: 'shadow-lg shadow-black/30',
  };

  return (
    <div
      className={cn(
        'bg-[#111827] rounded-xl text-slate-100 transition-colors',
        border && 'border border-slate-800',
        paddings[padding],
        shadows[shadow],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
