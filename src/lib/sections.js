/**
 * Seções do acervo — conteúdo PADRÃO. O painel pode editar nome e descrição
 * (salvos no banco); quem desenha lê por `useConteudo()`.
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

/**
 * Os slugs aceitos pela coluna `secao` — espelham o CHECK de
 * supabase/schema.sql. Por isso o painel edita nome e descrição das seções, mas
 * não cria nem apaga seção: isso exige mudar o banco.
 */
export const slugsDoAcervo = sections.filter((s) => s.acervo).map((s) => s.path.slice(1));

/** Conteúdo padrão das seções (chave 'secoes' no painel). */
export const secoesPadrao = sections;
