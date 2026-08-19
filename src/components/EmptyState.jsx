import React from 'react';
import { cn } from '../lib/utils';

/**
 * Três tempos: o que está vazio, por que isso importa, uma ação.
 * Sem borda tracejada e sem ícone grande — o fio capilar já delimita.
 */
export const EmptyState = ({ title, description, action, className }) => (
    <div className={cn('rule-hair py-10', className)}>
        <p className="font-display text-lg text-ink">{title}</p>
        {description && (
            <p className="measure mt-2 text-sm text-ink-2">{description}</p>
        )}
        {action && <div className="mt-6">{action}</div>}
    </div>
);
