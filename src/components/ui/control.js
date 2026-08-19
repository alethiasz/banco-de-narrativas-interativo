import { cn } from '../../lib/utils';

/**
 * Classe compartilhada por Input, Textarea e Select.
 *
 * A espessura da borda é 1px em **todos** os estados — o estado vai para o
 * fundo, o outline e o texto auxiliar. Trocar `border-width` no foco desloca o
 * layout, e o olho percebe. Ver design.md § Estados de interação.
 *
 * Vive fora de Field.jsx porque um arquivo não pode exportar componente e
 * não-componente junto: quebra o Fast Refresh.
 */
export const controlBase = cn(
    'w-full rounded-edge border border-rule bg-paper px-3',
    'font-body text-sm text-ink',
    'placeholder:text-muted',
    'transition-[background-color,border-color] duration-(--duration-short) ease-out',
    'hover:bg-paper-2',
    'focus-visible:border-ink-2',
    'disabled:opacity-55 disabled:cursor-not-allowed',
    'aria-[invalid=true]:border-flag'
);

/** Altura de campo = altura de botão. 44px é o piso de alvo de toque. */
export const controlHeight = 'h-11';
