import {
    Accessibility,
    BookOpen,
    Building2,
    ClipboardList,
    Compass,
    Eye,
    FileText,
    GraduationCap,
    HeartHandshake,
    Layers,
    Library,
    Lightbulb,
    Map,
    Megaphone,
    MessageCircle,
    Mic,
    Network,
    Presentation,
    Puzzle,
    Scale,
    Shapes,
    Sprout,
    Target,
    UserRound,
    Users,
} from 'lucide-react';

/**
 * Ícones que o painel deixa escolher. O conteúdo salva só o NOME (texto), e
 * isto traduz para o componente na hora de desenhar — assim eixos e cards
 * cabem num JSON no banco.
 *
 * Para oferecer um ícone novo: importe do lucide-react e acrescente aqui.
 * Nome desconhecido cai em `Shapes`, nunca quebra a página.
 */
export const ICONES = {
    Accessibility: { componente: Accessibility, rotulo: 'Acessibilidade' },
    BookOpen: { componente: BookOpen, rotulo: 'Livro aberto' },
    Building2: { componente: Building2, rotulo: 'Instituição' },
    ClipboardList: { componente: ClipboardList, rotulo: 'Lista de tarefas' },
    Compass: { componente: Compass, rotulo: 'Bússola' },
    Eye: { componente: Eye, rotulo: 'Olho' },
    FileText: { componente: FileText, rotulo: 'Documento' },
    GraduationCap: { componente: GraduationCap, rotulo: 'Formatura' },
    HeartHandshake: { componente: HeartHandshake, rotulo: 'Cuidado' },
    Layers: { componente: Layers, rotulo: 'Camadas' },
    Library: { componente: Library, rotulo: 'Biblioteca' },
    Lightbulb: { componente: Lightbulb, rotulo: 'Ideia' },
    Map: { componente: Map, rotulo: 'Mapa' },
    Megaphone: { componente: Megaphone, rotulo: 'Megafone' },
    MessageCircle: { componente: MessageCircle, rotulo: 'Conversa' },
    Mic: { componente: Mic, rotulo: 'Microfone' },
    Network: { componente: Network, rotulo: 'Rede' },
    Presentation: { componente: Presentation, rotulo: 'Apresentação' },
    Puzzle: { componente: Puzzle, rotulo: 'Quebra-cabeça' },
    Scale: { componente: Scale, rotulo: 'Balança' },
    Shapes: { componente: Shapes, rotulo: 'Formas' },
    Sprout: { componente: Sprout, rotulo: 'Broto' },
    Target: { componente: Target, rotulo: 'Alvo' },
    UserRound: { componente: UserRound, rotulo: 'Pessoa' },
    Users: { componente: Users, rotulo: 'Grupo' },
};

export function iconePorNome(nome) {
    return (ICONES[nome] ?? ICONES.Shapes).componente;
}

export const OPCOES_DE_ICONE = Object.entries(ICONES)
    .map(([valor, { rotulo }]) => ({ valor, rotulo }))
    .sort((a, b) => a.rotulo.localeCompare(b.rotulo, 'pt-BR'));
