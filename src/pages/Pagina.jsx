import React from 'react';
import { useParams } from 'react-router-dom';
import { useConteudo } from '../contexts/conteudo';
import { useTituloDaPagina } from '../lib/titulo';
import { Blocos } from '../components/Blocos';
import NotFound from './NotFound';

/**
 * Aba criada no painel (/admin/conteudo/paginas) · macroestrutura Long
 * Document. O endereço é `/<slug>`; slug que não é de nenhuma aba publicada
 * cai no 404 — é esta rota que pega todo endereço desconhecido de um nível.
 */
function Pagina() {
    const { slug } = useParams();
    const { paginaPorSlug } = useConteudo();
    const pagina = paginaPorSlug(slug);
    useTituloDaPagina(pagina?.titulo);

    if (!pagina) return <NotFound />;

    return (
        <article className="mx-auto w-full max-w-3xl px-gutter py-section">
            <header className="border-b border-ink pb-6">
                {pagina.rotuloSuperior && (
                    <p className="label-caps reveal text-muted" style={{ '--i': 0 }}>
                        {pagina.rotuloSuperior}
                    </p>
                )}
                <h1
                    className="reveal mt-3 font-display text-display-s font-semibold text-ink"
                    style={{ '--i': 1 }}
                >
                    {pagina.titulo}
                </h1>
                {pagina.resumo && (
                    <p
                        className="measure reveal mt-4 text-md text-ink-2"
                        style={{ '--i': 2 }}
                    >
                        {pagina.resumo}
                    </p>
                )}
            </header>

            <div className="mt-10">
                <Blocos blocos={pagina.blocos} />
            </div>
        </article>
    );
}

export default Pagina;
