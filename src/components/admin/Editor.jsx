import React, { createContext, useContext, useId, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, FolderOpen, Plus, Trash2, Upload } from 'lucide-react';
import { Field } from '../ui/Field';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils';
import { camposDoItem, chaveDoItem, paraSlug } from '../../lib/esquemas';
import { enviarArquivo, listarArquivos, tipoDoArquivo } from '../../lib/arquivos';

/**
 * Editor genérico do painel: recebe a descrição de uma coleção
 * (src/lib/esquemas.js) e o valor, e monta o formulário.
 *
 * Tudo fica num rascunho até o "Salvar" da página — remover, mover e trocar
 * texto aqui não mexe no site. Por isso remover não pede confirmação: o
 * "Descartar alterações" desfaz (design.md § Voz da interação).
 */

// { conteudo, rascunho, erros: { caminho: mensagem }, anunciar(msg) }
const Ctx = createContext(null);
const useEditor = () => useContext(Ctx);

const chaveDe = (caminho) => caminho.join('.');

const opcoesDe = (campo, ctx) =>
    typeof campo.opcoes === 'function' ? campo.opcoes(ctx) : campo.opcoes ?? [];

/**
 * Foca um elemento por id depois que o React terminar de desenhar. Se o id for
 * de um contêiner, foca o primeiro campo dentro dele.
 */
function focarDepois(id) {
    setTimeout(() => {
        const el = document.getElementById(id);
        if (!el) return;
        const alvo = el.matches('input, textarea, select, button')
            ? el
            : el.querySelector('input:not([tabindex="-1"]), textarea, select');
        alvo?.focus();
    }, 0);
}

// ---------------------------------------------------------------------------
// Campos simples
// ---------------------------------------------------------------------------

const CampoTexto = ({ campo, valor, caminho, alterar, somenteLeitura }) => {
    const { erros } = useEditor();
    const longo = campo.tipo === 'textoLongo';
    return (
        <div data-caminho={chaveDe(caminho)}>
            <Field
                label={campo.rotulo}
                hint={campo.ajuda}
                error={erros[chaveDe(caminho)]}
                required={campo.obrigatorio}
            >
                {({ id, describedBy, invalid }) =>
                    longo ? (
                        <Textarea
                            id={id}
                            value={valor ?? ''}
                            onChange={(e) => alterar(caminho, e.target.value)}
                            aria-describedby={describedBy}
                            aria-invalid={invalid || undefined}
                            rows={campo.linhas ?? 4}
                            className="min-h-0 text-sm"
                        />
                    ) : (
                        <div className="flex items-center gap-1">
                            {campo.prefixo && (
                                <span className="font-mono text-sm text-muted" aria-hidden="true">
                                    {campo.prefixo}
                                </span>
                            )}
                            <Input
                                id={id}
                                type={campo.tipo === 'numero' ? 'number' : 'text'}
                                value={valor ?? ''}
                                readOnly={somenteLeitura}
                                onChange={(e) =>
                                    alterar(
                                        caminho,
                                        campo.tipo === 'numero'
                                            ? e.target.value === ''
                                                ? null
                                                : Number(e.target.value)
                                            : e.target.value
                                    )
                                }
                                aria-describedby={describedBy}
                                aria-invalid={invalid || undefined}
                                className={cn(
                                    campo.tipo === 'numero' && 'max-w-32',
                                    somenteLeitura && 'bg-paper-2 font-mono text-ink-2'
                                )}
                            />
                        </div>
                    )
                }
            </Field>
        </div>
    );
};

const CampoBooleano = ({ campo, valor, caminho, alterar }) => {
    const id = useId();
    return (
        <div data-caminho={chaveDe(caminho)} className="pb-5">
            <label htmlFor={id} className="flex min-h-11 cursor-pointer items-center gap-3">
                <input
                    id={id}
                    type="checkbox"
                    checked={Boolean(valor)}
                    onChange={(e) => alterar(caminho, e.target.checked)}
                    aria-describedby={campo.ajuda ? `${id}-ajuda` : undefined}
                    className="h-5 w-5 shrink-0 accent-[var(--color-ink)]"
                />
                <span className="text-sm font-medium text-ink">{campo.rotulo}</span>
            </label>
            {campo.ajuda && (
                <p id={`${id}-ajuda`} className="ml-8 text-xs text-muted">
                    {campo.ajuda}
                </p>
            )}
        </div>
    );
};

