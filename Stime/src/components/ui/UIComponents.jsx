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
    primary: 'bg-white text-black hover:bg-white/90',
    secondary: 'bg-[#242424] text-white hover:bg-[#323232]',
    outline: 'bg-transparent text-white hover:bg-[#242424]',
    ghost: 'text-white/80 hover:text-white hover:bg-[#242424]',
    danger: 'bg-red-600 text-white hover:bg-red-700',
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
        'bg-[#181818] rounded-sharp transition-all duration-200',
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
    default: 'bg-[#242424] text-white/90',
    primary: 'bg-white/10 text-white',
    success: 'bg-emerald-950 text-emerald-300',
    warning: 'bg-amber-950 text-amber-300',
    danger: 'bg-red-950 text-red-300',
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
        'w-full px-4 py-2.5 bg-[#242424] text-white placeholder-white/40 rounded-sharp transition-all focus:outline-none focus:bg-[#323232]',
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
        'w-full px-4 py-2.5 bg-[#242424] text-white placeholder-white/40 rounded-sharp transition-all focus:outline-none focus:bg-[#323232] resize-none',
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
        'w-full px-4 py-2.5 bg-[#242424] text-white rounded-sharp transition-all focus:outline-none focus:bg-[#323232] cursor-pointer',
        className
      )}
      {...props}
    >
      {options?.map((opt) => (
        <option key={opt.value} value={opt.value} className="bg-[#181818] text-white">
          {opt.label}
        </option>
      ))}
    </select>
  );
};

export const Divider = ({ className }) => (
  <div className={cn('h-px bg-white/5 my-5', className)} />
);

export const Spinner = ({ className }) => (
  <div className={cn('w-6 h-6 border-2 border-white/20 border-t-white rounded-full animate-spin', className)} />
);