import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

/** Movimento funcional — continua girando sob `prefers-reduced-motion`. */
export const Spinner = ({ className, label = 'Carregando' }) => (
    <Loader2
        className={cn('h-5 w-5 animate-spin text-muted', className)}
        role="status"
        aria-label={label}
    />
);

export const PageSpinner = ({ label }) => (
    <div className="flex flex-1 items-center justify-center py-section">
        <Spinner className="h-6 w-6" label={label} />
    </div>
);
