import { cn } from '../../lib/utils';

export const Button = ({ 
  children, 
  variant = 'primary', 
  size = 'md',
  className,
  disabled,
  ...props 
}) => {
  const baseStyles = 'font-medium transition-all duration-150 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed select-none inline-flex items-center justify-center gap-2 rounded-sharp';
  
  const variants = {
    primary: 'bg-accent-sage text-white hover:bg-accent-sage/90 shadow-[2px_2px_0px_0px_#C0C0C0]',
    secondary: 'bg-surface-white text-text-dark border border-border-light hover:bg-surface-light',
    outline: 'bg-transparent text-text-dark border border-border-light hover:bg-surface-light',
    ghost: 'text-text-muted hover:text-text-dark hover:bg-surface-light',
    danger: 'bg-accent-clay text-white hover:bg-accent-clay/90 shadow-[2px_2px_0px_0px_#C0C0C0]',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };

  return (
    <button 
      className={cn(baseStyles, variants[variant], sizes[size], className)}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};

export const Card = ({ children, className, ...props }) => {
  return (
    <div 
      className={cn(
        'bg-surface-light border border-border-light rounded-sharp shadow-[4px_4px_0px_0px_#C0C0C0] transition-all duration-200',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const Badge = ({ children, variant = 'default', className, ...props }) => {
  const variants = {
    default: 'bg-surface-white text-text-muted border border-border-light',
    primary: 'bg-accent-sage/10 text-accent-sage',
    success: 'bg-emerald-50 text-emerald-700',
    warning: 'bg-amber-50 text-amber-700',
    danger: 'bg-red-50 text-red-600',
  };

  return (
    <span 
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-sharp',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

export const Input = ({ className, ...props }) => {
  return (
    <input
      className={cn(
        'w-full px-4 py-2.5 bg-surface-white text-text-dark placeholder-text-muted/40 border border-border-light rounded-sharp transition-all focus:outline-none focus:border-accent-sage',
        className
      )}
      {...props}
    />
  );
};

export const TextArea = ({ className, ...props }) => {
  return (
    <textarea
      className={cn(
        'w-full px-4 py-2.5 bg-surface-white text-text-dark placeholder-text-muted/40 border border-border-light rounded-sharp transition-all focus:outline-none focus:border-accent-sage resize-none',
        className
      )}
      {...props}
    />
  );
};

export const Select = ({ options, className, ...props }) => {
  return (
    <select
      className={cn(
        'w-full px-4 py-2.5 bg-surface-white text-text-dark border border-border-light rounded-sharp transition-all focus:outline-none focus:border-accent-sage cursor-pointer',
        className
      )}
      {...props}
    >
      {options?.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-surface-white text-text-dark">
          {opt.label}
        </option>
      ))}
    </select>
  );
};

export const Divider = ({ className }) => (
  <div className={cn('h-px bg-border-light my-5', className)} />
);

export const Spinner = ({ className }) => (
  <div className={cn('w-6 h-6 border-2 border-border-light border-t-accent-sage rounded-full animate-spin', className)} />
);