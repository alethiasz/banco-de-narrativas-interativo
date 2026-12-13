import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '../lib/utils';

const IDIOMAS = { en: 'em inglês', es: 'em espanhol' };

/**
 * Link para fora do Banco.
 *
 * Abre na mesma aba: o botão Voltar do navegador continua sendo o caminho de
 * volta, o que importa para quem navega por teclado ou leitor de tela. O
 * rótulo diz o destino; o leitor de tela ouve também que o site é externo e,
 * quando for o caso, o idioma — o ícone é só reforço visual.
 */
export const LinkExterno = ({ href, idioma, className, children }) => (
    <a
        href={href}
        hrefLang={idioma}
        className={cn('link-type inline-flex items-baseline gap-1', className)}
    >
        <span>{children}</span>
        {idioma && IDIOMAS[idioma] && (
            <span className="text-xs">({IDIOMAS[idioma]})</span>
        )}
        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 self-center" aria-hidden="true" />
        <span className="sr-only">(site externo)</span>
    </a>
);
