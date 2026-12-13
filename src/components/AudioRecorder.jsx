import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2, Upload } from 'lucide-react';
import { Button } from './ui/Button';
import { AudioPlayer } from './AudioPlayer';

const LIMITE_SEGUNDOS = 10 * 60;
const LIMITE_BYTES = 25 * 1024 * 1024;

function formatarTempo(s) {
    const m = Math.floor(s / 60);
    return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * Grava áudio pelo microfone ou aceita um arquivo já existente.
 * Comunica o resultado por `onChange(blob | null)` — o upload é feito pela
 * página, só quando o formulário é enviado.
 */
export const AudioRecorder = ({ onChange, disabled }) => {
    const [gravando, setGravando] = useState(false);
    const [segundos, setSegundos] = useState(0);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [erro, setErro] = useState('');

    const recorderRef = useRef(null);
    const chunksRef = useRef([]);
    const streamRef = useRef(null);
    const timerRef = useRef(null);
    const inputRef = useRef(null);

    // Libera microfone, timer e object URL se o componente sair da tela no meio
    useEffect(() => {
        return () => {
            clearInterval(timerRef.current);
            streamRef.current?.getTracks().forEach((t) => t.stop());
            if (previewUrl) URL.revokeObjectURL(previewUrl);
        };
    }, [previewUrl]);

    const parar = () => {
        clearInterval(timerRef.current);
        if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
        setGravando(false);
    };

    const aplicarBlob = (blob) => {
        if (previewUrl) URL.revokeObjectURL(previewUrl);
        const url = blob ? URL.createObjectURL(blob) : null;
        setPreviewUrl(url);
        onChange(blob);
    };

    const iniciar = async () => {
        setErro('');
        if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
            setErro('Seu navegador não grava áudio. Envie um arquivo já gravado.');
            return;
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;
            chunksRef.current = [];

            const recorder = new MediaRecorder(stream);
            recorderRef.current = recorder;

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };
            recorder.onstop = () => {
                aplicarBlob(new Blob(chunksRef.current, { type: recorder.mimeType }));
                stream.getTracks().forEach((t) => t.stop());
            };

            recorder.start();
            setGravando(true);
            setSegundos(0);

            // O contador vive no closure do intervalo, não no state: assim o corte
            // no limite acontece aqui e não dentro de um updater do setState (que
            // o StrictMode invoca duas vezes).
            let decorridos = 0;
            timerRef.current = setInterval(() => {
                decorridos += 1;
                setSegundos(decorridos);
                if (decorridos >= LIMITE_SEGUNDOS) parar();
            }, 1000);
        } catch {
            setErro(
                'O navegador negou o acesso ao microfone. Libere a permissão nas configurações do site e tente de novo.'
            );
        }
    };

    const descartar = () => {
        aplicarBlob(null);
        setSegundos(0);
        setErro('');
        if (inputRef.current) inputRef.current.value = '';
    };

    const selecionarArquivo = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (!file.type.startsWith('audio/')) {
            setErro('Esse arquivo não é de áudio. Escolha um .mp3, .m4a, .ogg ou .wav.');
            return;
        }
        if (file.size > LIMITE_BYTES) {
            setErro('O arquivo passa de 25 MB. Escolha um menor ou grave direto aqui.');
            return;
        }

        setErro('');
        setSegundos(0);
        aplicarBlob(file);
    };

    return (
        <div className="border-y border-rule py-5">
            {erro && (
                <p className="mb-4 text-sm text-flag" role="alert">
                    {erro}
                </p>
            )}

            <div className="flex flex-wrap items-center gap-3">
                {!gravando ? (
                    <Button type="button" variant="outline" onClick={iniciar} disabled={disabled}>
                        <Mic className="h-4 w-4" aria-hidden="true" />
                        {previewUrl ? 'Gravar de novo' : 'Gravar áudio'}
                    </Button>
                ) : (
                    <Button type="button" variant="risco" onClick={parar}>
                        <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                        Parar gravação
                    </Button>
                )}

                <Button
                    type="button"
                    variant="quiet"
                    onClick={() => inputRef.current?.click()}
                    disabled={disabled || gravando}
                >
                    <Upload className="h-4 w-4" aria-hidden="true" />
                    Enviar arquivo
                </Button>

                {/* Quem abre o seletor é o botão "Enviar arquivo" acima. O
                    campo fica fora da tela e da árvore de acessibilidade —
                    com `sr-only` ele entrava no Tab como um campo sem nome.
                    O .click() do botão funciona mesmo com display: none. */}
                <input
                    ref={inputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    tabIndex={-1}
                    aria-hidden="true"
                    onChange={selecionarArquivo}
                />

                {gravando && (
                    <p
                        className="flex items-center gap-2 font-mono text-sm text-flag"
                        role="status"
                        data-numeric=""
                    >
                        <span
                            className="h-2 w-2 rounded-round bg-flag"
                            aria-hidden="true"
                        />
                        Gravando {formatarTempo(segundos)}
                    </p>
                )}
            </div>

            {previewUrl && !gravando && (
                <div className="mt-5">
                    <AudioPlayer src={previewUrl} legenda="Prévia do seu áudio" />
                    <p className="mt-3">
                        <button
                            type="button"
                            onClick={descartar}
                            disabled={disabled}
                            className="inline-flex items-center gap-1.5 text-xs text-muted underline-offset-4 hover:text-flag hover:underline disabled:opacity-55"
                        >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            Descartar este áudio
                        </button>
                    </p>
                </div>
            )}

            <p className="mt-4 font-mono text-2xs text-muted">
                OPCIONAL · ATÉ 10 MINUTOS DE GRAVAÇÃO OU 25 MB DE ARQUIVO
            </p>
        </div>
    );
};
