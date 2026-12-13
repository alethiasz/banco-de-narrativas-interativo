import { createContext, useContext } from 'react';
import { montarConteudo } from '../lib/conteudo';

// Valor padrão = só o conteúdo do código. Serve para telas fora do provedor
// (a de configuração) e para testes.
export const ConteudoContext = createContext({
    ...montarConteudo(),
    salvos: {},
    recarregar: async () => {},
});

/**
 * Tudo o que o site mostra de conteúdo editável: textos, eixos, cards, aba
 * DUA, seções, abas criadas e o menu. Separado de ConteudoContext.jsx pelo
 * mesmo motivo de auth.js: o Fast Refresh.
 */
export function useConteudo() {
    return useContext(ConteudoContext);
}
