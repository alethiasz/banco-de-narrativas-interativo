/**
 * Aba "Narrativas e DUA" — conteúdo da página /dua e dos cinco percursos.
 *
 * Fonte: "Especificação completa — nova aba DUA" (novembro de 2026), §3 a §6.
 * O texto vem do documento sem reescrita. Onde a especificação marca
 * [VALIDAR], o dado entra aqui com `validado: false` e a interface trata disso.
 *
 * ---------------------------------------------------------------------------
 * PORTÃO EDITORIAL — §9 da especificação.
 *
 * "A publicação dos excertos e créditos fica condicionada à aprovação
 * editorial." Enquanto um percurso estiver com `validado: false`:
 *   - em desenvolvimento (`npm run dev`) o excerto aparece, com a etiqueta
 *     "Em conferência editorial", para a revisão acontecer na tela;
 *   - no build de produção o excerto e os créditos NÃO são renderizados; no
 *     lugar entra um aviso de que estão em conferência.
 * Depois da aprovação da coordenação, troque para `validado: true`.
 *
 * Diretriz editorial (§1): o DUA não é apresentado como receita, solução
 * universal nem fundamento original da pesquisa. As aproximações são diálogos
 * interpretativos posteriores à investigação. Nenhuma resposta-modelo: as
 * perguntas ficam abertas.
 *
 * A nota ética de src/lib/cards.js vale aqui também: o excerto é literal e o
 * código de anonimização fica visível.
 * ---------------------------------------------------------------------------
 */

/** Excertos em validação aparecem só em desenvolvimento. */
export const MOSTRAR_PENDENTES = import.meta.env.DEV;

export const PATH_DUA = '/dua';

/** As quatro seções da página, na ordem do §2. O `id` é a âncora. */
export const SECOES_DUA = [
    { id: 'apresentacao', titulo: 'Apresentação' },
    { id: 'percursos', titulo: 'Percursos formativos' },
    { id: 'fundamentos', titulo: 'Fundamentos e biblioteca' },
    { id: 'congresso', titulo: 'Congresso DUA.BR' },
];

const PRINCIPIO_ORIENTADOR =
    'Não se trata de ensinar a aplicar o DUA às narrativas, mas de permitir que as narrativas interroguem nossas práticas e ampliem os sentidos que atribuímos à inclusão.';

/** §3 — texto de abertura, pronto para publicação. */
const APRESENTACAO = {
    titulo: 'Entre experiências, diferenças e possibilidades de ensinar e aprender',
    pergunta:
        'O que acontece quando as experiências narradas por estudantes e docentes encontram os princípios do Desenho Universal para a Aprendizagem?',
    paragrafos: [
        'Esta seção nasce do desejo de ampliar as possibilidades formativas do Banco de Narrativas, aproximando os discursos produzidos no cotidiano da Educação Profissional Técnica de Nível Médio dos fundamentos do DUA.',
        'As narrativas reunidas neste ambiente não foram produzidas para confirmar teorias ou demonstrar a aplicação de metodologias pedagógicas. Elas emergiram de encontros de escuta e investigação, revelando diferentes maneiras de compreender a inclusão, a diferença, o pertencimento, a aprendizagem e o sucesso escolar.',
        'Ao colocá-las em diálogo com o DUA, não buscamos estabelecer correspondências automáticas entre experiências e princípios pedagógicos. Propomos um exercício de reflexão sobre as condições institucionais, curriculares e relacionais que tornam possíveis — ou dificultam — diferentes formas de participação.',
        'Inspirado nos estudos críticos da educação, este espaço também convida a interrogar aquilo que frequentemente é naturalizado nas práticas escolares: os padrões de desempenho, as expectativas sobre os estudantes, os modos de avaliação e as responsabilidades atribuídas aos docentes.',
        'Aqui, o DUA é apresentado como uma possibilidade de ampliar o planejamento educacional, e não como uma solução universal para as tensões da inclusão.',
        'O convite é escutar, problematizar, estudar e construir outras possibilidades.',
    ],
    fechamento:
        'Não há respostas únicas nem modelos a reproduzir. Há experiências a considerar, conceitos a investigar e práticas que podem ser permanentemente interrogadas e reconstruídas.',
};

const FONTE_EXCERTO = 'Biasus (2026), grupos focais';

