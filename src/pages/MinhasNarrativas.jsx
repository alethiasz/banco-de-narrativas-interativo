import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookText, Pencil, Trash2, Plus, CheckCircle2 } from 'lucide-react';
import { listarMinhas, apagarNarrativa, STATUS } from '../lib/narrativas';
import { useAuth } from '../contexts/auth';
import { secaoPorSlug } from '../lib/sections';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

function MinhasNarrativas() {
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
        return () => { ativo = false; };
    }, [user.id]);

    // O aviso vem do redirect após salvar; some sozinho para não poluir a tela
    useEffect(() => {
        if (!aviso) return;
        const t = setTimeout(() => setAviso(''), 6000);
        return () => clearTimeout(t);
    }, [aviso]);

    const remover = async (n) => {
        if (!window.confirm(`Apagar "${n.titulo}"? Esta ação não pode ser desfeita.`)) return;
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
        <div className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <header className="flex flex-wrap items-center justify-between gap-4 mb-8">
                <div>
                    <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
                        Minhas Narrativas
                    </h1>
                    <p className="mt-1 text-stone-500">
                        Acompanhe o que você enviou e continue seus rascunhos.
                    </p>
                </div>
                <Link to="/envie-sua-voz">
                    <Button>
                        <Plus className="h-4 w-4 mr-2" />
                        Nova narrativa
                    </Button>
                </Link>
            </header>

            {aviso && (
                <div className="mb-6 bg-emerald-50/80 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    {aviso}
                </div>
            )}

            {erro && <div className="mb-6"><ErrorState error={erro} /></div>}

            {carregando ? (
                <PageSpinner />
            ) : narrativas.length === 0 && !erro ? (
                <EmptyState
                    icon={BookText}
                    title="Você ainda não enviou nenhuma narrativa"
                    description="Compartilhe sua experiência — ela pode ajudar outra pessoa a se sentir vista."
                    action={
                        <Link to="/envie-sua-voz">
                            <Button size="lg">Enviar minha primeira narrativa</Button>
                        </Link>
                    }
                />
            ) : (
                <ul className="space-y-3">
                    {narrativas.map((n) => {
                        const secao = secaoPorSlug(n.secao);
                        const status = STATUS[n.status];
                        const editavel = n.status === 'rascunho' || n.status === 'rejeitada';

                        return (
                            <li
                                key={n.id}
                                className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-wrap items-center gap-4 hover:shadow-md transition-shadow"
                            >
                                <div className="flex-1 min-w-[16rem]">
                                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                                        <Badge className={status.className}>{status.label}</Badge>
                                        {secao && (
                                            <span className={`text-xs font-medium ${secao.color}`}>
                                                {secao.title}
                                            </span>
                                        )}
                                        {n.anonima && (
                                            <span className="text-xs text-stone-400">· anônima</span>
                                        )}
                                    </div>
                                    <h2 className="font-semibold text-stone-900">{n.titulo}</h2>
                                    <p className="text-sm text-stone-500 mt-0.5">
                                        Atualizada em {formatarData(n.atualizado_em)}
                                    </p>
                                    {n.status === 'rejeitada' && n.nota_moderacao && (
                                        <p className="mt-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                                            <span className="font-medium">Motivo:</span> {n.nota_moderacao}
                                        </p>
                                    )}
                                </div>

                                <div className="flex items-center gap-1">
                                    {n.status === 'publicada' && (
                                        <Link to={`/narrativa/${n.id}`}>
                                            <Button variant="ghost" size="sm">Ver</Button>
                                        </Link>
                                    )}
                                    {editavel && (
                                        <Link
                                            to={`/narrativa/${n.id}/editar`}
                                            className="p-2 text-stone-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"
                                            title="Editar"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </Link>
                                    )}
                                    {n.status === 'rascunho' && (
                                        <button
                                            onClick={() => remover(n)}
                                            disabled={apagando === n.id}
                                            title="Apagar"
                                            className="p-2 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                                        >
                                            <Trash2 className="h-4 w-4" />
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
