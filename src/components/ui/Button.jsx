import React from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export const Button = React.forwardRef(({ className, variant = 'default', size = 'default', isLoading, children, ...props }, ref) => {
    return (
        <button
            ref={ref}
            disabled={isLoading}
            className={cn(
                "inline-flex items-center justify-center whitespace-nowrap rounded-xl text-sm font-medium ring-offset-white transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 active:scale-95 shadow-sm",
                {
                    'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-md': variant === 'default',
                    'bg-white text-stone-900 border border-stone-200 hover:bg-stone-50 hover:text-stone-900': variant === 'outline',
                    'bg-transparent text-stone-900 hover:bg-stone-100 shadow-none': variant === 'ghost',
                    'h-10 px-4 py-2': size === 'default',
                    'h-9 rounded-md px-3': size === 'sm',
                    'h-12 rounded-xl px-8 text-base': size === 'lg',
                },
                className
            )}
            {...props}
        >
            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {children}
        </button>
    );
});
Button.displayName = 'Button';
