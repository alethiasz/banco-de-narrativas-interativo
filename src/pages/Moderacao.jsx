import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    listarParaModeracao,
    moderarNarrativa,
    urlDoAudio,
    STATUS,
} from '../lib/narrativas';
import { secaoPorSlug } from '../lib/sections';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Select } from '../components/ui/Select';
import { Textarea } from '../components/ui/Textarea';
import { Field } from '../components/ui/Field';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { AudioPlayer } from '../components/AudioPlayer';
import { useTituloDaPagina } from '../lib/titulo';

const FILAS = [
    { valor: 'em_revisao', label: 'Aguardando revisão' },
    { valor: 'publicada', label: 'Publicadas' },
    { valor: 'rejeitada', label: 'Rejeitadas' },
];

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

function ItemDaFila({ narrativa, onModerar, ocupado }) {
    const [audioUrl, setAudioUrl] = useState(null);
    const [rejeitando, setRejeitando] = useState(false);
    const [nota, setNota] = useState('');
    const secao = secaoPorSlug(narrativa.secao);

    useEffect(() => {
        if (!narrativa.audio_path) return undefined;
        let ativo = true;
        urlDoAudio(narrativa.audio_path)
            .then((u) => ativo && setAudioUrl(u))
            .catch(() => {});
        return () => {
            ativo = false;
        };
    }, [narrativa.audio_path]);

    return (
        <li className="border-b border-rule-2 py-8">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                <Badge tone={STATUS[narrativa.status].tone}>
                    {STATUS[narrativa.status].label}
                </Badge>
                <p className="font-mono text-xs uppercase tracking-[0.14em] text-muted">
                    {secao?.title}
                    {narrativa.anonima && ' · anônima'}
                </p>
            </div>

            <h2 className="mt-3 font-display text-xl font-semibold text-ink">
                {narrativa.titulo}
            </h2>

            <p className="mt-1 font-mono text-xs text-muted">
                {narrativa.anonima || !narrativa.autor_nome
                    ? 'Anônimo'
                    : narrativa.autor_nome}
                {' · enviada em '}
                <time dateTime={narrativa.atualizado_em}>
                    {formatarData(narrativa.atualizado_em)}
                </time>
            </p>

            {narrativa.conteudo && (
                <p className="measure mt-5 whitespace-pre-line text-md leading-relaxed text-ink">
                    {narrativa.conteudo}
                </p>
            )}

            {audioUrl && <AudioPlayer src={audioUrl} className="mt-6" />}

            {narrativa.nota_moderacao && (
                <div className="measure mt-6 border-l border-rule pl-4">
                    <p className="label-caps text-muted">Nota anterior</p>
                    <p className="mt-1 text-sm text-ink-2">{narrativa.nota_moderacao}</p>
                </div>
            )}

            {rejeitando ? (
                <div className="mt-6 max-w-xl">
                    <Field
                        label="O que o autor precisa ajustar"
                        hint="Opcional, mas é o que a pessoa vai ler no painel dela."
                    >
                        {({ id, describedBy }) => (
                            <Textarea
                                id={id}
                                value={nota}
                                onChange={(e) => setNota(e.target.value)}
                                aria-describedby={describedBy}
                                className="min-h-28 font-body text-sm"
                            />
                        )}
                    </Field>
                    <div className="mt-2 flex flex-wrap gap-3">
                        <Button
                            size="sm"
                            variant="risco"
                            isLoading={ocupado}
                            onClick={() =>
                                onModerar(narrativa.id, 'rejeitada', nota.trim() || null)
                            }
                        >
                            Confirmar rejeição
                        </Button>
                        <Button
                            size="sm"
                            variant="quiet"
                            onClick={() => setRejeitando(false)}
                        >
                            Cancelar
                        </Button>
                    </div>
                </div>
            ) : (
                <div className="mt-6 flex flex-wrap items-center gap-3">
                    {narrativa.status !== 'publicada' && (
                        <Button
                            size="sm"
                            isLoading={ocupado}
                            onClick={() => onModerar(narrativa.id, 'publicada', null)}
                        >
                            Publicar no acervo
                        </Button>
                    )}
                    {narrativa.status !== 'rejeitada' && (
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setRejeitando(true)}
                        >
                            Rejeitar
                        </Button>
                    )}
                    {narrativa.status === 'publicada' && (
                        <Link
                            to={`/narrativa/${narrativa.id}`}
                            className="link-type no-wrap-label text-sm"
                        >
                            Ver no acervo
                        </Link>
                    )}
                </div>
            )}
        </li>
    );
}

function Moderacao() {
    useTituloDaPagina('Moderação');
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
        return () => {
            ativo = false;
        };
    }, [fila]);

    const moderar = async (id, status, nota) => {
        setOcupado(id);
        setErro(null);
        try {
            await moderarNarrativa(id, status, nota);
            // Sai da lista atual: a narrativa passou a pertencer a outra fila.
            // Sem toast — a linha desaparecer já é a confirmação.
            setNarrativas((lista) => lista.filter((n) => n.id !== id));
        } catch (e) {
            setErro(e);
        } finally {
            setOcupado(null);
        }
    };

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <header className="border-b border-ink pb-6">
                <p className="label-caps text-muted">Uso restrito</p>
                <h1 className="mt-2 font-display text-display-s font-semibold text-ink">
                    Moderação
                </h1>
                <p className="measure mt-3 text-md text-ink-2">
                    A fila vem das mais antigas para as mais novas — quem esperou mais
                    aparece primeiro.
                </p>
            </header>

            <div className="mt-8 max-w-xs">
                <Field label="Fila">
                    {({ id }) => (
                        <Select
                            id={id}
                            value={fila}
                            onChange={(e) => {
                                setCarregando(true);
                                setFila(e.target.value);
                            }}
                        >
                            {FILAS.map((f) => (
                                <option key={f.valor} value={f.valor}>
                                    {f.label}
                                </option>
                            ))}
                        </Select>
                    )}
                </Field>
            </div>

            {erro && (
                <div className="mt-6">
                    <ErrorState error={erro} />
                </div>
            )}

            {carregando ? (
                <PageSpinner label="Carregando a fila" />
            ) : narrativas.length === 0 && !erro ? (
                <EmptyState
                    title="Fila vazia"
                    description={
                        fila === 'em_revisao'
                            ? 'Nenhuma narrativa aguardando revisão no momento.'
                            : 'Nenhuma narrativa nesta fila.'
                    }
                />
            ) : (
                <ul className="mt-4">
                    {narrativas.map((n) => (
                        <ItemDaFila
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
