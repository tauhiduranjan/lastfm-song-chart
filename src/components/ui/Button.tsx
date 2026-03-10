import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { clsx } from 'clsx';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'danger';
  size?: 'sm' | 'md';
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={clsx(
          'inline-flex items-center justify-center rounded font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent) disabled:opacity-50 disabled:cursor-not-allowed',
          size === 'sm' && 'px-2.5 py-1 text-xs',
          size === 'md' && 'px-4 py-2 text-sm',
          variant === 'primary' && 'bg-(--accent) text-white hover:opacity-90',
          variant === 'ghost' && 'text-zinc-300 hover:bg-zinc-700 hover:text-white',
          variant === 'danger' && 'text-red-400 hover:bg-red-900/40 hover:text-red-300',
          className,
        )}
        {...props}
      >
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
export default Button;
