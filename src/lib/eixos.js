import {
    Accessibility,
    GraduationCap,
    Presentation,
    Shapes,
    Target,
} from 'lucide-react';

/**
 * Os quatro eixos do Produto Educacional, mais o tema transversal.
 *
 * Fonte: "Entre vozes, práticas e pertencimentos" — material técnico de
 * conteúdo, §1 e §3. Baseado nos Capítulos 4 e 5 da dissertação de Melânia
 * Cristina Biasus (UERGS, 2026).
 *
 * O §7 do material exige que a identificação de cada eixo combine **nome
 * textual + ícone + cor**, nunca cor sozinha. As três coisas andam juntas em
 * `<MarcaDoEixo>`; nenhum componente pinta um eixo sem também escrever o nome.
 *
 * As cores foram recalibradas em OKLCH contra o papel do sistema: todas ficam
 * em L≈45%, o que dá ~6:1 sobre `--color-paper`. Os tokens vivem no @theme de
 * src/index.css como `eixo-1`…`eixo-4` e `eixo-tr`.
 */
/**
 * As classes vão escritas por extenso, nunca montadas com template string:
 * o Tailwind lê o código-fonte procurando classes literais, e `text-${token}`
 * não geraria CSS nenhum.
 */
const CLASSES = {
    'eixo-1': {
        texto: 'text-eixo-1',
        borda: 'border-eixo-1',
        fundo: 'bg-eixo-1',
        fundoSuave: 'bg-eixo-1-soft',
    },
    'eixo-2': {
        texto: 'text-eixo-2',
        borda: 'border-eixo-2',
        fundo: 'bg-eixo-2',
        fundoSuave: 'bg-eixo-2-soft',
    },
    'eixo-3': {
        texto: 'text-eixo-3',
        borda: 'border-eixo-3',
        fundo: 'bg-eixo-3',
        fundoSuave: 'bg-eixo-3-soft',
    },
    'eixo-4': {
        texto: 'text-eixo-4',
        borda: 'border-eixo-4',
        fundo: 'bg-eixo-4',
        fundoSuave: 'bg-eixo-4-soft',
    },
    'eixo-tr': {
        texto: 'text-eixo-tr',
        borda: 'border-eixo-tr',
        fundo: 'bg-eixo-tr',
        fundoSuave: 'bg-eixo-tr-soft',
    },
};

export const eixos = [
    {
        id: 'eixo-1',
        numero: '1',
        rotulo: 'Eixo 1',
        titulo: 'Inclusão como direito, acolhimento e pertencimento',
        curto: 'Direito, acolhimento e pertencimento',
        descricao:
            'O que faz uma instituição ser reconhecida como inclusiva — a materialidade do espaço, as políticas que a sustentam, as redes que acompanham percursos e as relações construídas entre estudantes.',
        icon: Accessibility,
        token: 'eixo-1',
    },
    {
        id: 'eixo-2',
        numero: '2',
        rotulo: 'Eixo 2',
        titulo: 'Quem é o estudante ideal?',
        curto: 'Quem é o estudante ideal?',
        descricao:
            'As referências de desempenho, dedicação e excelência que circulam sem estar escritas, e o modo como passam a funcionar como parâmetro de comparação e reconhecimento.',
        icon: Target,
        token: 'eixo-2',
    },
    {
        id: 'eixo-3',
        numero: '3',
        rotulo: 'Eixo 3',
        titulo: 'Entre a diferença e a norma',
        curto: 'Entre a diferença e a norma',
        descricao:
            'Diagnóstico, visibilidade e estigma — e como a categoria “estudante com NEE” se torna enunciável numa rede de discursos e práticas institucionais.',
        icon: Shapes,
        token: 'eixo-3',
    },
    {
        id: 'eixo-4',
        numero: '4',
        rotulo: 'Eixo 4',
        titulo: 'O que conta como sucesso escolar?',
        curto: 'O que conta como sucesso escolar?',
        descricao:
            'Adaptação curricular, certificação e mundo do trabalho: quem define o mínimo de uma formação e quais trajetórias são reconhecidas como legítimas.',
        icon: GraduationCap,
        token: 'eixo-4',
    },
    {
        id: 'transversal',
        numero: 'T',
        rotulo: 'Transversal',
        titulo: 'Docência S/A',
        curto: 'Docência S/A',
        descricao:
            'Tema transversal, articulado especialmente aos eixos 2 e 4: a ampliação das responsabilidades atribuídas à docência e as condições concretas de trabalho que a sustentam.',
        icon: Presentation,
        token: 'eixo-tr',
    },
];

// As classes entram depois da definição para os objetos acima ficarem legíveis.
eixos.forEach((e) => {
    e.classes = CLASSES[e.token];
    e.path = `/eixos/${e.id}`;
});

export function eixoPorId(id) {
    return eixos.find((e) => e.id === id);
}

/** Princípio editorial do material (§1) — usado na Home e no fechamento. */
export const PRINCIPIO_EDITORIAL =
    'Este ambiente não oferece respostas corretas nem prescrições. Os excertos funcionam como disparadores de reflexão, acompanhados por uma contextualização analítica breve e questões abertas.';
