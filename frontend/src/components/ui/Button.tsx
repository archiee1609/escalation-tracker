import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { Spinner } from './Spinner';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  variant?: 'primary' | 'ghost';
}

/**
 * Primary action button. Handles its own loading + disabled visual state so
 * every call site doesn't have to re-implement the same spinner/opacity logic.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ loading = false, variant = 'primary', disabled, children, className = '', ...rest }, ref) => {
    const base =
      'inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold ' +
      'transition-colors duration-150 focus-visible:outline-none focus-visible:shadow-focus ' +
      'disabled:cursor-not-allowed disabled:opacity-60';

    const variants: Record<typeof variant, string> = {
      primary: 'bg-signal-amber text-console-950 hover:bg-signal-amberDark active:bg-signal-amberDark',
      ghost: 'bg-transparent text-console-300 hover:bg-console-800',
    };

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading}
        className={`${base} ${variants[variant]} ${className}`}
        {...rest}
      >
        {loading && <Spinner size={16} />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
