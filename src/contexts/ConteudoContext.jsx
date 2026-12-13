import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { carregarConteudo } from '../lib/conteudoApi';
import { montarConteudo } from '../lib/conteudo';
import { ConteudoContext } from './conteudo';

/**
 * Quanto esperar o banco antes de desenhar com o conteúdo padrão. Sem espera,
 * quem abre o site veria o texto antigo piscar e trocar pelo editado; com
 * espera infinita, um banco pausado travaria o site inteiro.
 */
const ESPERA_MAXIMA_MS = 3000;

export const ConteudoProvider = ({ children }) => {
    // `salvos` = linhas da tabela `conteudo`: { chave: { dados, atualizado_em } }
    const [salvos, setSalvos] = useState({});
    const [pronto, setPronto] = useState(false);

    const recarregar = useCallback(async () => {
        const linhas = await carregarConteudo();
        setSalvos(linhas);
        return linhas;
    }, []);

    useEffect(() => {
        let ativo = true;
        const desiste = setTimeout(() => ativo && setPronto(true), ESPERA_MAXIMA_MS);
        carregarConteudo()
            .then((linhas) => ativo && setSalvos(linhas))
            // Banco fora do ar: segue com o padrão, sem erro na tela.
            .catch(() => {})
            .finally(() => {
                clearTimeout(desiste);
                if (ativo) setPronto(true);
            });
        return () => {
            ativo = false;
            clearTimeout(desiste);
        };
    }, []);

    const valor = useMemo(() => {
        const doBanco = Object.fromEntries(
            Object.entries(salvos).map(([chave, l]) => [chave, l.dados])
        );
        return { ...montarConteudo(doBanco), salvos, recarregar };
    }, [salvos, recarregar]);

    if (!pronto) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-paper">
                <Loader2
                    className="h-6 w-6 animate-spin text-muted"
                    role="status"
                    aria-label="Carregando"
                />
            </div>
        );
    }

    return <ConteudoContext.Provider value={valor}>{children}</ConteudoContext.Provider>;
};
