import { type InputHTMLAttributes, forwardRef, useId } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string | null;
  hint?: string;
}

/**
 * Text input with a bound <label>, inline error message, and hint text.
 * Error state is announced via aria-invalid + aria-describedby so screen
 * reader users get the same information sighted users get from red text.
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, hint, id, className = '', ...rest }, ref) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;
    const errorId = `${inputId}-error`;
    const hintId = `${inputId}-hint`;

    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-sm font-medium text-console-300">
          {label}
        </label>
        <input
          ref={ref}
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : hint ? hintId : undefined}
          className={
            'w-full rounded-lg border bg-console-900 px-3.5 py-2.5 text-console-50 placeholder:text-console-500 ' +
            'transition-colors duration-150 focus:outline-none focus:shadow-focus ' +
            (error ? 'border-signal-red' : 'border-console-700 focus:border-signal-amber') +
            ' ' +
            className
          }
          {...rest}
        />
        {error ? (
          <p id={errorId} role="alert" className="text-sm text-signal-red">
            {error}
          </p>
        ) : hint ? (
          <p id={hintId} className="text-sm text-console-400">
            {hint}
          </p>
        ) : null}
      </div>
    );
  }
);

Input.displayName = 'Input';
