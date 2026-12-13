import { OPCOES_DE_ICONE } from './icones';
import { CORES_DE_EIXO } from './eixos';
import { CATEGORIAS_BIBLIOTECA, PATH_DUA } from './dua';
import { SLUGS_RESERVADOS } from './conteudo';

/**
 * O que o painel sabe editar, coleção por coleção.
 *
 * Cada coleção (uma CHAVE da tabela `conteudo`) tem um `raiz`: a descrição dos
 * campos, de onde o editor genérico (src/components/admin/) monta o formulário
 * e a validação. Para o painel editar um campo novo, acrescente-o aqui — o
 * formulário aparece sozinho.
 *
 * Tipos de campo:
 *   texto · textoLongo · numero · booleano · selecao · multiplaEscolha
 *   listaDeTextos · objeto · listaDeObjetos · arquivo · grupo (só um subtítulo)
 *
 * `opcoes` pode ser função de `{ conteudo, rascunho }` — `conteudo` é o que o
 * site mostra agora; `rascunho`, o que está sendo editado nesta tela.
 */

// ---------------------------------------------------------------------------
// Utilidades
// ---------------------------------------------------------------------------

export function novoId(prefixo) {
    return `${prefixo}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
}

export function paraSlug(texto = '') {
    return texto
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60);
}

const PADRAO_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const AJUDA_SLUG = 'Só letras minúsculas sem acento, números e hífens. Ex.: roda-de-conversa.';

/** Lê um valor seguindo o caminho (lista de chaves e índices). */
export function lerEm(obj, caminho) {
    return caminho.reduce((o, k) => (o == null ? undefined : o[k]), obj);
}

/** Devolve uma cópia de `obj` com `valor` no `caminho` — sem mutar nada. */
export function gravarEm(obj, caminho, valor) {
    if (!caminho.length) return valor;
    const [k, ...resto] = caminho;
    const copia = Array.isArray(obj) ? [...obj] : { ...(obj ?? {}) };
    copia[k] = gravarEm(copia[k], resto, valor);
    return copia;
}

/**
 * O editor precisa de uma chave estável por item de lista para mover e
 * remover sem o React confundir os campos. Itens sem `id` ganham `_k`, que
 * nunca vai para o banco.
 */
export function prepararRascunho(valor) {
    if (Array.isArray(valor)) {
        return valor.map((v) => {
            const p = prepararRascunho(v);
            return p && typeof p === 'object' && !Array.isArray(p) && !p.id && !p._k
                ? { ...p, _k: novoId('k') }
                : p;
        });
    }
    if (valor && typeof valor === 'object') {
        return Object.fromEntries(
            Object.entries(valor).map(([k, v]) => [k, prepararRascunho(v)])
        );
    }
    return valor;
}

/** Tira as marcas do editor (`_k`, `_novo`) antes de salvar. */
export function limparParaSalvar(valor) {
    if (Array.isArray(valor)) return valor.map(limparParaSalvar);
    if (valor && typeof valor === 'object') {
        return Object.fromEntries(
            Object.entries(valor)
                .filter(([k]) => k !== '_k' && k !== '_novo')
                .map(([k, v]) => [k, limparParaSalvar(v)])
        );
    }
    return valor;
}

export const chaveDoItem = (item, i) => item?.id ?? item?._k ?? i;

// ---------------------------------------------------------------------------
// Validação
// ---------------------------------------------------------------------------

const vazio = (v) =>
    v == null || (typeof v === 'string' && !v.trim()) || (Array.isArray(v) && !v.length);

/**
 * Percorre o esquema e devolve `[{ caminho, mensagem }]`. `caminho` é a string
 * 'cards.3.titulo', a mesma que o editor usa para pôr o erro embaixo do campo.
 * A mensagem já diz onde está ("Card “Quando a inclusão…”: Título…").
 */
export function validar(campo, valor, ctx, caminho = [], onde = '') {
    const erros = [];
    const aqui = caminho.join('.');
    const prefixo = onde ? `${onde}: ` : '';

    if (campo.tipo === 'grupo') return erros;

    if (campo.obrigatorio && vazio(valor)) {
        erros.push({ caminho: aqui, mensagem: `${prefixo}${campo.rotulo} é obrigatório.` });
        return erros;
    }
    if (campo.padrao && typeof valor === 'string' && valor && !campo.padrao.test(valor)) {
        erros.push({
            caminho: aqui,
            mensagem: `${prefixo}${campo.rotulo} — ${campo.mensagemPadrao}`,
        });
    }

    if (campo.tipo === 'objeto') {
        for (const sub of campo.campos) {
            if (!sub.campo) continue;
            erros.push(
                ...validar(sub, valor?.[sub.campo], ctx, [...caminho, sub.campo], onde)
            );
        }
    }

    if (campo.tipo === 'listaDeObjetos') {
        const lista = Array.isArray(valor) ? valor : [];
        lista.forEach((item, i) => {
            const nome = `${campo.nomeDoItem ?? 'Item'} ${
                campo.rotuloDoItem?.(item, i) ? `“${campo.rotuloDoItem(item, i)}”` : i + 1
            }`;
            const campos = camposDoItem(campo, item);
            for (const sub of campos) {
                if (!sub.campo) continue;
                erros.push(
                    ...validar(sub, item?.[sub.campo], ctx, [...caminho, i, sub.campo], nome)
                );
            }
        });
        // Regras que olham a lista inteira (endereço repetido, por exemplo).
        for (const e of campo.validarLista?.(lista, ctx) ?? []) {
            erros.push({
                caminho: [...caminho, e.indice, e.campo].join('.'),
                mensagem: e.mensagem,
            });
        }
    }

    return erros;
}

/** Campos de um item — fixos, ou os da variante escolhida (blocos). */
export function camposDoItem(campo, item) {
    if (campo.variantes) return campo.variantes[item?.tipo]?.campos ?? [];
    return campo.campos;
}

function unicos(lista, chave, rotulo, nomeDoItem) {
    const vistos = new Map();
    const erros = [];
    lista.forEach((item, indice) => {
        const v = item?.[chave];
        if (!v) return;
        if (vistos.has(v)) {
            erros.push({
                indice,
                campo: chave,
                mensagem: `${nomeDoItem} ${indice + 1}: ${rotulo} “${v}” já está em uso no item ${vistos.get(v) + 1}.`,
            });
        } else {
            vistos.set(v, indice);
        }
    });
    return erros;
}

// ---------------------------------------------------------------------------
// Campos reaproveitados
// ---------------------------------------------------------------------------

const AVISO_ETICO =
    'Transcreva a fala literalmente — não reescreva. O código de anonimização (ex.: GF-D01/P1) fica visível. Não inclua nome real, curso, disciplina ou qualquer detalhe que identifique a pessoa.';

const publicado = (rotulo = 'Publicado no site') => ({
    campo: 'ativo',
    rotulo,
    tipo: 'booleano',
    ajuda: 'Desmarcado, sai do site sem ser apagado.',
});

const opcoesDeEixo = ({ conteudo }) =>
    conteudo.todosEixos.map((e) => ({ valor: e.id, rotulo: `${e.rotulo} — ${e.titulo}` }));

const opcoesDeCard = ({ rascunho, conteudo }) => {
    const lista = Array.isArray(rascunho) && rascunho[0]?.excertos ? rascunho : conteudo.cards;
    return lista.map((c) => ({ valor: c.id, rotulo: `${c.id} — ${c.titulo}` }));
};

// ---------------------------------------------------------------------------
// Blocos de uma aba
// ---------------------------------------------------------------------------

export const VARIANTES_DE_BLOCO = {
    titulo: {
        rotulo: 'Subtítulo',
        novo: () => ({ tipo: 'titulo', texto: '' }),
        resumo: (b) => b.texto,
        campos: [{ campo: 'texto', rotulo: 'Subtítulo', tipo: 'texto', obrigatorio: true }],
    },
    paragrafo: {
        rotulo: 'Parágrafo',
        novo: () => ({ tipo: 'paragrafo', texto: '' }),
        resumo: (b) => b.texto,
        campos: [
            {
                campo: 'texto',
                rotulo: 'Texto',
                tipo: 'textoLongo',
                obrigatorio: true,
                ajuda: 'Uma linha em branco vira quebra de linha no site.',
            },
        ],
    },
    lista: {
        rotulo: 'Lista',
        novo: () => ({ tipo: 'lista', itens: [''], numerada: false }),
        resumo: (b) => (b.itens ?? []).filter(Boolean).join(' · '),
        campos: [
            { campo: 'itens', rotulo: 'Itens', tipo: 'listaDeTextos', obrigatorio: true, nomeDoItem: 'Item' },
            { campo: 'numerada', rotulo: 'Numerar os itens (1, 2, 3…)', tipo: 'booleano' },
        ],
    },
    citacao: {
        rotulo: 'Citação',
        novo: () => ({ tipo: 'citacao', texto: '', fonte: '' }),
        resumo: (b) => b.texto,
        campos: [
            { campo: 'texto', rotulo: 'Trecho citado', tipo: 'textoLongo', obrigatorio: true, ajuda: AVISO_ETICO },
            { campo: 'fonte', rotulo: 'Fonte', tipo: 'texto', ajuda: 'Quem disse ou de onde vem. Ex.: Estudante GF-E01/P16.' },
        ],
    },
    imagem: {
        rotulo: 'Imagem',
        novo: () => ({ tipo: 'imagem', url: '', alt: '', legenda: '' }),
        resumo: (b) => b.alt,
        campos: [
            { campo: 'url', rotulo: 'Imagem', tipo: 'arquivo', aceitar: 'image/*', obrigatorio: true },
            {
                campo: 'alt',
                rotulo: 'Descrição da imagem (texto alternativo)',
                tipo: 'texto',
                obrigatorio: true,
                ajuda: 'O que a imagem mostra, para quem não enxerga. Ex.: “Estudantes em roda de conversa na biblioteca do campus”.',
            },
            { campo: 'legenda', rotulo: 'Legenda', tipo: 'texto', ajuda: 'Opcional. Aparece embaixo da imagem para todos.' },
        ],
    },
    arquivo: {
        rotulo: 'Arquivo para baixar',
        novo: () => ({ tipo: 'arquivo', url: '', rotulo: '', descricao: '' }),
        resumo: (b) => b.rotulo,
        campos: [
            { campo: 'url', rotulo: 'Arquivo', tipo: 'arquivo', obrigatorio: true },
            {
                campo: 'rotulo',
                rotulo: 'Texto do link',
                tipo: 'texto',
                obrigatorio: true,
                ajuda: 'Diga o que é o arquivo. Ex.: “Baixar o roteiro da oficina”. O tipo (PDF, Word…) aparece sozinho.',
            },
            { campo: 'descricao', rotulo: 'Descrição', tipo: 'textoLongo', linhas: 2 },
        ],
    },
    link: {
        rotulo: 'Link',
        novo: () => ({ tipo: 'link', url: '', rotulo: '' }),
        resumo: (b) => b.rotulo,
        campos: [
            {
                campo: 'url',
                rotulo: 'Endereço',
                tipo: 'texto',
                obrigatorio: true,
                padrao: /^(\/|https?:\/\/)/,
                mensagemPadrao: 'comece com / (página deste site) ou com https://.',
                ajuda: 'Página deste site: comece com /, ex.: /dua. Outro site: o endereço completo, com https://.',
            },
            {
                campo: 'rotulo',
                rotulo: 'Texto do link',
                tipo: 'texto',
                obrigatorio: true,
                ajuda: 'Diga para onde o link leva. Evite “clique aqui”.',
            },
        ],
    },
};

// ---------------------------------------------------------------------------
// As coleções
// ---------------------------------------------------------------------------

const textos = {
    chave: 'textos',
    titulo: 'Textos gerais',
    descricao: 'Nome do site, cabeçalho, rodapé e os textos da página inicial.',
    verNoSite: '/',
    raiz: {
        tipo: 'objeto',
        campos: [
            { tipo: 'grupo', rotulo: 'Cabeçalho e rodapé' },
            { campo: 'nomeDoSite', rotulo: 'Nome do site', tipo: 'texto', obrigatorio: true },
            { campo: 'linhaDoMasthead', rotulo: 'Linha acima do nome', tipo: 'texto' },
            { campo: 'rodape', rotulo: 'Rodapé', tipo: 'textoLongo', linhas: 3 },
            { tipo: 'grupo', rotulo: 'Página inicial' },
            { campo: 'homeRotulo', rotulo: 'Linha acima do título', tipo: 'texto' },
            { campo: 'homeTitulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
            { campo: 'homeSubtitulo', rotulo: 'Subtítulo', tipo: 'textoLongo', linhas: 2 },
            { campo: 'principioEditorial', rotulo: 'Princípio editorial (em destaque)', tipo: 'textoLongo', linhas: 3 },
            { campo: 'homeFechamentoTexto', rotulo: 'Texto da faixa escura', tipo: 'textoLongo' },
            { campo: 'homeFechamentoPergunta', rotulo: 'Pergunta da faixa escura', tipo: 'textoLongo', linhas: 2 },
            { campo: 'homeAcervoTexto', rotulo: 'Convite para enviar narrativas', tipo: 'textoLongo', linhas: 3 },
            { tipo: 'grupo', rotulo: 'Cards' },
            {
                campo: 'fonteComumDosCards',
                rotulo: 'Fonte comum (rodapé de todo card)',
                tipo: 'textoLongo',
                linhas: 2,
            },
        ],
    },
};

const eixos = {
    chave: 'eixos',
    titulo: 'Eixos',
    descricao: 'Os eixos do ambiente de formação: nome, descrição, ícone e cor. Cada eixo é uma página e um item do menu.',
    verNoSite: '/',
    raiz: {
        tipo: 'listaDeObjetos',
        nomeDoItem: 'Eixo',
        rotuloDoItem: (e) => [e.rotulo, e.titulo].filter(Boolean).join(' — '),
        avisoAoRemover:
            'Os cards deste eixo deixam de aparecer no site (continuam salvos em “Cards”). Para só esconder o eixo, desmarque “Publicado”.',
        novoItem: () => ({
            id: novoId('eixo'),
            _novo: true,
            rotulo: 'Novo eixo',
            titulo: '',
            curto: '',
            descricao: '',
            icone: 'Shapes',
            cor: 'eixo-tr',
            ativo: false,
        }),
        campos: [
            { campo: 'rotulo', rotulo: 'Etiqueta', tipo: 'texto', obrigatorio: true, ajuda: 'Curta, acima do título. Ex.: Eixo 5, Transversal.' },
            { campo: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
            { campo: 'curto', rotulo: 'Nome no menu', tipo: 'texto', obrigatorio: true, ajuda: 'Versão curta do título, para a linha de navegação.' },
            { campo: 'descricao', rotulo: 'Descrição', tipo: 'textoLongo', linhas: 3 },
            { campo: 'icone', rotulo: 'Ícone', tipo: 'selecao', opcoes: OPCOES_DE_ICONE },
            {
                campo: 'cor',
                rotulo: 'Cor',
                tipo: 'selecao',
                opcoes: CORES_DE_EIXO,
                ajuda: 'A cor aparece sempre junto do nome e do ícone, nunca sozinha.',
            },
            publicado(),
        ],
    },
};

const cards = {
    chave: 'cards',
    titulo: 'Cards',
    descricao: 'Os cards de cada eixo: excertos dos grupos focais, análise, questões e referências.',
    verNoSite: '/busca',
    aviso: AVISO_ETICO,
    raiz: {
        tipo: 'listaDeObjetos',
        nomeDoItem: 'Card',
        rotuloDoItem: (c) => [c.id, c.titulo].filter(Boolean).join(' — '),
        filtro: { campo: 'eixo', rotulo: 'Mostrar cards do eixo', opcoes: opcoesDeEixo },
        novoItem: () => ({
            id: '',
            _novo: true,
            eixo: '',
            ordem: 99,
            ativo: false,
            slug: '',
            titulo: '',
            tema: '',
            tags: [],
            icone: 'Shapes',
            iconeRotulo: '',
            teaser: '',
            excertos: [],
            paraPensar: '',
            questoes: [],
            emMovimento: '',
            referencias: '',
            fonte: '',
            relacionados: [],
        }),
        validarLista: (lista) => [
            ...unicos(lista, 'id', 'o código', 'Card'),
            ...unicos(lista, 'slug', 'o endereço', 'Card'),
        ],
        campos: [
            {
                campo: 'id',
                rotulo: 'Código do card',
                tipo: 'texto',
                obrigatorio: true,
                somenteLeituraSeSalvo: true,
                ajuda: 'Ex.: E1-C04. Não muda depois de criado: percursos e cards relacionados apontam para ele.',
            },
            { campo: 'eixo', rotulo: 'Eixo', tipo: 'selecao', opcoes: opcoesDeEixo, obrigatorio: true },
            { campo: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
            {
                campo: 'slug',
                rotulo: 'Endereço do card',
                tipo: 'texto',
                obrigatorio: true,
                padrao: PADRAO_SLUG,
                mensagemPadrao: AJUDA_SLUG,
                gerarDe: 'titulo',
                ajuda: `Vai no fim do link do eixo, depois de #. ${AJUDA_SLUG}`,
            },
            { campo: 'ordem', rotulo: 'Posição no eixo', tipo: 'numero', ajuda: '1 aparece primeiro.' },
            { campo: 'tema', rotulo: 'Tema', tipo: 'texto' },
            { campo: 'teaser', rotulo: 'Chamada', tipo: 'textoLongo', linhas: 3, ajuda: 'Aparece com o card fechado.' },
            { campo: 'destaque', rotulo: 'Frase em destaque', tipo: 'texto', ajuda: 'Opcional. Trecho literal de um dos excertos.' },
            { campo: 'icone', rotulo: 'Ícone', tipo: 'selecao', opcoes: OPCOES_DE_ICONE },
            { campo: 'iconeRotulo', rotulo: 'O que o ícone representa', tipo: 'texto' },
            {
                campo: 'excertos',
                rotulo: 'Excertos (vozes)',
                tipo: 'listaDeObjetos',
                nomeDoItem: 'Excerto',
                rotuloDoItem: (e) => e.codigo,
                ajuda: AVISO_ETICO,
                novoItem: () => ({ papel: '', codigo: '', texto: '' }),
                campos: [
                    { campo: 'papel', rotulo: 'Quem fala', tipo: 'texto', ajuda: 'Ex.: Docente, Estudante, Equipe NAPNE.' },
                    { campo: 'codigo', rotulo: 'Código de anonimização', tipo: 'texto', ajuda: 'Ex.: GF-D01/P1.' },
                    { campo: 'texto', rotulo: 'Fala (literal)', tipo: 'textoLongo', obrigatorio: true },
                ],
            },
            { campo: 'conceitual', rotulo: 'Card conceitual (sem excertos)', tipo: 'booleano' },
            { campo: 'notaDeCard', rotulo: 'Nota do card conceitual', tipo: 'textoLongo', linhas: 2 },
            { campo: 'paraPensar', rotulo: 'Para pensar (análise)', tipo: 'textoLongo', linhas: 6 },
            { campo: 'questoes', rotulo: 'Questões para discussão', tipo: 'listaDeTextos', nomeDoItem: 'Questão' },
            { campo: 'emMovimento', rotulo: 'Em movimento (onde usar)', tipo: 'textoLongo', linhas: 2 },
            { campo: 'referencias', rotulo: 'Referências', tipo: 'textoLongo', linhas: 2 },
            { campo: 'fonte', rotulo: 'Fonte na dissertação', tipo: 'texto', ajuda: 'Ex.: Cap. 4, Quadro 11.' },
            { campo: 'avisoEditorial', rotulo: 'Aviso editorial', tipo: 'textoLongo', linhas: 2, ajuda: 'Opcional. Aparece em destaque no card aberto.' },
            { campo: 'tags', rotulo: 'Temas (tags) para a busca', tipo: 'listaDeTextos', curto: true, nomeDoItem: 'Tag' },
            { campo: 'relacionados', rotulo: 'Cards relacionados', tipo: 'multiplaEscolha', opcoes: opcoesDeCard },
            {
                campo: 'eixosRelacionados',
                rotulo: 'Também aparece nos eixos',
                tipo: 'multiplaEscolha',
                opcoes: opcoesDeEixo,
                ajuda: 'Para cards transversais: o card aparece como relacionado nesses eixos, sem duplicar.',
            },
            publicado(),
        ],
    },
};

