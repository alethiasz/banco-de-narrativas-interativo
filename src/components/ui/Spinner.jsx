import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Spinner = ({ className, label = 'Carregando' }) => (
    <Loader2 className={cn('h-6 w-6 animate-spin text-emerald-600', className)} aria-label={label} />
);

export const PageSpinner = ({ label }) => (
    <div className="flex-1 flex items-center justify-center py-24">
        <Spinner className="h-8 w-8" label={label} />
    </div>
);