const CampoSelecao = ({ campo, valor, caminho, alterar }) => {
    const ctx = useEditor();
    const opcoes = opcoesDe(campo, ctx);
    const conhecido = valor == null || valor === '' || opcoes.some((o) => o.valor === valor);
    return (
        <div data-caminho={chaveDe(caminho)}>
            <Field
                label={campo.rotulo}
                hint={campo.ajuda}
                error={ctx.erros[chaveDe(caminho)]}
                required={campo.obrigatorio}
            >
                {({ id, describedBy, invalid }) => (
                    <Select
                        id={id}
                        value={valor ?? ''}
                        onChange={(e) => alterar(caminho, e.target.value)}
                        aria-describedby={describedBy}
                        aria-invalid={invalid || undefined}
                    >
                        {!opcoes.some((o) => o.valor === '') && (
                            <option value="">{campo.vazio ?? 'Escolha…'}</option>
                        )}
                        {!conhecido && <option value={valor}>{valor} (não existe mais)</option>}
                        {opcoes.map((o) => (
                            <option key={o.valor} value={o.valor}>
                                {o.rotulo}
                            </option>
                        ))}
                    </Select>
                )}
            </Field>
        </div>
    );
};

const CampoMultipla = ({ campo, valor, caminho, alterar }) => {
    const ctx = useEditor();
    const id = useId();
    const marcados = Array.isArray(valor) ? valor : [];
    const opcoes = opcoesDe(campo, ctx);
    const alternar = (v, ligado) =>
        alterar(caminho, ligado ? [...marcados, v] : marcados.filter((m) => m !== v));

    return (
        <fieldset data-caminho={chaveDe(caminho)} className="pb-5">
            <legend className="text-sm font-medium text-ink">{campo.rotulo}</legend>
            {campo.ajuda && <p className="mt-1 text-xs text-muted">{campo.ajuda}</p>}
            <ul className="mt-2 grid max-h-72 gap-0.5 overflow-y-auto border border-rule-2 px-3 py-2">
                {opcoes.map((o) => (
                    <li key={o.valor}>
                        <label
                            htmlFor={`${id}-${o.valor}`}
                            className="flex min-h-9 cursor-pointer items-center gap-3 text-sm text-ink"
                        >
                            <input
                                id={`${id}-${o.valor}`}
                                type="checkbox"
                                checked={marcados.includes(o.valor)}
                                onChange={(e) => alternar(o.valor, e.target.checked)}
                                className="h-4 w-4 shrink-0 accent-[var(--color-ink)]"
                            />
                            {o.rotulo}
                        </label>
                    </li>
                ))}
            </ul>
        </fieldset>
    );
};

// ---------------------------------------------------------------------------
// Arquivo: link colado, envio do computador ou um arquivo já enviado
// ---------------------------------------------------------------------------

