import React, { useEffect } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import { useConteudo } from '../contexts/conteudo';
import { CardExpansivel } from '../components/CardExpansivel';
import { MarcaDoEixo } from '../components/MarcaDoEixo';
import NotFound from './NotFound';
import { useTituloDaPagina } from '../lib/titulo';

/**
 * Um eixo e seus cards · macroestrutura Index-First.
 *
 * `eixoId` vem da URL (/eixos/:eixoId); eixo desconhecido ou despublicado no
 * painel cai no 404.
 * O hash da URL abre um card específico — é o que faz o "slug: URL amigável"
 * do §5 valer para compartilhar um card numa formação.
 */
function Eixo() {
    const { eixoId } = useParams();
    const { eixoPorId, cardsDoEixo, relacionadosAoEixo } = useConteudo();
    const eixo = eixoPorId(eixoId);
    useTituloDaPagina(eixo && `${eixo.rotulo} · ${eixo.titulo}`);
    const { hash } = useLocation();
    const alvo = hash ? decodeURIComponent(hash.slice(1)) : null;

    useEffect(() => {
        if (!alvo) return;
        // O card já renderiza aberto; aqui só levamos a página até ele.
        document.getElementById(alvo)?.scrollIntoView({ block: 'start' });
    }, [alvo]);

    if (!eixo) return <NotFound />;

    const cards = cardsDoEixo(eixoId);
    const transversais = relacionadosAoEixo(eixoId);
    const Icon = eixo.icon;

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <header>
                <p
                    className={`reveal inline-flex items-center gap-3 ${eixo.classes.texto}`}
                    style={{ '--i': 0 }}
                >
                    <Icon className="h-6 w-6" aria-hidden="true" />
                    <span className="label-caps text-xs">{eixo.rotulo}</span>
                </p>

                <h1
                    className="reveal mt-4 font-display text-display-s font-semibold text-ink"
                    style={{ '--i': 1 }}
                >
                    {eixo.titulo}
                </h1>

                <p
                    className="measure reveal mt-4 text-md text-ink-2"
                    style={{ '--i': 2 }}
                >
                    {eixo.descricao}
                </p>

                <p
                    className="reveal mt-6 font-mono text-xs text-muted"
                    style={{ '--i': 3 }}
                >
                    {cards.length} {cards.length === 1 ? 'card' : 'cards'} · abra
                    para ler os excertos e as questões
                </p>

                <hr
                    className="rule-double reveal-rule mt-8"
                    style={{ '--i': 4 }}
                    aria-hidden="true"
                />
            </header>

            <div className="mt-2">
                {cards.map((card) => (
                    <CardExpansivel
                        key={card.id}
                        card={card}
                        abertoInicialmente={card.slug === alvo}
                    />
                ))}
            </div>

            {/* §4, TR-C01: o card transversal aparece como conteúdo relacionado
                nos eixos 2 e 4 — por relação, sem duplicar o conteúdo. */}
            {transversais.length > 0 && (
                <section className="mt-12">
                    <h2 className="label-caps border-b border-ink pb-2 text-muted">
                        Também atravessa este eixo
                    </h2>
                    <ul className="mt-6 grid gap-5">
                        {transversais.map((c) => {
                            const eixoDele = eixoPorId(c.eixo);
                            return (
                                <li key={c.id}>
                                    <MarcaDoEixo eixo={eixoDele} />
                                    <p className="mt-2">
                                        <Link
                                            to={`${eixoDele.path}#${c.slug}`}
                                            className="link-type font-display text-md"
                                        >
                                            {c.titulo}
                                        </Link>
                                    </p>
                                    <p className="measure mt-1 text-sm text-ink-2">
                                        {c.teaser}
                                    </p>
                                </li>
                            );
                        })}
                    </ul>
                </section>
            )}
        </div>
    );
}

export default Eixo;
