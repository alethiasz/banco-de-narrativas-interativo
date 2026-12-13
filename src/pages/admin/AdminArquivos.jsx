import React, { useEffect, useId, useState } from 'react';
import { Copy, Upload } from 'lucide-react';
import {
    apagarArquivo,
    enviarArquivo,
    formatarTamanho,
    listarArquivos,
    tipoDoArquivo,
} from '../../lib/arquivos';
import { useTituloDaPagina } from '../../lib/titulo';
import { CabecalhoAdmin } from '../../components/admin/CabecalhoAdmin';
import { Button } from '../../components/ui/Button';
import { PageSpinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

async function copiar(texto) {
    try {
        await navigator.clipboard.writeText(texto);
        return true;
    } catch {
        return false;
    }
}

function Arquivo({ arquivo, onApagado, avisar }) {
    const [confirmando, setConfirmando] = useState(false);
    const [apagando, setApagando] = useState(false);
    const [erro, setErro] = useState(null);
    const ehImagem = arquivo.tipo.startsWith('image');

    const apagar = async () => {
        setApagando(true);
        setErro(null);
        try {
            await apagarArquivo(arquivo.caminho);
            onApagado(arquivo.caminho);
            avisar(`“${arquivo.caminho}” foi apagado.`);
        } catch (e) {
            setErro(e);
            setApagando(false);
        }
    };

    return (
        <li className="grid gap-x-5 gap-y-3 border-b border-rule-2 py-5 sm:grid-cols-[5rem_1fr]">
            <div className="hidden sm:block">
                {ehImagem ? (
                    <img
                        src={arquivo.url}
                        alt=""
                        loading="lazy"
                        className="h-16 w-20 rounded-edge border border-rule object-cover"
                    />
                ) : (
                    <span className="grid h-16 w-20 place-items-center rounded-edge border border-rule font-mono text-xs text-muted">
                        {tipoDoArquivo(arquivo.caminho)}
                    </span>
                )}
            </div>
            <div className="min-w-0">
                <h2 className="break-all font-mono text-sm text-ink">{arquivo.caminho}</h2>
                <p className="mt-1 font-mono text-xs text-muted">
                    {tipoDoArquivo(arquivo.caminho)} · {formatarTamanho(arquivo.tamanho)}
                    {arquivo.criado_em && (
                        <>
                            {' · enviado em '}
                            <time dateTime={arquivo.criado_em}>{formatarData(arquivo.criado_em)}</time>
                        </>
                    )}
                </p>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Button
                        size="sm"
                        variant="outline"
                        onClick={async () =>
                            avisar(
                                (await copiar(arquivo.url))
                                    ? 'Link copiado. Cole num bloco de imagem, arquivo ou link.'
                                    : 'Não foi possível copiar. Use “Abrir” e copie o endereço da barra.'
                            )
                        }
                    >
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        Copiar link
                    </Button>
                    <a
                        href={arquivo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="link-type px-2 text-sm"
                    >
                        Abrir<span className="sr-only"> {arquivo.caminho} (nova aba)</span>
                    </a>
                    <Button size="sm" variant="quiet" onClick={() => setConfirmando(true)}>
                        Apagar…
                    </Button>
                </div>

                {confirmando && (
                    <div className="mt-3 max-w-xl rounded-edge border border-flag bg-flag-soft px-4 py-4">
                        <p className="text-sm text-ink">
                            <strong className="font-medium">Apagar este arquivo?</strong> Não dá
                            para desfazer. Se alguma aba usa este arquivo, a imagem ou o link
                            dela para de funcionar.
                        </p>
                        <div className="mt-3 flex flex-wrap gap-3">
                            <Button size="sm" variant="risco" isLoading={apagando} onClick={apagar}>
                                Apagar de vez
                            </Button>
                            <Button size="sm" variant="quiet" onClick={() => setConfirmando(false)}>
                                Cancelar
                            </Button>
                        </div>
                    </div>
                )}
                {erro && (
                    <div className="mt-3">
                        <ErrorState error={erro} />
                    </div>
                )}
            </div>
        </li>
    );
}

function AdminArquivos() {
    useTituloDaPagina('Arquivos · Administração');
    const idEnvio = useId();
    const [arquivos, setArquivos] = useState(null);
    const [erro, setErro] = useState(null);
    const [enviando, setEnviando] = useState(false);
    const [aviso, setAviso] = useState('');

    useEffect(() => {
        let ativo = true;
        listarArquivos()
            .then((a) => ativo && setArquivos(a))
            .catch((e) => ativo && setErro(e));
        return () => {
            ativo = false;
        };
    }, []);

    const enviar = async (e) => {
        const escolhidos = [...(e.target.files ?? [])];
        e.target.value = '';
        if (!escolhidos.length) return;
        setEnviando(true);
        setErro(null);
        let enviados = 0;
        for (const arquivo of escolhidos) {
            try {
                await enviarArquivo(arquivo);
                enviados += 1;
            } catch (err) {
                setErro(new Error(`“${arquivo.name}”: ${err.message}`));
            }
        }
        try {
            setArquivos(await listarArquivos());
        } catch (err) {
            setErro(err);
        }
        setEnviando(false);
        if (enviados) {
            setAviso(
                enviados === 1 ? 'Arquivo enviado. Ele é o primeiro da lista.' : `${enviados} arquivos enviados.`
            );
        }
    };

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <CabecalhoAdmin
                titulo="Arquivos"
                trilha={[{ to: '/admin', rotulo: 'Administração' }]}
                descricao="Imagens, PDFs e outros materiais para usar nas abas. Qualquer pessoa com o link consegue abrir — não envie nada com dados pessoais."
            />

            <div className="mt-8 flex flex-wrap items-center gap-4">
                <input
                    id={idEnvio}
                    type="file"
                    multiple
                    onChange={enviar}
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                />
                <Button
                    isLoading={enviando}
                    onClick={() => document.getElementById(idEnvio).click()}
                >
                    {!enviando && <Upload className="h-4 w-4" aria-hidden="true" />}
                    {enviando ? 'Enviando…' : 'Enviar arquivos'}
                </Button>
                <p className="text-sm text-muted">Até 50 MB por arquivo. Dá para escolher vários de uma vez.</p>
            </div>

            <p className="label-caps mt-8 border-b border-rule pb-2 text-muted" role="status">
                {aviso ||
                    (arquivos &&
                        `${arquivos.length} ${arquivos.length === 1 ? 'arquivo' : 'arquivos'}`)}
            </p>

            {erro && (
                <div className="mt-6">
                    <ErrorState error={erro} />
                </div>
            )}

            {!arquivos && !erro ? (
                <PageSpinner label="Carregando arquivos" />
            ) : arquivos?.length === 0 ? (
                <EmptyState
                    title="Nenhum arquivo enviado"
                    description="Os arquivos enviados aqui ficam disponíveis para os blocos de imagem e de arquivo das abas."
                />
            ) : (
                <ul>
                    {(arquivos ?? []).map((a) => (
                        <Arquivo
                            key={a.caminho}
                            arquivo={a}
                            avisar={setAviso}
                            onApagado={(c) => setArquivos((l) => l.filter((x) => x.caminho !== c))}
                        />
                    ))}
                </ul>
            )}
        </div>
    );
}

export default AdminArquivos;
