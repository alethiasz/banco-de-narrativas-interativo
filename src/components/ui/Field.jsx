import React, { useId } from 'react';
import { cn } from '../../lib/utils';

/**
 * Rótulo acima, controle, texto auxiliar abaixo com altura reservada.
 *
 * A altura reservada impede que a mensagem de erro empurre o resto do
 * formulário para baixo no momento em que aparece.
 *
 * `children` é uma função que recebe `{ id, describedBy, invalid, required }`
 * para amarrar o controle aos elementos de apoio.
 */
export const Field = ({ label, hint, error, required, children, className }) => {
    const id = useId();
    const apoioId = `${id}-apoio`;
    const invalid = Boolean(error);
    const mensagem = error || hint;

    return (
        <div className={cn('flex flex-col gap-1.5', className)}>
            <label htmlFor={id} className="font-body text-sm font-medium text-ink">
                {label}
                {required && (
                    <span className="ml-1 text-muted" aria-hidden="true">
                        *
                    </span>
                )}
            </label>

            {children({
                id,
                describedBy: mensagem ? apoioId : undefined,
                invalid,
                required,
            })}

            <p
                id={apoioId}
                className={cn('min-h-5 text-xs', invalid ? 'text-flag' : 'text-muted')}
                role={invalid ? 'alert' : undefined}
            >
                {mensagem}
            </p>
        </div>
    );
};
