import {
    Accessibility,
    Building2,
    ClipboardList,
    Eye,
    GraduationCap,
    Layers,
    Network,
    Presentation,
    Scale,
    Target,
    UserRound,
    Users,
} from 'lucide-react';

/**
 * Os treze cards do Produto Educacional "Entre vozes, práticas e pertencimentos".
 *
 * Fonte: material técnico de conteúdo, §4 (especificação detalhada) e §5
 * (modelo de dados). Baseado nos Capítulos 4 e 5 da dissertação de Melânia
 * Cristina Biasus (UERGS, 2026).
 *
 * ---------------------------------------------------------------------------
 * NOTA ÉTICA — §8 do material. Leia antes de editar qualquer coisa aqui.
 *
 * Os excertos vêm de grupos focais e estão transcritos **literalmente**. Os
 * códigos de anonimização (GF-D01/P1, GF-E15/P9…) identificam a origem empírica
 * sem revelar quem falou, e por isso permanecem visíveis na interface.
 *
 * Não insira nome real, curso específico, componente curricular ou qualquer
 * informação que permita reidentificação. Pseudônimos já usados na dissertação
 * ("Pitangueira", "Jerivá") ficam exatamente na forma adotada no texto final.
 *
 * Não reescreva excerto. Se um trecho precisar de contexto, ele entra em
 * `paraPensar` — a fala fica como foi dita.
 * ---------------------------------------------------------------------------
 *
 * Campos conforme §5. `ativo: false` despublica sem excluir.
 */
