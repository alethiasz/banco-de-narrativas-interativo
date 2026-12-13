import React, { useEffect, useId, useState } from 'react';
import { useAuth } from '../../contexts/auth';
import {
    definirAtivo,
    definirPapel,
    excluirUsuario,
    listarUsuarios,
    PAPEIS,
} from '../../lib/perfis';
import { useTituloDaPagina } from '../../lib/titulo';
import { CabecalhoAdmin } from '../../components/admin/CabecalhoAdmin';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Field } from '../../components/ui/Field';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { PageSpinner } from '../../components/ui/Spinner';
import { EmptyState } from '../../components/EmptyState';
import { ErrorState } from '../../components/ErrorState';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });

const semAcento = (t = '') =>
    t
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase();

/**
 * Uma pessoa. Mudar papel e bloquear são reversíveis: valem na hora, sem
 * diálogo. Excluir não tem volta, então pede confirmação escrita com o nome.
 */
function Usuario({ usuario, ehVoce, onAlterado, onExcluido, avisar }) {
    const base = useId();
    const [papel, setPapel] = useState(usuario.papel);
    const [ocupado, setOcupado] = useState(null);
    const [erro, setErro] = useState(null);
    const [excluindo, setExcluindo] = useState(false);

    const executar = async (qual, acao, mensagem) => {
        setOcupado(qual);
        setErro(null);
        try {
            await acao();
            avisar(mensagem);
            return true;
        } catch (e) {
            setErro(e);
            return false;
        } finally {
            setOcupado(null);
        }
    };

    const aplicarPapel = () =>
        executar(
            'papel',
            () => definirPapel(usuario.id, papel),
            `${usuario.nome} agora é ${PAPEIS[papel].rotulo.toLowerCase()}.`
        ).then((ok) => ok && onAlterado({ ...usuario, papel }));

    const alternarBloqueio = () =>
        executar(
            'bloqueio',
            () => definirAtivo(usuario.id, !usuario.ativo),
            usuario.ativo
                ? `A conta de ${usuario.nome} foi bloqueada.`
                : `A conta de ${usuario.nome} foi desbloqueada.`
        ).then((ok) => ok && onAlterado({ ...usuario, ativo: !usuario.ativo }));

    const excluir = () =>
        executar(
            'excluir',
            () => excluirUsuario(usuario.id),
            `A conta de ${usuario.nome} foi excluída.`
        ).then((ok) => ok && onExcluido(usuario.id));

    return (
        <li className="border-b border-rule-2 py-6">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
                <h2 className="font-display text-lg font-semibold text-ink">{usuario.nome}</h2>
                <Badge tone={usuario.papel === 'participante' ? 'neutro' : 'acento'}>
                    {PAPEIS[usuario.papel]?.rotulo ?? usuario.papel}
                </Badge>
                {!usuario.ativo && <Badge tone="alerta">Bloqueado</Badge>}
                {ehVoce && <Badge>Você</Badge>}
            </div>
            <p className="mt-1 font-mono text-xs text-muted">
                {usuario.email ?? 'sem e-mail registrado'} · desde{' '}
                <time dateTime={usuario.criado_em}>{formatarData(usuario.criado_em)}</time> ·{' '}
                {usuario.narrativas} {usuario.narrativas === 1 ? 'narrativa' : 'narrativas'}
            </p>

            {ehVoce ? (
                <p className="measure mt-3 text-sm text-ink-2">
                    Você não pode mudar o próprio papel nem bloquear ou excluir a própria
                    conta — assim o site nunca fica sem administrador. Peça a outro
                    administrador.
                </p>
            ) : (
                <div className="mt-4 flex flex-wrap items-end gap-x-4 gap-y-2">
                    <div className="w-56">
                        <Field label={<>Papel<span className="sr-only"> de {usuario.nome}</span></>}>
                            {({ id }) => (
                                <Select id={id} value={papel} onChange={(e) => setPapel(e.target.value)}>
                                    {Object.entries(PAPEIS).map(([valor, p]) => (
                                        <option key={valor} value={valor}>
                                            {p.rotulo}
                                        </option>
                                    ))}
                                </Select>
                            )}
                        </Field>
                    </div>
                    <Button
                        size="sm"
                        variant="outline"
                        className="mb-6"
                        disabled={papel === usuario.papel}
                        isLoading={ocupado === 'papel'}
                        onClick={aplicarPapel}
                    >
                        Mudar papel<span className="sr-only"> de {usuario.nome}</span>
                    </Button>
                    <Button
                        size="sm"
                        variant="quiet"
                        className="mb-6"
                        isLoading={ocupado === 'bloqueio'}
                        onClick={alternarBloqueio}
                    >
                        {usuario.ativo ? 'Bloquear' : 'Desbloquear'}
                        <span className="sr-only"> {usuario.nome}</span>
                    </Button>
                    <Button
                        size="sm"
                        variant="quiet"
                        className="mb-6"
                        aria-expanded={excluindo}
                        aria-controls={`${base}-excluir`}
                        onClick={() => setExcluindo(!excluindo)}
                    >
                        Excluir conta<span className="sr-only"> de {usuario.nome}</span>…
                    </Button>
                </div>
            )}

            {excluindo && (
                <div
                    id={`${base}-excluir`}
                    className="max-w-xl rounded-edge border border-flag bg-flag-soft px-4 py-4"
                >
                    <p className="text-sm text-ink">
                        <strong className="font-medium">Excluir a conta de {usuario.nome}?</strong>{' '}
                        {usuario.narrativas === 1 &&
                            'A narrativa que essa pessoa enviou também será apagada, com o áudio. '}
                        {usuario.narrativas > 1 &&
                            `As ${usuario.narrativas} narrativas que essa pessoa enviou também serão apagadas, com os áudios. `}
                        Não dá para desfazer. Para só impedir o acesso, use “Bloquear”.
                    </p>
                    <div className="mt-3 flex flex-wrap gap-3">
                        <Button
                            size="sm"
                            variant="risco"
                            isLoading={ocupado === 'excluir'}
                            onClick={excluir}
                        >
                            Excluir de vez
                        </Button>
                        <Button size="sm" variant="quiet" onClick={() => setExcluindo(false)}>
                            Cancelar
                        </Button>
                    </div>
                </div>
            )}

            {erro && (
                <div className="mt-4">
                    <ErrorState error={erro} />
                </div>
            )}
        </li>
    );
}

