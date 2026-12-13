import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useConteudo } from '../contexts/conteudo';
import { useAuth } from '../contexts/auth';
import {
    criarNarrativa,
    atualizarNarrativa,
    enviarAudio,
    removerAudio,
} from '../lib/narrativas';
import { Input } from './ui/Input';
import { Textarea } from './ui/Textarea';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { Field } from './ui/Field';
import { AudioRecorder } from './AudioRecorder';
import { ErrorState } from './ErrorState';

/**
 * Formulário de narrativa. Sem `narrativa` cria uma nova; com, edita.
 * O áudio só sobe para o storage no submit — assim um rascunho abandonado
 * não deixa arquivo órfão no bucket.
 */
export const NarrativaForm = ({ narrativa }) => {
    const { secoesDoAcervo } = useConteudo();
    const navigate = useNavigate();
    const { user, bloqueado } = useAuth();
    const editando = Boolean(narrativa);

    const [form, setForm] = useState({
        titulo: narrativa?.titulo ?? '',
        secao: narrativa?.secao ?? secoesDoAcervo[0].path.slice(1),
        conteudo: narrativa?.conteudo ?? '',
        anonima: narrativa?.anonima ?? false,
        avisoGatilho: narrativa?.aviso_gatilho ?? false,
        motivoGatilho: narrativa?.motivo_gatilho ?? '',
    });
    const [audioBlob, setAudioBlob] = useState(null);
    const [enviando, setEnviando] = useState(null); // 'rascunho' | 'em_revisao'
    const [erro, setErro] = useState(null);
    const [erroTitulo, setErroTitulo] = useState('');
    const [erroRelato, setErroRelato] = useState('');

    const alterar = (e) => {
        const { name, value, type, checked } = e.target;
        setForm((f) => ({ ...f, [name]: type === 'checkbox' ? checked : value }));
        if (name === 'titulo') setErroTitulo('');
        if (name === 'conteudo') setErroRelato('');
    };

    const secaoAtual = secoesDoAcervo.find((s) => s.path === `/${form.secao}`);

    const submeter = async (status) => {
        setErroTitulo('');
        setErroRelato('');

        if (!form.titulo.trim()) {
            setErroTitulo('A narrativa precisa de um título para ser encontrada no acervo.');
            return;
        }
        if (!form.conteudo.trim() && !audioBlob && !narrativa?.audio_path) {
            setErroRelato('Não há relato para enviar. Escreva um texto ou grave um áudio.');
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
                avisoGatilho: form.avisoGatilho,
                motivoGatilho: form.motivoGatilho,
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

    // Conta bloqueada pela administração: o banco recusaria o envio (RLS),
    // então a tela diz o motivo antes, em vez de um erro de permissão.
    if (bloqueado) {
        return (
            <p
                className="measure border border-rule bg-paper-2 px-4 py-3 text-sm text-ink"
                role="note"
            >
                <span className="label-caps block text-flag">Conta bloqueada</span>
                <span className="mt-1 block">
                    Sua conta está bloqueada e não pode enviar nem editar narrativas. Se
                    acha que é um engano, fale com a equipe do Banco de Narrativas.
                </span>
            </p>
        );
    }

    return (
        <form onSubmit={(e) => e.preventDefault()}>
            {erro && (
                <div className="mb-8">
                    <ErrorState error={erro} />
                </div>
            )}

            <Field label="Título" error={erroTitulo} required>
                {({ id, describedBy, invalid, required }) => (
                    <Input
                        id={id}
                        name="titulo"
                        value={form.titulo}
                        onChange={alterar}
                        aria-describedby={describedBy}
                        aria-invalid={invalid || undefined}
                        required={required}
                        maxLength={160}
                        placeholder="Um título para sua narrativa"
                    />
                )}
            </Field>

            <Field label="Seção" hint={secaoAtual?.description}>
                {({ id, describedBy }) => (
                    <Select
                        id={id}
                        name="secao"
                        value={form.secao}
                        onChange={alterar}
                        aria-describedby={describedBy}
                    >
                        {secoesDoAcervo.map((s) => (
                            <option key={s.path} value={s.path.slice(1)}>
                                {s.title}
                            </option>
                        ))}
                    </Select>
                )}
            </Field>

            <Field
                label="Seu relato"
                error={erroRelato}
                hint="Pode ficar em branco se você enviar áudio."
            >
                {({ id, describedBy, invalid }) => (
                    <Textarea
                        id={id}
                        name="conteudo"
                        value={form.conteudo}
                        onChange={alterar}
                        aria-describedby={describedBy}
                        aria-invalid={invalid || undefined}
                        placeholder="Conte sua experiência com suas próprias palavras…"
                    />
                )}
            </Field>

            <div className="mt-2 flex flex-col gap-1.5">
                <span className="font-body text-sm font-medium text-ink">Áudio</span>
                <AudioRecorder onChange={setAudioBlob} disabled={Boolean(enviando)} />
                {editando && narrativa.audio_path && !audioBlob && (
                    <p className="mt-2 text-xs text-muted">
                        Já existe um áudio nesta narrativa. Gravar ou enviar outro
                        substitui o atual.
                    </p>
                )}
            </div>

            <label className="mt-8 flex cursor-pointer items-start gap-3 border-t border-rule py-5">
                <input
                    type="checkbox"
                    name="anonima"
                    checked={form.anonima}
                    onChange={alterar}
                    className="mt-1 h-4 w-4 shrink-0 accent-accent"
                />
                <span className="text-sm">
                    <span className="block font-medium text-ink">
                        Publicar anonimamente
                    </span>
                    <span className="measure mt-1 block text-ink-2">
                        Seu nome não fica gravado junto da narrativa. Só você continua
                        vendo-a no seu painel.
                    </span>
                </span>
            </label>

            {/* Aviso de gatilho: o relato pode tocar em algo difícil para quem
                lê. Com ele ligado, o site mostra o tema antes e só abre o texto
                e o áudio quando a pessoa escolhe ler. */}
            <div className="border-y border-rule py-5">
                <label className="flex cursor-pointer items-start gap-3">
                    <input
                        type="checkbox"
                        name="avisoGatilho"
                        checked={form.avisoGatilho}
                        onChange={alterar}
                        aria-controls="motivo-gatilho"
                        className="mt-1 h-4 w-4 shrink-0 accent-accent"
                    />
                    <span className="text-sm">
                        <span className="block font-medium text-ink">
                            Adicionar aviso de gatilho
                        </span>
                        <span className="measure mt-1 block text-ink-2">
                            Marque se o relato fala de algo que pode ser difícil de ler
                            ou ouvir. Quem visitar o acervo vê o aviso primeiro e
                            escolhe se quer abrir a narrativa.
                        </span>
                    </span>
                </label>

                <div id="motivo-gatilho" hidden={!form.avisoGatilho} className="mt-5 pl-7">
                    {form.avisoGatilho && (
                        <Field
                            label="Motivo do aviso"
                            hint="Opcional. Diga em poucas palavras o tema — ex.: “capacitismo”, “bullying”, “crise de ansiedade”."
                        >
                            {({ id, describedBy }) => (
                                <Input
                                    id={id}
                                    name="motivoGatilho"
                                    value={form.motivoGatilho}
                                    onChange={alterar}
                                    aria-describedby={describedBy}
                                    maxLength={200}
                                />
                            )}
                        </Field>
                    )}
                </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                    type="button"
                    size="lg"
                    isLoading={enviando === 'em_revisao'}
                    disabled={Boolean(enviando)}
                    onClick={() => submeter('em_revisao')}
                >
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
                    Salvar rascunho
                </Button>
            </div>
        </form>
    );
};
