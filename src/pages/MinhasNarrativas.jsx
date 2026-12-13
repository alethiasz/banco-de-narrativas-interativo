import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { listarMinhas, apagarNarrativa, STATUS } from '../lib/narrativas';
import { useAuth } from '../contexts/auth';
import { useConteudo } from '../contexts/conteudo';
import { Badge } from '../components/ui/Badge';
import { EtiquetaDeGatilho } from '../components/AvisoDeGatilho';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { useTituloDaPagina } from '../lib/titulo';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

const acaoLink =
    'no-wrap-label text-xs text-ink-2 underline-offset-4 hover:text-ink hover:underline disabled:opacity-55';

function MinhasNarrativas() {
    const { secaoPorSlug } = useConteudo();
    useTituloDaPagina('Minhas narrativas');
    const location = useLocation();
    const { user } = useAuth();
    const [narrativas, setNarrativas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);
    const [apagando, setApagando] = useState(null);
    const [aviso, setAviso] = useState(location.state?.aviso ?? '');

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

    // O aviso vem do redirect após salvar; some sozinho para não poluir a tela
    useEffect(() => {
        if (!aviso) return undefined;
        const t = setTimeout(() => setAviso(''), 6000);
        return () => clearTimeout(t);
    }, [aviso]);

    const remover = async (n) => {
        // Apagar é irreversível: aqui a confirmação se justifica.
        if (!window.confirm(`Apagar “${n.titulo}”? Não dá para desfazer.`)) return;
        setApagando(n.id);
        try {
            await apagarNarrativa(n.id);
            setNarrativas((lista) => lista.filter((x) => x.id !== n.id));
        } catch (e) {
            setErro(e);
        } finally {
            setApagando(null);
        }
    };

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <header className="flex flex-wrap items-end justify-between gap-4 border-b border-ink pb-6">
                <div>
                    <h1 className="font-display text-display-s font-semibold text-ink">
                        Minhas narrativas
                    </h1>
                    <p className="measure mt-3 text-md text-ink-2">
                        O que você enviou, em que pé está, e os rascunhos por terminar.
                    </p>
                </div>
                <Link to="/envie-sua-voz" className="link-type no-wrap-label">
                    Nova narrativa
                </Link>
            </header>

            {aviso && (
                <p
                    className="mt-8 rounded-edge border border-accent bg-accent-soft px-4 py-3 text-sm text-ink"
                    role="status"
                >
                    {aviso}
                </p>
            )}

            {erro && (
                <div className="mt-8">
                    <ErrorState error={erro} />
                </div>
            )}

            {carregando ? (
                <PageSpinner label="Carregando suas narrativas" />
            ) : narrativas.length === 0 && !erro ? (
                <EmptyState
                    className="border-t-0"
                    title="Você ainda não enviou nenhuma narrativa"
                    description="Compartilhe sua experiência — ela pode ajudar outra pessoa a se sentir vista."
                    action={
                        <Link to="/envie-sua-voz" className="link-type no-wrap-label">
                            Enviar minha primeira narrativa
                        </Link>
                    }
                />
            ) : (
                <ul>
                    {narrativas.map((n) => {
                        const secao = secaoPorSlug(n.secao);
                        const status = STATUS[n.status];
                        const editavel =
                            n.status === 'rascunho' || n.status === 'rejeitada';

                        return (
                            <li key={n.id} className="border-b border-rule-2 py-6">
                                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                                    <Badge tone={status.tone}>{status.label}</Badge>
                                    {n.aviso_gatilho && <EtiquetaDeGatilho />}
                                    <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                                        {secao?.title}
                                        {n.anonima && ' · anônima'}
                                    </p>
                                </div>

                                <h2 className="mt-2 font-display text-lg font-semibold text-ink">
                                    {n.titulo}
                                </h2>

                                <p className="mt-1 font-mono text-xs text-muted">
                                    Atualizada em{' '}
                                    <time dateTime={n.atualizado_em}>
                                        {formatarData(n.atualizado_em)}
                                    </time>
                                </p>

                                {n.status === 'rejeitada' && n.nota_moderacao && (
                                    <div className="measure mt-4 rounded-edge border border-flag bg-flag-soft px-4 py-3">
                                        <p className="label-caps text-flag">
                                            O que precisa mudar
                                        </p>
                                        <p className="mt-1 text-sm text-ink">
                                            {n.nota_moderacao}
                                        </p>
                                    </div>
                                )}

                                <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
                                    {n.status === 'publicada' && (
                                        <Link to={`/narrativa/${n.id}`} className={acaoLink}>
                                            Ver no acervo
                                        </Link>
                                    )}
                                    {editavel && (
                                        <Link
                                            to={`/narrativa/${n.id}/editar`}
                                            className={acaoLink}
                                        >
                                            Editar
                                        </Link>
                                    )}
                                    {n.status === 'rascunho' && (
                                        <button
                                            type="button"
                                            onClick={() => remover(n)}
                                            disabled={apagando === n.id}
                                            className={`${acaoLink} hover:text-flag`}
                                        >
                                            {apagando === n.id ? 'Apagando…' : 'Apagar'}
                                        </button>
                                    )}
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}

export default MinhasNarrativas;
