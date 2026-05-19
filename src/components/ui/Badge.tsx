import React from 'react';
import { cn } from '../../utils/cn';

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'destructive' | 'secondary' | 'outline';
}

export function Badge({ className, variant = 'default', children, ...props }: BadgeProps) {
  const variants = {
    default: 'bg-[var(--primary)] text-[var(--primary-foreground)]',
    success: 'bg-[var(--success)]/15 text-[var(--success)] border border-[var(--success)]/25',
    warning: 'bg-[var(--warning)]/15 text-[var(--warning-foreground)] border border-[var(--warning)]/25',
    destructive: 'bg-[var(--destructive)]/15 text-[var(--destructive)] border border-[var(--destructive)]/25',
    secondary: 'bg-[var(--secondary)] text-[var(--secondary-foreground)]',
    outline: 'border border-[var(--border)] text-[var(--foreground)]',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}