export const cards = [
    // -----------------------------------------------------------------------
    // Eixo 1 — Inclusão como direito, acolhimento e pertencimento
    // -----------------------------------------------------------------------
    {
        id: 'E1-C01',
        eixo: 'eixo-1',
        ordem: 1,
        ativo: true,
        slug: 'inclusao-ganha-forma',
        titulo: 'Quando a inclusão ganha forma',
        tema: 'Acessibilidade física como marcador de inclusão',
        tags: ['acessibilidade', 'pertencimento'],
        icon: Accessibility,
        iconeRotulo: 'Acessibilidade',
        teaser:
            'Rampas, elevador, corrimãos e outros recursos aparecem como sinais imediatamente reconhecíveis da inclusão.',
        excertos: [
            {
                codigo: 'GF-D01/P1',
                papel: 'Docente',
                texto:
                    'Primeiro falaria da parte estrutural, da parte física, das escadas [...], os corrimãos que tem aquela fita pra pessoa que tem uma baixa acuidade visual enxergar melhor. Também falaria das rampas que tem aqui na chegada. Parece uma coisa tão simples, mas tem colégios que não têm uma rampa. Tem também o elevador.',
            },
            {
                codigo: 'GF-E15/P9',
                papel: 'Estudante',
                texto: 'Diferente, tem espaços adaptados. Um elevador.',
            },
        ],
        paraPensar:
            'Nas narrativas, a inclusão é reconhecida, em primeiro lugar, pela materialidade do espaço escolar. A acessibilidade arquitetônica é uma conquista indispensável ao direito à educação, mas sua centralidade também permite perguntar como aprendemos a reconhecer uma instituição como inclusiva e quais barreiras podem permanecer menos visíveis.',
        questoes: [
            'O que faz você reconhecer uma instituição como inclusiva?',
            'Quais formas de acessibilidade são mais facilmente percebidas?',
            'Que barreiras podem permanecer invisíveis mesmo em uma instituição arquitetonicamente acessível?',
            'A presença de recursos de acessibilidade garante, por si só, participação e pertencimento?',
        ],
        emMovimento:
            'Reuniões pedagógicas; formação de servidores; atividades com estudantes; avaliação institucional de acessibilidade.',
        referencias:
            'Foucault (regimes de verdade); Veiga-Neto; Lei Brasileira de Inclusão (Lei nº 13.146/2015).',
        fonte: 'Quadro 9, cap. 4',
        relacionados: [],
    },
    {
        id: 'E1-C02',
        eixo: 'eixo-1',
        ordem: 2,
        ativo: true,
        slug: 'estrutura-politica-apoio',
        titulo: 'Tem estrutura, tem política pública, tem grupo de apoio',
        tema: 'Institucionalização da inclusão',
        tags: ['política pública', 'NAPNE'],
        icon: Building2,
        iconeRotulo: 'Instituição e rede',
        teaser:
            'A inclusão aparece como algo sustentado por políticas, recursos, setores especializados e práticas que continuam em construção.',
        destaque: 'estrutura que não é ideal, mas está sendo construída',
        excertos: [
            {
                codigo: 'GF-D01/P7',
                papel: 'Docente',
                texto:
                    'Se eu tivesse que descrever como um aluno com necessidades educacionais específicas é tratado aqui, eu diria que tem estrutura. Às vezes não funciona como deveria, mas tem. Tem política pública [...]. Tem grupo de apoio, que faz o melhor possível dentro das possibilidades. E eu não posso deixar de reconhecer que os estudantes têm sorte de estar aqui. Comparando com escola estadual, municipal… é uma questão de política pública. Então eu diria que nós temos uma estrutura que não é ideal, mas está sendo construída.',
            },
            {
                codigo: 'GF-E15/P1',
                papel: 'Estudante',
                texto:
                    'Eu me impressionei com a quantidade de setores pra apoio dos estudantes e com a liberdade que os estudantes têm pra ter autonomia dentro do campus.',
            },
        ],
        paraPensar:
            'As narrativas associam a identidade inclusiva da instituição à existência de políticas públicas, setores especializados, profissionais e estratégias de acompanhamento. Ao mesmo tempo, a afirmação de que a estrutura “não é ideal” e “está sendo construída” desloca a inclusão de um estado concluído para um processo institucional permanente.',
        questoes: [
            'Quando podemos afirmar que uma instituição é inclusiva?',
            'Ter estruturas de apoio significa que a inclusão está garantida?',
            'Quem é responsável pela inclusão dentro da instituição?',
            'O que significa compreender a inclusão como algo que está sendo construído?',
        ],
        emMovimento:
            'Formação de equipes de NAPNE; reuniões de gestão; planejamento e avaliação institucional.',
        referencias: 'Foucault; Sardagna; Veiga-Neto e Lopes; Lopes e Fabris.',
        fonte: 'Quadro 11, cap. 4',
        relacionados: [],
    },
    {
        id: 'E1-C03',
        eixo: 'eixo-1',
        ordem: 3,
        ativo: true,
        slug: 'redes-sustentam-percursos',
        titulo: 'Redes que sustentam percursos',
        tema: 'NAPNE, CAEP, escuta e acompanhamento',
        tags: ['NAPNE', 'acompanhamento'],
        icon: Network,
        iconeRotulo: 'Rede de apoio',
        teaser:
            'A inclusão também é produzida por relações de escuta, cooperação, cuidado e acompanhamento.',
        excertos: [
            {
                codigo: 'GF-D01/P11',
                papel: 'Docente',
                texto:
                    'E eu tenho que destacar o apoio que eu tive, pelo menos, do NAPNE — muito presente pra poder acompanhar os alunos com essas necessidades. Então foram muitas reuniões com a psicopedagoga, com a pedagoga, pra poder entender como fazer isso.',
            },
            {
                codigo: 'GF-E11/P8',
                papel: 'Estudante',
                texto:
                    'Na nossa turma, muitas pessoas já precisaram ir na CAEP, porque também é um grande ponto de apoio pros alunos...',
            },
            {
                codigo: 'GF-E11/P2',
                papel: 'Estudante',
                texto:
                    'Na escola que eu vinha era tanto faz se tu tava bem ou não. Aqui vocês sempre tiveram em cima pra ver se a gente tava realmente bem...',
            },
        ],
        paraPensar:
            'NAPNE, CAEP, docentes e outros profissionais aparecem como uma rede de acompanhamento. Essa rede sustenta permanência e participação, mas também produz conhecimentos sobre os estudantes, identifica demandas, registra percursos e organiza intervenções. Apoio e acompanhamento, portanto, também são modos institucionais de tornar trajetórias conhecidas e acompanháveis.',
        questoes: [
            'O que significa acompanhar um estudante?',
            'Quando o acompanhamento favorece autonomia e quando pode produzir dependência?',
            'Como construir redes de apoio sem concentrar a responsabilidade pela inclusão em determinados setores?',
            'Quem participa das decisões sobre os percursos acompanhados?',
        ],
        emMovimento:
            'Reuniões de NAPNE; estudos de caso; formação docente; discussão de PEIs; revisão de fluxos institucionais.',
        referencias:
            'Sardagna; Foucault (governamentalidade); Lopes e Fabris; Nocêra e Papi.',
        fonte: 'Quadros 17-19, cap. 4',
        relacionados: ['E3-C02'],
    },
    {
        id: 'E1-C04',
        eixo: 'eixo-1',
        ordem: 4,
        ativo: true,
        slug: 'inclusao-entre-estudantes',
        titulo: 'Inclusão também acontece entre estudantes',
        tema: 'Pertencimento e relações entre pares',
        tags: ['pertencimento'],
        icon: Users,
        iconeRotulo: 'Pessoas e pertencimento',
        teaser:
            'Antes do diagnóstico, a narrativa apresenta uma colega, suas relações e as formas de participação construídas pela turma.',
        destaque: 'jogam a pessoa lá pro canto',
        excertos: [
            {
                codigo: 'GF-E10/P9',
                papel: 'Estudante',
                texto:
                    'Inclusão é tipo com a Pitangueira, que é uma garota que ela tá num ponto diferente do nosso. E eu senti que muitas pessoas da sala acolheram ela, porque já estudei em escolas que tu tem um aluno com alguma necessidade, eles pegam e jogam a pessoa lá pro canto e fingem que ela não existe. Então eu acho que as turmas foram muito bacanas com ela.',
            },
        ],
        paraPensar:
            'O excerto desloca a atenção da condição individual para as relações produzidas na turma. A inclusão aparece como experiência de convivência e pertencimento. A pergunta analítica passa a ser menos “qual é a condição da estudante?” e mais “que relações tornam possível sua participação?”.',
        questoes: [
            'O que significa pertencer a uma turma?',
            'É possível estar matriculado e, ainda assim, permanecer “no canto”?',
            'Como os pares participam dos processos de inclusão?',
            'Como construir apoio sem transformar a diferença na única forma de reconhecer o colega?',
        ],
        emMovimento:
            'Atividades com turmas; formação sobre pertencimento e capacitismo; rodas de conversa.',
        referencias: 'Skliar; Goffman; Lopes e Fabris.',
        fonte: 'Quadro 21, cap. 4',
        relacionados: [],
    },

    // -----------------------------------------------------------------------
    // Eixo 2 — Quem é o estudante ideal?
    // -----------------------------------------------------------------------
    {
        id: 'E2-C01',
        eixo: 'eixo-2',
        ordem: 1,
        ativo: true,
        slug: 'boa-aluna-aqui-nao-sei',
        titulo: 'Achei que era boa aluna, mas aqui não sei',
        tema: 'Cultura de excelência e autoavaliação',
        tags: ['normalização', 'excelência'],
        icon: UserRound,
        iconeRotulo: 'Espelho e desempenho',
        teaser:
            'Novas referências de desempenho reorganizam o modo como estudantes avaliam a si mesmos.',
        destaque: 'Achei que era boa aluna, mas aqui não sei',
        excertos: [
            {
                codigo: 'GF-E01/P16',
                papel: 'Estudante',
                texto: 'Achei que era boa aluna, mas aqui não sei.',
            },
            {
                codigo: 'GF-E01/P15',
                papel: 'Estudante',
                texto:
                    'Bom aluno aqui é diferente. Eu acho que tem muita diferença um bom aluno aqui pra minha antiga escola. Na minha antiga escola era tranquilo tirar as notas mais alto e tu era um bom aluno, só por não incomodar tanto. Mas aqui, imagino eu, ainda não tenho certeza, que deve ser um pouco mais que isso.',
            },
        ],
        paraPensar:
            'O ingresso no Instituto Federal produz novas referências sobre desempenho, dedicação e sucesso. A posição anteriormente ocupada como “boa aluna” é colocada em dúvida. A norma não precisa estar escrita: ela também circula nas comparações, expectativas e modos pelos quais os estudantes passam a observar a si mesmos.',
        questoes: [
            'O que significa ser um “bom estudante” na instituição?',
            'Quem definiu essas características?',
            'Todos conseguem corresponder a essas expectativas da mesma maneira?',
            'O que acontece quando um estudante não corresponde ao perfil esperado?',
        ],
        emMovimento:
            'Formação docente; acolhimento de ingressantes; discussão sobre avaliação, pertencimento e pressão acadêmica.',
        referencias: 'Foucault (subjetivação e governo de si); Ball; Veiga-Neto.',
        fonte: 'Quadros 33-34, cap. 5',
        relacionados: ['E2-C02', 'E2-C03'],
    },
    {
        id: 'E2-C02',
        eixo: 'eixo-2',
        ordem: 2,
        ativo: true,
        slug: 'nao-pode-ser-qualquer-estudante',
        titulo: 'Tu não pode ser qualquer estudante',
        tema: 'Pressão, performatividade e estudante esperado',
        tags: ['normalização', 'excelência'],
        icon: Target,
        iconeRotulo: 'Alvo e pressão',
        teaser:
            'A pressão para corresponder a um modelo de excelência torna visíveis normas sobre quem deve ser o estudante da instituição.',
        excertos: [
            {
                codigo: 'GF-E06/P13',
                papel: 'Estudante',
                texto:
                    'Então acho que um pouco é por causa da instituição. A instituição cobra muito. Então tipo assim, às vezes tanto os professores quanto a carga que é de ser um estudante numa federal, tu não pode ser qualquer estudante, sabe, tem uma pressão nas aulas. Então acaba que tu tem que ser o melhor. E nesse de ser o melhor eu acredito que acaba gerando esses conflitos em sala de aula, porque gera concorrência entre os alunos.',
            },
        ],
        paraPensar:
            'A fala associa a cultura institucional de exigência à produção de expectativas sobre esforço, dedicação, comprometimento e desempenho. Essas referências podem orientar os sujeitos a avaliar e regular a própria conduta e a dos colegas, produzindo comparação e competição.',
        questoes: [
            'O que significa “não poder ser qualquer estudante”?',
            'De onde vem a pressão para “ser o melhor”?',
            'Excelência e inclusão podem produzir tensões?',
            'O que acontece com quem aprende em outros tempos ou de outras maneiras?',
        ],
        emMovimento:
            'Discussões sobre saúde acadêmica, avaliação, cultura institucional e permanência.',
        referencias:
            'Ball (performatividade); Foucault (normalização); Veiga-Neto e Lopes.',
        fonte: 'Quadro 35, cap. 5',
        relacionados: ['E2-C01', 'E2-C03'],
    },
    {
        id: 'E2-C03',
        eixo: 'eixo-2',
        ordem: 3,
        ativo: true,
        slug: 'estudante-bem-sucedido',
        titulo: 'Como descrevemos um estudante bem-sucedido?',
        tema: 'Responsabilidade, dedicação, participação e desempenho',
        tags: ['normalização', 'excelência'],
        icon: ClipboardList,
        iconeRotulo: 'Perfil e checklist',
        teaser:
            'Responsabilidade, participação, dedicação, organização e desempenho formam uma figura recorrente do estudante desejável.',
        excertos: [
            {
                codigo: 'GF-E01/P17',
                papel: 'Estudante',
                texto:
                    'A gente vai tirar as notas boas, se dedicar bastante com as coisas, correr atrás do que é necessário, mais ou menos isso.',
            },
            {
                codigo: 'GF-E01/P21',
                papel: 'Estudante',
                texto:
                    'Eu acho que é o aluno que participa, que pergunta na aula, que estuda se precisa fora da escola, pede ajuda, participa das atividades que a escola proporciona.',
            },
            {
                codigo: 'GF-E02/P31',
                papel: 'Estudante',
                texto:
                    'A pessoa que não falta aula, que se mostre responsável, que entrega os trabalhos no prazo, que não conversa muito em aula.',
            },
            {
                codigo: 'GF-E16/P18',
                papel: 'Estudante',
                texto:
                    'Não mirar só no sete, mas tentar mirar no dez, tipo fazer todas as atividades, presença, ou só tipo tirar uma nota boa na prova.',
            },
        ],
        paraPensar:
            'As descrições apresentam elevada convergência. Separadamente, cada atributo pode parecer apenas uma qualidade; reunidos, delineiam uma figura de estudante esperado. O foco analítico recai sobre o momento em que essas características passam a funcionar como parâmetros de comparação, reconhecimento e normalização.',
        questoes: [
            'Quais características aparecem repetidamente quando falamos de um bom aluno?',
            'Participar significa sempre falar, perguntar e interagir?',
            'Autonomia pode assumir diferentes formas?',
            'Uma trajetória precisa aproximar-se de um mesmo padrão para ser reconhecida como bem-sucedida?',
        ],
        emMovimento:
            'Formação docente; grupos de estudo; atividades sobre avaliação e diversidade dos modos de aprender.',
        referencias: 'Foucault; Ball; Veiga-Neto e Lopes.',
        fonte: 'Quadro 36, cap. 5',
        relacionados: ['E2-C01', 'E2-C02', 'TR-C01'],
    },

    // -----------------------------------------------------------------------
    // Eixo 3 — Entre a diferença e a norma
    // -----------------------------------------------------------------------
    {
        id: 'E3-C01',
        eixo: 'eixo-3',
        ordem: 1,
        ativo: true,
        slug: 'ninguem-ia-saber',
        titulo: 'Ninguém ia saber',
        tema: 'Diagnóstico, visibilidade, estigma e pertencimento',
        tags: ['diagnóstico', 'pertencimento'],
        // O material (§4, E3-C01) pede explicitamente: não associar deficiência
        // a ícones médicos. `Eye` marca visibilidade e identidade, não patologia.
        icon: Eye,
        iconeRotulo: 'Visibilidade e identidade',
        teaser:
            'Diagnóstico, visibilidade e pertencimento entram em tensão quando o estudante negocia como quer ser reconhecido.',
        excertos: [
            {
                codigo: null,
                papel: 'Estudante',
                texto:
                    'Eu posso ter certeza, se eu não tivesse comentado com meus amigos, eu acho que ninguém ia saber que eu era autista ou que eu tenho dislexia.',
            },
        ],
        paraPensar:
            'O diagnóstico pode possibilitar direitos, recursos e apoios. Ao mesmo tempo, tornar-se conhecido por uma categoria pode produzir expectativas anteriores ao encontro com o próprio sujeito. A fala revela uma negociação entre visibilidade como sujeito de direitos e preservação do pertencimento entre pares.',
        questoes: [
            'O que esperamos saber quando perguntamos pelo diagnóstico?',
            'Nosso modo de olhar para um estudante muda depois de conhecermos um laudo?',
            'Quem decide quando e como uma condição será compartilhada?',
            'É possível garantir direitos sem reduzir o sujeito à categoria que possibilitou o acesso a esses direitos?',
        ],
        emMovimento:
            'Formação sobre diagnóstico, estigma e capacitismo; reuniões de NAPNE; formação de equipes pedagógicas.',
        referencias: 'Goffman; Skliar; Tomaz Tadeu da Silva; Foucault.',
        fonte: 'Abertura e análise da dissertação',
        relacionados: ['E3-C02'],
    },
    {
        id: 'E3-C02',
        eixo: 'eixo-3',
        ordem: 2,
        ativo: true,
        conceitual: true,
        slug: 'producao-categoria-estudante-nee',
        titulo: 'Como se produz um estudante com NEE?',
        tema: 'Achado: a categoria como produção discursiva',
        tags: ['discurso', 'diagnóstico'],
        icon: Network,
        iconeRotulo: 'Rede e nomeação',
        teaser:
            'Achado central: a categoria “estudante com NEE” não corresponde a uma identidade previamente dada; ela se torna inteligível em uma rede de discursos e práticas.',
        notaDeCard:
            'Este card é conceitual e não depende de um único excerto. Funciona como síntese do achado transversal da pesquisa.',
        excertos: [],
        paraPensar:
            'A pesquisa mostrou que, antes de os estudantes com NEE ocuparem o centro das narrativas, os participantes falaram sobre arquitetura, políticas públicas, acessibilidade, setores especializados, redes de apoio e acompanhamento. Nesse campo, a categoria torna-se enunciável. Ela é produzida no entrecruzamento de diagnósticos, políticas de inclusão, práticas institucionais, expectativas pedagógicas e modos de nomear a diferença. Reconhecer essa produção não significa negar condições, diagnósticos ou direitos, mas interrogar as formas institucionais pelas quais determinados sujeitos se tornam reconhecíveis como “da inclusão”.',
        questoes: [
            'Como alguém passa a ser reconhecido institucionalmente como estudante com NEE?',
            'Que saberes, documentos e práticas participam desse reconhecimento?',
            'Que direitos passam a ser garantidos a partir dessa nomeação?',
            'Que expectativas podem surgir junto com a categoria?',
            'Como preservar a singularidade do sujeito depois que ele passa a integrar uma categoria institucional?',
        ],
        emMovimento:
            'Card conceitual central do produto; formação de NAPNE; formação docente; estudos sobre discurso e diferença.',
        referencias: 'Foucault (discurso e enunciabilidade); Skliar; Silva; Sardagna.',
        fonte: 'Cap. 4 + fechamento do cap. 5',
        relacionados: ['E1-C03', 'E3-C01'],
    },

    // -----------------------------------------------------------------------
    // Eixo 4 — O que conta como sucesso escolar?
    // -----------------------------------------------------------------------
    {
        id: 'E4-C01',
        eixo: 'eixo-4',
        ordem: 1,
        ativo: true,
        slug: 'o-que-e-o-minimo',
        titulo: 'O que é o mínimo?',
        tema: 'Adaptação curricular e expectativa institucional',
        tags: ['currículo', 'normalização'],
        icon: Scale,
        iconeRotulo: 'Balança e currículo',
        teaser:
            'A adaptação curricular faz emergir perguntas sobre formação, responsabilidade e critérios de aprendizagem.',
        destaque: 'O que é o mínimo?',
        excertos: [
            {
                codigo: 'GF-D01/P40',
                papel: 'Docente',
                texto:
                    'Eu queria voltar na questão da expectativa. Eu falei da minha expectativa quando adapto. Mas até que ponto é minha expectativa ou é expectativa da instituição? Como eu vou decidir o que é mínimo? Quando eu pego um componente curricular da área técnica eu tenho que dar base pra seguir no curso. [...] O que é o mínimo? O que essa pessoa pode levar daqui? Minha expectativa tem um pouco da expectativa institucional.',
            },
        ],
        paraPensar:
            'A pergunta “o que é o mínimo?” não é apenas técnica. Ela coloca em disputa o que se considera essencial em uma formação, quem define esse essencial e quais trajetórias podem ser reconhecidas como legítimas. Na EPTNM, a questão ganha força porque a conclusão está vinculada também a uma formação técnica.',
        questoes: [
            'Quem define o que é mínimo em uma formação?',
            'Adaptar significa reduzir?',
            'O que precisa ser preservado em uma adaptação curricular?',
            'Todos os estudantes precisam chegar ao mesmo ponto para que sua trajetória tenha valor?',
        ],
        emMovimento:
            'Discussão de PEI; adaptações curriculares; conselhos de classe; formação sobre avaliação.',
        referencias:
            'Foucault; Veiga-Neto; autores da Educação Especial e currículo mobilizados na dissertação.',
        fonte: 'Quadro 40, cap. 5',
        relacionados: ['E4-C02'],
    },
    {
        id: 'E4-C02',
        eixo: 'eixo-4',
        ordem: 2,
        ativo: true,
        slug: 'formacao-certificacao-trabalho',
        titulo: 'Formação, certificação e mundo do trabalho',
        tema: 'Critérios de sucesso e formação profissional',
        tags: ['currículo', 'trabalho'],
        icon: GraduationCap,
        iconeRotulo: 'Diploma e trabalho',
        teaser:
            'A formação técnica coloca em tensão certificação, aprendizagem, expectativas profissionais e trajetórias singulares.',
        // Exigido pelo material (§4, E4-C02): o excerto não pode ser lido como
        // exemplo de incapacidade individual.
        avisoEditorial:
            'O excerto abaixo não deve ser lido como exemplo de incapacidade individual. A pergunta que o card sustenta é institucional: quais critérios usamos para imaginar o futuro dos estudantes, e quem os define.',
        excertos: [
            {
                codigo: 'GF-D01/P28',
                papel: 'Docente',
                texto:
                    'E tem o Jerivá no quarto ano. Ele mal fala, mal sabe ligar o computador. E está no curso técnico em informática. Aí vem um sentimento: o que eu tô ensinando pra ele? Ele vai se formar com diploma de técnico em informática, mas terá condições de exercer a profissão?',
            },
        ],
        paraPensar:
            'A narrativa explicita uma tensão própria da Educação Profissional: o que significa estar preparado para exercer uma profissão e quais capacidades são tomadas como indispensáveis. O excerto permite interrogar os critérios usados para imaginar o futuro dos estudantes e aquilo que passa a contar como trajetória bem-sucedida.',
        questoes: [
            'O que significa estar preparado para o mundo do trabalho?',
            'Quem define as capacidades necessárias para exercer uma profissão?',
            'Certificação e empregabilidade são sinônimos de sucesso?',
            'Que outras possibilidades de participação no mundo do trabalho podem ser construídas?',
        ],
        emMovimento:
            'Formação sobre transição escola-trabalho; avaliação de trajetórias; discussão sobre certificação e inclusão.',
        referencias:
            'Discussões da dissertação sobre EPT, mundo do trabalho, normalização e sucesso escolar.',
        fonte: 'Quadro 41, cap. 5',
        relacionados: ['E4-C01'],
    },

    // -----------------------------------------------------------------------
    // Transversal — Docência S/A
    // -----------------------------------------------------------------------
    {
        id: 'TR-C01',
        eixo: 'transversal',
        ordem: 1,
        ativo: true,
        slug: 'quando-ensinar-nao-e-suficiente',
        titulo: 'Quando ensinar parece não ser suficiente',
        tema: 'Docência S/A, motivação e responsabilização',
        tags: ['docência', 'normalização'],
        icon: Presentation,
        iconeRotulo: 'Docência e engajamento',
        teaser:
            'A docência contemporânea é convocada a ensinar, adaptar, motivar, engajar e produzir resultados.',
        // §4, TR-C01: card transversal, exibido também como relacionado nos
        // eixos 2 e 4. Não duplicar conteúdo — a relação faz o trabalho.
        eixosRelacionados: ['eixo-2', 'eixo-4'],
        excertos: [
            {
                codigo: 'GF-D01/P34',
                papel: 'Docente',
                texto:
                    'Eu queria continuar […] sobre motivação. Trazer motivação pro aluno. Eu me lembro de ter lido um material no ano passado [...] sobre até que ponto o professor deve se transformar num vendedor. É uma espécie de provocação: em que essa sala de aula vira um mercado capitalista e o professor é um vendedor. Tu tá vendendo conhecimento, tem que cativar, tem que fazer aquele conhecimento ser lindo, maravilhoso, brilhante, que tem um cheiro bom, que faz um barulho que todo mundo gosta. O professor tem que compartilhar o conhecimento. E é uma coisa que muitas vezes exige muito esforço nos ombros. Então eu acho que não cabe ao professor ter a responsabilidade de motivar. Isso tem que ficar com a família, talvez … eu não sei quem. Mas eu acho que não é o professor fazer alguém querer aprender. Eu acho que o professor pode despontar isso no aluno, dada a sua metodologia. Mas não deve ser incutido nele essa responsabilidade. O professor tem que ensinar. E o aluno tem que querer aprender.',
            },
        ],
        paraPensar:
            'A metáfora do “professor vendedor” torna visível a ampliação das responsabilidades atribuídas à docência. As reflexões sobre a Docência S/A ajudam a compreender uma racionalidade marcada por produtividade, flexibilidade, investimento em si e responsabilização individual. A questão não é diminuir o compromisso docente com a inclusão, mas interrogar como esse compromisso é distribuído e sustentado institucionalmente.',
        questoes: [
            'O que esperamos hoje de um bom professor?',
            'Ensinar é suficiente?',
            'O professor é responsável por produzir motivação?',
            'Quando a responsabilidade institucional passa a ser individualizada?',
            'Há também um docente ideal?',
        ],
        emMovimento:
            'Formação docente; reuniões pedagógicas; discussão sobre trabalho docente e inclusão.',
        referencias:
            'Dal’Igna, Scherer e Silva (Docência S/A); Biesta; Lima, Fabris e Bahia; Foucault.',
        fonte: 'Quadro 27, cap. 5',
        relacionados: ['E2-C03', 'TR-C02'],
    },
    {
        id: 'TR-C02',
        eixo: 'transversal',
        ordem: 2,
        ativo: true,
        slug: 'expectativas-sobre-quem-ensina',
        titulo: 'Inclusão também produz expectativas sobre quem ensina',
        tema: 'Precarização e condições concretas de trabalho',
        tags: ['docência', 'condições de trabalho'],
        // §4, TR-C02: evitar ícones de sobrecarga dramáticos.
        icon: Layers,
        iconeRotulo: 'Condições de trabalho',
        teaser:
            'Conhecer singularidades, adaptar práticas e acompanhar percursos depende de condições concretas de trabalho.',
        eixosRelacionados: ['eixo-2', 'eixo-4'],
        excertos: [
            {
                codigo: 'GF-D01/P34',
                papel: 'Docente',
                texto:
                    'Gostei muito da fala do professor sobre precarização. Eu vejo a nossa precarização hoje com o número de alunos em sala de aula. Pra mim hoje essa é a maior fonte de angústia em relação ao sentimento de precarização. É uma quantidade de alunos excessiva em sala de aula.',
            },
        ],
        paraPensar:
            'A narrativa desloca a discussão de uma suposta insuficiência individual do professor para as condições objetivas do trabalho pedagógico. Quando a inclusão depende apenas da capacidade individual de cada docente encontrar novas soluções, problemas coletivos e institucionais podem ser transformados em responsabilidades pessoais.',
        questoes: [
            'Que condições são necessárias para que práticas inclusivas aconteçam?',
            'Formação docente resolve todas as dificuldades relacionadas à inclusão?',
            'Como número de estudantes, tempo e carga de trabalho interferem nas possibilidades pedagógicas?',
            'Como transformar responsabilidade individual em responsabilidade compartilhada?',
        ],
        emMovimento:
            'Gestão; formação docente; planejamento institucional; discussão de condições de trabalho.',
        referencias: 'Lima, Fabris e Bahia; Dal’Igna, Scherer e Silva; Foucault.',
        fonte: 'Quadro 26, cap. 5',
        relacionados: ['TR-C01'],
    },
];

