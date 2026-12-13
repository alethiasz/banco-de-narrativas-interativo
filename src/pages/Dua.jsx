import React, { useEffect, useId, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { eixoPorId } from '../lib/eixos';
import {
    APRESENTACAO,
    biblioteca,
    CATEGORIAS_BIBLIOTECA,
    CONGRESSO,
    DISSERTACAO,
    percursos,
    PRINCIPIO_ORIENTADOR,
    rotuloDaCategoria,
    SECOES_DUA,
    TITULO_PAGINA,
} from '../lib/dua';
import { useTituloDaPagina } from '../lib/titulo';
import { MarcaDoEixo } from '../components/MarcaDoEixo';
import { LinkExterno } from '../components/LinkExterno';
import { Badge } from '../components/ui/Badge';
import { cn } from '../lib/utils';

/** Título de seção da página: versalete sobre fio de tinta, como em Eixo e Busca. */
const TituloDeSecao = ({ id, children }) => (
    <h2
        id={id}
        className="label-caps border-b border-ink pb-2 text-muted"
    >
        {children}
    </h2>
);

/** Filtro da biblioteca: botão de verdade com `aria-pressed`, como em Busca. */
const Filtro = ({ ativo, onClick, children }) => (
    <button
        type="button"
        onClick={onClick}
        aria-pressed={ativo}
        className={cn(
            'no-wrap-label inline-flex min-h-11 items-center rounded-edge border px-3 font-mono text-xs',
            'transition-[background-color,border-color,color] duration-(--duration-short) ease-out',
            ativo
                ? 'border-ink bg-ink text-paper'
                : 'border-rule text-ink-2 hover:border-ink-2 hover:text-ink'
        )}
    >
        {children}
    </button>
);

function Biblioteca() {
    const [categoria, setCategoria] = useState('todos');
    const rotuloId = useId();

    const itens =
        categoria === 'todos'
            ? biblioteca
            : biblioteca.filter((b) => b.categoria === categoria);

    return (
        <section aria-labelledby={`${rotuloId}-titulo`} className="mt-12">
            <h3
                id={`${rotuloId}-titulo`}
                className="font-display text-xl font-semibold text-ink"
            >
                Biblioteca acadêmica e formativa
            </h3>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-3">
                <p id={rotuloId} className="text-sm text-ink-2">
                    Mostrar:
                </p>
                <div
                    role="group"
                    aria-labelledby={rotuloId}
                    className="flex flex-wrap gap-2"
                >
                    {CATEGORIAS_BIBLIOTECA.map((c) => (
                        <Filtro
                            key={c.id}
                            ativo={categoria === c.id}
                            onClick={() => setCategoria(c.id)}
                        >
                            {c.rotulo}
                        </Filtro>
                    ))}
                </div>
            </div>

            {/* Os botões continuam onde estão ao filtrar, então o foco não se
                perde; a contagem é o que o leitor de tela ouve. */}
            <p
                className="label-caps mt-6 border-b border-rule pb-2 text-muted"
                role="status"
            >
                {itens.length} {itens.length === 1 ? 'referência' : 'referências'}
                {categoria !== 'todos' && ` · ${rotuloDaCategoria(categoria)}`}
            </p>

            <ul>
                {itens.map((item) => (
                    <li key={item.id} className="border-b border-rule-2 py-6">
                        <article>
                            <p className="label-caps text-muted">
                                {rotuloDaCategoria(item.categoria)}
                            </p>
                            <h4 className="mt-1.5 font-display text-lg font-semibold text-ink">
                                {item.titulo}
                            </h4>
                            {item.referencia && (
                                <p className="measure mt-2 font-mono text-xs leading-relaxed text-ink-2">
                                    {item.referencia}
                                </p>
                            )}
                            <p className="measure mt-2 text-sm text-ink-2">
                                {item.resumo}
                            </p>
                            <p className="measure mt-2 text-sm text-ink">
                                <span className="font-medium">Para a formação:</span>{' '}
                                {item.uso}
                            </p>
                            {item.link && (
                                <p className="mt-3 text-sm">
                                    <LinkExterno
                                        href={item.link.href}
                                        idioma={item.link.idioma}
                                    >
                                        {item.link.rotulo}
                                    </LinkExterno>
                                </p>
                            )}
                        </article>
                    </li>
                ))}
            </ul>
        </section>
    );
}

/**
 * Aba "Narrativas e DUA" · macroestrutura Long Document com um índice no meio.
 *
 * As quatro seções do §2 da especificação são âncoras numa página só, não
 * abas dinâmicas: o guia de acessibilidade (§5) prefere navegação por âncoras,
 * que funciona com teclado, leitor de tela e botão Voltar sem nenhum ARIA
 * extra. Os percursos, longos demais para um accordion, são páginas próprias.
 */
function Dua() {
    useTituloDaPagina(TITULO_PAGINA);
    const { hash } = useLocation();
    const alvo = hash ? decodeURIComponent(hash.slice(1)) : null;

    // Chegando de outra rota (o "voltar aos percursos" de um percurso), o
    // navegador não rola até a âncora sozinho: a página ainda não existia.
    useEffect(() => {
        if (!alvo) return;
        document.getElementById(alvo)?.scrollIntoView({ block: 'start' });
    }, [alvo]);

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <header>
                <p className="label-caps reveal text-muted" style={{ '--i': 0 }}>
                    Formação docente
                </p>
                <h1
                    className="reveal mt-4 font-display text-display-s font-semibold text-ink"
                    style={{ '--i': 1 }}
                >
                    {TITULO_PAGINA}
                </h1>
                <p
                    className="measure reveal mt-4 text-md text-ink-2"
                    style={{ '--i': 2 }}
                >
                    <span className="mark-band">{PRINCIPIO_ORIENTADOR}</span>
                </p>

                <nav
                    aria-label="Seções desta página"
                    className="reveal mt-8 border-y border-rule py-3"
                    style={{ '--i': 3 }}
                >
                    <ul className="flex flex-wrap gap-x-6 gap-y-2">
                        {SECOES_DUA.map((s) => (
                            <li key={s.id}>
                                <a
                                    href={`#${s.id}`}
                                    className="no-wrap-label inline-flex min-h-11 items-center text-sm text-ink-2 underline underline-offset-4 hover:text-ink hover:decoration-2"
                                >
                                    {s.titulo}
                                </a>
                            </li>
                        ))}
                    </ul>
                </nav>
            </header>

            {/* 1 · Apresentação — §3, texto integral */}
            <section
                id="apresentacao"
                aria-labelledby="apresentacao-titulo"
                className="mt-14 scroll-mt-8"
            >
                <TituloDeSecao id="apresentacao-titulo">Apresentação</TituloDeSecao>
                <h3 className="mt-6 max-w-[30ch] font-display text-2xl font-semibold text-ink">
                    {APRESENTACAO.titulo}
                </h3>
                <p className="measure mt-6 font-display text-lg leading-snug text-ink">
                    {APRESENTACAO.pergunta}
                </p>
                <div className="measure mt-6 grid gap-5 text-md leading-relaxed text-ink">
                    {APRESENTACAO.paragrafos.map((p) => (
                        <p key={p.slice(0, 32)}>{p}</p>
                    ))}
                </div>
                <p className="measure mt-8 border-l-2 border-accent pl-5 text-md leading-relaxed text-ink">
                    {APRESENTACAO.fechamento}
                </p>
            </section>

            {/* 2 · Percursos — índice; cada percurso é uma página */}
            <section
                id="percursos"
                aria-labelledby="percursos-titulo"
                className="mt-section scroll-mt-8"
            >
                <TituloDeSecao id="percursos-titulo">
                    Percursos formativos
                </TituloDeSecao>
                <p className="measure mt-6 text-ink-2">
                    Cinco percursos, um para cada eixo do ambiente. Cada um parte de
                    um excerto da pesquisa e segue por uma leitura problematizadora,
                    um diálogo com o DUA, perguntas abertas e uma atividade de
                    formação.
                </p>

                <ol className="mt-4">
                    {percursos.map((p) => {
                        const eixo = eixoPorId(p.eixo);
                        return (
                            <li key={p.slug} className="border-b border-rule-2">
                                <Link
                                    to={p.path}
                                    className="group grid grid-cols-[2.5rem_1fr] items-start gap-x-4 py-6 sm:grid-cols-[3.5rem_1fr] sm:gap-x-6"
                                >
                                    <span
                                        className="numeral-display text-3xl sm:text-4xl"
                                        aria-hidden="true"
                                    >
                                        {p.numero}
                                    </span>
                                    <span className="min-w-0">
                                        <MarcaDoEixo eixo={eixo} />
                                        <span className="mt-1.5 block">
                                            <span className="grow-underline font-display text-lg font-semibold text-ink sm:text-xl">
                                                {p.titulo}
                                            </span>
                                        </span>
                                        <span className="mt-2 block text-sm text-ink-2">
                                            Atividade: {p.atividade.titulo}
                                        </span>
                                    </span>
                                </Link>
                            </li>
                        );
                    })}
                </ol>
            </section>

            {/* 3 · Fundamentos e biblioteca — §5 */}
            <section
                id="fundamentos"
                aria-labelledby="fundamentos-titulo"
                className="mt-section scroll-mt-8"
            >
                <TituloDeSecao id="fundamentos-titulo">
                    Fundamentos e biblioteca
                </TituloDeSecao>

                <p className="measure mt-6 text-ink-2">
                    As aproximações com o Desenho Universal para a Aprendizagem são
                    diálogos interpretativos, posteriores à pesquisa — não o seu
                    fundamento original. As referências abaixo reúnem as diretrizes
                    do DUA e os estudos críticos que sustentam as leituras dos
                    percursos.
                </p>

                <section
                    aria-labelledby="dissertacao-titulo"
                    className="band-paper-2 mt-8 border-y border-rule px-5 py-6 sm:px-6"
                >
                    <h3
                        id="dissertacao-titulo"
                        className="font-display text-xl font-semibold text-ink"
                    >
                        A pesquisa de origem
                    </h3>
                    <p className="measure mt-3 font-mono text-xs leading-relaxed text-ink-2">
                        {DISSERTACAO.referencia}
                    </p>
                    <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-ink-2">
                        {DISSERTACAO.linkTextoIntegral ? (
                            <LinkExterno href={DISSERTACAO.linkTextoIntegral}>
                                Ler a dissertação completa
                            </LinkExterno>
                        ) : (
                            <>
                                <Badge tone="espera">Em breve</Badge>
                                <span>Texto integral e resumo metodológico</span>
                            </>
                        )}
                    </p>
                </section>

                <Biblioteca />
            </section>

            {/* 4 · Congresso DUA.BR — §6 */}
            <section
                id="congresso"
                aria-labelledby="congresso-titulo"
                className="mt-section scroll-mt-8"
            >
                <TituloDeSecao id="congresso-titulo">Congresso DUA.BR</TituloDeSecao>
                <h3 className="mt-6 font-display text-2xl font-semibold text-ink">
                    {CONGRESSO.titulo}
                </h3>
                <div className="measure mt-5 grid gap-4 text-ink">
                    {CONGRESSO.paragrafos.map((p) => (
                        <p key={p.slice(0, 32)}>{p}</p>
                    ))}
                </div>

                <h4 className="label-caps mt-10 text-muted">Materiais</h4>
                <ul className="mt-3 border-t border-rule">
                    {CONGRESSO.materiais.map((m) => (
                        <li
                            key={m.id}
                            className="grid gap-x-6 gap-y-2 border-b border-rule-2 py-5 sm:grid-cols-[1fr_auto] sm:items-baseline"
                        >
                            <div>
                                <p className="font-display text-lg font-semibold text-ink">
                                    {m.titulo}
                                </p>
                                <p className="mt-1 text-sm text-ink-2">{m.descricao}</p>
                            </div>
                            {m.href ? (
                                <LinkExterno href={m.href} className="text-sm">
                                    {m.rotuloLink}
                                </LinkExterno>
                            ) : (
                                <p>
                                    <Badge tone="espera">Em breve</Badge>
                                    <span className="sr-only"> — ainda não publicado</span>
                                </p>
                            )}
                        </li>
                    ))}
                </ul>
            </section>
        </div>
    );
}

export default Dua;
