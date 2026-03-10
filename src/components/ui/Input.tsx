import { forwardRef, type InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';

type InputProps = InputHTMLAttributes<HTMLInputElement>;

const Input = forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={clsx(
        'w-full rounded bg-zinc-800 px-3 py-2 text-sm text-white placeholder-zinc-500 border border-zinc-700 focus:border-(--accent) focus:outline-none transition-colors',
        className,
      )}
      {...props}
    />
  );
});

Input.displayName = 'Input';
export default Input;
