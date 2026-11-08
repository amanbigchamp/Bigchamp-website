import React from 'react';
import clsx from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const Input = React.forwardRef(
  (
    {
      label,
      error,
      helperText,
      id,
      name,
      type = 'text',
      className,
      disabled = false,
      required = false,
      ...props
    },
    ref
  ) => {
    const inputId = id || name;

    return (
      <div className="w-full space-y-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="block text-xs font-medium text-slate-300"
          >
            {label}
            {required && <span className="text-amber-400 ml-1">*</span>}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={inputId}
            name={name}
            type={type}
            disabled={disabled}
            className={cn(
              'w-full px-3.5 py-2 text-sm rounded-lg border bg-[#0b0f19] text-white placeholder-slate-500 transition-colors',
              'focus:outline-none focus:border-amber-500 focus:ring-1 focus:ring-amber-500/30',
              'disabled:bg-slate-900 disabled:text-slate-500 disabled:cursor-not-allowed',
              error
                ? 'border-rose-500 text-rose-200 focus:border-rose-500 focus:ring-rose-500/20'
                : 'border-slate-700 hover:border-slate-600',
              className
            )}
            {...props}
          />
        </div>
        {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
        {!error && helperText && (
          <p className="text-xs text-slate-400 mt-1">{helperText}</p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
