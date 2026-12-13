import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { History } from 'lucide-react';
import { useConteudo } from '../../contexts/conteudo';
import { PADRAO } from '../../lib/conteudo';
import { listarVersoes, restaurarPadrao, salvarConteudo } from '../../lib/conteudoApi';
import {
    colecaoPorChave,
    gravarEm,
    limparParaSalvar,
    prepararRascunho,
    validar,
} from '../../lib/esquemas';
import { useTituloDaPagina } from '../../lib/titulo';
import { CabecalhoAdmin } from '../../components/admin/CabecalhoAdmin';
import { EditorDeColecao } from '../../components/admin/Editor';
import { Button } from '../../components/ui/Button';
import { ErrorState } from '../../components/ErrorState';
import NotFound from '../NotFound';

const formatarData = (iso) =>
    new Date(iso).toLocaleString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

/**
 * O valor que o editor começa mostrando: o salvo no banco, ou o original.
 * Objetos são mesclados com o original para um campo novo do código aparecer
 * já preenchido; as seções, por serem fixas, sempre vêm todas.
 */
function valorDe(chave, dados) {
    const padrao = PADRAO[chave];
    let valor = dados ?? padrao;
    if (chave === 'secoes') {
        const lista = Array.isArray(dados) ? dados : [];
        valor = padrao.map((s) => ({ ...s, ...lista.find((e) => e.path === s.path) }));
    } else if (dados && !Array.isArray(padrao)) {
        valor = { ...padrao, ...dados };
    }
    return prepararRascunho(structuredClone(valor));
}

const serializar = (v) => JSON.stringify(limparParaSalvar(v));

/** Depois de salvar, item novo deixa de ser novo (o código fica travado). */
function semMarcaDeNovo(v) {
    if (Array.isArray(v)) return v.map(semMarcaDeNovo);
    if (v && typeof v === 'object') {
        return Object.fromEntries(
            Object.entries(v)
                .filter(([k]) => k !== '_novo')
                .map(([k, x]) => [k, semMarcaDeNovo(x)])
        );
    }
    return v;
}

function focarCampo(caminho) {
    const alvo = document.querySelector(`[data-caminho="${CSS.escape(caminho)}"]`);
    const campo = alvo?.querySelector('input:not([tabindex="-1"]), textarea, select') ?? alvo;
    campo?.scrollIntoView({ block: 'center' });
    campo?.focus?.();
}

