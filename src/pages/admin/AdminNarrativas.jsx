import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    contarPorStatus,
    listarParaModeracao,
    moderarNarrativa,
    removerNarrativa,
    urlDoAudio,
    STATUS,
} from '../../lib/narrativas';
import { useConteudo } from '../../contexts/conteudo';
import { CabecalhoAdmin } from '../../components/admin/CabecalhoAdmin';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { EtiquetaDeGatilho, ResumoDoAviso } from '../../components/AvisoDeGatilho';
import { Select } from '../../components/ui/Select';
import { Textarea } from '../../components/ui/Textarea';
import { Field } from '../../components/ui/Field';
import { PageSpinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';
import { AudioPlayer } from '../../components/AudioPlayer';
import { useTituloDaPagina } from '../../lib/titulo';

const FILAS = [
    { valor: 'em_revisao', label: 'Aguardando revisão' },
    { valor: 'publicada', label: 'Publicadas' },
    { valor: 'rejeitada', label: 'Rejeitadas ou fora do ar' },
];

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

function ItemDaFila({ narrativa, onModerar, onRemover, ocupado }) {
    const { secaoPorSlug } = useConteudo();
    const [audioUrl, setAudioUrl] = useState(null);
    const [rejeitando, setRejeitando] = useState(false);
    const [removendo, setRemovendo] = useState(false);
    const base = `narrativa-${narrativa.id}`;
    // A caixa de confirmação toma o lugar dos botões: o foco vai junto, e
    // volta ao botão de origem no "Cancelar".
    const abrir = (setter, alvo) => {
        setter(true);
        setTimeout(() => {
            const el = document.getElementById(alvo);
            (el?.querySelector('textarea') ?? el)?.focus();
        }, 0);
    };
    const fechar = (setter, alvo) => {
        setter(false);
        setTimeout(() => document.getElementById(alvo)?.focus(), 0);
    };
    const [nota, setNota] = useState('');
    const secao = secaoPorSlug(narrativa.secao);
    const publicada = narrativa.status === 'publicada';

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
                {narrativa.aviso_gatilho && <EtiquetaDeGatilho />}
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

            {/* Quem modera lê tudo, mas vê o aviso antes — e confere se o
                motivo escrito é adequado para ir a público. */}
            {narrativa.aviso_gatilho && (
                <ResumoDoAviso
                    motivo={narrativa.motivo_gatilho}
                    className="measure mt-4 border-l-2 border-hold pl-4 text-sm text-ink"
                />
            )}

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

            {removendo ? (
                <div
                    id={`${base}-confirmar`}
                    tabIndex={-1}
                    className="mt-6 max-w-xl rounded-edge border border-flag bg-flag-soft px-4 py-4"
                    role="group"
                    aria-labelledby={`remover-${narrativa.id}`}
                >
                    <p id={`remover-${narrativa.id}`} className="text-sm text-ink">
                        <strong className="font-medium">
                            Remover “{narrativa.titulo}” de vez?
                        </strong>{' '}
                        {narrativa.audio_path
                            ? 'O texto e o áudio serão apagados'
                            : 'O texto será apagado'}{' '}
                        e não dá para desfazer. Para só tirar do acervo, use “
                        {publicada ? 'Tirar do acervo' : 'Rejeitar'}”.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                        <Button
                            size="sm"
                            variant="risco"
                            isLoading={ocupado}
                            onClick={() => onRemover(narrativa)}
                        >
                            Remover de vez
                        </Button>
                        <Button size="sm" variant="quiet" onClick={() => fechar(setRemovendo, `${base}-remover`)}>
                            Cancelar
                        </Button>
                    </div>
                </div>
            ) : rejeitando ? (
                <div id={`${base}-nota`} className="mt-6 max-w-xl">
                    <Field
                        label={publicada ? 'Motivo (o autor vê)' : 'O que o autor precisa ajustar'}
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
                            {publicada ? 'Confirmar: tirar do acervo' : 'Confirmar rejeição'}
                        </Button>
                        <Button
                            size="sm"
                            variant="quiet"
                            onClick={() => fechar(setRejeitando, `${base}-rejeitar`)}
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
                            id={`${base}-rejeitar`}
                            onClick={() => abrir(setRejeitando, `${base}-nota`)}
                        >
                            {publicada ? 'Tirar do acervo' : 'Rejeitar'}
                        </Button>
                    )}
                    <Button
                        id={`${base}-remover`}
                        size="sm"
                        variant="quiet"
                        onClick={() => abrir(setRemovendo, `${base}-confirmar`)}
                    >
                        Remover…
                    </Button>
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

function AdminNarrativas() {
    useTituloDaPagina('Narrativas · Administração');
    const [fila, setFila] = useState('em_revisao');
    const [narrativas, setNarrativas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);
    const [ocupado, setOcupado] = useState(null);
    const [contagem, setContagem] = useState(null);
    const [aviso, setAviso] = useState('');

    useEffect(() => {
        let ativo = true;
        contarPorStatus()
            .then((c) => ativo && setContagem(c))
            .catch(() => {});
        return () => {
            ativo = false;
        };
    }, [narrativas]);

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
            // A linha some; o aviso é para quem usa leitor de tela.
            setNarrativas((lista) => lista.filter((n) => n.id !== id));
            setAviso(
                status === 'publicada'
                    ? 'Narrativa publicada no acervo.'
                    : 'Narrativa movida para “Rejeitadas ou fora do ar”.'
            );
        } catch (e) {
            setErro(e);
        } finally {
            setOcupado(null);
        }
    };

    const remover = async (narrativa) => {
        setOcupado(narrativa.id);
        setErro(null);
        try {
            await removerNarrativa(narrativa);
            setNarrativas((lista) => lista.filter((n) => n.id !== narrativa.id));
            setAviso(`“${narrativa.titulo}” foi removida.`);
            // O item sumiu com o foco dentro; o foco vai para a lista.
            setTimeout(() => document.getElementById('lista-de-narrativas')?.focus(), 0);
        } catch (e) {
            setErro(e);
        } finally {
            setOcupado(null);
        }
    };

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <CabecalhoAdmin
                titulo="Narrativas"
                trilha={[{ to: '/admin', rotulo: 'Administração' }]}
                descricao="A fila vem das mais antigas para as mais novas — quem esperou mais aparece primeiro."
            />

            {contagem && (
                <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-4">
                    {FILAS.map((f) => (
                        <div key={f.valor}>
                            <dt className="label-caps text-muted">{f.label}</dt>
                            <dd className="mt-1 font-mono text-2xl text-ink" data-numeric="">
                                {contagem[f.valor]}
                            </dd>
                        </div>
                    ))}
                </dl>
            )}

            <div className="mt-8 max-w-xs">
                <Field label="Mostrar">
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

            <p role="status" className="sr-only">
                {aviso}
            </p>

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
                <ul
                    id="lista-de-narrativas"
                    tabIndex={-1}
                    aria-label="Narrativas"
                    className="mt-4 focus-visible:outline-none"
                >
                    {narrativas.map((n) => (
                        <ItemDaFila
                            key={n.id}
                            narrativa={n}
                            onModerar={moderar}
                            onRemover={remover}
                            ocupado={ocupado === n.id}
                        />
                    ))}
                </ul>
            )}
        </div>
    );
}

export default AdminNarrativas;
