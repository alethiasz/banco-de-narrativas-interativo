import { useEffect, useState } from 'react';

const CHAVE = 'tema';
const CONSULTA_ESCURO = '(prefers-color-scheme: dark)';

/**
 * Tema claro/escuro.
 *
 * O tema vive no atributo `data-tema` do <html>, que o CSS lê (ver o bloco
 * `html[data-tema="escuro"]` em src/index.css). Na carga, quem põe o atributo é
 * o script inline do index.html — antes do React, para a página não piscar.
 * Este hook só lê o que já está lá e passa a controlá-lo.
 *
 * A escolha é guardada no `localStorage`. É uma preferência de interface, não
 * um dado pessoal — a regra de não guardar nada vale para o conteúdo do diário
 * de reflexão, não para isto. Sem escolha salva, o site acompanha o sistema,
 * inclusive se o sistema mudar com a página aberta.
 */
function temaAtual() {
    return document.documentElement.getAttribute('data-tema') === 'escuro'
        ? 'escuro'
        : 'claro';
}

function aplicar(tema) {
    document.documentElement.setAttribute('data-tema', tema);
}

function escolhaSalva() {
    try {
        const v = localStorage.getItem(CHAVE);
        return v === 'escuro' || v === 'claro' ? v : null;
    } catch {
        return null;
    }
}

export function useTema() {
    const [tema, setTema] = useState(temaAtual);

    // Sem escolha salva, segue o sistema operacional.
    useEffect(() => {
        const consulta = window.matchMedia(CONSULTA_ESCURO);
        const aoMudar = (e) => {
            if (escolhaSalva()) return;
            const novo = e.matches ? 'escuro' : 'claro';
            aplicar(novo);
            setTema(novo);
        };
        consulta.addEventListener('change', aoMudar);
        return () => consulta.removeEventListener('change', aoMudar);
    }, []);

    const alternar = () => {
        const novo = tema === 'escuro' ? 'claro' : 'escuro';
        aplicar(novo);
        try {
            localStorage.setItem(CHAVE, novo);
        } catch {
            // Navegação privada pode recusar: o tema vale só para esta visita.
        }
        setTema(novo);
    };

    return { tema, alternar };
}
