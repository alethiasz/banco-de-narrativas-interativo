import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookText, FileText, Mic, Clock, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../contexts/auth';
import { listarMinhas, STATUS } from '../lib/narrativas';
import { secaoPorSlug } from '../lib/sections';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });

const Stat = ({ icon: Icon, valor, label, cor, bg, to }) => {
    const conteudo = (
        <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm hover:shadow-md transition-shadow h-full">
            <div className={`${bg} ${cor} w-12 h-12 rounded-xl flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6" />
            </div>
            <p className="text-3xl font-extrabold text-stone-900 tabular-nums">{valor}</p>
            <p className="text-stone-500 text-sm mt-1">{label}</p>
        </div>
    );
    return to ? <Link to={to} className="block h-full">{conteudo}</Link> : conteudo;
};

function Dashboard() {
    const { user } = useAuth();
    const userName = user?.user_metadata?.name || user?.email?.split('@')[0] || 'Usuário';

    const [narrativas, setNarrativas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        let ativo = true;
        listarMinhas(user.id)
            .then((d) => ativo && setNarrativas(d))
            .catch((e) => ativo && setErro(e))
            .finally(() => ativo && setCarregando(false));
        return () => { ativo = false; };
    }, [user.id]);

    const conta = (status) => narrativas.filter((n) => n.status === status).length;
    const recentes = narrativas.slice(0, 5);

    return (
        <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-stone-900 tracking-tight">
                        Olá, {userName}!
                    </h1>
                    <p className="mt-1 text-stone-500">
                        Bem-vindo(a) ao seu painel pessoal de narrativas.
                    </p>
                </div>
                <Link to="/envie-sua-voz">
                    <Button size="lg">
                        <Mic className="h-4 w-4 mr-2" />
                        Enviar narrativa
                    </Button>
                </Link>
            </header>

            {erro && <div className="mb-6"><ErrorState error={erro} /></div>}

            {carregando ? (
                <div className="flex justify-center py-16"><Spinner className="h-8 w-8" /></div>
            ) : (
                <>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                        <Stat
                            icon={CheckCircle2}
                            valor={conta('publicada')}
                            label="Publicadas"
                            cor="text-emerald-600"
                            bg="bg-emerald-100"
                            to="/minhas-narrativas"
                        />
                        <Stat
                            icon={Clock}
                            valor={conta('em_revisao')}
                            label="Em revisão"
                            cor="text-amber-600"
                            bg="bg-amber-100"
                            to="/minhas-narrativas"
                        />
                        <Stat
                            icon={FileText}
                            valor={conta('rascunho')}
                            label="Rascunhos"
                            cor="text-blue-600"
                            bg="bg-blue-100"
                            to="/minhas-narrativas"
                        />
                        <Stat
                            icon={BookText}
                            valor={narrativas.length}
                            label="Total enviadas"
                            cor="text-stone-600"
                            bg="bg-stone-100"
                            to="/minhas-narrativas"
                        />
                    </div>

                    <div className="mt-12 bg-white border border-stone-200 rounded-2xl p-6 md:p-8">
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-lg font-bold text-stone-900">Atividade Recente</h2>
                            {narrativas.length > 0 && (
                                <Link
                                    to="/minhas-narrativas"
                                    className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
                                >
                                    Ver todas
                                </Link>
                            )}
                        </div>

                        {recentes.length === 0 ? (
                            <EmptyState
                                icon={BookText}
                                title="Nenhuma narrativa enviada ainda"
                                description="Quando você enviar sua primeira narrativa, ela aparece aqui."
                                action={
                                    <Link to="/envie-sua-voz">
                                        <Button>Começar agora</Button>
                                    </Link>
                                }
                            />
                        ) : (
                            <ul className="divide-y divide-stone-100">
                                {recentes.map((n) => {
                                    const secao = secaoPorSlug(n.secao);
                                    const status = STATUS[n.status];
                                    return (
                                        <li key={n.id} className="py-3 flex items-center gap-4">
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium text-stone-800 truncate">
                                                    {n.titulo}
                                                </p>
                                                <p className="text-sm text-stone-500">
                                                    {secao?.title} · {formatarData(n.atualizado_em)}
                                                </p>
                                            </div>
                                            <Badge className={status.className}>{status.label}</Badge>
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
