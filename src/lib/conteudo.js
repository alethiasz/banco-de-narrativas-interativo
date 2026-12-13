import { eixosPadrao, classesDaCor } from './eixos';
import { cardsPadrao } from './cards';
import { duaPadrao, MOSTRAR_PENDENTES, PATH_DUA } from './dua';
import { secoesPadrao, slugsDoAcervo } from './sections';
import { textosPadrao } from './textos';
import { iconePorNome } from './icones';

/**
 * Conteúdo do site: o padrão escrito no código, com o que o painel salvou no
 * banco por cima.
 *
 * Cada CHAVE é uma coleção inteira (uma linha da tabela `conteudo`). Se a linha
 * existe, ela substitui o padrão daquela coleção; se não existe — ou se o banco
 * estiver fora do ar — vale o padrão, e o site nunca fica vazio.
 *
 * Os dados são JSON puro (ícone e cor por nome). `montarConteudo` acrescenta os
 * derivados — caminho, classes de cor, componente do ícone — e as consultas
 * (eixoPorId, cardsDoEixo…). Nada disso vai para o banco.
 */
export const PADRAO = {
    textos: textosPadrao,
    eixos: eixosPadrao,
    cards: cardsPadrao,
    dua: duaPadrao,
    secoes: secoesPadrao,
    paginas: [],
};

export const CHAVES = Object.keys(PADRAO);

/**
 * Endereços que uma aba nova não pode usar: já são rotas do site. Uma aba
 * criada no painel vira `/<slug>`, então o slug não pode bater com nenhum.
 */
export const SLUGS_RESERVADOS = new Set([
    'admin',
    'busca',
    'dashboard',
    'dua',
    'eixos',
    'envie-sua-voz',
    'login',
    'minhas-narrativas',
    'moderacao',
    'narrativa',
    'register',
    'api',
    'assets',
    ...slugsDoAcervo,
]);

const lista = (v) => (Array.isArray(v) ? v : []);
const texto = (v) => (typeof v === 'string' ? v : '');

function montarEixo(e) {
    return {
        ...e,
        path: `/eixos/${e.id}`,
        classes: classesDaCor(e.cor),
        icon: iconePorNome(e.icone),
    };
}

function montarCard(c) {
    return {
        ...c,
        tags: lista(c.tags),
        excertos: lista(c.excertos),
        questoes: lista(c.questoes),
        relacionados: lista(c.relacionados),
        eixosRelacionados: lista(c.eixosRelacionados),
        icon: iconePorNome(c.icone),
    };
}

function montarDua(bruto) {
    const dua = { ...duaPadrao, ...bruto };
    const percursos = lista(dua.percursos).map((p, i) => {
        const excerto = { ...p.excerto };
        const partes = [excerto.papel, excerto.codigo].filter(Boolean).join(' ');
        const local = [excerto.quadro, excerto.pagina].filter(Boolean).join(', ');
        excerto.fonte = [partes, local].filter(Boolean).join(' · ') +
            (dua.fonteExcertos ? ` — ${dua.fonteExcertos}` : '');
        return {
            ...p,
            numero: i + 1,
            path: `${PATH_DUA}/percursos/${p.slug}`,
            excerto,
            leitura: lista(p.leitura),
            dialogo: lista(p.dialogo),
            perguntas: lista(p.perguntas),
            atividade: p.atividade ?? {},
        };
    });
    return {
        ...dua,
        apresentacao: { ...duaPadrao.apresentacao, ...dua.apresentacao },
        biblioteca: lista(dua.biblioteca),
        congresso: { ...duaPadrao.congresso, ...dua.congresso },
        dissertacao: { ...duaPadrao.dissertacao, ...dua.dissertacao },
        percursos,
    };
}

/**
 * Junta padrão + banco e devolve tudo o que as páginas consomem.
 * `doBanco` é `{ chave: dados }` só com as coleções salvas pelo painel.
 */