/**
 * §4 — os cinco percursos formativos.
 *
 * `eixo` liga o percurso ao eixo de origem (retorno ao eixo original, §2).
 * `origem` aponta o card do Banco que contém o MESMO excerto — é só ali que o
 * card ganha o link "Explorar esta narrativa em diálogo com o DUA". Quando o
 * excerto ainda não está no Banco, `origem` fica `null` e nenhum card é
 * ligado: o §2 pede o link "só para excertos efetivamente relacionados".
 */
const PERCURSOS = [
    {
        numero: 1,
        slug: 'inclusao-acolhimento-pertencimento',
        eixo: 'eixo-1',
        origem: { cardId: 'E1-C02' },
        titulo: 'Inclusão, acolhimento e pertencimento',
        validado: false,
        excerto: {
            papel: 'Estudante',
            codigo: 'GF-E15/P1',
            quadro: 'Quadro 11',
            pagina: 'p. 97',
            texto:
                'Eu me impressionei com a quantidade de setores pra apoio dos estudantes e com a liberdade que os estudantes têm pra ter autonomia dentro do campus.',
        },
        leitura: [
            'A narrativa reconhece a presença de estruturas institucionais de apoio e a possibilidade de autonomia. Mas a existência desses recursos, por si só, garante experiências de pertencimento? O reconhecimento de uma instituição como inclusiva também pode tornar menos visíveis barreiras que persistem nas relações cotidianas.',
        ],
        dialogo: [
            'O princípio do engajamento, especialmente as orientações relativas ao pertencimento e à comunidade, oferece elementos para pensar a participação para além do acesso físico e da oferta de serviços.',
        ],
        perguntas: [
            'Quem participa das decisões sobre sua própria aprendizagem?',
            'De que maneira ouvimos estudantes que não procuram espontaneamente os setores de apoio?',
            'Quais espaços institucionais favorecem vínculos e quais podem produzir isolamento?',
        ],
        atividade: {
            titulo: 'Cartografia do pertencimento',
            descricao:
                'Em pequenos grupos, identifique três situações de participação efetiva e três barreiras presentes no cotidiano escolar. Depois, discuta quais mudanças dependem de decisões pedagógicas e quais exigem ações institucionais.',
            produto: 'Mapa coletivo de barreiras e possibilidades.',
        },
        aprofundar:
            'CAST (2024), engajamento; Lopes e Fabris (2013); inclusão e governamentalidade.',
    },
    {
        numero: 2,
        slug: 'estudante-ideal',
        eixo: 'eixo-2',
        origem: { cardId: 'E2-C01' },
        titulo: 'Quem é o estudante ideal?',
        validado: false,
        excerto: {
            papel: 'Estudante',
            codigo: 'GF-E01/P16',
            quadro: 'Quadro 33',
            pagina: 'p. 127',
            texto: 'Achei que era boa aluna, mas aqui não sei.',
        },
        leitura: [
            'A fala evidencia como as expectativas institucionais podem participar da maneira pela qual os estudantes avaliam a si mesmos. A ideia de um estudante ideal não está apenas nos critérios formais de avaliação: também circula nas relações, nos discursos sobre excelência e nas expectativas de desempenho.',
        ],
        dialogo: [
            'Reconhecer a variabilidade humana implica questionar práticas que associam capacidade, interesse e compromisso a um único modo de participar, organizar-se ou demonstrar conhecimentos.',
        ],
        perguntas: [
            'Que características costumamos associar ao bom estudante?',
            'Como nossas expectativas influenciam a percepção que os estudantes constroem de si?',
            'É possível manter o rigor acadêmico sem exigir trajetórias homogêneas?',
        ],
        atividade: {
            titulo: 'Desconstruindo o estudante ideal',
            descricao:
                'Convide docentes a registrar cinco características que costumam definir um bom estudante. Em seguida, discuta quais delas correspondem a objetivos de aprendizagem e quais representam expectativas de comportamento, desempenho ou organização.',
            produto: 'Painel de expectativas e seus possíveis efeitos.',
        },
        aprofundar:
            'Foucault, normalização e subjetivação; Veiga-Neto; CAST (2024).',
    },
    {
        numero: 3,
        slug: 'diferenca-e-norma',
        eixo: 'eixo-3',
        origem: null,
        titulo: 'Entre a diferença e a norma',
        validado: false,
        excerto: {
            papel: 'Docente',
            codigo: 'GF-D01/P2',
            quadro: 'Quadro 38',
            pagina: 'p. 133',
            texto:
                'Porque aqueles que querem, a gente vai buscando recursos, vai adaptando... se não funciona, busca outro recurso.',
        },
        leitura: [
            'A narrativa faz parte de uma discussão em que os estudantes são diferenciados segundo sua disposição percebida para aprender. Isso permite questionar como determinadas interpretações sobre motivação e interesse podem influenciar as decisões pedagógicas.',
            'O fragmento não deve ser lido isoladamente como uma avaliação da conduta docente. Interessa compreender os discursos e as condições que tornam possíveis essas classificações.',
        ],
        dialogo: [
            'O DUA convida a considerar diferentes formas de engajamento e a identificar barreiras que podem interferir na participação. A ausência de uma resposta esperada não significa necessariamente ausência de interesse ou disposição para aprender.',
        ],
        perguntas: [
            'Como reconhecemos o interesse de um estudante?',
            'Em que situações confundimos formas diferentes de participação com desinteresse?',
            'Quais condições institucionais influenciam as possibilidades de oferecer recursos e apoios?',
        ],
        atividade: {
            titulo: 'O que estamos nomeando?',
            descricao:
                'Apresente expressões recorrentes no cotidiano escolar, como “não participa”, “não tem autonomia” e “não demonstra interesse”. Convide o grupo a identificar as evidências utilizadas, outras interpretações possíveis e as barreiras que precisam ser investigadas.',
            produto: 'Quadro de revisão das interpretações pedagógicas.',
        },
        aprofundar:
            'Foucault; Skliar; Silva; CAST (2024), engajamento e barreiras.',
    },
    {
        numero: 4,
        slug: 'sucesso-escolar',
        eixo: 'eixo-4',
        origem: null,
        titulo: 'O que conta como sucesso escolar?',
        validado: false,
        excerto: {
            papel: 'Docente',
            codigo: 'GF-D01/P25',
            quadro: 'Quadro 43',
            pagina: 'p. 137',
            texto:
                'E às vezes a expectativa do aluno é outra. Às vezes é aprender algo que, se ele tivesse ficado em casa, não teria aprendido.',
        },
        leitura: [
            'A narrativa desloca a discussão do sucesso escolar para além da conclusão do curso, do diploma e da inserção profissional. Ela convida a considerar os diferentes sentidos atribuídos pelos estudantes às experiências formativas.',
        ],
        dialogo: [
            'Os múltiplos meios de ação e expressão permitem discutir como os estudantes demonstram suas aprendizagens. Entretanto, diversificar instrumentos não é suficiente se os próprios critérios de sucesso permanecerem inquestionáveis.',
        ],
        perguntas: [
            'O que reconhecemos como aprendizagem significativa?',
            'Quais conquistas permanecem invisíveis nos instrumentos tradicionais de avaliação?',
            'Como considerar os projetos de vida dos estudantes sem abandonar os objetivos formativos do curso?',
        ],
        atividade: {
            titulo: 'Outros sentidos para o sucesso',
            descricao:
                'Escolha uma proposta avaliativa e identifique os conhecimentos que ela pretende verificar. Discuta alternativas de demonstração das aprendizagens e outros aspectos do percurso formativo que merecem reconhecimento.',
            produto:
                'Proposta de avaliação com critérios explícitos e possibilidades de flexibilização.',
        },
        aprofundar:
            'Biesta; CAST (2024), ação e expressão; sucesso escolar na EPTNM.',
    },
    {
        numero: 5,
        slug: 'docencia-sa',
        eixo: 'transversal',
        origem: null,
        titulo: 'Docência S/A: quem sustenta a inclusão?',
        validado: false,
        excerto: {
            papel: 'Docente',
            codigo: 'GF-D01/P35',
            quadro: 'Quadro 25',
            pagina: 'p. 120',
            texto:
                'Às vezes eu sinto medo. Eu sinto frustração com bastante frequência.',
        },
        leitura: [
            'A fala integra um relato sobre turmas numerosas, limitações de tempo e dificuldades para acompanhar percursos singulares. Ela evidencia que a inclusão não depende apenas da disposição ou da formação individual dos docentes.',
        ],
        dialogo: [
            'O planejamento acessível pode ampliar possibilidades pedagógicas, mas não substitui condições de trabalho, equipes de apoio e responsabilidades institucionais compartilhadas.',
        ],
        perguntas: [
            'Quais responsabilidades pela inclusão têm sido individualizadas?',
            'Como construir planejamento colaborativo sem ampliar a sobrecarga docente?',
            'Quais barreiras exigem decisões de gestão e não apenas mudanças metodológicas?',
        ],
        atividade: {
            titulo: 'A inclusão como responsabilidade coletiva',
            descricao:
                'Organize um encontro entre docentes, equipe pedagógica, AEE e gestão. Identifique uma barreira recorrente, as responsabilidades envolvidas e uma ação institucional possível, com acompanhamento coletivo.',
            produto: 'Plano compartilhado de enfrentamento de barreiras.',
        },
        aprofundar:
            'Dal’Igna, Scherer e Silva (2018), Docência S/A; Biesta; trabalho docente e inclusão.',
    },
];