function AdminUsuarios() {
    useTituloDaPagina('Usuários · Administração');
    const { user } = useAuth();
    const [usuarios, setUsuarios] = useState(null);
    const [erro, setErro] = useState(null);
    const [busca, setBusca] = useState('');
    const [filtroPapel, setFiltroPapel] = useState('');
    const [aviso, setAviso] = useState('');

    useEffect(() => {
        let ativo = true;
        listarUsuarios()
            .then((u) => ativo && setUsuarios(u))
            .catch((e) => ativo && setErro(e));
        return () => {
            ativo = false;
        };
    }, []);

    const termo = semAcento(busca.trim());
    const visiveis = (usuarios ?? []).filter(
        (u) =>
            (!filtroPapel || u.papel === filtroPapel) &&
            (!termo || semAcento(`${u.nome} ${u.email ?? ''}`).includes(termo))
    );

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <CabecalhoAdmin
                titulo="Usuários"
                trilha={[{ to: '/admin', rotulo: 'Administração' }]}
                descricao="Quem tem conta no site e o que cada pessoa pode fazer."
            />

            <section aria-labelledby="papeis" className="mt-8">
                <h2 id="papeis" className="label-caps text-muted">
                    Os três papéis
                </h2>
                <dl className="mt-3 grid gap-3 sm:grid-cols-3">
                    {Object.entries(PAPEIS).map(([valor, p]) => (
                        <div key={valor} className="border-t border-rule pt-3">
                            <dt className="font-display text-md font-semibold text-ink">{p.rotulo}</dt>
                            <dd className="mt-1 text-sm text-ink-2">{p.descricao}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <div className="mt-10 grid gap-x-4 sm:grid-cols-[1fr_14rem]">
                <Field label="Buscar por nome ou e-mail">
                    {({ id }) => (
                        <Input
                            id={id}
                            type="search"
                            value={busca}
                            onChange={(e) => setBusca(e.target.value)}
                        />
                    )}
                </Field>
                <Field label="Papel">
                    {({ id }) => (
                        <Select id={id} value={filtroPapel} onChange={(e) => setFiltroPapel(e.target.value)}>
                            <option value="">Todos</option>
                            {Object.entries(PAPEIS).map(([valor, p]) => (
                                <option key={valor} value={valor}>
                                    {p.rotulo}
                                </option>
                            ))}
                        </Select>
                    )}
                </Field>
            </div>

            <p className="label-caps border-b border-rule pb-2 text-muted" role="status">
                {usuarios &&
                    `${visiveis.length} ${visiveis.length === 1 ? 'pessoa' : 'pessoas'}${
                        visiveis.length !== usuarios.length ? ` de ${usuarios.length}` : ''
                    }`}
            </p>
            <p className="sr-only" role="status">
                {aviso}
            </p>

            {erro && (
                <div className="mt-6">
                    <ErrorState error={erro} />
                </div>
            )}

            {!usuarios && !erro ? (
                <PageSpinner label="Carregando usuários" />
            ) : visiveis.length === 0 && !erro ? (
                <EmptyState
                    title="Ninguém encontrado"
                    description="Tente outro nome, outro e-mail ou “Todos” no papel."
                />
            ) : (
                <ul
                    id="lista-de-usuarios"
                    tabIndex={-1}
                    aria-label="Pessoas"
                    className="focus-visible:outline-none"
                >
                    {visiveis.map((u) => (
                        <Usuario
                            key={u.id}
                            usuario={u}
                            ehVoce={u.id === user?.id}
                            avisar={setAviso}
                            onAlterado={(novo) =>
                                setUsuarios((lista) => lista.map((x) => (x.id === novo.id ? novo : x)))
                            }
                            onExcluido={(id) => {
                                setUsuarios((lista) => lista.filter((x) => x.id !== id));
                                setTimeout(() => document.getElementById('lista-de-usuarios')?.focus(), 0);
                            }}
                        />
                    ))}
                </ul>
            )}
        </div>
    );
}

export default AdminUsuarios;
