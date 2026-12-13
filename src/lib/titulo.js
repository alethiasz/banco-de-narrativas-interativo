import { useEffect } from 'react';
import { useConteudo } from '../contexts/conteudo';

/**
 * Título da aba do navegador por página (WCAG 2.2 — 2.4.2 Página com título).
 *
 * Num SPA o `<title>` do index.html fica igual em todas as rotas, e o leitor
 * de tela anuncia o mesmo nome em qualquer página. Cada página chama isto com
 * o seu próprio título.
 *
 * Valor vazio não mexe no título. É o caso de uma página que vai renderizar o
 * `<NotFound>`: o efeito do filho roda antes do efeito do pai, então se o pai
 * escrevesse um título ele apagaria o "Página não encontrada".
 */
export function useTituloDaPagina(titulo) {
    // O nome do site é editável no painel (Textos gerais).
    const { nomeDoSite } = useConteudo().textos;
    useEffect(() => {
        if (!titulo) return;
        document.title = `${titulo} · ${nomeDoSite}`;
    }, [titulo, nomeDoSite]);
}
