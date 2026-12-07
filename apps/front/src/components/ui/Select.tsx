import React, { forwardRef, useId } from 'react';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, className = '', id, children, ...props }, ref) => {
    const generatedId = useId();
    const selectId = id || props.name || generatedId;
    return (
      <div className="w-full flex flex-col space-y-2">
        {label && (
          <label htmlFor={selectId} className="text-sm font-medium text-neutral-700">
            {label}
          </label>
        )}
        <select
          id={selectId}
          ref={ref}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? `${selectId}-error` : undefined}
          className={`flex h-12 w-full rounded-lg border ${
            error ? 'border-red-500 focus:ring-red-500' : 'border-neutral-300 focus:ring-accent'
          } bg-white px-3 py-2 text-sm text-neutral-900 focus:outline-none focus:ring-2 focus:border-transparent disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
          {...props}
        >
          {children}
        </select>
        {error && (
          <span id={`${selectId}-error`} role="alert" className="text-sm text-red-600 font-medium">
            {error}
          </span>
        )}
      </div>
    );
  }
);

Select.displayName = 'Select';
