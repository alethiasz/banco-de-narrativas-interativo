import React, { useEffect, useRef } from 'react';
import { Link, NavLink, Outlet, useLocation, useMatch } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useAuth } from '../contexts/auth';
import { eixos } from '../lib/eixos';
import { PATH_DUA, TITULO_ABA } from '../lib/dua';
import { BotaoTema } from '../components/BotaoTema';
import { cn } from '../lib/utils';

const linkFino =
    'no-wrap-label text-xs text-ink-2 underline-offset-4 hover:text-ink hover:underline';

/**
 * Item da linha de seções: o fio de acento marca a seção corrente.
 *
 * O fio aparece também nas subpáginas (um percurso acende "Narrativas e DUA"),
 * mas `aria-current="page"` só vale na página exata; nas subpáginas o item é
 * anunciado como a seção atual (`true`), não como a página em que se está.
 */
const ItemSecao = ({ to, children }) => {
    const exato = useMatch({ path: to, end: true });
    return (
        <NavLink
            to={to}
            aria-current={exato ? 'page' : 'true'}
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
};

/**
 * Leva foco e rolagem para o começo da página a cada troca de rota.
 *
 * Num SPA o navegador não faz isso sozinho: quem usa teclado continua com o
 * foco no link clicado (que pode nem existir mais), e o leitor de tela não
 * anuncia a página nova. O foco vai para o `<h1>` — que o leitor lê em
 * seguida — ou, se a página não tiver um, para o `<main>`.
 *
 * Com hash na URL (ir de um percurso ao card do eixo) a página rola até a
 * âncora sozinha (ver Eixo e Dua); aqui só o foco vai para lá. Na primeira
 * carga o navegador já cuida de tudo.
 */
function useFocoNaTrocaDeRota(mainRef) {
    const { pathname, hash } = useLocation();
    // Compara com a rota anterior em vez de usar um "primeira vez": o
    // StrictMode roda o efeito duas vezes na montagem, e um sinalizador
    // levaria o foco para o h1 já na carga, pulando o link de salto.
    const anterior = useRef(pathname);

    useEffect(() => {
        if (anterior.current === pathname) return;
        anterior.current = pathname;

        const main = mainRef.current;
        let alvo;
        if (hash) {
            alvo = document.getElementById(decodeURIComponent(hash.slice(1)));
        } else {
            window.scrollTo(0, 0);
            alvo = main?.querySelector('h1') ?? main;
        }
        if (!alvo) return;
        if (!alvo.hasAttribute('tabindex')) alvo.setAttribute('tabindex', '-1');
        alvo.focus({ preventScroll: true });
    }, [pathname, hash, mainRef]);
}

/**
 * N6 · masthead de jornal + Ft4 · colofão denso.
 * Ver design.md § Famílias de macroestrutura.
 */
export const MainLayout = () => {
    const { user, ehModerador, signOut } = useAuth();
    const inicial = (user?.user_metadata?.name || user?.email || 'U').charAt(0);
    const mainRef = useRef(null);
    useFocoNaTrocaDeRota(mainRef);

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
                Ir para o conteúdo principal
            </a>

            <header className="border-b border-rule">
                {/* Faixa de serviço — acima do masthead, como numa capa de jornal. */}
                <div className="border-b border-rule-2">
                    <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-end gap-x-5 gap-y-1 px-gutter py-2">
                        {/* Primeiro da faixa: aparece igual para quem entrou
                            e para quem não entrou. */}
                        <BotaoTema className="mr-auto" />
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
                                <ItemSecao to={PATH_DUA}>{TITULO_ABA}</ItemSecao>
                            </li>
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

            {/* tabIndex -1: o link de salto e a troca de rota podem levar o foco
                até aqui sem que o <main> entre na ordem de tabulação. */}
            <main
                id="conteudo"
                ref={mainRef}
                tabIndex={-1}
                className="flex flex-1 flex-col focus-visible:outline-none"
            >
                <Outlet />
            </main>

            {/* Ft4 · colofão */}
            <footer className="mt-section border-t border-rule">
                <div className="mx-auto max-w-5xl px-gutter py-8">
                    <p className="measure font-mono text-xs leading-relaxed text-muted">
                        REFERÊNCIA-BASE — BIASUS, Melânia Cristina.{' '}
                        <cite className="not-italic">
                            Percursos acadêmicos de estudantes com Necessidades
                            Educacionais Específicas (NEE) nos cursos técnicos
                            integrados ao ensino médio: um estudo no IFRS Campus
                            Rolante.
                        </cite>{' '}
                        Dissertação (Mestrado em Educação) — Universidade Estadual do
                        Rio Grande do Sul, 2026.
                    </p>
                </div>
            </footer>
        </div>
    );
};