const CampoArquivo = ({ campo, valor, caminho, alterar }) => {
    const { erros, anunciar } = useEditor();
    const base = useId();
    const [enviando, setEnviando] = useState(false);
    const [erro, setErro] = useState(null);
    const [escolhendo, setEscolhendo] = useState(false);
    const [arquivos, setArquivos] = useState(null);
    const ehImagem = campo.aceitar?.startsWith('image');

    const enviar = async (e) => {
        const arquivo = e.target.files?.[0];
        e.target.value = '';
        if (!arquivo) return;
        setErro(null);
        setEnviando(true);
        try {
            const { url } = await enviarArquivo(arquivo);
            alterar(caminho, url);
            anunciar(`Arquivo “${arquivo.name}” enviado e escolhido.`);
        } catch (err) {
            setErro(err.message);
        } finally {
            setEnviando(false);
        }
    };

    const abrirEscolha = async () => {
        const abrir = !escolhendo;
        setEscolhendo(abrir);
        if (abrir && !arquivos) {
            try {
                const lista = await listarArquivos();
                setArquivos(ehImagem ? lista.filter((a) => a.tipo.startsWith('image')) : lista);
            } catch (err) {
                setErro(err.message);
                setArquivos([]);
            }
        }
    };

    return (
        <div data-caminho={chaveDe(caminho)} className="pb-1">
            <Field
                label={campo.rotulo}
                hint={campo.ajuda ?? 'Cole um link, envie do computador ou escolha um arquivo já enviado.'}
                error={erro ?? erros[chaveDe(caminho)]}
                required={campo.obrigatorio}
            >
                {({ id, describedBy, invalid }) => (
                    <Input
                        id={id}
                        value={valor ?? ''}
                        onChange={(e) => alterar(caminho, e.target.value)}
                        aria-describedby={describedBy}
                        aria-invalid={invalid || undefined}
                        placeholder="https://…"
                        className="font-mono text-xs"
                    />
                )}
            </Field>

            <div className="-mt-2 flex flex-wrap items-center gap-2">
                <input
                    id={`${base}-envio`}
                    type="file"
                    accept={campo.aceitar}
                    onChange={enviar}
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden="true"
                />
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    isLoading={enviando}
                    onClick={() => document.getElementById(`${base}-envio`).click()}
                >
                    {!enviando && <Upload className="h-4 w-4" aria-hidden="true" />}
                    {enviando ? 'Enviando…' : ehImagem ? 'Enviar imagem' : 'Enviar arquivo'}
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant="quiet"
                    aria-expanded={escolhendo}
                    aria-controls={`${base}-lista`}
                    onClick={abrirEscolha}
                >
                    <FolderOpen className="h-4 w-4" aria-hidden="true" />
                    Escolher um já enviado
                </Button>
                {valor && (
                    <a
                        href={valor}
                        target="_blank"
                        rel="noreferrer"
                        className="link-type text-xs"
                    >
                        Abrir para conferir<span className="sr-only"> (abre em nova aba)</span>
                    </a>
                )}
            </div>

            {ehImagem && valor && (
                <img
                    src={valor}
                    alt=""
                    className="mt-3 max-h-40 w-auto rounded-edge border border-rule"
                />
            )}

            <div id={`${base}-lista`} hidden={!escolhendo} className="mt-3">
                {escolhendo &&
                    (arquivos === null ? (
                        <p className="text-sm text-muted">Carregando arquivos…</p>
                    ) : arquivos.length === 0 ? (
                        <p className="text-sm text-muted">Nenhum arquivo enviado ainda.</p>
                    ) : (
                        <ul className="max-h-64 overflow-y-auto border border-rule-2">
                            {arquivos.map((a) => (
                                <li key={a.caminho} className="border-b border-rule-2 last:border-b-0">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            alterar(caminho, a.url);
                                            setEscolhendo(false);
                                            anunciar(`Escolhido: ${a.caminho}.`);
                                        }}
                                        className="flex min-h-11 w-full items-center justify-between gap-3 px-3 py-2 text-left text-sm text-ink hover:bg-paper-2"
                                    >
                                        <span className="min-w-0 truncate font-mono text-xs">{a.caminho}</span>
                                        <span className="shrink-0 text-xs text-muted">
                                            {tipoDoArquivo(a.caminho)}
                                        </span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    ))}
            </div>
            <div className="h-5" />
        </div>
    );
};

// ---------------------------------------------------------------------------
// Botões de item de lista
// ---------------------------------------------------------------------------

const BotaoIcone = ({ rotulo, icone: Icone, onClick, disabled, id, risco }) => (
    <button
        id={id}
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={rotulo}
        title={rotulo}
        className={cn(
            'grid h-11 w-11 place-items-center rounded-edge border border-transparent',
            'transition-[background-color,border-color,color] duration-(--duration-short) ease-out',
            'disabled:pointer-events-none disabled:opacity-35',
            risco
                ? 'text-flag hover:border-flag hover:bg-flag-soft'
                : 'text-ink-2 hover:border-rule hover:bg-paper-2 hover:text-ink'
        )}
    >
        <Icone className="h-4 w-4" aria-hidden="true" />
    </button>
);

/**
 * Subir, descer e remover — comuns às duas listas. Depois de mover, o foco
 * fica no mesmo botão do item que andou (ou no outro, se chegou na ponta).
 */
function useOperacoesDeLista({ lista, caminho, alterar, nome, baseId, idDoAdicionar }) {
    const { anunciar } = useEditor();
    const idDo = (k, acao) => `${baseId}-${k}-${acao}`;

    const mover = (i, delta) => {
        const j = i + delta;
        if (j < 0 || j >= lista.length) return;
        const nova = [...lista];
        [nova[i], nova[j]] = [nova[j], nova[i]];
        alterar(caminho, nova);
        const k = chaveDoItem(lista[i], i);
        const naPonta = j === 0 || j === lista.length - 1;
        const acao = naPonta ? (delta < 0 ? 'descer' : 'subir') : delta < 0 ? 'subir' : 'descer';
        // Itens sem chave própria (textos) seguem a posição, não o conteúdo.
        focarDepois(idDo(typeof k === 'number' ? j : k, acao));
        anunciar(`${nome(i)} agora na posição ${j + 1} de ${lista.length}.`);
    };

    const remover = (i) => {
        const nova = lista.filter((_, x) => x !== i);
        alterar(caminho, nova);
        anunciar(`${nome(i)} removido. Ele só sai do site quando você salvar.`);
        const proximo = nova[i] ?? nova[i - 1];
        const indiceProximo = nova[i] ? i : i - 1;
        focarDepois(
            proximo !== undefined
                ? idDo(
                      typeof chaveDoItem(proximo, indiceProximo) === 'number'
                          ? indiceProximo
                          : chaveDoItem(proximo, indiceProximo),
                      'remover'
                  )
                : idDoAdicionar
        );
    };

    return { mover, remover, idDo };
}

// ---------------------------------------------------------------------------
// Lista de textos (parágrafos, perguntas, tags)
// ---------------------------------------------------------------------------

const ListaDeTextos = ({ campo, valor, caminho, alterar }) => {
    const { erros } = useEditor();
    const baseId = useId();
    const lista = Array.isArray(valor) ? valor : [];
    const nomeDoItem = campo.nomeDoItem ?? 'Item';
    const idDoAdicionar = `${baseId}-adicionar`;
    const { mover, remover, idDo } = useOperacoesDeLista({
        lista,
        caminho,
        alterar,
        nome: (i) => `${nomeDoItem} ${i + 1}`,
        baseId,
        idDoAdicionar,
    });
    const erro = erros[chaveDe(caminho)];

    return (
        <fieldset data-caminho={chaveDe(caminho)} className="pb-5">
            <legend className="text-sm font-medium text-ink">
                {campo.rotulo}
                {campo.obrigatorio && (
                    <span className="ml-1 text-muted" aria-hidden="true">
                        *
                    </span>
                )}
            </legend>
            {campo.ajuda && <p className="mt-1 text-xs text-muted">{campo.ajuda}</p>}
            {erro && (
                <p className="mt-1 text-xs text-flag" role="alert">
                    {erro}
                </p>
            )}

            <ol className="mt-2 grid gap-2">
                {lista.map((texto, i) => {
                    const idCampo = `${baseId}-${i}-campo`;
                    return (
                        <li key={i} className="flex items-start gap-1">
                            <label htmlFor={idCampo} className="sr-only">
                                {nomeDoItem} {i + 1}
                            </label>
                            <span
                                className="w-6 shrink-0 pt-3 text-right font-mono text-xs text-muted"
                                aria-hidden="true"
                            >
                                {i + 1}
                            </span>
                            {campo.curto ? (
                                <Input
                                    id={idCampo}
                                    value={texto ?? ''}
                                    onChange={(e) => alterar([...caminho, i], e.target.value)}
                                />
                            ) : (
                                <Textarea
                                    id={idCampo}
                                    value={texto ?? ''}
                                    onChange={(e) => alterar([...caminho, i], e.target.value)}
                                    rows={3}
                                    className="min-h-0 text-sm"
                                />
                            )}
                            <div className="flex shrink-0">
                                <BotaoIcone
                                    id={idDo(i, 'subir')}
                                    rotulo={`Mover ${nomeDoItem.toLowerCase()} ${i + 1} para cima`}
                                    icone={ArrowUp}
                                    disabled={i === 0}
                                    onClick={() => mover(i, -1)}
                                />
                                <BotaoIcone
                                    id={idDo(i, 'descer')}
                                    rotulo={`Mover ${nomeDoItem.toLowerCase()} ${i + 1} para baixo`}
                                    icone={ArrowDown}
                                    disabled={i === lista.length - 1}
                                    onClick={() => mover(i, 1)}
                                />
                                <BotaoIcone
                                    id={idDo(i, 'remover')}
                                    rotulo={`Remover ${nomeDoItem.toLowerCase()} ${i + 1}`}
                                    icone={Trash2}
                                    risco
                                    onClick={() => remover(i)}
                                />
                            </div>
                        </li>
                    );
                })}
            </ol>

            <Button
                id={idDoAdicionar}
                type="button"
                size="sm"
                variant="outline"
                className="mt-2"
                onClick={() => {
                    alterar(caminho, [...lista, '']);
                    focarDepois(`${baseId}-${lista.length}-campo`);
                }}
            >
                <Plus className="h-4 w-4" aria-hidden="true" />
                Adicionar {nomeDoItem.toLowerCase()}
            </Button>
        </fieldset>
    );
};

// ---------------------------------------------------------------------------
// Lista de objetos (eixos, cards, percursos, blocos…)
// ---------------------------------------------------------------------------

const ItemDeLista = ({
    campo,
    item,
    indice,
    total,
    caminho,
    alterar,
    nivel,
    recolhivel,
    ops,
    k,
}) => {
    const { erros } = useEditor();
    const [abertoAqui, setAberto] = useState(Boolean(item?._novo));
    const prefixo = `${chaveDe(caminho)}.`;
    const temErro = Object.keys(erros).some((c) => c.startsWith(prefixo));
    const aberto = !recolhivel || abertoAqui || temErro;
    const painelId = `${ops.baseId}-${k}-painel`;

    const nomeDoItem = campo.nomeDoItem ?? 'Item';
    const rotulo = campo.rotuloDoItem?.(item, indice) || `${nomeDoItem} sem título`;
    const nome = `${nomeDoItem} ${indice + 1}`;
    const oculto = item?.ativo === false || item?.publicada === false;

    // Endereço gerado do título enquanto o item é novo e o endereço ainda
    // acompanha o título (a pessoa não o editou à mão).
    const geradores = camposDoItem(campo, item).filter((c) => c.gerarDe);
    const alterarItem = (cam, v) => {
        const nomeDoCampo = cam[caminho.length];
        const gerador = geradores.find((g) => g.gerarDe === nomeDoCampo);
        if (gerador && item._novo && cam.length === caminho.length + 1) {
            const atual = item[gerador.campo] ?? '';
            if (!atual || atual === paraSlug(item[nomeDoCampo] ?? '')) {
                alterar(caminho, { ...item, [nomeDoCampo]: v, [gerador.campo]: paraSlug(v) });
                return;
            }
        }
        alterar(cam, v);
    };

    const Titulo = `h${Math.min(nivel, 6)}`;
    const controles = !campo.fixa && (
        <div className="flex shrink-0">
            <BotaoIcone
                id={ops.idDo(k, 'subir')}
                rotulo={`Mover ${nome.toLowerCase()} para cima`}
                icone={ArrowUp}
                disabled={indice === 0}
                onClick={() => ops.mover(indice, -1)}
            />
            <BotaoIcone
                id={ops.idDo(k, 'descer')}
                rotulo={`Mover ${nome.toLowerCase()} para baixo`}
                icone={ArrowDown}
                disabled={indice === total - 1}
                onClick={() => ops.mover(indice, 1)}
            />
            <BotaoIcone
                id={ops.idDo(k, 'remover')}
                rotulo={`Remover ${nome.toLowerCase()}: ${rotulo}`}
                icone={Trash2}
                risco
                onClick={() => ops.remover(indice)}
            />
        </div>
    );

    const etiquetas = (
        <>
            {item?._novo && <Badge tone="acento">Novo</Badge>}
            {oculto && <Badge tone="espera">Fora do site</Badge>}
            {temErro && <Badge tone="alerta">Corrigir</Badge>}
        </>
    );

    const campos = camposDoItem(campo, item);

    return (
        <li className={cn('border-b border-rule-2', recolhivel ? 'py-2' : 'py-4')}>
            <div className="flex items-start gap-2">
                {recolhivel ? (
                    <Titulo className="m-0 min-w-0 flex-1">
                        <button
                            type="button"
                            aria-expanded={aberto}
                            aria-controls={painelId}
                            onClick={() => setAberto(!abertoAqui)}
                            className="group flex min-h-11 w-full items-center gap-3 py-1 text-left"
                        >
                            <ChevronDown
                                className={cn(
                                    'h-4 w-4 shrink-0 text-muted transition-transform duration-(--duration-short)',
                                    aberto && 'rotate-180'
                                )}
                                aria-hidden="true"
                            />
                            <span className="min-w-0 font-display text-md font-semibold text-ink group-hover:underline">
                                {rotulo}
                            </span>
                        </button>
                    </Titulo>
                ) : (
                    <p className="m-0 min-w-0 flex-1 pt-3 text-sm font-medium text-ink">
                        <span className="font-mono text-xs text-muted">{indice + 1}.</span>{' '}
                        {campo.variantes ? rotulo : nome}
                    </p>
                )}
                <div className="flex shrink-0 flex-wrap items-center gap-1 pt-2.5">{etiquetas}</div>
                {controles}
            </div>

            <div
                id={painelId}
                hidden={!aberto}
                className={cn(recolhivel && 'ml-7 border-l border-rule-2 pb-4 pl-5 pt-3', !recolhivel && 'pl-6 pt-2')}
            >
                {aberto &&
                    campos.map((sub, i) => (
                        <EditorDeCampo
                            key={sub.campo ?? `grupo-${i}`}
                            campo={sub}
                            valor={item?.[sub.campo]}
                            caminho={[...caminho, sub.campo]}
                            alterar={alterarItem}
                            nivel={nivel + 1}
                            somenteLeitura={sub.somenteLeituraSeSalvo && !item?._novo}
                        />
                    ))}
            </div>
        </li>
    );
};

const ListaDeObjetos = ({ campo, valor, caminho, alterar, nivel }) => {
    const ctx = useEditor();
    const baseId = useId();
    const lista = Array.isArray(valor) ? valor : [];
    const [filtro, setFiltro] = useState('');
    const [variante, setVariante] = useState(
        campo.variantes ? Object.keys(campo.variantes)[0] : null
    );
    const nomeDoItem = campo.nomeDoItem ?? 'Item';
    const idDoAdicionar = `${baseId}-adicionar`;
    const ops = {
        ...useOperacoesDeLista({
            lista,
            caminho,
            alterar,
            nome: (i) => `${nomeDoItem} ${i + 1}`,
            baseId,
            idDoAdicionar,
        }),
        baseId,
    };

    // Raiz da página e itens longos viram sanfona; itens curtos ficam abertos.
    const recolhivel = caminho.length === 0 || (!campo.variantes && campo.campos.length >= 6);

    const adicionar = () => {
        const novo = campo.variantes ? campo.variantes[variante].novo() : campo.novoItem();
        const comChave = novo.id ? novo : { ...novo, _k: `k-${Date.now().toString(36)}` };
        // Filtro ativo (cards de um eixo): o item novo já nasce nele.
        if (campo.filtro && filtro) comChave[campo.filtro.campo] = filtro;
        alterar(caminho, [...lista, comChave]);
        ctx.anunciar(`${nomeDoItem} adicionado no fim da lista.`);
        const k = chaveDoItem(comChave, lista.length);
        // O foco vai para o primeiro campo do item novo.
        focarDepois(`${baseId}-${k}-painel`);
    };

    const visiveis = lista
        .map((item, indice) => ({ item, indice }))
        .filter(({ item }) => !filtro || item?.[campo.filtro.campo] === filtro);

    const conteudo = (
        <>
            {campo.filtro && (
                <div className="mb-4 max-w-md">
                    <Field label={campo.filtro.rotulo}>
                        {({ id }) => (
                            <Select id={id} value={filtro} onChange={(e) => setFiltro(e.target.value)}>
                                <option value="">Todos</option>
                                {opcoesDe(campo.filtro, ctx).map((o) => (
                                    <option key={o.valor} value={o.valor}>
                                        {o.rotulo}
                                    </option>
                                ))}
                            </Select>
                        )}
                    </Field>
                </div>
            )}

            {lista.length === 0 && (
                <p className="py-3 text-sm text-muted">Nenhum item ainda.</p>
            )}

            <ol className={cn(recolhivel && 'border-t border-rule')}>
                {visiveis.map(({ item, indice }) => {
                    const k = chaveDoItem(item, indice);
                    return (
                        <ItemDeLista
                            key={k}
                            k={typeof k === 'number' ? indice : k}
                            campo={campo}
                            item={item}
                            indice={indice}
                            total={lista.length}
                            caminho={[...caminho, indice]}
                            alterar={alterar}
                            nivel={nivel}
                            recolhivel={recolhivel}
                            ops={ops}
                        />
                    );
                })}
            </ol>

            {!campo.fixa && (
                <div className="mt-4 flex flex-wrap items-end gap-2">
                    {campo.variantes && (
                        <div className="w-56">
                            <Field label="Tipo de bloco">
                                {({ id }) => (
                                    <Select
                                        id={id}
                                        value={variante}
                                        onChange={(e) => setVariante(e.target.value)}
                                    >
                                        {Object.entries(campo.variantes).map(([valor, v]) => (
                                            <option key={valor} value={valor}>
                                                {v.rotulo}
                                            </option>
                                        ))}
                                    </Select>
                                )}
                            </Field>
                        </div>
                    )}
                    <Button
                        id={idDoAdicionar}
                        type="button"
                        variant="outline"
                        className={cn(campo.variantes && 'mb-6')}
                        onClick={adicionar}
                    >
                        <Plus className="h-4 w-4" aria-hidden="true" />
                        Adicionar {campo.variantes ? 'bloco' : nomeDoItem.toLowerCase()}
                    </Button>
                </div>
            )}
        </>
    );

    // Na raiz, a própria página já é o título da lista.
    if (caminho.length === 0) return conteudo;

    return (
        <fieldset data-caminho={chaveDe(caminho)} className="mb-6 border-t border-rule pt-4">
            <legend className="float-left mb-1 w-full text-sm font-semibold text-ink">
                {campo.rotulo}
            </legend>
            {campo.ajuda && (
                <p className="clear-left mb-3 text-xs text-muted">{campo.ajuda}</p>
            )}
            <div className="clear-left">{conteudo}</div>
        </fieldset>
    );
};

// ---------------------------------------------------------------------------
// Objeto e despacho
// ---------------------------------------------------------------------------

const Objeto = ({ campo, valor, caminho, alterar, nivel }) => {
    const campos = campo.campos.map((sub, i) => (
        <EditorDeCampo
            key={sub.campo ?? `grupo-${i}`}
            campo={sub}
            valor={valor?.[sub.campo]}
            caminho={[...caminho, sub.campo]}
            alterar={alterar}
            nivel={nivel}
        />
    ));
    if (caminho.length === 0) return <div>{campos}</div>;
    return (
        <fieldset data-caminho={chaveDe(caminho)} className="mb-6 border-l-2 border-rule-2 pl-4">
            <legend className="mb-3 text-sm font-semibold text-ink">{campo.rotulo}</legend>
            {campos}
        </fieldset>
    );
};

const EditorDeCampo = ({ campo, valor, caminho, alterar, nivel = 2, somenteLeitura }) => {
    switch (campo.tipo) {
        case 'grupo': {
            const Titulo = `h${Math.min(nivel, 6)}`;
            return (
                <Titulo className="label-caps mb-4 mt-10 border-b border-ink pb-2 text-muted first:mt-0">
                    {campo.rotulo}
                </Titulo>
            );
        }
        case 'texto':
        case 'textoLongo':
        case 'numero':
            return (
                <CampoTexto
                    campo={campo}
                    valor={valor}
                    caminho={caminho}
                    alterar={alterar}
                    somenteLeitura={somenteLeitura}
                />
            );
        case 'booleano':
            return <CampoBooleano campo={campo} valor={valor} caminho={caminho} alterar={alterar} />;
        case 'selecao':
            return <CampoSelecao campo={campo} valor={valor} caminho={caminho} alterar={alterar} />;
        case 'multiplaEscolha':
            return <CampoMultipla campo={campo} valor={valor} caminho={caminho} alterar={alterar} />;
        case 'arquivo':
            return <CampoArquivo campo={campo} valor={valor} caminho={caminho} alterar={alterar} />;
        case 'listaDeTextos':
            return <ListaDeTextos campo={campo} valor={valor} caminho={caminho} alterar={alterar} />;
        case 'objeto':
            return (
                <Objeto campo={campo} valor={valor} caminho={caminho} alterar={alterar} nivel={nivel} />
            );
        case 'listaDeObjetos':
            return (
                <ListaDeObjetos
                    campo={campo}
                    valor={valor}
                    caminho={caminho}
                    alterar={alterar}
                    nivel={nivel}
                />
            );
        default:
            return null;
    }
};

/**
 * O formulário inteiro de uma coleção. `erros` é `{ 'cards.3.titulo': msg }`;
 * itens com erro abrem sozinhos.
 */
export const EditorDeColecao = ({ colecao, valor, alterar, erros, conteudo, anunciar }) => {
    return (
        <Ctx.Provider value={{ conteudo, rascunho: valor, erros, anunciar }}>
            <EditorDeCampo campo={colecao.raiz} valor={valor} caminho={[]} alterar={alterar} />
        </Ctx.Provider>
    );
};
