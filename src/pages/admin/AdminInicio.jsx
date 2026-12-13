import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, FolderOpen, LayoutList, MessageSquareText, Users } from 'lucide-react';
import { useAuth } from '../../contexts/auth';
import { contarPorStatus } from '../../lib/narrativas';
import { useTituloDaPagina } from '../../lib/titulo';
import { CabecalhoAdmin } from '../../components/admin/CabecalhoAdmin';

/**
 * Início do painel · Index-First. Uma linha por área, com o verbo do que dá
 * para fazer lá — quem foi designado agora há pouco precisa achar o caminho
 * sem treinamento.
 */
function AdminInicio() {
    useTituloDaPagina('Administração');
    const { ehAdmin, perfil } = useAuth();
    const [contagem, setContagem] = useState(null);

    useEffect(() => {
        let ativo = true;
        contarPorStatus()
            .then((c) => ativo && setContagem(c))
            .catch(() => {});
        return () => {
            ativo = false;
        };
    }, []);

    const aguardando = contagem?.em_revisao;

    const areas = [
        {
            to: '/admin/narrativas',
            icone: MessageSquareText,
            titulo: 'Narrativas',
            texto: 'Aprovar, rejeitar, tirar do ar ou remover as narrativas enviadas pelo público.',
            extra:
                aguardando == null
                    ? null
                    : aguardando === 0
                      ? 'Nenhuma aguardando revisão'
                      : `${aguardando} aguardando revisão`,
        },
        ehAdmin && {
            to: '/admin/usuarios',
            icone: Users,
            titulo: 'Usuários',
            texto: 'Ver quem tem conta, mudar o papel de cada pessoa, bloquear ou excluir contas.',
        },
        ehAdmin && {
            to: '/admin/conteudo',
            icone: LayoutList,
            titulo: 'Conteúdo e abas',
            texto: 'Editar qualquer texto do site — eixos, cards, aba DUA, página inicial — e criar, editar ou excluir abas.',
        },
        ehAdmin && {
            to: '/admin/arquivos',
            icone: FolderOpen,
            titulo: 'Arquivos',
            texto: 'Enviar imagens, PDFs e outros materiais para usar nas abas, e copiar o link de cada um.',
        },
    ].filter(Boolean);

    return (
        <div className="mx-auto w-full max-w-4xl px-gutter py-section">
            <CabecalhoAdmin
                titulo="Administração"
                descricao={`Olá${perfil?.nome ? `, ${perfil.nome.split(' ')[0]}` : ''}. Escolha o que quer fazer.`}
            />

            <ul>
                {areas.map(({ to, icone: Icone, titulo, texto, extra }) => (
                    <li key={to} className="border-b border-rule-2">
                        <Link
                            to={to}
                            className="group grid grid-cols-[2.75rem_1fr] items-start gap-x-4 py-7 sm:gap-x-6"
                        >
                            <span className="grid h-11 w-11 place-items-center rounded-edge bg-paper-2 text-ink-2">
                                <Icone className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <span className="min-w-0">
                                <span className="grow-underline font-display text-xl font-semibold text-ink">
                                    {titulo}
                                </span>
                                <span className="measure mt-2 block text-sm text-ink-2">{texto}</span>
                                {extra && (
                                    <span className="mt-2 block font-mono text-xs text-ink">{extra}</span>
                                )}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>

            {ehAdmin && (
                <section aria-labelledby="como-funciona" className="mt-section">
                    <h2 id="como-funciona" className="label-caps border-b border-ink pb-2 text-muted">
                        Como funciona a edição
                    </h2>
                    <ul className="measure mt-6 grid gap-4 text-sm text-ink-2">
                        <li className="flex gap-3">
                            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                            <span>
                                Nada muda no site enquanto você edita. As mudanças entram quando
                                você clica em <strong className="font-medium text-ink">Salvar</strong>.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                            <span>
                                Toda versão salva fica guardada. No fim de cada tela de edição, o
                                histórico deixa voltar a uma versão anterior — ou ao conteúdo
                                original do site.
                            </span>
                        </li>
                        <li className="flex gap-3">
                            <FileText className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                            <span>
                                Excluir uma narrativa, uma conta ou um arquivo não tem volta. Por
                                isso o painel sempre pede confirmação nesses casos.
                            </span>
                        </li>
                    </ul>
                </section>
            )}
        </div>
    );
}

export default AdminInicio;
