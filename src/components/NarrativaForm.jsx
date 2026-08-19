import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, Save } from 'lucide-react';
import { secoesDoAcervo } from '../lib/sections';
import { useAuth } from '../contexts/auth';
import { criarNarrativa, atualizarNarrativa, enviarAudio, removerAudio } from '../lib/narrativas';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { AudioRecorder } from './AudioRecorder';
import { ErrorState } from './ErrorState';

/**
 * Formulário de narrativa. Sem `narrativa` cria uma nova; com, edita.
 * O áudio só sobe para o storage no submit — assim um rascunho abandonado
 * não deixa arquivo órfão no bucket.
 */
export const NarrativaForm = ({ narrativa }) => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const editando = Boolean(narrativa);

    const [form, setForm] = useState({
        titulo: narrativa?.titulo ?? '',
        secao: narrativa?.secao ?? secoesDoAcervo[0].path.slice(1),
        conteudo: narrativa?.conteudo ?? '',
        anonima: narrativa?.anonima ?? false,
    });
    const [audioBlob, setAudioBlob] = useState(null);
    const [enviando, setEnviando] = useState(null); // 'rascunho' | 'em_revisao'
    const [erro, setErro] = useState(null);

    const alterar = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
    };

    const submeter = async (status) => {
        if (!form.titulo.trim()) {
            setErro(new Error('Dê um título à sua narrativa.'));
            return;
        }
        if (!form.conteudo.trim() && !audioBlob && !narrativa?.audio_path) {
            setErro(new Error('Escreva um relato ou grave um áudio.'));
            return;
        }

        setEnviando(status);
        setErro(null);

        try {
            let audioPath;
            if (audioBlob) audioPath = await enviarAudio(user.id, audioBlob);

            const dados = {
                secao: form.secao,
                titulo: form.titulo.trim(),
                conteudo: form.conteudo.trim(),
                anonima: form.anonima,
                autorNome: user.user_metadata?.name ?? null,
                status,
                ...(audioPath !== undefined && { audioPath }),
            };

            if (editando) {
                await atualizarNarrativa(narrativa.id, dados);
                // Só depois do update dar certo: se o áudio novo entrou, o antigo
                // vira lixo no bucket. Falha aqui não desfaz o salvamento.
                if (audioPath && narrativa.audio_path) {
                    await removerAudio(narrativa.audio_path).catch(() => {});
                }
            } else {
                await criarNarrativa({ ...dados, autorId: user.id });
            }

            navigate('/minhas-narrativas', {
                state: {
                    aviso:
                        status === 'rascunho'
                            ? 'Rascunho salvo.'
                            : 'Narrativa enviada para revisão. Você será avisado quando for publicada.',
                },
            });
        } catch (e) {
            setErro(e);
            setEnviando(null);
        }
    };

    return (
        <form onSubmit={(e) => e.preventDefault()} className="space-y-6">
            {erro && <ErrorState error={erro} />}

            <div>
                <label htmlFor="titulo" className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">
                    Título
                </label>
                <Input
                    id="titulo"
                    name="titulo"
                    value={form.titulo}
                    onChange={alterar}
                    placeholder="Um título para sua narrativa"
                    maxLength={160}
                />
            </div>

            <div>
                <label htmlFor="secao" className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">
                    Seção
                </label>
                <Select id="secao" name="secao" value={form.secao} onChange={alterar}>
                    {secoesDoAcervo.map((s) => (
                        <option key={s.path} value={s.path.slice(1)}>
                            {s.title}
                        </option>
                    ))}
                </Select>
                <p className="mt-1.5 ml-1 text-xs text-stone-500">
                    {secoesDoAcervo.find((s) => s.path === `/${form.secao}`)?.description}
                </p>
            </div>

            <div>
                <label htmlFor="conteudo" className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">
                    Seu relato
                </label>
                <Textarea
                    id="conteudo"
                    name="conteudo"
                    value={form.conteudo}
                    onChange={alterar}
                    placeholder="Conte sua experiência com suas próprias palavras…"
                />
            </div>

            <div>
                <span className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">
                    Áudio
                </span>
                <AudioRecorder onChange={setAudioBlob} disabled={Boolean(enviando)} />
                {editando && narrativa.audio_path && !audioBlob && (
                    <p className="mt-2 ml-1 text-xs text-stone-500">
                        Já existe um áudio nesta narrativa. Gravar ou enviar outro substitui o atual.
                    </p>
                )}
            </div>

            <label className="flex items-start gap-3 rounded-xl border border-stone-200 bg-white/50 p-4 cursor-pointer">
                <input
                    type="checkbox"
                    name="anonima"
                    checked={form.anonima}
                    onChange={alterar}
                    className="mt-0.5 h-4 w-4 rounded border-stone-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm">
                    <span className="font-medium text-stone-800">Publicar anonimamente</span>
                    <span className="block text-stone-500">
                        Seu nome não será gravado junto da narrativa. Só você continuará
                        vendo-a no seu painel.
                    </span>
                </span>
            </label>

            <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Button
                    type="button"
                    size="lg"
                    className="flex-1"
                    isLoading={enviando === 'em_revisao'}
                    disabled={Boolean(enviando)}
                    onClick={() => submeter('em_revisao')}
                >
                    <Send className="h-4 w-4 mr-2" />
                    Enviar para revisão
                </Button>
                <Button
                    type="button"
                    size="lg"
                    variant="outline"
                    isLoading={enviando === 'rascunho'}
                    disabled={Boolean(enviando)}
                    onClick={() => submeter('rascunho')}
                >
                    <Save className="h-4 w-4 mr-2" />
                    Salvar rascunho
                </Button>
            </div>
        </form>
    );
};
