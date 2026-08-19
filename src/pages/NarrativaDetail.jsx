import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookText } from 'lucide-react';
import { buscarNarrativa, urlDoAudio, STATUS } from '../lib/narrativas';
import { secaoPorSlug } from '../lib/sections';
import { Badge } from '../components/ui/Badge';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

function Conteudo({ id }) {
    const [narrativa, setNarrativa] = useState(null);
    const [audioUrl, setAudioUrl] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        // Sem setCarregando(true) aqui: o wrapper abaixo passa `key={id}`, então
        // trocar de narrativa remonta este componente com o estado inicial.
        let ativo = true;

        buscarNarrativa(id)
            .then(async (d) => {
                if (!ativo) return;
                setNarrativa(d);
                // Bucket privado: a URL assinada só é pedida se houver áudio
                if (d?.audio_path) {
                    const url = await urlDoAudio(d.audio_path).catch(() => null);
                    if (ativo) setAudioUrl(url);
                }
            })
            .catch((e) => ativo && setErro(e))
            .finally(() => ativo && setCarregando(false));

        return () => { ativo = false; };
    }, [id]);

    if (carregando) return <PageSpinner />;

    const secao = narrativa && secaoPorSlug(narrativa.secao);

    return (
        <div className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Link
                to={secao?.path ?? '/'}
                className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-800 transition-colors mb-8"
            >
                <ArrowLeft className="h-4 w-4" />
                {secao?.title ?? 'Início'}
            </Link>

            {erro && <ErrorState error={erro} />}

            {!erro && !narrativa && (
                <EmptyState
                    icon={BookText}
                    title="Narrativa não encontrada"
                    description="Ela pode ter sido removida ou ainda não foi publicada."
                />
            )}

            {narrativa && (
                <article>
                    <div className="flex items-center gap-2 flex-wrap mb-4">
                        {secao && (
                            <span className={`text-sm font-semibold ${secao.color}`}>
                                {secao.title}
                            </span>
                        )}
                        {narrativa.status !== 'publicada' && (
                            <Badge className={STATUS[narrativa.status].className}>
                                {STATUS[narrativa.status].label}
                            </Badge>
                        )}
                    </div>

                    <h1 className="text-3xl md:text-4xl font-extrabold text-stone-900 tracking-tight mb-3">
                        {narrativa.titulo}
                    </h1>
                    <p className="text-stone-500 mb-8">
                        {narrativa.anonima || !narrativa.autor_nome ? 'Anônimo' : narrativa.autor_nome}
                        {' · '}
                        {formatarData(narrativa.criado_em)}
                    </p>

                    {audioUrl && (
                        <div className="mb-8 rounded-2xl border border-stone-200 bg-white/60 p-4">
                            <p className="text-sm font-medium text-stone-700 mb-3">Ouça o relato</p>
                            <audio controls src={audioUrl} className="w-full" />
                        </div>
                    )}

                    {narrativa.conteudo && (
                        <div className="prose prose-stone max-w-none">
                            {narrativa.conteudo.split(/\n{2,}/).map((paragrafo, i) => (
                                <p key={i} className="text-lg text-stone-700 leading-relaxed mb-5 whitespace-pre-line">
                                    {paragrafo}
                                </p>
                            ))}
                        </div>
                    )}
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
