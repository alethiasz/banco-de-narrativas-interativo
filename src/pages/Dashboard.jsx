import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/auth';
import { listarMinhas, STATUS } from '../lib/narrativas';
import { useConteudo } from '../contexts/conteudo';
import { Badge } from '../components/ui/Badge';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { useTituloDaPagina } from '../lib/titulo';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

/** Faixa de contagem: algarismo em mono, rótulo abaixo. Sem ícone, sem card. */
const Contagem = ({ valor, label }) => (
    <div className="px-4 py-5 first:pl-0">
        <p className="font-mono text-2xl text-ink" data-numeric="">
            {valor}
        </p>
        <p className="mt-1 text-xs text-muted">{label}</p>
    </div>
);

function Dashboard() {
    const { secaoPorSlug } = useConteudo();
    useTituloDaPagina('Painel');
    const { user } = useAuth();
    const nome =
        user?.user_metadata?.name || user?.email?.split('@')[0] || 'você';

    const [narrativas, setNarrativas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        let ativo = true;
        listarMinhas(user.id)
            .then((d) => ativo && setNarrativas(d))
            .catch((e) => ativo && setErro(e))
            .finally(() => ativo && setCarregando(false));
        return () => {
            ativo = false;
        };
    }, [user.id]);

    const conta = (status) => narrativas.filter((n) => n.status === status).length;
    const recentes = narrativas.slice(0, 5);

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
                <h1 className="font-display text-display-s font-semibold text-ink">
                    {nome}
                </h1>
                <Link to="/envie-sua-voz" className="link-type no-wrap-label">
                    Enviar narrativa
                </Link>
            </header>

            {erro && (
                <div className="mt-8">
                    <ErrorState error={erro} />
                </div>
            )}

            {carregando ? (
                <PageSpinner label="Carregando seu painel" />
            ) : (
                <>
                    <div className="grid grid-cols-2 divide-rule-2 border-b border-rule-2 sm:grid-cols-4 sm:divide-x">
                        <Contagem valor={conta('publicada')} label="Publicadas" />
                        <Contagem valor={conta('em_revisao')} label="Em revisão" />
                        <Contagem valor={conta('rascunho')} label="Rascunhos" />
                        <Contagem valor={narrativas.length} label="Total enviadas" />
                    </div>

                    <div className="mt-12">
                        <div className="flex items-baseline justify-between border-b border-ink pb-2">
                            <h2 className="label-caps text-muted">Atividade recente</h2>
                            {narrativas.length > 0 && (
                                <Link
                                    to="/minhas-narrativas"
                                    className="link-type no-wrap-label text-xs"
                                >
                                    Ver todas
                                </Link>
                            )}
                        </div>

                        {recentes.length === 0 ? (
                            <EmptyState
                                className="border-t-0"
                                title="Nenhuma narrativa enviada ainda"
                                description="Quando você enviar a primeira, ela aparece aqui."
                                action={
                                    <Link
                                        to="/envie-sua-voz"
                                        className="link-type no-wrap-label"
                                    >
                                        Começar agora
                                    </Link>
                                }
                            />
                        ) : (
                            <ul>
                                {recentes.map((n) => {
                                    const secao = secaoPorSlug(n.secao);
                                    const status = STATUS[n.status];
                                    return (
                                        <li
                                            key={n.id}
                                            className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 border-b border-rule-2 py-4"
                                        >
                                            <div className="min-w-0">
                                                <p className="font-display text-md text-ink">
                                                    {n.titulo}
                                                </p>
                                                <p className="mt-0.5 font-mono text-xs text-muted">
                                                    {secao?.title} ·{' '}
                                                    <time dateTime={n.atualizado_em}>
                                                        {formatarData(n.atualizado_em)}
                                                    </time>
                                                </p>
                                            </div>
                                            <Badge tone={status.tone}>{status.label}</Badge>
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

export default Dashboard;
