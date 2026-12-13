import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTema } from '../lib/tema';
import { cn } from '../lib/utils';

/**
 * Alterna entre tema claro e escuro.
 *
 * O rótulo diz a ação ("Modo escuro" leva ao escuro), e é ele o nome
 * acessível — por isso não há `aria-pressed`: um botão de alternância com
 * `aria-pressed` precisa de rótulo fixo, e aqui o rótulo muda. O ícone é só
 * reforço; o estado nunca fica só na cor ou só no ícone.
 */
export const BotaoTema = ({ className }) => {
    const { tema, alternar } = useTema();
    const escuro = tema === 'escuro';
    const Icon = escuro ? Sun : Moon;

    return (
        <button
            type="button"
            onClick={alternar}
            className={cn(
                'no-wrap-label inline-flex min-h-6 items-center gap-1 text-xs text-ink-2 underline-offset-4 hover:text-ink hover:underline',
                className
            )}
        >
            <Icon className="h-3.5 w-3.5" aria-hidden="true" />
            {escuro ? 'Modo claro' : 'Modo escuro'}
        </button>
    );
};