const dua = {
    chave: 'dua',
    titulo: 'Aba “Narrativas e DUA”',
    descricao: 'Apresentação, percursos formativos, biblioteca e congresso da aba de formação docente.',
    verNoSite: PATH_DUA,
    aviso:
        'O DUA não é receita nem fundamento original da pesquisa: as aproximações são posteriores à investigação. Nenhuma resposta-modelo nas perguntas.',
    raiz: {
        tipo: 'objeto',
        campos: [
            publicado('Aba publicada no site'),
            { campo: 'rotuloMenu', rotulo: 'Nome no menu', tipo: 'texto', obrigatorio: true },
            { campo: 'titulo', rotulo: 'Título da página', tipo: 'texto', obrigatorio: true },
            { campo: 'rotuloSuperior', rotulo: 'Linha acima do título', tipo: 'texto' },
            { campo: 'principio', rotulo: 'Princípio orientador (em destaque)', tipo: 'textoLongo', linhas: 3 },
            { tipo: 'grupo', rotulo: 'Apresentação' },
            {
                campo: 'apresentacao',
                rotulo: 'Apresentação',
                tipo: 'objeto',
                campos: [
                    { campo: 'titulo', rotulo: 'Título', tipo: 'texto' },
                    { campo: 'pergunta', rotulo: 'Pergunta de abertura', tipo: 'textoLongo', linhas: 2 },
                    { campo: 'paragrafos', rotulo: 'Parágrafos', tipo: 'listaDeTextos', nomeDoItem: 'Parágrafo' },
                    { campo: 'fechamento', rotulo: 'Fechamento', tipo: 'textoLongo', linhas: 2 },
                ],
            },
            { tipo: 'grupo', rotulo: 'Percursos formativos' },
            { campo: 'introPercursos', rotulo: 'Introdução dos percursos', tipo: 'textoLongo', linhas: 3 },
            { campo: 'fonteExcertos', rotulo: 'Fonte dos excertos', tipo: 'texto', ajuda: 'Vai no fim da linha de crédito de cada excerto.' },
            {
                campo: 'percursos',
                rotulo: 'Percursos',
                tipo: 'listaDeObjetos',
                nomeDoItem: 'Percurso',
                rotuloDoItem: (p) => p.titulo,
                validarLista: (lista) => unicos(lista, 'slug', 'o endereço', 'Percurso'),
                novoItem: () => ({
                    _novo: true,
                    slug: '',
                    eixo: '',
                    origem: { cardId: '' },
                    titulo: '',
                    validado: false,
                    excerto: { papel: '', codigo: '', quadro: '', pagina: '', texto: '' },
                    leitura: [],
                    dialogo: [],
                    perguntas: [],
                    atividade: { titulo: '', descricao: '', produto: '' },
                    aprofundar: '',
                }),
                campos: [
                    { campo: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
                    {
                        campo: 'slug',
                        rotulo: 'Endereço',
                        tipo: 'texto',
                        obrigatorio: true,
                        padrao: PADRAO_SLUG,
                        mensagemPadrao: AJUDA_SLUG,
                        gerarDe: 'titulo',
                        somenteLeituraSeSalvo: true,
                        ajuda: `O percurso fica em ${PATH_DUA}/percursos/endereço. ${AJUDA_SLUG}`,
                    },
                    { campo: 'eixo', rotulo: 'Eixo', tipo: 'selecao', opcoes: opcoesDeEixo, obrigatorio: true },
                    {
                        campo: 'validado',
                        rotulo: 'Excerto aprovado pela coordenação',
                        tipo: 'booleano',
                        ajuda: 'Enquanto desmarcado, o site mostra “Em conferência editorial” no lugar do excerto e dos créditos.',
                    },
                    {
                        campo: 'origem',
                        rotulo: 'Card de origem',
                        tipo: 'objeto',
                        campos: [
                            {
                                campo: 'cardId',
                                rotulo: 'Card com o mesmo excerto',
                                tipo: 'selecao',
                                vazio: 'Nenhum — o excerto não está nos cards',
                                opcoes: ({ conteudo }) =>
                                    conteudo.cards.map((c) => ({ valor: c.id, rotulo: `${c.id} — ${c.titulo}` })),
                                ajuda: 'Só escolha se o card tem exatamente este excerto (mesmo código). O card ganha um link para o percurso embaixo dele.',
                            },
                        ],
                    },
                    {
                        campo: 'excerto',
                        rotulo: 'Excerto',
                        tipo: 'objeto',
                        campos: [
                            { campo: 'papel', rotulo: 'Quem fala', tipo: 'texto' },
                            { campo: 'codigo', rotulo: 'Código de anonimização', tipo: 'texto' },
                            { campo: 'quadro', rotulo: 'Quadro', tipo: 'texto', ajuda: 'Ex.: Quadro 11.' },
                            { campo: 'pagina', rotulo: 'Página', tipo: 'texto', ajuda: 'Ex.: p. 97.' },
                            { campo: 'texto', rotulo: 'Fala (literal)', tipo: 'textoLongo', ajuda: AVISO_ETICO },
                        ],
                    },
                    { campo: 'leitura', rotulo: 'Leitura problematizadora', tipo: 'listaDeTextos', nomeDoItem: 'Parágrafo' },
                    { campo: 'dialogo', rotulo: 'Diálogo com o DUA', tipo: 'listaDeTextos', nomeDoItem: 'Parágrafo' },
                    { campo: 'perguntas', rotulo: 'Perguntas', tipo: 'listaDeTextos', nomeDoItem: 'Pergunta' },
                    {
                        campo: 'atividade',
                        rotulo: 'Atividade',
                        tipo: 'objeto',
                        campos: [
                            { campo: 'titulo', rotulo: 'Nome da atividade', tipo: 'texto' },
                            { campo: 'descricao', rotulo: 'Como fazer', tipo: 'textoLongo' },
                            { campo: 'produto', rotulo: 'Produto', tipo: 'texto' },
                        ],
                    },
                    { campo: 'aprofundar', rotulo: 'Para aprofundar', tipo: 'textoLongo', linhas: 2 },
                ],
            },
            { tipo: 'grupo', rotulo: 'Fundamentos e biblioteca' },
            { campo: 'introFundamentos', rotulo: 'Introdução', tipo: 'textoLongo', linhas: 3 },
            {
                campo: 'dissertacao',
                rotulo: 'Dissertação de origem',
                tipo: 'objeto',
                campos: [
                    { campo: 'referencia', rotulo: 'Referência', tipo: 'textoLongo', linhas: 3 },
                    {
                        campo: 'linkTextoIntegral',
                        rotulo: 'Texto integral',
                        tipo: 'arquivo',
                        ajuda: 'Envie o PDF ou cole o link. Vazio, o site mostra “Em breve”.',
                    },
                ],
            },
            {
                campo: 'biblioteca',
                rotulo: 'Biblioteca',
                tipo: 'listaDeObjetos',
                nomeDoItem: 'Referência',
                rotuloDoItem: (b) => b.titulo,
                novoItem: () => ({
                    id: novoId('ref'),
                    _novo: true,
                    categoria: 'dua',
                    titulo: '',
                    referencia: '',
                    resumo: '',
                    uso: '',
                    link: { href: '', rotulo: '', idioma: '' },
                }),
                campos: [
                    {
                        campo: 'categoria',
                        rotulo: 'Categoria',
                        tipo: 'selecao',
                        opcoes: CATEGORIAS_BIBLIOTECA.filter((c) => c.id !== 'todos').map((c) => ({
                            valor: c.id,
                            rotulo: c.rotulo,
                        })),
                    },
                    { campo: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
                    { campo: 'referencia', rotulo: 'Referência completa', tipo: 'textoLongo', linhas: 2 },
                    { campo: 'resumo', rotulo: 'Resumo', tipo: 'textoLongo', linhas: 2 },
                    { campo: 'uso', rotulo: 'Para a formação', tipo: 'textoLongo', linhas: 2 },
                    {
                        campo: 'link',
                        rotulo: 'Link',
                        tipo: 'objeto',
                        campos: [
                            {
                                campo: 'href',
                                rotulo: 'Endereço',
                                tipo: 'arquivo',
                                ajuda: 'Só um link que você abriu e conferiu. Vazio, a referência aparece sem link.',
                            },
                            { campo: 'rotulo', rotulo: 'Texto do link', tipo: 'texto', ajuda: 'Diga o destino. Ex.: “Ler as diretrizes no site do CAST”.' },
                            {
                                campo: 'idioma',
                                rotulo: 'Idioma do destino',
                                tipo: 'selecao',
                                opcoes: [
                                    { valor: '', rotulo: 'Português' },
                                    { valor: 'en', rotulo: 'Inglês' },
                                    { valor: 'es', rotulo: 'Espanhol' },
                                ],
                            },
                        ],
                    },
                ],
            },
            { tipo: 'grupo', rotulo: 'Congresso' },
            {
                campo: 'congresso',
                rotulo: 'Congresso',
                tipo: 'objeto',
                campos: [
                    { campo: 'titulo', rotulo: 'Título', tipo: 'texto' },
                    { campo: 'paragrafos', rotulo: 'Parágrafos', tipo: 'listaDeTextos', nomeDoItem: 'Parágrafo' },
                    {
                        campo: 'materiais',
                        rotulo: 'Materiais',
                        tipo: 'listaDeObjetos',
                        nomeDoItem: 'Material',
                        rotuloDoItem: (m) => m.titulo,
                        novoItem: () => ({ id: novoId('mat'), titulo: '', descricao: '', href: '', rotuloLink: '' }),
                        campos: [
                            { campo: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
                            { campo: 'descricao', rotulo: 'Descrição', tipo: 'texto' },
                            {
                                campo: 'href',
                                rotulo: 'Arquivo ou link',
                                tipo: 'arquivo',
                                ajuda: 'Vazio, o site mostra “Em breve”. Não aponte para um arquivo que ainda não existe.',
                            },
                            { campo: 'rotuloLink', rotulo: 'Texto do link', tipo: 'texto' },
                        ],
                    },
                ],
            },
        ],
    },
};

const secoes = {
    chave: 'secoes',
    titulo: 'Seções do acervo',
    descricao: 'Nome e descrição das seções onde ficam as narrativas enviadas pelo público.',
    verNoSite: '/envie-sua-voz',
    aviso: 'As seções em si são fixas — o banco só aceita narrativas nelas. Aqui muda o nome e a descrição.',
    raiz: {
        tipo: 'listaDeObjetos',
        fixa: true,
        nomeDoItem: 'Seção',
        rotuloDoItem: (s) => `${s.numeral} · ${s.title}`,
        campos: [
            { campo: 'title', rotulo: 'Nome', tipo: 'texto', obrigatorio: true },
            { campo: 'description', rotulo: 'Descrição', tipo: 'textoLongo', linhas: 2 },
        ],
    },
};

const paginas = {
    chave: 'paginas',
    titulo: 'Abas',
    descricao: 'Páginas novas do site, montadas com blocos: subtítulo, parágrafo, lista, citação, imagem, arquivo e link.',
    verNoSite: null,
    raiz: {
        tipo: 'listaDeObjetos',
        nomeDoItem: 'Aba',
        rotuloDoItem: (p) => p.titulo,
        avisoAoRemover: 'A aba some do site quando você salvar. Dá para recuperar pelo histórico.',
        novoItem: () => ({
            id: novoId('aba'),
            _novo: true,
            titulo: '',
            slug: '',
            rotuloMenu: '',
            noMenu: true,
            publicada: false,
            rotuloSuperior: '',
            resumo: '',
            blocos: [],
        }),
        validarLista: (lista) => [
            ...unicos(lista, 'slug', 'o endereço', 'Aba'),
            ...lista.flatMap((p, indice) =>
                p.slug && SLUGS_RESERVADOS.has(p.slug)
                    ? [{ indice, campo: 'slug', mensagem: `Aba ${indice + 1}: o endereço “${p.slug}” já é usado pelo site. Escolha outro.` }]
                    : []
            ),
        ],
        campos: [
            { campo: 'titulo', rotulo: 'Título', tipo: 'texto', obrigatorio: true },
            {
                campo: 'slug',
                rotulo: 'Endereço',
                tipo: 'texto',
                obrigatorio: true,
                padrao: PADRAO_SLUG,
                mensagemPadrao: AJUDA_SLUG,
                gerarDe: 'titulo',
                prefixo: '/',
                ajuda: `A aba fica em /endereço. ${AJUDA_SLUG} Mudar depois quebra links já compartilhados.`,
            },
            { campo: 'publicada', rotulo: 'Publicada no site', tipo: 'booleano', ajuda: 'Desmarcada, ninguém vê a aba — nem pelo endereço.' },
            { campo: 'noMenu', rotulo: 'Mostrar no menu principal', tipo: 'booleano' },
            { campo: 'rotuloMenu', rotulo: 'Nome no menu', tipo: 'texto', ajuda: 'Vazio, usa o título.' },
            { campo: 'rotuloSuperior', rotulo: 'Linha acima do título', tipo: 'texto', ajuda: 'Opcional. Ex.: Formação, Eventos.' },
            { campo: 'resumo', rotulo: 'Resumo', tipo: 'textoLongo', linhas: 2, ajuda: 'Opcional. Aparece logo abaixo do título.' },
            {
                campo: 'blocos',
                rotulo: 'Conteúdo da aba',
                tipo: 'listaDeObjetos',
                nomeDoItem: 'Bloco',
                variantes: VARIANTES_DE_BLOCO,
                rotuloDoItem: (b) => {
                    const v = VARIANTES_DE_BLOCO[b.tipo];
                    const resumo = v?.resumo(b)?.slice(0, 60);
                    return resumo ? `${v.rotulo}: ${resumo}` : v?.rotulo;
                },
            },
        ],
    },
};

export const COLECOES = [textos, eixos, cards, dua, secoes, paginas];

export const colecaoPorChave = (chave) => COLECOES.find((c) => c.chave === chave);
