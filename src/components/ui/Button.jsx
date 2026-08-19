import React from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

/**
 * Voz de CTA do sistema (design.md § Voz de CTA): retangular, raio de 2px,
 * nunca pílula, nunca gradiente.
 *
 * - `solid`   preenchimento de tinta — um por tela
 * - `outline` fio capilar
 * - `quiet`   sem caixa, para ações secundárias em linha
 * - `risco`   ação destrutiva; a cor vem acompanhada do rótulo, nunca sozinha
 */
const VARIANTES = {
    solid:
        'bg-ink text-paper border border-ink hover:bg-ink-2 hover:border-ink-2',
    outline:
        'bg-transparent text-ink border border-rule hover:bg-paper-2 hover:border-ink-2',
    quiet:
        'bg-transparent text-ink-2 border border-transparent hover:bg-paper-2 hover:text-ink',
    risco:
        'bg-transparent text-flag border border-flag hover:bg-flag-soft',
};

const TAMANHOS = {
    sm: 'h-9 px-3 text-xs',
    md: 'h-11 px-4 text-sm',
    lg: 'h-12 px-6 text-sm',
};

export const Button = React.forwardRef(
    (
        {
            className,
            variant = 'solid',
            size = 'md',
            isLoading = false,
            disabled = false,
            children,
            ...props
        },
        ref
    ) => (
        <button
            ref={ref}
            disabled={disabled || isLoading}
            aria-disabled={disabled || isLoading || undefined}
            aria-busy={isLoading || undefined}
            className={cn(
                'inline-flex items-center justify-center gap-2 rounded-edge',
                'font-body font-medium no-wrap-label',
                // A borda existe em todos os estados, inclusive no `quiet`
                // (transparente): trocar espessura desloca o layout.
                'border',
                // Só as propriedades que mudam — nunca `transition-all`.
                'transition-[background-color,border-color,color,transform]',
                'duration-(--duration-short) ease-out',
                'active:translate-y-px',
                'disabled:opacity-55 disabled:pointer-events-none',
                VARIANTES[variant],
                TAMANHOS[size],
                className
            )}
            {...props}
        >
            {isLoading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {children}
        </button>
    )
);
Button.displayName = 'Button';
