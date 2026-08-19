import React from 'react';
import { cn } from '../lib/utils';

/**
 * Identificação de um eixo: **nome + ícone + cor, sempre os três juntos**.
 *
 * O §7 do material técnico é explícito — "a identificação deve incluir sempre
 * nome textual + ícone + cor". Este componente existe para que nenhuma tela
 * consiga pintar um eixo sem também escrever o nome dele: se você está
 * mostrando a cor, está usando isto, e o nome vem junto.
 *
 * O ícone é decorativo aqui (`aria-hidden`) porque o nome ao lado já é o rótulo
 * acessível — repetir viraria eco no leitor de tela.
 */
export const MarcaDoEixo = ({ eixo, tamanho = 'md', className }) => {
    const Icon = eixo.icon;

    return (
        <span
            className={cn(
                'inline-flex items-center gap-2',
                eixo.classes.texto,
                className
            )}
        >
            <Icon
                className={tamanho === 'lg' ? 'h-5 w-5' : 'h-4 w-4'}
                aria-hidden="true"
            />
            <span
                className={cn(
                    'label-caps',
                    tamanho === 'lg' && 'text-xs'
                )}
            >
                {eixo.rotulo}
            </span>
        </span>
    );
};
