import React from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../contexts/auth';
import { eixos } from '../lib/eixos';
import { cn } from '../lib/utils';

const linkFino =
    'no-wrap-label text-xs text-ink-2 underline-offset-4 hover:text-ink hover:underline';

/** Item da linha de seções: o fio de acento marca a seção corrente. */
const ItemSecao = ({ to, children }) => (
    <NavLink
        to={to}
        className={({ isActive }) =>
            cn(
                'no-wrap-label border-b-2 pb-0.5 text-sm transition-colors duration-(--duration-short) ease-out',
                isActive
                    ? 'border-accent text-ink'
                    : 'border-transparent text-ink-2 hover:border-rule hover:text-ink'
            )
        }
    >
        {children}
    </NavLink>
);

/**
 * N6 · masthead de jornal + Ft4 · colofão denso.
 * Ver design.md § Famílias de macroestrutura.
 */
export const MainLayout = () => {
    const { user, ehModerador, signOut } = useAuth();
    const inicial = (user?.user_metadata?.name || user?.email || 'U').charAt(0);

    return (
        <div className="flex min-h-dvh flex-col bg-paper">
            <a
                href="#conteudo"
                className={cn(
                    'sr-only focus:not-sr-only',
                    'focus:absolute focus:left-4 focus:top-4 focus:z-[200]',
                    'focus:rounded-edge focus:border focus:border-ink focus:bg-paper',
                    'focus:px-3 focus:py-2 focus:text-sm focus:text-ink'
                )}
            >
                Pular para o conteúdo
            </a>

            <header className="border-b border-rule">
                {/* Faixa de serviço — acima do masthead, como numa capa de jornal. */}
                <div className="border-b border-rule-2">
                    <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-end gap-x-5 gap-y-1 px-gutter py-2">
                        {!user ? (
                            <>
                                <Link to="/login" className={linkFino}>
                                    Entrar
                                </Link>
                                <Link to="/register" className={linkFino}>
                                    Criar conta
                                </Link>
                            </>
                        ) : (
                            <>
                                <Link to="/dashboard" className={linkFino}>
                                    Painel
                                </Link>
                                <Link to="/minhas-narrativas" className={linkFino}>
                                    Minhas narrativas
                                </Link>
                                {ehModerador && (
                                    <Link to="/moderacao" className={linkFino}>
                                        Moderação
                                    </Link>
                                )}
                                <span
                                    className="grid h-6 w-6 place-items-center rounded-round border border-rule font-mono text-2xs uppercase text-ink-2"
                                    aria-hidden="true"
                                >
                                    {inicial}
                                </span>
                                <button
                                    type="button"
                                    onClick={signOut}
                                    className={cn(linkFino, 'inline-flex items-center gap-1')}
                                >
                                    <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                                    Sair
                                </button>
                            </>
                        )}
                    </div>
                </div>

                {/* Masthead */}
                <div className="mx-auto max-w-5xl px-gutter pb-3 pt-6 text-center">
                    <p className="label-caps text-muted">
                        Entre vozes, práticas e pertencimentos · Experiências de
                        inclusão na EPTNM
                    </p>

                    <Link
                        to="/"
                        className="mt-2 inline-block font-display text-mast font-semibold tracking-tight text-ink"
                    >
                        Banco de Narrativas
                    </Link>

                    <nav aria-label="Eixos do ambiente" className="mt-4">
                        <ul className="flex flex-wrap items-baseline justify-center gap-x-5 gap-y-2">
                            {eixos.map((eixo) => (
                                <li key={eixo.id}>
                                    <ItemSecao to={eixo.path}>{eixo.curto}</ItemSecao>
                                </li>
                            ))}
                            <li>
                                <ItemSecao to="/busca">Buscar</ItemSecao>
                            </li>
                            <li>
                                <ItemSecao to="/envie-sua-voz">Envie sua voz</ItemSecao>
                            </li>
                        </ul>
                    </nav>
                </div>

                <hr className="rule-double mx-auto max-w-5xl" aria-hidden="true" />
            </header>

            <main id="conteudo" className="flex flex-1 flex-col">
                <Outlet />
            </main>

            {/* Ft4 · colofão */}
            <footer className="mt-section border-t border-rule">
                <div className="mx-auto max-w-5xl px-gutter py-8">
                    <div className="measure font-mono text-xs leading-relaxed text-muted">
                        <p>
                            ENTRE VOZES, PRÁTICAS E PERTENCIMENTOS — ambiente digital
                            interativo de formação e problematização sobre experiências
                            de inclusão na Educação Profissional Técnica de Nível Médio.
                            Os excertos vêm de grupos focais e mantêm os códigos de
                            anonimização da pesquisa; não há nome real, curso ou
                            componente curricular que permita reidentificação. O
                            ambiente não oferece respostas corretas: as questões ficam
                            abertas. O acervo de narrativas recebe contribuições do
                            público, com publicação mediada por moderação e autoria
                            anônima a pedido de quem envia. Composto em Newsreader, IBM
                            Plex Sans e JetBrains Mono. {new Date().getFullYear()}.
                        </p>
                        <p className="mt-4">
                            REFERÊNCIA-BASE — BIASUS, Melânia Cristina.{' '}
                            <cite className="not-italic">
                                Percursos acadêmicos de estudantes com Necessidades
                                Educacionais Específicas (NEE) nos cursos técnicos
                                integrados ao ensino médio: um estudo no IFRS Campus
                                Rolante.
                            </cite>{' '}
                            Dissertação (Mestrado em Educação) — Universidade Estadual
                            do Rio Grande do Sul, 2026.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
};