function Editor({ colecao }) {
    const conteudo = useConteudo();
    const { salvos, recarregar } = conteudo;
    const { chave } = colecao;

    const [rascunho, setRascunho] = useState(() => valorDe(chave, salvos[chave]?.dados));
    const [base, setBase] = useState(() => serializar(rascunho));
    const [erros, setErros] = useState({});
    const [listaDeErros, setListaDeErros] = useState([]);
    const [falha, setFalha] = useState(null);
    const [salvando, setSalvando] = useState(false);
    const [aviso, setAviso] = useState('');
    const [versoes, setVersoes] = useState(null);
    const [confirmandoOriginal, setConfirmandoOriginal] = useState(false);
    const resumoRef = useRef(null);

    const alterado = serializar(rascunho) !== base;
    const salvo = salvos[chave];

    // Fechar a aba ou recarregar com mudanças pendentes pede confirmação.
    useEffect(() => {
        if (!alterado) return undefined;
        const segurar = (e) => {
            e.preventDefault();
            e.returnValue = '';
        };
        window.addEventListener('beforeunload', segurar);
        return () => window.removeEventListener('beforeunload', segurar);
    }, [alterado]);

    const alterar = (caminho, valor) => {
        setRascunho((r) => gravarEm(r, caminho, valor));
        const k = caminho.join('.');
        setErros((e) => {
            if (!e[k]) return e;
            const novo = { ...e };
            delete novo[k];
            return novo;
        });
    };

    const salvar = async () => {
        setFalha(null);
        setAviso('');
        const encontrados = validar(colecao.raiz, rascunho, { conteudo, rascunho });
        if (encontrados.length) {
            setErros(Object.fromEntries(encontrados.map((e) => [e.caminho, e.mensagem])));
            setListaDeErros(encontrados);
            setTimeout(() => resumoRef.current?.focus(), 0);
            return;
        }
        setErros({});
        setListaDeErros([]);
        setSalvando(true);
        try {
            const limpo = limparParaSalvar(rascunho);
            await salvarConteudo(chave, limpo);
            await recarregar();
            const novo = semMarcaDeNovo(rascunho);
            setRascunho(novo);
            setBase(serializar(novo));
            setVersoes(null);
            setAviso('Salvo. O site já mostra esta versão.');
        } catch (e) {
            setFalha(e);
        } finally {
            setSalvando(false);
        }
    };

    const descartar = () => {
        setRascunho(valorDe(chave, salvos[chave]?.dados));
        setErros({});
        setListaDeErros([]);
        setAviso('Alterações descartadas. O editor voltou à versão que está no site.');
    };

    const verVersoes = async () => {
        setFalha(null);
        try {
            setVersoes(await listarVersoes(chave));
        } catch (e) {
            setFalha(e);
        }
    };

    const carregarVersao = (v) => {
        setRascunho(valorDe(chave, v.dados));
        setErros({});
        setListaDeErros([]);
        setAviso(
            `Versão de ${formatarData(v.salvo_em)} carregada no editor. Confira e clique em “Salvar” para colocá-la no site.`
        );
        window.scrollTo(0, 0);
    };

    const voltarAoOriginal = async () => {
        setFalha(null);
        setSalvando(true);
        try {
            await restaurarPadrao(chave);
            await recarregar();
            const original = valorDe(chave, null);
            setRascunho(original);
            setBase(serializar(original));
            setConfirmandoOriginal(false);
            setVersoes(null);
            setAviso('O site voltou ao conteúdo original. A versão editada ficou no histórico.');
            setTimeout(() => document.getElementById('ver-versoes')?.focus(), 0);
        } catch (e) {
            setFalha(e);
        } finally {
            setSalvando(false);
        }
    };

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter pt-section">
            <CabecalhoAdmin
                titulo={colecao.titulo}
                descricao={colecao.descricao}
                trilha={[
                    { to: '/admin', rotulo: 'Administração' },
                    { to: '/admin/conteudo', rotulo: 'Conteúdo e abas' },
                ]}
            >
                {colecao.verNoSite && (
                    <Link to={colecao.verNoSite} className="link-type no-wrap-label text-sm">
                        Ver no site
                    </Link>
                )}
            </CabecalhoAdmin>

            <p className="mt-4 font-mono text-xs text-muted">
                {salvo
                    ? `O site mostra a versão editada em ${formatarData(salvo.atualizado_em)}.`
                    : 'O site mostra o conteúdo original.'}
            </p>

            {colecao.aviso && (
                <p
                    className="measure mt-6 border border-rule bg-paper-2 px-4 py-3 text-sm text-ink"
                    role="note"
                >
                    <span className="label-caps block text-hold">Antes de editar</span>
                    <span className="mt-1 block">{colecao.aviso}</span>
                </p>
            )}

            {listaDeErros.length > 0 && (
                <div
                    ref={resumoRef}
                    tabIndex={-1}
                    role="alert"
                    className="mt-6 rounded-edge border border-flag bg-flag-soft px-4 py-4 focus-visible:outline-2"
                >
                    <h2 className="label-caps text-flag">
                        Nada foi salvo — {listaDeErros.length}{' '}
                        {listaDeErros.length === 1 ? 'campo precisa' : 'campos precisam'} de ajuste
                    </h2>
                    <ul className="mt-2 grid gap-1">
                        {listaDeErros.map((e) => (
                            <li key={e.caminho + e.mensagem}>
                                <button
                                    type="button"
                                    onClick={() => focarCampo(e.caminho)}
                                    className="link-type text-left text-sm text-ink"
                                >
                                    {e.mensagem}
                                </button>
                            </li>
                        ))}
                    </ul>
                </div>
            )}

            {falha && (
                <div className="mt-6">
                    <ErrorState error={falha} />
                </div>
            )}

            <form
                className="mt-8"
                onSubmit={(e) => {
                    e.preventDefault();
                    salvar();
                }}
                noValidate
            >
                <EditorDeColecao
                    colecao={colecao}
                    valor={rascunho}
                    alterar={alterar}
                    erros={erros}
                    conteudo={conteudo}
                    anunciar={setAviso}
                />

                {/* Barra de ações presa ao pé da tela: o botão de salvar está
                    sempre à vista, por mais longo que seja o formulário. */}
                <div className="sticky bottom-0 z-10 -mx-gutter mt-10 border-t border-ink bg-paper px-gutter py-3">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-sm text-ink-2" role="status">
                            {aviso || (alterado ? 'Há alterações não salvas.' : 'Nenhuma alteração pendente.')}
                        </p>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                variant="quiet"
                                disabled={!alterado || salvando}
                                onClick={descartar}
                            >
                                Descartar alterações
                            </Button>
                            <Button type="submit" isLoading={salvando} disabled={!alterado}>
                                Salvar
                            </Button>
                        </div>
                    </div>
                </div>
            </form>

            <section aria-labelledby="historico" className="mt-section pb-section">
                <h2 id="historico" className="label-caps border-b border-ink pb-2 text-muted">
                    Histórico
                </h2>
                <p className="measure mt-4 text-sm text-ink-2">
                    Toda vez que alguém salva, a versão anterior fica guardada aqui.
                    Carregar uma versão não muda o site: ela vai para o editor, e você
                    decide se salva.
                </p>

                {versoes === null ? (
                    <Button
                        id="ver-versoes"
                        type="button"
                        variant="outline"
                        className="mt-4"
                        onClick={verVersoes}
                    >
                        <History className="h-4 w-4" aria-hidden="true" />
                        Ver versões anteriores
                    </Button>
                ) : versoes.length === 0 ? (
                    <p className="mt-4 text-sm text-muted">Nenhuma versão anterior ainda.</p>
                ) : (
                    <ol className="mt-4 border-t border-rule-2">
                        {versoes.map((v) => (
                            <li
                                key={v.id}
                                className="flex flex-wrap items-center justify-between gap-3 border-b border-rule-2 py-3"
                            >
                                <span className="font-mono text-xs text-ink">
                                    Versão de {formatarData(v.salvo_em)}
                                </span>
                                <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    onClick={() => carregarVersao(v)}
                                >
                                    Carregar no editor
                                    <span className="sr-only"> a versão de {formatarData(v.salvo_em)}</span>
                                </Button>
                            </li>
                        ))}
                    </ol>
                )}

                {salvo && (
                    <div className="mt-8">
                        {confirmandoOriginal ? (
                            <div className="max-w-xl rounded-edge border border-flag bg-flag-soft px-4 py-4">
                                <p className="text-sm text-ink">
                                    <strong className="font-medium">
                                        Voltar “{colecao.titulo}” ao conteúdo original?
                                    </strong>{' '}
                                    Todas as edições saem do site. A versão atual fica no
                                    histórico, então dá para recuperar depois.
                                </p>
                                <div className="mt-3 flex flex-wrap gap-3">
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="risco"
                                        isLoading={salvando}
                                        onClick={voltarAoOriginal}
                                    >
                                        Voltar ao original
                                    </Button>
                                    <Button
                                        type="button"
                                        size="sm"
                                        variant="quiet"
                                        onClick={() => setConfirmandoOriginal(false)}
                                    >
                                        Cancelar
                                    </Button>
                                </div>
                            </div>
                        ) : (
                            <Button
                                type="button"
                                variant="quiet"
                                onClick={() => setConfirmandoOriginal(true)}
                            >
                                Voltar ao conteúdo original…
                            </Button>
                        )}
                    </div>
                )}
            </section>
        </div>
    );
}

function AdminEditor() {
    const { chave } = useParams();
    const colecao = colecaoPorChave(chave);
    useTituloDaPagina(colecao && `${colecao.titulo} · Administração`);
    if (!colecao) return <NotFound />;
    // key: trocar de coleção remonta o editor com o rascunho certo.
    return <Editor key={chave} colecao={colecao} />;
}

export default AdminEditor;
