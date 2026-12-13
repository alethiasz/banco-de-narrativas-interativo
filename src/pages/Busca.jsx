import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { useConteudo } from '../contexts/conteudo';
import { MarcaDoEixo } from '../components/MarcaDoEixo';
import { Field } from '../components/ui/Field';
import { Input } from '../components/ui/Input';
import { cn } from '../lib/utils';
import { useTituloDaPagina } from '../lib/titulo';

/** Filtro por tag: botão de verdade, com `aria-pressed`, não um link falso. */
const Tag = ({ ativa, children, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        aria-pressed={ativa}
        className={cn(
            'no-wrap-label rounded-edge border px-2.5 py-1 font-mono text-xs',
            'transition-[background-color,border-color,color] duration-(--duration-short) ease-out',
            ativa
                ? 'border-ink bg-ink text-paper'
                : 'border-rule text-ink-2 hover:border-ink-2 hover:text-ink'
        )}
    >
        {children}
    </button>
);

/**
 * Navegação por palavra-chave, eixo e tag — os três caminhos que o §7 do
 * material técnico exige. A busca varre também o texto dos excertos: quem
 * lembra de uma frase que ouviu numa formação precisa achar o card por ela.
 */
function Busca() {
    const { buscarCards, todasAsTags, eixos, eixoPorId } = useConteudo();
    useTituloDaPagina('Buscar no ambiente');
    const [termo, setTermo] = useState('');
    const [eixoFiltro, setEixoFiltro] = useState(null);
    const [tagFiltro, setTagFiltro] = useState(null);

    const resultados = buscarCards(termo, {
        eixo: eixoFiltro,
        tag: tagFiltro,
    });

    const limpar = () => {
        setTermo('');
        setEixoFiltro(null);
        setTagFiltro(null);
    };

    const filtrando = Boolean(termo || eixoFiltro || tagFiltro);

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <header className="border-b border-ink pb-6">
                <h1 className="font-display text-display-s font-semibold text-ink">
                    Buscar no ambiente
                </h1>
                <p className="measure mt-3 text-md text-ink-2">
                    Procure por uma palavra, um eixo ou um tema. A busca alcança
                    também o texto dos excertos.
                </p>
            </header>

            <div className="mt-8 max-w-md">
                <Field label="Palavra-chave">
                    {({ id }) => (
                        <div className="relative">
                            <Search
                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                                aria-hidden="true"
                            />
                            <Input
                                id={id}
                                type="search"
                                value={termo}
                                onChange={(e) => setTermo(e.target.value)}
                                placeholder="pertencimento, mínimo, motivação…"
                                className="pl-9"
                            />
                        </div>
                    )}
                </Field>
            </div>

            <div className="mt-6">
                <h2 className="label-caps text-muted">Eixo</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                    {eixos.map((e) => (
                        <Tag
                            key={e.id}
                            ativa={eixoFiltro === e.id}
                            onClick={() =>
                                setEixoFiltro(eixoFiltro === e.id ? null : e.id)
                            }
                        >
                            {e.rotulo}
                        </Tag>
                    ))}
                </div>
            </div>

            <div className="mt-6">
                <h2 className="label-caps text-muted">Tema</h2>
                <div className="mt-3 flex flex-wrap gap-2">
                    {todasAsTags.map((t) => (
                        <Tag
                            key={t}
                            ativa={tagFiltro === t}
                            onClick={() => setTagFiltro(tagFiltro === t ? null : t)}
                        >
                            {t}
                        </Tag>
                    ))}
                </div>
            </div>

            <div className="mt-10 flex flex-wrap items-baseline justify-between gap-3 border-b border-ink pb-2">
                <p className="label-caps text-muted" role="status" aria-live="polite">
                    {resultados.length}{' '}
                    {resultados.length === 1 ? 'card encontrado' : 'cards encontrados'}
                </p>
                {filtrando && (
                    <button
                        type="button"
                        onClick={limpar}
                        className="no-wrap-label text-xs text-ink-2 underline-offset-4 hover:text-ink hover:underline"
                    >
                        Limpar filtros
                    </button>
                )}
            </div>

            {resultados.length === 0 ? (
                <p className="measure mt-8 text-ink-2">
                    Nenhum card corresponde a esses filtros. Tente uma palavra mais
                    curta, ou limpe os filtros para ver os treze.
                </p>
            ) : (
                <ul>
                    {resultados.map((c) => {
                        const eixo = eixoPorId(c.eixo);
                        return (
                            <li key={c.id} className="border-b border-rule-2 py-6">
                                <MarcaDoEixo eixo={eixo} />
                                <p className="mt-2">
                                    <Link
                                        to={`${eixo.path}#${c.slug}`}
                                        className="group inline-block"
                                    >
                                        <span className="grow-underline font-display text-lg font-semibold text-ink">
                                            {c.titulo}
                                        </span>
                                    </Link>
                                </p>
                                <p className="measure mt-2 text-sm text-ink-2">
                                    {c.teaser}
                                </p>
                                <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
                                    <span>{c.id}</span>
                                    <span aria-hidden="true">·</span>
                                    <span>{c.tags.join(' · ')}</span>
                                </p>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export default Busca;