// ---------------------------------------------------------------------------
// §5 — Biblioteca acadêmica e formativa
// ---------------------------------------------------------------------------

export const CATEGORIAS_BIBLIOTECA = [
    { id: 'todos', rotulo: 'Todos' },
    { id: 'dua', rotulo: 'DUA' },
    { id: 'criticos', rotulo: 'Estudos críticos' },
];

export function rotuloDaCategoria(id) {
    return CATEGORIAS_BIBLIOTECA.find((c) => c.id === id)?.rotulo ?? id;
}

/**
 * `link` só existe onde a especificação deu um endereço — e cada um foi
 * testado. Não invente URL: sem link, o item mostra só a referência.
 * `idioma` marca o idioma do destino quando não é português.
 */
const BIBLIOTECA = [
    {
        id: 'cast-diretrizes',
        categoria: 'dua',
        titulo: 'Diretrizes DUA 3.0 — CAST',
        resumo:
            'Documento orientador sobre engajamento, representação, ação e expressão.',
        uso: 'Consultar durante o planejamento e a revisão de práticas pedagógicas.',
        link: {
            href: 'https://udlguidelines.cast.org/',
            rotulo: 'Ler as Diretrizes DUA 3.0 no site do CAST',
            idioma: 'en',
        },
    },
    {
        id: 'cast-materiais',
        categoria: 'dua',
        titulo: 'Materiais e traduções das diretrizes',
        resumo:
            'Organizadores gráficos e recursos de consulta, incluindo materiais em português.',
        uso: 'Apoiar oficinas e encontros de formação.',
        link: {
            href: 'https://udlguidelines.cast.org/more/downloads/',
            rotulo: 'Baixar materiais e traduções das diretrizes no site do CAST',
            idioma: 'en',
        },
    },
    {
        id: 'foucault-vigiar',
        categoria: 'criticos',
        titulo: 'Foucault — Vigiar e punir',
        resumo: 'Disciplina, vigilância e normalização.',
        uso: 'Problematizar a produção do estudante esperado.',
    },
    {
        id: 'biesta-mensuracao',
        categoria: 'criticos',
        titulo: 'Biesta — Boa educação na era da mensuração',
        referencia:
            'BIESTA, Gert. Boa educação na era da mensuração. Tradução de Teresa Dias Carneiro. Cadernos de Pesquisa, São Paulo, v. 42, n. 147, p. 808–825, set./dez. 2012.',
        resumo: 'Propósitos da educação e limites da mensuração de resultados.',
        uso: 'Debater sucesso escolar.',
    },
    {
        id: 'veiga-neto-foucault',
        categoria: 'criticos',
        titulo: 'Veiga-Neto — Foucault & a Educação',
        resumo: 'Contribuições foucaultianas à educação.',
        uso: 'Apoiar estudos sobre norma e subjetivação.',
    },
    {
        id: 'skliar-pedagogia',
        categoria: 'criticos',
        titulo: 'Skliar — Pedagogia (improvável) da diferença',
        resumo: 'Alteridade, diferença e relações educacionais.',
        uso: 'Problematizar o reconhecimento do outro.',
    },
    {
        id: 'daligna-docencia',
        categoria: 'criticos',
        titulo: 'Dal’Igna, Scherer e Silva — Docência S/A',
        resumo: 'Responsabilização e modos contemporâneos de ser docente.',
        uso: 'Debater condições de trabalho e inclusão.',
    },
];

