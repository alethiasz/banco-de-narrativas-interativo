import React from 'react';
import { cn } from '../../lib/utils';
import { controlBase, controlHeight } from './control';

/**
 * `<select>` nativo. Um select customizado só se valer a pena reimplementar
 * teclado e leitor de tela por inteiro — aqui não vale.
 */
export const Select = React.forwardRef(({ className, children, ...props }, ref) => (
    <select
        ref={ref}
        className={cn(controlBase, controlHeight, 'cursor-pointer pr-8', className)}
        {...props}
    >
        {children}
    </select>
));
Select.displayName = 'Select';
