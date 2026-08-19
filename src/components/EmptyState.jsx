import React from 'react';
import { cn } from '../lib/utils';

export const EmptyState = ({ icon: Icon, title, description, action, className }) => (
    <div
        className={cn(
            'border-2 border-dashed border-stone-200 rounded-2xl p-12 text-center',
            className
        )}
    >
        {Icon && <Icon className="h-10 w-10 text-stone-400 mx-auto mb-4" />}
        <h3 className="text-lg font-bold text-stone-800 mb-2">{title}</h3>
        {description && (
            <p className="text-stone-500 max-w-md mx-auto mb-6">{description}</p>
        )}
        {action}
    </div>
);
