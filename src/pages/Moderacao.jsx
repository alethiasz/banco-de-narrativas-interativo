import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Check, X, Inbox } from 'lucide-react';
import { listarParaModeracao, moderarNarrativa, urlDoAudio, STATUS } from '../lib/narrativas';
import { secaoPorSlug } from '../lib/sections';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';

const FILAS = [
    { valor: 'em_revisao', label: 'Aguardando revisão' },
    { valor: 'publicada', label: 'Publicadas' },
    { valor: 'rejeitada', label: 'Rejeitadas' },
];

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });

function Card({ narrativa, onModerar, ocupado }) {
    const [audioUrl, setAudioUrl] = useState(null);
    const [rejeitando, setRejeitando] = useState(false);
    const [nota, setNota] = useState('');
    const secao = secaoPorSlug(narrativa.secao);

    useEffect(() => {
        if (!narrativa.audio_path) return;
        let ativo = true;
        urlDoAudio(narrativa.audio_path)
            .then((u) => ativo && setAudioUrl(u))
            .catch(() => {});
        return () => { ativo = false; };
    }, [narrativa.audio_path]);

    return (
        <li className="bg-white border border-stone-200 rounded-2xl p-6">
            <div className="flex items-center gap-2 flex-wrap mb-2">
                {secao && (
                    <span className={`text-xs font-semibold ${secao.color}`}>{secao.title}</span>
                )}
                <Badge className={STATUS[narrativa.status].className}>
                    {STATUS[narrativa.status].label}
                </Badge>
                {narrativa.anonima && (
                    <span className="text-xs text-stone-400">· anônima</span>
                )}
            </div>

            <h2 className="text-xl font-bold text-stone-900 mb-1">{narrativa.titulo}</h2>
            <p className="text-sm text-stone-500 mb-4">
                {narrativa.anonima || !narrativa.autor_nome ? 'Anônimo' : narrativa.autor_nome}
                {' · enviada em '}
                {formatarData(narrativa.atualizado_em)}
            </p>

            {narrativa.conteudo && (
                <p className="text-stone-700 leading-relaxed whitespace-pre-line mb-4">
                    {narrativa.conteudo}
                </p>
            )}

            {audioUrl && <audio controls src={audioUrl} className="w-full mb-4" />}

            {narrativa.nota_moderacao && (
                <p className="text-sm text-stone-600 bg-stone-50 border border-stone-200 rounded-xl p-3 mb-4">
                    <span className="font-medium">Nota anterior:</span> {narrativa.nota_moderacao}
                </p>
            )}

            {rejeitando ? (
                <div className="space-y-3">
                    <Textarea
                        value={nota}
                        onChange={(e) => setNota(e.target.value)}
                        placeholder="Explique ao autor o que precisa ser ajustado (opcional)"
                        className="min-h-[5rem]"
                    />
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            className="bg-red-600 hover:bg-red-700"
                            isLoading={ocupado}
                            onClick={() => onModerar(narrativa.id, 'rejeitada', nota.trim() || null)}
                        >
                            Confirmar rejeição
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => setRejeitando(false)}>
                            Cancelar
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="flex flex-wrap gap-2">
                    {narrativa.status !== 'publicada' && (
                        <Button
                            size="sm"
                            isLoading={ocupado}
                            onClick={() => onModerar(narrativa.id, 'publicada', null)}
                        >
                            <Check className="h-4 w-4 mr-1.5" />
                            Publicar
                        </Button>
                    )}
                    {narrativa.status !== 'rejeitada' && (
                        <Button size="sm" variant="outline" onClick={() => setRejeitando(true)}>
                            <X className="h-4 w-4 mr-1.5" />
                            Rejeitar
                        </Button>
                    )}
                    {narrativa.status === 'publicada' && (
                        <Link to={`/narrativa/${narrativa.id}`}>
                            <Button size="sm" variant="ghost">Ver no acervo</Button>
                        </Link>
                    )}
                </div>
            )}
        </li>
    );
}

function Moderacao() {
    const [fila, setFila] = useState('em_revisao');
    const [narrativas, setNarrativas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);
    const [ocupado, setOcupado] = useState(null);

    useEffect(() => {
        let ativo = true;
        listarParaModeracao(fila)
            .then((d) => ativo && setNarrativas(d))
            .catch((e) => ativo && setErro(e))
            .finally(() => ativo && setCarregando(false));
        return () => { ativo = false; };
    }, [fila]);

    const moderar = async (id, status, nota) => {
        setOcupado(id);
        setErro(null);
        try {
            await moderarNarrativa(id, status, nota);
            // Sai da lista atual: a narrativa passou a pertencer a outra fila
            setNarrativas((lista) => lista.filter((n) => n.id !== id));
        } catch (e) {
            setErro(e);
        } finally {
            setOcupado(null);
        }
    };

    return (
        <div className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <header className="mb-8">
                <div className="bg-amber-100 w-14 h-14 rounded-2xl flex items-center justify-center mb-4">
                    <ShieldCheck className="h-7 w-7 text-amber-600" />
                </div>
                <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight">
                    Moderação
                </h1>
                <p className="mt-1 text-stone-500">
                    Revise as narrativas antes de publicá-las no acervo.
                </p>
            </header>

            <div className="mb-6 max-w-xs">
                <label htmlFor="fila" className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">
                    Fila
                </label>
                <Select
                    id="fila"
                    value={fila}
                    onChange={(e) => {
                        setCarregando(true);
                        setFila(e.target.value);
                    }}
                >
                    {FILAS.map((f) => (
                        <option key={f.valor} value={f.valor}>{f.label}</option>
                    ))}
                </Select>
            </div>

            {erro && <div className="mb-6"><ErrorState error={erro} /></div>}

            {carregando ? (
                <PageSpinner />
            ) : narrativas.length === 0 && !erro ? (
                <EmptyState
                    icon={Inbox}
                    title="Nada por aqui"
                    description={
                        fila === 'em_revisao'
                            ? 'Nenhuma narrativa aguardando revisão no momento.'
                            : 'Esta fila está vazia.'
                    }
                />
            ) : (
                <ul className="space-y-4">
                    {narrativas.map((n) => (
                        <Card
                            key={n.id}
                            narrativa={n}
                            onModerar={moderar}
                            ocupado={ocupado === n.id}
                        />
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Moderacao;
