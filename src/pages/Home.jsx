import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { eixos, PRINCIPIO_EDITORIAL } from '../lib/eixos';
import { cardsDoEixo, cardsAtivos } from '../lib/cards';
import { secaoPorSlug } from '../lib/sections';
import { listarUltimasPublicadas } from '../lib/narrativas';
import { useTituloDaPagina } from '../lib/titulo';

const assinatura = (n) =>
    n.anonima || !n.autor_nome ? 'Anônimo' : n.autor_nome;

/**
 * Home · macroestrutura Ecosystem Index.
 *
 * Duas metades, nesta ordem: o ambiente de formação (4 eixos + transversal,
 * conteúdo curado da dissertação) e o acervo participativo (narrativas enviadas
 * por quem visita). O §9 do material técnico fecha a página.
 *
 * Nenhum excerto de grupo focal aparece aqui fora do card a que pertence — o §8
 * proíbe transformar narrativa em caso individualizado, e um trecho solto em
 * tipo grande na home é exatamente isso.
 */
function Home() {
    useTituloDaPagina('Entre vozes, práticas e pertencimentos');
    const [ultimas, setUltimas] = useState(null);

    useEffect(() => {
        let ativo = true;
        listarUltimasPublicadas(3)
            .then((u) => ativo && setUltimas(u))
            // O acervo participativo é secundário aqui: se o Supabase não
            // responder, a página de formação continua inteira.
            .catch(() => {});
        return () => {
            ativo = false;
        };
    }, []);

    return (
        <>
            {/* 1 · Declaração */}
            <section className="mx-auto w-full max-w-5xl px-gutter pb-14 pt-section">
                <p className="label-caps reveal text-muted" style={{ '--i': 0 }}>
                    Ambiente digital interativo de formação e problematização
                </p>

                <h1
                    className="reveal mt-4 max-w-[16ch] font-display text-display font-semibold text-ink"
                    style={{ '--i': 1 }}
                >
                    Entre vozes, práticas e pertencimentos
                </h1>

                <p
                    className="measure reveal mt-6 text-md text-ink-2"
                    style={{ '--i': 2 }}
                >
                    Experiências de inclusão na Educação Profissional Técnica de Nível
                    Médio, a partir de excertos de grupos focais com estudantes e
                    docentes.
                </p>

                <p
                    className="measure reveal mt-4 text-sm text-ink-2"
                    style={{ '--i': 3 }}
                >
                    <span className="mark-band">{PRINCIPIO_EDITORIAL}</span>
                </p>
            </section>

            {/* 2 · Os eixos */}
            <section className="band-paper-2 border-y border-rule">
                <div className="mx-auto w-full max-w-5xl px-gutter py-section">
                    <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink pb-2">
                        <h2 className="label-caps text-muted">Eixos</h2>
                        <p className="label-caps text-muted">
                            {cardsAtivos.length} cards
                        </p>
                    </div>

                    <ul>
                        {eixos.map((eixo, i) => {
                            const Icon = eixo.icon;
                            const total = cardsDoEixo(eixo.id).length;
                            return (
                                <li
                                    key={eixo.id}
                                    className="reveal border-b border-rule-2"
                                    style={{ '--i': i + 4 }}
                                >
                                    <Link
                                        to={eixo.path}
                                        className="group grid grid-cols-[2.75rem_1fr_2.5rem] items-start gap-x-4 py-7 sm:grid-cols-[3.5rem_1fr_3rem] sm:gap-x-6"
                                    >
                                        {/* §7 — cor, ícone e nome sempre juntos. */}
                                        <span
                                            className={`grid h-11 w-11 place-items-center rounded-edge ${eixo.classes.fundoSuave} ${eixo.classes.texto}`}
                                        >
                                            <Icon className="h-5 w-5" aria-hidden="true" />
                                        </span>

                                        <span className="min-w-0">
                                            <span
                                                className={`label-caps block ${eixo.classes.texto}`}
                                            >
                                                {eixo.rotulo}
                                            </span>
                                            <span className="grow-underline mt-1.5 font-display text-lg font-semibold text-ink sm:text-xl">
                                                {eixo.titulo}
                                            </span>
                                            <span className="measure mt-2 block text-sm text-ink-2">
                                                {eixo.descricao}
                                            </span>
                                        </span>

                                        <span
                                            className="pt-1 text-right font-mono text-sm text-ink-2"
                                            data-numeric=""
                                        >
                                            {total}
                                            <span className="sr-only">
                                                {' '}
                                                {total === 1 ? 'card' : 'cards'}
                                            </span>
                                        </span>
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>

                    <p className="mt-8">
                        <Link to="/busca" className="link-type no-wrap-label">
                            Buscar por palavra-chave ou tema
                        </Link>
                    </p>
                </div>
            </section>

            {/* 3 · Amarração editorial — §9 do material técnico */}
            <section className="band-ink">
                <div className="mx-auto w-full max-w-5xl px-gutter py-section">
                    <p className="measure text-dim">
                        As narrativas reunidas neste ambiente mostram que a inclusão
                        amplia possibilidades de acesso, permanência, participação e
                        pertencimento. Ao mesmo tempo, essas práticas produzem modos de
                        reconhecer os sujeitos, acompanhar seus percursos e estabelecer
                        referências sobre aprendizagem, autonomia, docência e sucesso
                        escolar. A proposta do ambiente é manter essas questões abertas
                        à reflexão coletiva, sem oferecer modelos únicos de inclusão.
                    </p>

                    <p className="mt-10 max-w-[26ch] font-display text-2xl leading-snug text-on-band md:max-w-[32ch] md:text-3xl">
                        Que outras formas de existir, aprender, ensinar e pertencer
                        podem tornar-se possíveis quando deixamos de tomar como natural
                        aquilo que aprendemos a reconhecer como normal?
                    </p>
                </div>
            </section>

            {/* 4 · Acervo participativo */}
            <section className="mx-auto w-full max-w-5xl px-gutter py-section">
                <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-ink pb-2">
                    <h2 className="label-caps text-muted">Acervo de narrativas</h2>
                    <Link to="/envie-sua-voz" className="link-type no-wrap-label text-xs">
                        Envie a sua
                    </Link>
                </div>

                <p className="measure mt-6 text-md text-ink-2">
                    Além dos excertos da pesquisa, este ambiente recebe narrativas de
                    quem quiser contribuir. Escreva, grave em áudio, ou as duas coisas —
                    e publique com ou sem o seu nome. Toda narrativa passa por revisão
                    antes de entrar no acervo.
                </p>

                {ultimas?.length > 0 && (
                    <ul className="mt-8 grid gap-x-10 gap-y-8 md:grid-cols-3">
                        {ultimas.map((n) => {
                            const secao = secaoPorSlug(n.secao);
                            return (
                                <li key={n.id}>
                                    <Link to={`/narrativa/${n.id}`} className="group block">
                                        <p className="label-caps text-muted">
                                            {secao?.title}
                                        </p>
                                        <h3 className="grow-underline mt-2 font-display text-md font-semibold text-ink">
                                            {n.titulo}
                                        </h3>
                                        <p className="mt-2 flex flex-wrap items-center gap-x-2 font-mono text-xs text-muted">
                                            <span>{assinatura(n)}</span>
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
            </section>
        </>
    );
}

export default Home;
