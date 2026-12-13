import React from 'react';
import { cn } from '../../lib/utils';
import { controlBase } from './control';

export const Textarea = React.forwardRef(({ className, ...props }, ref) => (
    <textarea
        ref={ref}
        className={cn(
            controlBase,
            // O relato é o conteúdo principal: corpo e entrelinha de prosa,
            // não de campo de formulário. Sem serifa, como toda a prosa.
            'min-h-48 resize-y py-3 text-md leading-relaxed',
            className
        )}
        {...props}
    />
));
Textarea.displayName = 'Textarea';