/**
 * A dissertação de origem, em destaque na biblioteca (§5). O link para o
 * texto integral e o resumo metodológico estão marcados [VALIDAR LINK] na
 * especificação: enquanto `linkTextoIntegral` for `null`, a interface mostra
 * "Em breve" em vez de um link.
 */
const DISSERTACAO = {
    referencia:
        'BIASUS, Melânia Cristina. Percursos acadêmicos de estudantes com Necessidades Educacionais Específicas (NEE) nos cursos técnicos integrados ao ensino médio: um estudo no IFRS Campus Rolante. Dissertação (Mestrado em Educação) — Universidade Estadual do Rio Grande do Sul, 2026.',
    linkTextoIntegral: null,
};

// ---------------------------------------------------------------------------
// §6 — Congresso DUA.BR
// ---------------------------------------------------------------------------

const CONGRESSO = {
    titulo: 'Congresso DUA.BR — pesquisa em circulação',
    paragrafos: [
        'A participação no Congresso DUA.BR 2026, em Curitiba, constitui uma oportunidade de compartilhar o Banco de Narrativas com pesquisadores, educadores e profissionais interessados no Desenho Universal para a Aprendizagem.',
        'O trabalho apresenta o diálogo entre um produto educacional fundamentado na análise crítica dos discursos sobre inclusão e as possibilidades formativas oferecidas pelo DUA.',
        'A proposta não consiste em classificar os depoimentos segundo os princípios do DUA, mas em colocar diferentes perspectivas em relação, ampliando as perguntas sobre as condições de ensinar, aprender, participar e pertencer.',
        'O desenvolvimento do ambiente digital contou com a colaboração de integrantes da equipe NAPNE do IFRS Campus Rolante, articulando pesquisa acadêmica, experiências institucionais e produção de recursos para formação.',
        'Este espaço disponibilizará o trabalho apresentado, os materiais de apoio e os registros das discussões produzidas durante o congresso, contribuindo para a continuidade e a circulação acadêmica do produto educacional.',
    ],
    /**
     * "Não exibir arquivos inexistentes": `href: null` mostra o estado "Em
     * breve". Ao publicar um material, preencha `href` e `rotuloLink`.
     */
    materiais: [
        {
            id: 'trabalho',
            titulo: 'Trabalho acadêmico',
            descricao: 'O trabalho apresentado no congresso.',
            href: null,
            rotuloLink: null,
        },
        {
            id: 'apresentacao',
            titulo: 'Apresentação',
            descricao: 'Os materiais de apoio da apresentação.',
            href: null,
            rotuloLink: null,
        },
        {
            id: 'registros',
            titulo: 'Registros do evento',
            descricao: 'Os registros das discussões produzidas durante o congresso.',
            href: null,
            rotuloLink: null,
        },
    ],
};

/**
 * A aba inteira como um objeto só — é isto que o painel edita e salva no banco
 * (chave 'dua'). Derivados (caminho do percurso, linha de fonte) são montados
 * em src/lib/conteudo.js.
 */
export const duaPadrao = {
    ativo: true,
    rotuloMenu: 'Narrativas e DUA',
    titulo: 'Narrativas em diálogo com o DUA',
    rotuloSuperior: 'Formação docente',
    principio: PRINCIPIO_ORIENTADOR,
    apresentacao: APRESENTACAO,
    introPercursos:
        'Cinco percursos, um para cada eixo do ambiente. Cada um parte de um excerto da pesquisa e segue por uma leitura problematizadora, um diálogo com o DUA, perguntas abertas e uma atividade de formação.',
    introFundamentos:
        'As aproximações com o Desenho Universal para a Aprendizagem são diálogos interpretativos, posteriores à pesquisa — não o seu fundamento original. As referências abaixo reúnem as diretrizes do DUA e os estudos críticos que sustentam as leituras dos percursos.',
    fonteExcertos: FONTE_EXCERTO,
    percursos: PERCURSOS,
    biblioteca: BIBLIOTECA,
    dissertacao: DISSERTACAO,
    congresso: CONGRESSO,
};
