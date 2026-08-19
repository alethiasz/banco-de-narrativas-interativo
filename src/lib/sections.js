import { BookText, Users, Map, FileText, Share2, Mic } from 'lucide-react';

/**
 * Fonte única de verdade das seções do acervo.
 * `src/App.jsx` gera as rotas a partir daqui e `src/pages/Home.jsx` renderiza os
 * cards — assim um link nunca aponta para uma rota inexistente.
 */
export const sections = [
    {
        path: '/narrativas-de-si',
        acervo: true,
        title: 'Narrativas de Si',
        description: 'Depoimentos íntimos e pessoais de estudantes com NEE.',
        icon: BookText,
        color: 'text-emerald-600',
        bg: 'bg-emerald-50',
        border: 'group-hover:border-emerald-300',
    },
    {
        path: '/narrativas-sobre-si',
        acervo: true,
        title: 'Narrativas Sobre Si',
        description: 'Relatos de docentes, colegas e equipe NAPNE.',
        icon: Users,
        color: 'text-blue-600',
        bg: 'bg-blue-50',
        border: 'group-hover:border-blue-300',
    },
    {
        path: '/cartografias',
        acervo: true,
        title: 'Cartografias',
        description: 'Mapeamentos e análises discursivas detalhadas das falas.',
        icon: Map,
        color: 'text-amber-600',
        bg: 'bg-amber-50',
        border: 'group-hover:border-amber-300',
    },
    {
        path: '/dispositivos',
        acervo: true,
        title: 'Dispositivos',
        description: 'Leis, Instruções Normativas e Políticas de Inclusão.',
        icon: FileText,
        color: 'text-purple-600',
        bg: 'bg-purple-50',
        border: 'group-hover:border-purple-300',
    },
    {
        path: '/materiais',
        acervo: true,
        title: 'Materiais Didáticos',
        description: 'Recursos inclusivos e adaptados para compartilhamento.',
        icon: Share2,
        color: 'text-rose-600',
        bg: 'bg-rose-50',
        border: 'group-hover:border-rose-300',
    },
    {
        path: '/envie-sua-voz',
        acervo: false,
        title: 'Envie sua Voz',
        description: 'Contribua com sua própria narrativa para o banco.',
        icon: Mic,
        color: 'text-indigo-600',
        bg: 'bg-indigo-50',
        border: 'group-hover:border-indigo-300',
    },
];

/** Seções que listam narrativas (excluem o formulário de envio). */
export const secoesDoAcervo = sections.filter((s) => s.acervo);

/** Slugs aceitos pela coluna `secao` — espelha o CHECK de supabase/schema.sql. */
export const slugsDoAcervo = secoesDoAcervo.map((s) => s.path.slice(1));

export function secaoPorSlug(slug) {
    return secoesDoAcervo.find((s) => s.path === `/${slug}`);
}
