import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { cn } from '../lib/utils';

const BALDES = 128;
const PASSO_SEGUNDOS = 5;

/** `M:SS`, em mono tabular. */
function formatarTempo(segundos) {
    if (!Number.isFinite(segundos) || segundos < 0) return '0:00';
    const m = Math.floor(segundos / 60);
    const s = Math.floor(segundos % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
}

/** Para o leitor de tela: "1 minuto e 47 segundos". */
function tempoFalado(segundos) {
    const m = Math.floor(segundos / 60);
    const s = Math.floor(segundos % 60);
    const partes = [];
    if (m) partes.push(`${m} ${m === 1 ? 'minuto' : 'minutos'}`);
    if (s || !m) partes.push(`${s} ${s === 1 ? 'segundo' : 'segundos'}`);
    return partes.join(' e ');
}

/**
 * Reduz o buffer decodificado a `BALDES` picos.
 *
 * O pico é o maior valor absoluto do balde no primeiro canal — nada de média,
 * que achata a fala. O piso de 0.04 existe só para o silêncio continuar
 * desenhando uma linha de base visível; não inventa amplitude onde não há.
 */
function extrairPicos(audioBuffer) {
    const dados = audioBuffer.getChannelData(0);
    const tamanho = Math.floor(dados.length / BALDES);
    const picos = new Array(BALDES);
    let maximo = 0;

    for (let i = 0; i < BALDES; i += 1) {
        const inicio = i * tamanho;
        let pico = 0;
        for (let j = 0; j < tamanho; j += 1) {
            const v = Math.abs(dados[inicio + j]);
            if (v > pico) pico = v;
        }
        picos[i] = pico;
        if (pico > maximo) maximo = pico;
    }

    if (maximo === 0) return picos.fill(0.04);
    return picos.map((p) => Math.max(p / maximo, 0.04));
}

/**
 * Player do acervo. O áudio é o formato principal aqui, não um anexo.
 *
 * A forma de onda vem do buffer decodificado de verdade. Se o navegador não
 * decodificar o formato, o componente cai para uma trilha de progresso lisa —
 * ele **não** desenha barras aleatórias. Uma waveform inventada mente sobre o
 * conteúdo do mesmo jeito que uma métrica inventada.
 */
export const AudioPlayer = ({ src, legenda = 'Ouça o relato', className }) => {
    const audioRef = useRef(null);
    const trilhaRef = useRef(null);

    const [picos, setPicos] = useState(null);
    const [preparando, setPreparando] = useState(true);
    const [tocando, setTocando] = useState(false);
    const [posicao, setPosicao] = useState(0);
    const [duracao, setDuracao] = useState(0);
    const [preVisualizacao, setPreVisualizacao] = useState(null);
    // Blob local: o áudio é baixado uma vez e serve tanto à decodificação
    // quanto ao elemento <audio>.
    const [fonteLocal, setFonteLocal] = useState(null);

    useEffect(() => {
        if (!src) return undefined;

        let ativo = true;
        let objectUrl = null;

        (async () => {
            try {
                const resposta = await fetch(src);
                if (!resposta.ok) throw new Error(String(resposta.status));
                const bruto = await resposta.arrayBuffer();

                objectUrl = URL.createObjectURL(new Blob([bruto]));
                if (!ativo) return;
                setFonteLocal(objectUrl);

                // decodeAudioData desanexa o ArrayBuffer que recebe, então vai
                // uma cópia — o Blob acima já foi montado a partir do original.
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (!Ctx) return;
                const ctx = new Ctx();
                try {
                    const decodificado = await ctx.decodeAudioData(bruto.slice(0));
                    if (ativo) setPicos(extrairPicos(decodificado));
                } finally {
                    ctx.close();
                }
            } catch {
                // Sem picos: a trilha lisa assume. Não é erro de reprodução.
            } finally {
                if (ativo) setPreparando(false);
            }
        })();

        return () => {
            ativo = false;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
    }, [src]);

    const irPara = useCallback(
        (segundos) => {
            const audio = audioRef.current;
            if (!audio || !Number.isFinite(audio.duration)) return;
            const alvo = Math.min(Math.max(segundos, 0), audio.duration);
            audio.currentTime = alvo;
            setPosicao(alvo);
        },
        []
    );

    const alternar = () => {
        const audio = audioRef.current;
        if (!audio) return;
        if (audio.paused) audio.play();
        else audio.pause();
    };

    const buscarPorPonteiro = (evento) => {
        const trilha = trilhaRef.current;
        if (!trilha || !duracao) return;
        const { left, width } = trilha.getBoundingClientRect();
        const razao = (evento.clientX - left) / width;
        irPara(razao * duracao);
    };

    /**
     * Prévia de scrub: fio vertical no ponto do cursor + o tempo daquele
     * ponto. É informação, não enfeite — diz para onde o clique vai levar
     * antes de o clique acontecer. Não aparece no toque, onde não há hover.
     */
    const aoMoverPonteiro = (evento) => {
        if (evento.pointerType === 'touch') return;
        const trilha = trilhaRef.current;
        if (!trilha || !duracao) return;
        const { left, width } = trilha.getBoundingClientRect();
        const razao = Math.min(Math.max((evento.clientX - left) / width, 0), 1);
        setPreVisualizacao({ razao, tempo: razao * duracao });
    };

    const aoTeclar = (evento) => {
        const acoes = {
            ArrowRight: () => irPara(posicao + PASSO_SEGUNDOS),
            ArrowLeft: () => irPara(posicao - PASSO_SEGUNDOS),
            ArrowUp: () => irPara(posicao + PASSO_SEGUNDOS),
            ArrowDown: () => irPara(posicao - PASSO_SEGUNDOS),
            Home: () => irPara(0),
            End: () => irPara(duracao),
        };
        const acao = acoes[evento.key];
        if (!acao) return;
        evento.preventDefault();
        acao();
    };

    const progresso = duracao ? posicao / duracao : 0;
    const tocado = Math.round(progresso * BALDES);

    return (
        <figure className={cn('m-0 border-y border-rule py-4', className)}>
            <figcaption className="label-caps mb-3 text-muted">{legenda}</figcaption>

            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={alternar}
                    disabled={preparando && !fonteLocal}
                    aria-label={tocando ? 'Pausar' : 'Reproduzir'}
                    className={cn(
                        'grid h-11 w-11 shrink-0 place-items-center rounded-edge',
                        'border border-ink bg-ink text-paper',
                        'transition-[background-color,transform] duration-(--duration-micro) ease-out',
                        'hover:bg-ink-2 active:translate-y-px',
                        'disabled:opacity-55 disabled:pointer-events-none'
                    )}
                >
                    {tocando ? (
                        <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                    ) : (
                        <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                    )}
                </button>

                <div
                    ref={trilhaRef}
                    role="slider"
                    tabIndex={0}
                    aria-label="Posição da reprodução"
                    aria-valuemin={0}
                    aria-valuemax={Math.round(duracao)}
                    aria-valuenow={Math.round(posicao)}
                    aria-valuetext={`${tempoFalado(posicao)} de ${tempoFalado(duracao)}`}
                    onKeyDown={aoTeclar}
                    onClick={buscarPorPonteiro}
                    onPointerMove={aoMoverPonteiro}
                    onPointerLeave={() => setPreVisualizacao(null)}
                    className="relative min-w-0 flex-1 cursor-pointer py-2"
                >
                    {preVisualizacao && (
                        <div
                            className="pointer-events-none absolute inset-y-0 z-10 border-l border-ink"
                            style={{ left: `${preVisualizacao.razao * 100}%` }}
                            aria-hidden="true"
                        >
                            <span
                                className="absolute -top-1 left-1 font-mono text-2xs text-ink"
                                data-numeric=""
                            >
                                {formatarTempo(preVisualizacao.tempo)}
                            </span>
                        </div>
                    )}

                    {picos ? (
                        <svg
                            viewBox={`0 0 ${BALDES * 3} 100`}
                            preserveAspectRatio="none"
                            className="block h-12 w-full"
                            aria-hidden="true"
                            focusable="false"
                        >
                            {picos.map((pico, i) => {
                                const altura = pico * 100;
                                return (
                                    <rect
                                        key={i}
                                        x={i * 3}
                                        y={(100 - altura) / 2}
                                        width={2}
                                        height={altura}
                                        className={
                                            i < tocado ? 'fill-accent' : 'fill-rule'
                                        }
                                    />
                                );
                            })}
                        </svg>
                    ) : (
                        // Sem decodificação: trilha lisa. Honesta sobre não saber
                        // o formato da onda.
                        <div className="h-1 w-full bg-rule" aria-hidden="true">
                            <div
                                className="h-full bg-accent"
                                style={{ width: `${progresso * 100}%` }}
                            />
                        </div>
                    )}
                </div>

                <p
                    className="shrink-0 font-mono text-xs text-ink-2"
                    data-numeric=""
                >
                    {formatarTempo(posicao)}
                    <span className="text-muted"> / {formatarTempo(duracao)}</span>
                </p>
            </div>

            <audio
                ref={audioRef}
                src={fonteLocal ?? src}
                preload="metadata"
                onLoadedMetadata={(e) => setDuracao(e.currentTarget.duration || 0)}
                onDurationChange={(e) => setDuracao(e.currentTarget.duration || 0)}
                onTimeUpdate={(e) => setPosicao(e.currentTarget.currentTime)}
                onPlay={() => setTocando(true)}
                onPause={() => setTocando(false)}
                onEnded={() => setTocando(false)}
                className="sr-only"
            />
        </figure>
    );
};
