import React from 'react';
import { cn } from '../../lib/utils';

/**
 * Etiqueta de estado. O rótulo escrito carrega o sinal; a cor só reforça —
 * nenhum estado deste sistema é comunicado por cor sozinha.
 */
const TONS = {
    neutro: 'text-ink-2 border-rule',
    acento: 'text-accent border-accent',
    espera: 'text-hold border-hold',
    alerta: 'text-flag border-flag',
};

export const Badge = ({ tone = 'neutro', className, children }) => (
    <span
        className={cn(
            'inline-flex items-center rounded-edge border px-1.5 py-0.5',
            'label-caps',
            TONS[tone] ?? TONS.neutro,
            className
        )}
    >
        {children}
    </span>
);