export function montarConteudo(doBanco = {}) {
    const bruto = { ...PADRAO, ...doBanco };

    // Textos: campo vazio no painel volta ao padrão, em vez de sumir da tela.
    const textos = { ...textosPadrao };
    for (const [k, v] of Object.entries(bruto.textos ?? {})) {
        if (texto(v).trim()) textos[k] = v;
    }

    const todosEixos = lista(bruto.eixos).map(montarEixo);
    const eixos = todosEixos.filter((e) => e.ativo !== false);
    const eixoPorId = (id) => eixos.find((e) => e.id === id);

    const cards = lista(bruto.cards)
        .map(montarCard)
        .filter((c) => c.ativo !== false && eixoPorId(c.eixo));
    const cardPorId = (id) => cards.find((c) => c.id === id);
    const cardsDoEixo = (eixoId) =>
        cards
            .filter((c) => c.eixo === eixoId)
            .sort((a, b) => (a.ordem ?? 0) - (b.ordem ?? 0));
    const relacionadosAoEixo = (eixoId) =>
        cards.filter((c) => c.eixosRelacionados.includes(eixoId));
    const todasAsTags = [...new Set(cards.flatMap((c) => c.tags))].sort((a, b) =>
        a.localeCompare(b, 'pt-BR')
    );

    /**
     * Busca por palavra-chave (§7: "navegar por eixo, tema/tag e busca").
     * Cobre título, teaser, tema, tags, análise, questões e o texto dos
     * excertos — quem procura por uma frase que leu precisa achar o card.
     */
    const buscarCards = (termo, { eixo, tag } = {}) => {
        const alvo = termo.trim().toLowerCase();
        return cards.filter((c) => {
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
    };

    const duaMontada = montarDua(bruto.dua);
    // Percurso de eixo despublicado sai junto, e a numeração se refaz.
    const dua = {
        ...duaMontada,
        percursos: duaMontada.percursos
            .filter((p) => eixoPorId(p.eixo))
            .map((p, i) => ({ ...p, numero: i + 1 })),
    };
    const percursoPorSlug = (slug) => dua.percursos.find((p) => p.slug === slug);
    // O link do card só aparece sob o excerto que é o mesmo do percurso.
    const percursoDoExcerto = (cardId, codigo) =>
        dua.ativo !== false
            ? dua.percursos.find(
                  (p) => p.origem?.cardId === cardId && p.excerto.codigo === codigo
              )
            : undefined;

    // Seções: o painel só edita nome e descrição; o conjunto vem do código.
    const editadas = lista(bruto.secoes);
    const secoes = secoesPadrao.map((s) => ({
        ...s,
        ...editadas.find((e) => e.path === s.path),
        path: s.path,
        acervo: s.acervo,
    }));
    const secoesDoAcervo = secoes.filter((s) => s.acervo);
    const secaoPorSlug = (slug) => secoesDoAcervo.find((s) => s.path === `/${slug}`);

    const paginas = lista(bruto.paginas)
        .filter((p) => p.publicada !== false && p.slug && !SLUGS_RESERVADOS.has(p.slug))
        .map((p) => ({ ...p, path: `/${p.slug}`, blocos: lista(p.blocos) }));
    const paginaPorSlug = (slug) => paginas.find((p) => p.slug === slug);

    // Linha de navegação do masthead, na ordem: eixos, DUA, abas criadas.
    const menu = [
        ...eixos.map((e) => ({ to: e.path, rotulo: e.curto || e.titulo })),
        ...(dua.ativo !== false ? [{ to: PATH_DUA, rotulo: dua.rotuloMenu || dua.titulo }] : []),
        ...paginas
            .filter((p) => p.noMenu !== false)
            .map((p) => ({ to: p.path, rotulo: p.rotuloMenu || p.titulo })),
    ];

    return {
        textos,
        eixos,
        todosEixos,
        eixoPorId,
        cards,
        cardPorId,
        cardsDoEixo,
        relacionadosAoEixo,
        todasAsTags,
        buscarCards,
        dua,
        percursoPorSlug,
        percursoDoExcerto,
        excertoVisivel: (p) => Boolean(p.validado) || MOSTRAR_PENDENTES,
        secoes,
        secoesDoAcervo,
        secaoPorSlug,
        paginas,
        paginaPorSlug,
        menu,
    };
}
