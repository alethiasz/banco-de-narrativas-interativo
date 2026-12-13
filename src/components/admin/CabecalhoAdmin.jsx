import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/auth';
import { cn } from '../../lib/utils';

/** As áreas do painel. `admin: true` = só administrador vê. */
const AREAS = [
    { to: '/admin', rotulo: 'Início', fim: true },
    { to: '/admin/narrativas', rotulo: 'Narrativas' },
    { to: '/admin/usuarios', rotulo: 'Usuários', admin: true },
    { to: '/admin/conteudo', rotulo: 'Conteúdo e abas', admin: true },
    { to: '/admin/arquivos', rotulo: 'Arquivos', admin: true },
];

/**
 * Topo de toda tela do painel: trilha, título, explicação curta e a navegação
 * entre as áreas — sempre no mesmo lugar, para ninguém se perder.
 */
export const CabecalhoAdmin = ({ titulo, descricao, trilha = [], children }) => {
    const { ehAdmin } = useAuth();
    const areas = AREAS.filter((a) => !a.admin || ehAdmin);

    return (
        <header>
            <nav aria-label="Áreas da administração" className="border-b border-rule">
                <ul className="-mb-px flex flex-wrap gap-x-6">
                    {areas.map((a) => (
                        <li key={a.to}>
                            <NavLink
                                to={a.to}
                                end={a.fim}
                                className={({ isActive }) =>
                                    cn(
                                        'no-wrap-label inline-flex min-h-11 items-center border-b-2 text-sm transition-colors duration-(--duration-short) ease-out',
                                        isActive
                                            ? 'border-accent font-medium text-ink'
                                            : 'border-transparent text-ink-2 hover:border-rule hover:text-ink'
                                    )
                                }
                            >
                                {a.rotulo}
                            </NavLink>
                        </li>
                    ))}
                </ul>
            </nav>

            {trilha.length > 0 && (
                <nav aria-label="Trilha" className="mt-6">
                    <ol className="flex flex-wrap items-center gap-x-2 font-mono text-xs text-muted">
                        {trilha.map((t) => (
                            <li key={t.to} className="flex items-center gap-2">
                                <Link to={t.to} className="link-type">
                                    {t.rotulo}
                                </Link>
                                <span aria-hidden="true">/</span>
                            </li>
                        ))}
                        <li aria-current="page">{titulo}</li>
                    </ol>
                </nav>
            )}

            <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
                <div className="min-w-0">
                    <p className="label-caps text-muted">Administração</p>
                    <h1 className="mt-2 font-display text-display-s font-semibold text-ink">
                        {titulo}
                    </h1>
                    {descricao && <p className="measure mt-3 text-md text-ink-2">{descricao}</p>}
                </div>
                {children}
            </div>
        </header>
    );
};
