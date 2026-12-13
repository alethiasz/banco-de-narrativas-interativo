import React, { useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { cn } from '../lib/utils';
import { useConteudo } from '../contexts/conteudo';
import { DiagramaNEE } from './DiagramaNEE';

/**
 * Cabeçalho de bloco interno — os cinco tempos previstos no §2 do material.
 * O título do card é h2 (o h1 é o do eixo), então os blocos são h3.
 */
const Bloco = ({ titulo, children, className }) => (
    <section className={cn('mt-8', className)}>
        <h3 className="label-caps text-muted">{titulo}</h3>
        <div className="mt-3">{children}</div>
    </section>
);

/** Excerto de grupo focal. O código de anonimização fica visível — §2 e §8. */
const Excerto = ({ excerto, eixo }) => (
    <figure className={cn('m-0 border-l-2 pl-5', eixo.classes.borda)}>
        <blockquote className="measure text-md leading-relaxed text-ink">
            “{excerto.texto}”
        </blockquote>
        <figcaption className="mt-3 font-mono text-xs text-muted">
            {excerto.papel}
            {excerto.codigo && (
                <>
                    {' '}
                    <span className={eixo.classes.texto}>({excerto.codigo})</span>
                </>
            )}
        </figcaption>
    </figure>
);

/**
 * Card expansível — o formato de leitura do Produto Educacional (§2).
 *
 * Fechado mostra só título e chamada; aberto revela VOZES → PARA PENSAR →
 * QUESTÕES QUE FICAM → EM MOVIMENTO → PARA APROFUNDAR.
 *
 * O gatilho é um `<button>` de verdade com `aria-expanded` e `aria-controls`,
 * não um `<details>`: o §7 pede que o estado expandido/recolhido seja informado
 * programaticamente, e o `<details>` comunica isso por outro caminho.
 */
export const CardExpansivel = ({ card, abertoInicialmente = false }) => {
    const [aberto, setAberto] = useState(abertoInicialmente);
    const painelId = useId();
    const tituloId = `${painelId}-titulo`;
    const { eixoPorId, cardPorId, percursoDoExcerto, textos } = useConteudo();
    const eixo = eixoPorId(card.eixo);
    const Icon = card.icon;

    const relacionados = (card.relacionados ?? [])
        .map(cardPorId)
        .filter(Boolean);

    return (
        <article
            id={card.slug}
            className="scroll-mt-8 border-b border-rule-2 py-7"
        >
            <h2 id={tituloId} className="m-0">
                <button
                    type="button"
                    aria-expanded={aberto}
                    aria-controls={painelId}
                    // Só o título fica dentro do botão: o nome acessível é o
                    // próprio texto visível, sem aria-label (WCAG 2.5.3). A
                    // chamada e o código vêm logo abaixo, fora do botão.
                    onClick={() => setAberto((v) => !v)}
                    className="group grid w-full grid-cols-[auto_1fr_auto] items-start gap-x-4 text-left"
                >
                    {/* O ícone é decorativo: o título ao lado e a marca do eixo no
                        topo da página já carregam o significado, que é o que o §7
                        pede ao proibir o ícone como fonte única. */}
                    <span
                        className={cn(
                            'mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-edge',
                            eixo.classes.fundoSuave,
                            eixo.classes.texto
                        )}
                        aria-hidden="true"
                    >
                        <Icon className="h-4 w-4" />
                    </span>

                    <span className="min-w-0 pt-0.5">
                        <span className="grow-underline font-display text-lg font-semibold text-ink sm:text-xl">
                            {card.titulo}
                        </span>
                    </span>

                    <ChevronDown
                        className={cn(
                            'mt-2 h-4 w-4 shrink-0 text-muted',
                            'transition-transform duration-(--duration-short) ease-out',
                            aberto && 'rotate-180'
                        )}
                        aria-hidden="true"
                    />
                </button>
            </h2>

            {/* Alinhado ao título: ícone de 2.25rem + vão de 1rem. */}
            <div className="pl-13 pr-8">
                <p className="measure mt-2 text-sm text-ink-2">{card.teaser}</p>
                <p className="mt-2 font-mono text-xs text-muted">{card.id}</p>
            </div>

            {/* Sem animação de altura: `hidden` mantém o conteúdo fora da ordem
                de foco e evita o salto de layout que um accordion animado dá em
                textos deste tamanho. */}
            <div
                id={painelId}
                role="region"
                aria-labelledby={tituloId}
                hidden={!aberto}
                className="pl-0 sm:pl-13"
            >
                {card.destaque && (
                    <p
                        className={cn(
                            'mt-6 font-display text-xl leading-snug',
                            eixo.classes.texto
                        )}
                    >
                        “{card.destaque}”
                    </p>
                )}

                {card.avisoEditorial && (
                    <p
                        className="measure mt-6 border border-rule bg-paper-2 px-4 py-3 text-sm text-ink"
                        role="note"
                    >
                        <span className="label-caps block text-muted">
                            Aviso editorial
                        </span>
                        <span className="mt-1 block">{card.avisoEditorial}</span>
                    </p>
                )}

                {card.conceitual ? (
                    <Bloco titulo="Card conceitual">
                        {card.notaDeCard && (
                            <p className="measure text-sm text-ink-2">
                                {card.notaDeCard}
                            </p>
                        )}
                        {/* O diagrama é o do E3-C02 (§4); outro card
                            conceitual criado no painel não herda o desenho. */}
                        {card.id === 'E3-C02' && (
                            <div className="mt-6">
                                <DiagramaNEE />
                            </div>
                        )}
                    </Bloco>
                ) : (
                    <Bloco titulo="Vozes">
                        <div className="grid gap-6">
                            {card.excertos.map((e, i) => {
                                const percurso = percursoDoExcerto(card.id, e.codigo);
                                return (
                                    <div key={i}>
                                        <Excerto excerto={e} eixo={eixo} />
                                        {/* Especificação DUA §2: o link só
                                            existe sob o excerto que é o
                                            mesmo do percurso. */}
                                        {percurso && (
                                            <p className="mt-3 pl-5.5 text-sm">
                                                <Link
                                                    to={percurso.path}
                                                    className="link-type inline-flex items-center gap-1.5"
                                                >
                                                    Explorar esta narrativa em
                                                    diálogo com o DUA
                                                    <ArrowRight
                                                        className="h-3.5 w-3.5"
                                                        aria-hidden="true"
                                                    />
                                                </Link>
                                            </p>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </Bloco>
                )}

                <Bloco titulo="Para pensar">
                    <p className="measure text-md leading-relaxed text-ink">
                        {card.paraPensar}
                    </p>
                </Bloco>

                <Bloco titulo="Questões que ficam">
                    <ul className="measure grid gap-3">
                        {card.questoes.map((q, i) => (
                            <li
                                key={i}
                                className="grid grid-cols-[auto_1fr] gap-x-3 text-ink"
                            >
                                <span
                                    className={cn('font-mono text-sm', eixo.classes.texto)}
                                    aria-hidden="true"
                                >
                                    ?
                                </span>
                                <span>{q}</span>
                            </li>
                        ))}
                    </ul>
                </Bloco>

                <div className="mt-8 grid gap-6 border-t border-rule-2 pt-6 md:grid-cols-2">
                    <section>
                        <h3 className="label-caps text-muted">Em movimento</h3>
                        <p className="mt-2 text-sm text-ink-2">{card.emMovimento}</p>
                    </section>
                    <section>
                        <h3 className="label-caps text-muted">Para aprofundar</h3>
                        <p className="mt-2 text-sm text-ink-2">{card.referencias}</p>
                    </section>
                </div>

                {relacionados.length > 0 && (
                    <Bloco titulo="Continuar pensando">
                        <ul className="grid gap-2">
                            {relacionados.map((r) => {
                                const eixoDoRelacionado = eixoPorId(r.eixo);
                                return (
                                    <li key={r.id}>
                                        <Link
                                            to={`${eixoDoRelacionado.path}#${r.slug}`}
                                            className="link-type text-sm"
                                        >
                                            {r.titulo}
                                        </Link>{' '}
                                        <span className="font-mono text-xs text-muted">
                                            {eixoDoRelacionado.rotulo} · {r.id}
                                        </span>
                                    </li>
                                );
                            })}
                        </ul>
                    </Bloco>
                )}

                <p className="mt-8 font-mono text-xs text-muted">
                    Fonte: {card.fonte}. {textos.fonteComumDosCards}
                </p>
            </div>
        </article>
    );
};
