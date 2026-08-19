/**
 * Fonte única de verdade das seções do acervo.
 * `src/App.jsx` gera as rotas a partir daqui e `src/pages/Home.jsx` renderiza o
 * índice — assim um link nunca aponta para uma rota inexistente.
 *
 * As seções se distinguem por numeral e rótulo, não por cor: seis pastéis não
 * sobrevivem a daltonismo nem a alto contraste, e o acervo trata de
 * acessibilidade. Ver design.md § Tema.
 */
export const sections = [
    {
        path: '/narrativas-de-si',
        acervo: true,
        numeral: 'I',
        title: 'Narrativas de Si',
        description: 'Depoimentos íntimos e pessoais de estudantes com NEE.',
    },
    {
        path: '/narrativas-sobre-si',
        acervo: true,
        numeral: 'II',
        title: 'Narrativas Sobre Si',
        description: 'Relatos de docentes, colegas e equipe NAPNE.',
    },
    {
        path: '/cartografias',
        acervo: true,
        numeral: 'III',
        title: 'Cartografias',
        description: 'Mapeamentos e análises discursivas detalhadas das falas.',
    },
    {
        path: '/dispositivos',
        acervo: true,
        numeral: 'IV',
        title: 'Dispositivos',
        description: 'Leis, instruções normativas e políticas de inclusão.',
    },
    {
        path: '/materiais',
        acervo: true,
        numeral: 'V',
        title: 'Materiais Didáticos',
        description: 'Recursos inclusivos e adaptados para compartilhamento.',
    },
    {
        path: '/envie-sua-voz',
        acervo: false,
        numeral: '—',
        title: 'Envie sua Voz',
        description: 'Contribua com sua própria narrativa para o banco.',
    },
];

/** Seções que listam narrativas (excluem o formulário de envio). */
export const secoesDoAcervo = sections.filter((s) => s.acervo);

/** Slugs aceitos pela coluna `secao` — espelha o CHECK de supabase/schema.sql. */
export const slugsDoAcervo = secoesDoAcervo.map((s) => s.path.slice(1));

export function secaoPorSlug(slug) {
    return secoesDoAcervo.find((s) => s.path === `/${slug}`);
}
