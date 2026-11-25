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
    md: 'p-6',
    lg: 'p-8',
  };

  const shadows = {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-xl',
  };

  return (
    <div
      className={cn(
        'bg-white/95 rounded-2xl text-[#18384e] backdrop-blur-md',
        border && 'border border-slate-200/90',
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

export default Card;
