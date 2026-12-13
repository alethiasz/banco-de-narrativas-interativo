import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { buscarNarrativa, urlDoAudio, STATUS } from '../lib/narrativas';
import { useConteudo } from '../contexts/conteudo';
import { RelatoComAviso } from '../components/AvisoDeGatilho';
import { Badge } from '../components/ui/Badge';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { AudioPlayer } from '../components/AudioPlayer';
import { cn } from '../lib/utils';
import { useTituloDaPagina } from '../lib/titulo';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });

/** Macroestrutura Long Document: coluna única, medida de leitura, sem card. */
function Conteudo({ id }) {
    const [narrativa, setNarrativa] = useState(null);
    const [audioUrl, setAudioUrl] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);
    const { secaoPorSlug } = useConteudo();
    useTituloDaPagina(narrativa?.titulo ?? 'Narrativa');

    useEffect(() => {
        // Sem setCarregando(true) aqui: o wrapper abaixo passa `key={id}`, então
        // trocar de narrativa remonta este componente com o estado inicial.
        let ativo = true;

        buscarNarrativa(id)
            .then(async (d) => {
                if (!ativo) return;
                setNarrativa(d);
                // Bucket privado: a URL assinada só é pedida se houver áudio.
                if (d?.audio_path) {
                    const url = await urlDoAudio(d.audio_path).catch(() => null);
                    if (ativo) setAudioUrl(url);
                }
            })
            .catch((e) => ativo && setErro(e))
            .finally(() => ativo && setCarregando(false));

        return () => {
            ativo = false;
        };
    }, [id]);

    if (carregando) return <PageSpinner label="Carregando narrativa" />;

    const secao = narrativa && secaoPorSlug(narrativa.secao);

    return (
        <div className="mx-auto w-full max-w-3xl px-gutter py-section">
            <Link
                to={secao?.path ?? '/'}
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-muted underline-offset-4 hover:text-ink hover:underline"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                {secao?.title ?? 'Início'}
            </Link>

            {erro && (
                <div className="mt-8">
                    <ErrorState error={erro} />
                </div>
            )}

            {!erro && !narrativa && (
                <EmptyState
                    className="mt-8"
                    title="Narrativa não encontrada"
                    description="Ela pode ter sido removida ou ainda não foi publicada."
                />
            )}

            {narrativa && (
                <article className="mt-10">
                    {narrativa.status !== 'publicada' && (
                        <p className="mb-4">
                            <Badge tone={STATUS[narrativa.status].tone}>
                                {STATUS[narrativa.status].label}
                            </Badge>
                        </p>
                    )}

                    <h1
                        className="reveal font-display text-display-s font-semibold text-ink"
                        style={{ '--i': 0 }}
                    >
                        {narrativa.titulo}
                    </h1>

                    <p className="reveal mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs uppercase tracking-[0.14em] text-muted" style={{ '--i': 1 }}>
                        <span>
                            {narrativa.anonima || !narrativa.autor_nome
                                ? 'Anônimo'
                                : narrativa.autor_nome}
                        </span>
                        <span aria-hidden="true">·</span>
                        <time dateTime={narrativa.criado_em}>
                            {formatarData(narrativa.criado_em)}
                        </time>
                    </p>

                    {/* Com aviso de gatilho, o relato só abre quando a pessoa
                        escolhe ler. */}
                    <RelatoComAviso
                        aviso={narrativa.aviso_gatilho}
                        motivo={narrativa.motivo_gatilho}
                    >
                        {audioUrl && <AudioPlayer src={audioUrl} className="mt-8" />}

                        {narrativa.conteudo && (
                            <div className="measure mt-10">
                                {narrativa.conteudo.split(/\n{2,}/).map((paragrafo, i) => (
                                    <p
                                        key={i}
                                        className={cn(
                                            'mb-6 whitespace-pre-line text-md leading-relaxed text-ink',
                                            // Capitular só na abertura, e só quando há
                                            // texto suficiente para ela não ficar órfã.
                                            i === 0 &&
                                                paragrafo.trim().length > 120 &&
                                                'dropcap'
                                        )}
                                    >
                                        {paragrafo}
                                    </p>
                                ))}
                            </div>
                        )}

                        {!narrativa.conteudo && audioUrl && (
                            <p className="mt-8 text-sm text-muted">
                                Esta narrativa foi enviada em áudio e ainda não tem
                                transcrição.
                            </p>
                        )}
                    </RelatoComAviso>
                </article>
            )}
        </div>
    );
}

/**
 * `key={id}` remonta o conteúdo ao navegar de uma narrativa para outra, em vez
 * de reaproveitar o componente com os dados da anterior ainda na tela.
 */
function NarrativaDetail() {
    const { id } = useParams();
    return <Conteudo key={id} id={id} />;
}

export default NarrativaDetail;
