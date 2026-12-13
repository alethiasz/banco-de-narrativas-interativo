import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useConteudo } from '../contexts/conteudo';
import { EtiquetaDeGatilho, ResumoDoAviso } from '../components/AvisoDeGatilho';
import { listarPublicadas } from '../lib/narrativas';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import NotFound from './NotFound';
import { useTituloDaPagina } from '../lib/titulo';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });

const resumir = (texto, limite = 240) => {
    if (!texto) return null;
    return texto.length <= limite ? texto : `${texto.slice(0, limite).trimEnd()}…`;
};

/**
 * Índice de uma seção · macroestrutura Index-First.
 * `slug` vem das rotas geradas em src/App.jsx a partir de src/lib/sections.js.
 */
function Section({ slug }) {
    const { secaoPorSlug } = useConteudo();
    const secao = secaoPorSlug(slug);
    useTituloDaPagina(secao?.title);

    const [narrativas, setNarrativas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        if (!secao) return undefined;
        // Sem setCarregando(true) aqui: cada seção é uma Route distinta, então
        // trocar de seção remonta o componente com o estado inicial.
        let ativo = true;

        listarPublicadas(slug)
            .then((d) => ativo && setNarrativas(d))
            .catch((e) => ativo && setErro(e))
            .finally(() => ativo && setCarregando(false));

        return () => {
            ativo = false;
        };
    }, [slug, secao]);

    if (!secao) return <NotFound />;

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            {/* Numeral empilhado acima do título, nunca ao lado: rótulo à
                esquerda com heading à direita é o tell editorial-templado. */}
            <header>
                <p
                    className="numeral-display reveal text-3xl"
                    style={{ '--i': 0 }}
                    aria-hidden="true"
                >
                    {secao.numeral}
                </p>
                <h1
                    className="reveal mt-3 font-display text-display-s font-semibold text-ink"
                    style={{ '--i': 1 }}
                >
                    {secao.title}
                </h1>
                <p
                    className="measure reveal mt-4 text-md text-ink-2"
                    style={{ '--i': 2 }}
                >
                    {secao.description}
                </p>
                <hr className="rule-double reveal-rule mt-8" style={{ '--i': 3 }} aria-hidden="true" />
            </header>

            {erro && (
                <div className="mt-8">
                    <ErrorState error={erro} />
                </div>
            )}

            {carregando ? (
                <PageSpinner label={`Carregando ${secao.title}`} />
            ) : narrativas.length === 0 && !erro ? (
                <EmptyState
                    className="border-t-0"
                    title="Nenhuma narrativa publicada ainda"
                    description="Esta seção do acervo está começando. Sua contribuição pode ser a primeira."
                    action={
                        <Link to="/envie-sua-voz" className="link-type no-wrap-label">
                            Enviar minha narrativa
                        </Link>
                    }
                />
            ) : (
                <ul>
                    {narrativas.map((n) => {
                        const trecho = resumir(n.conteudo);
                        return (
                            <li key={n.id} className="border-b border-rule-2">
                                <Link
                                    to={`/narrativa/${n.id}`}
                                    className="group block py-7"
                                >
                                    <h2 className="grow-underline font-display text-lg font-semibold text-ink sm:text-xl">
                                        {n.titulo}
                                    </h2>

                                    {/* Com aviso, a lista não mostra trecho do
                                        relato — só o aviso. */}
                                    {n.aviso_gatilho ? (
                                        <div className="mt-2">
                                            <EtiquetaDeGatilho />
                                            <ResumoDoAviso
                                                motivo={n.motivo_gatilho}
                                                className="measure mt-2 text-sm text-ink-2"
                                            />
                                        </div>
                                    ) : trecho ? (
                                        <p className="measure mt-2 text-ink-2">{trecho}</p>
                                    ) : (
                                        <p className="mt-2 text-sm text-muted">
                                            Relato em áudio, sem transcrição.
                                        </p>
                                    )}

                                    <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
                                        <span>
                                            {n.anonima || !n.autor_nome
                                                ? 'Anônimo'
                                                : n.autor_nome}
                                        </span>
                                        <span aria-hidden="true">·</span>
                                        <time dateTime={n.criado_em}>
                                            {formatarData(n.criado_em)}
                                        </time>
                                        {n.audio_path && (
                                            <>
                                                <span aria-hidden="true">·</span>
                                                <span className="uppercase tracking-[0.14em]">
                                                    Com áudio
                                                </span>
                                            </>
                                        )}
                                    </p>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export default Section;
