import React from 'react';
import { cn } from '../../lib/utils';
import { controlBase, controlHeight } from './control';

export const Input = React.forwardRef(({ className, ...props }, ref) => (
    <input ref={ref} className={cn(controlBase, controlHeight, className)} {...props} />
));
Input.displayName = 'Input';
