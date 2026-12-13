import React from 'react';
import { Link } from 'react-router-dom';
import { useConteudo } from '../../contexts/conteudo';
import { COLECOES } from '../../lib/esquemas';
import { useTituloDaPagina } from '../../lib/titulo';
import { CabecalhoAdmin } from '../../components/admin/CabecalhoAdmin';

const formatarData = (iso) =>
    new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

/**
 * Índice do conteúdo editável · Index-First. Uma linha por coleção, dizendo
 * se o site mostra a versão original ou uma editada.
 */
function AdminConteudo() {
    useTituloDaPagina('Conteúdo e abas · Administração');
    const { salvos, paginas } = useConteudo();

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <CabecalhoAdmin
                titulo="Conteúdo e abas"
                trilha={[{ to: '/admin', rotulo: 'Administração' }]}
                descricao="Escolha o que editar. Nada muda no site até você salvar, e toda versão anterior fica guardada."
            />

            <ol>
                {COLECOES.map((c, i) => {
                    const salvo = salvos[c.chave];
                    return (
                        <li key={c.chave} className="border-b border-rule-2">
                            <Link
                                to={`/admin/conteudo/${c.chave}`}
                                className="group grid grid-cols-[2.5rem_1fr] items-start gap-x-4 py-7 sm:grid-cols-[3.5rem_1fr] sm:gap-x-6"
                            >
                                <span className="numeral-display text-3xl sm:text-4xl" aria-hidden="true">
                                    {i + 1}
                                </span>
                                <span className="min-w-0">
                                    <span className="grow-underline font-display text-xl font-semibold text-ink">
                                        {c.chave === 'paginas' ? 'Abas criadas' : c.titulo}
                                    </span>
                                    <span className="measure mt-2 block text-sm text-ink-2">
                                        {c.descricao}
                                    </span>
                                    <span className="mt-2 block font-mono text-xs text-muted">
                                        {c.chave === 'paginas' &&
                                            `${paginas.length} ${paginas.length === 1 ? 'aba publicada' : 'abas publicadas'} · `}
                                        {salvo
                                            ? `Editado em ${formatarData(salvo.atualizado_em)}`
                                            : 'Conteúdo original, nunca editado'}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}

export default AdminConteudo;