/** Linha de crédito comum a todos os cards (§4, rodapé de cada especificação). */
export const FONTE_COMUM =
    'Dissertação de mestrado, Capítulos 4 e 5 — excertos dos grupos focais da pesquisa (2026).';

export const cardsAtivos = cards.filter((c) => c.ativo);

export function cardsDoEixo(eixoId) {
    return cardsAtivos
        .filter((c) => c.eixo === eixoId)
        .sort((a, b) => a.ordem - b.ordem);
}

/** Cards transversais que o material manda exibir também dentro de um eixo. */
export function relacionadosAoEixo(eixoId) {
    return cardsAtivos.filter((c) => c.eixosRelacionados?.includes(eixoId));
}

export function cardPorSlug(slug) {
    return cardsAtivos.find((c) => c.slug === slug);
}

export function cardPorId(id) {
    return cardsAtivos.find((c) => c.id === id);
}

/** Todas as tags em uso, ordenadas em pt-BR. */
export const todasAsTags = [
    ...new Set(cardsAtivos.flatMap((c) => c.tags)),
].sort((a, b) => a.localeCompare(b, 'pt-BR'));

/**
 * Busca por palavra-chave (§7: "navegar por eixo, tema/tag e busca").
 * Cobre título, teaser, tema, tags, análise, questões e o texto dos excertos —
 * quem procura por uma frase que leu num depoimento precisa achar o card.
 */
export function buscarCards(termo, { eixo, tag } = {}) {
    const alvo = termo.trim().toLowerCase();

    return cardsAtivos.filter((c) => {
        if (eixo && c.eixo !== eixo) return false;
        if (tag && !c.tags.includes(tag)) return false;
        if (!alvo) return true;

        const corpo = [
            c.titulo,
            c.teaser,
            c.tema,
            c.paraPensar,
            ...c.tags,
            ...c.questoes,
            ...c.excertos.map((e) => e.texto),
        ]
            .join(' ')
            .toLowerCase();

        return corpo.includes(alvo);
    });
}
