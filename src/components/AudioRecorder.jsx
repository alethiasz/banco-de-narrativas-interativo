import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Trash2, Upload } from 'lucide-react';
import { Button } from './ui/Button';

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
            setErro('Seu navegador não suporta gravação. Envie um arquivo de áudio.');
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
            setErro('Não foi possível acessar o microfone. Verifique a permissão do navegador.');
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
            setErro('Selecione um arquivo de áudio.');
            return;
        }
        if (file.size > LIMITE_BYTES) {
            setErro('O arquivo passa de 25 MB. Escolha um menor.');
            return;
        }

        setErro('');
        setSegundos(0);
        aplicarBlob(file);
    };

    return (
        <div className="rounded-xl border border-stone-200 bg-white/50 p-4">
            {erro && <p className="text-sm text-red-600 mb-3">{erro}</p>}

            <div className="flex flex-wrap items-center gap-3">
                {!gravando ? (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={iniciar}
                        disabled={disabled}
                    >
                        <Mic className="h-4 w-4 mr-2" />
                        {previewUrl ? 'Gravar de novo' : 'Gravar áudio'}
                    </Button>
                ) : (
                    <Button type="button" onClick={parar} className="bg-red-600 hover:bg-red-700">
                        <Square className="h-4 w-4 mr-2 fill-current" />
                        Parar
                    </Button>
                )}

                <Button
                    type="button"
                    variant="ghost"
                    onClick={() => inputRef.current?.click()}
                    disabled={disabled || gravando}
                >
                    <Upload className="h-4 w-4 mr-2" />
                    Enviar arquivo
                </Button>

                <input
                    ref={inputRef}
                    type="file"
                    accept="audio/*"
                    className="hidden"
                    onChange={selecionarArquivo}
                />

                {gravando && (
                    <span className="flex items-center gap-2 text-sm font-medium text-red-600">
                        <span className="h-2.5 w-2.5 rounded-full bg-red-600 animate-pulse" />
                        {formatarTempo(segundos)}
                    </span>
                )}
            </div>

            {previewUrl && !gravando && (
                <div className="mt-4 flex items-center gap-3">
                    <audio controls src={previewUrl} className="flex-1 h-10" />
                    <button
                        type="button"
                        onClick={descartar}
                        disabled={disabled}
                        title="Descartar áudio"
                        className="p-2 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            )}

            <p className="mt-3 text-xs text-stone-500">
                Opcional. Até 10 minutos de gravação ou 25 MB de arquivo.
            </p>
        </div>
    );
};
