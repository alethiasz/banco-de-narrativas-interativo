import { supabase } from './supabase';

export const BUCKET = 'narrativas';

/**
 * `tone` é um nome semântico, não uma classe: quem renderiza decide como
 * pintar. Ver o mapa em src/components/ui/Badge.jsx.
 */
export const STATUS = {
    rascunho: { label: 'Rascunho', tone: 'neutro' },
    em_revisao: { label: 'Em revisão', tone: 'espera' },
    publicada: { label: 'Publicada', tone: 'acento' },
    rejeitada: { label: 'Rejeitada', tone: 'alerta' },
};

/** Narrativas publicadas de uma seção — visível para qualquer visitante. */
export async function listarPublicadas(secao) {
    const { data, error } = await supabase
        .from('narrativas')
        .select('id, titulo, conteudo, secao, anonima, autor_nome, audio_path, aviso_gatilho, motivo_gatilho, criado_em')
        .eq('secao', secao)
        .eq('status', 'publicada')
        .order('criado_em', { ascending: false });

    if (error) throw error;
    return data;
}

/**
 * As últimas narrativas publicadas, de qualquer seção — a superfície de
 * descoberta da Home. `audio_path` vem junto para a listagem poder marcar
 * quais têm relato falado sem uma segunda ida ao banco.
 */
export async function listarUltimasPublicadas(limite = 3) {
    const { data, error } = await supabase
        .from('narrativas')
        .select('id, titulo, conteudo, secao, anonima, autor_nome, audio_path, aviso_gatilho, motivo_gatilho, criado_em')
        .eq('status', 'publicada')
        .order('criado_em', { ascending: false })
        .limit(limite);

    if (error) throw error;
    return data;
}

/**
 * Quantas narrativas publicadas há em cada seção, para o índice da Home.
 *
 * Uma query só, trazendo apenas a coluna `secao` — o PostgREST não agrupa, então
 * a contagem é feita aqui. O índice mostra número real ou não mostra número
 * nenhum; nunca um placeholder que pareça dado.
 */
export async function contarPublicadasPorSecao() {
    const { data, error } = await supabase
        .from('narrativas')
        .select('secao')
        .eq('status', 'publicada');

    if (error) throw error;

    return data.reduce((acc, { secao }) => {
        acc[secao] = (acc[secao] ?? 0) + 1;
        return acc;
    }, {});
}

/** Uma narrativa pelo id. RLS decide se o leitor pode vê-la. */
export async function buscarNarrativa(id) {
    const { data, error } = await supabase
        .from('narrativas')
        .select('*')
        .eq('id', id)
        .maybeSingle();

    if (error) throw error;
    return data;
}

/**
 * Narrativas do usuário, em qualquer status.
 * O filtro por `autor_id` é obrigatório: a RLS também concede leitura das
 * narrativas publicadas de terceiros, então sem ele o painel mostraria o acervo
 * inteiro como se fosse do usuário.
 */
export async function listarMinhas(autorId) {
    const { data, error } = await supabase
        .from('narrativas')
        .select('id, titulo, secao, status, anonima, aviso_gatilho, nota_moderacao, criado_em, atualizado_em')
        .eq('autor_id', autorId)
        .order('atualizado_em', { ascending: false });

    if (error) throw error;
    return data;
}

/**
 * Cria uma narrativa.
 * `autor_nome` fica NULL quando anônima — ver comentário em supabase/schema.sql.
 */
/** Motivo só existe com o aviso ligado; vazio vira NULL. */
const gatilho = (avisoGatilho, motivoGatilho) => ({
    aviso_gatilho: Boolean(avisoGatilho),
    motivo_gatilho: avisoGatilho && motivoGatilho?.trim() ? motivoGatilho.trim() : null,
});

export async function criarNarrativa({ autorId, autorNome, secao, titulo, conteudo, anonima, audioPath, status, avisoGatilho, motivoGatilho }) {
    const { data, error } = await supabase
        .from('narrativas')
        .insert({
            autor_id: autorId,
            autor_nome: anonima ? null : autorNome,
            secao,
            titulo,
            conteudo: conteudo || null,
            anonima,
            audio_path: audioPath || null,
            status,
            ...gatilho(avisoGatilho, motivoGatilho),
        })
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function atualizarNarrativa(id, { autorNome, secao, titulo, conteudo, anonima, audioPath, status, avisoGatilho, motivoGatilho }) {
    const patch = {
        secao,
        titulo,
        conteudo: conteudo || null,
        anonima,
        ...gatilho(avisoGatilho, motivoGatilho),
    };
    if (autorNome !== undefined) patch.autor_nome = anonima ? null : autorNome;
    if (audioPath !== undefined) patch.audio_path = audioPath;
    // O autor mexeu na narrativa: a nota da rejeição anterior perdeu a validade.
    if (status !== undefined) {
        patch.status = status;
        patch.nota_moderacao = null;
    }

    const { data, error } = await supabase
        .from('narrativas')
        .update(patch)
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

export async function apagarNarrativa(id) {
    const { error } = await supabase.from('narrativas').delete().eq('id', id);
    if (error) throw error;
}

/** Envia o áudio para `narrativas/<user_id>/<arquivo>` — caminho exigido pela policy de storage. */
export async function enviarAudio(userId, blob) {
    const ext = (blob.type.split('/')[1] || 'webm').split(';')[0];
    const path = `${userId}/${crypto.randomUUID()}.${ext}`;

    const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { contentType: blob.type, upsert: false });

    if (error) throw error;
    return path;
}

/** O bucket é privado: gera uma URL temporária para reprodução. */
export async function urlDoAudio(path, segundos = 3600) {
    if (!path) return null;
    const { data, error } = await supabase.storage
        .from(BUCKET)
        .createSignedUrl(path, segundos);

    if (error) throw error;
    return data.signedUrl;
}

export async function removerAudio(path) {
    if (!path) return;
    await supabase.storage.from(BUCKET).remove([path]);
}

// ---------------------------------------------------------------------------
// Moderação — só funciona para moderador ou administrador; a RLS barra o
// resto, então estas funções falham em vez de vazar dados.
// ---------------------------------------------------------------------------

/** Quantas narrativas há em cada status — os números do painel. */
export async function contarPorStatus() {
    const { data, error } = await supabase.from('narrativas').select('status');
    if (error) throw error;
    const contagem = { rascunho: 0, em_revisao: 0, publicada: 0, rejeitada: 0 };
    for (const { status } of data) contagem[status] = (contagem[status] ?? 0) + 1;
    return contagem;
}

/** Fila de revisão, das mais antigas para as mais novas (quem esperou mais vem antes). */
export async function listarParaModeracao(status = 'em_revisao') {
    const { data, error } = await supabase
        .from('narrativas')
        .select('*')
        .eq('status', status)
        .order('atualizado_em', { ascending: true });

    if (error) throw error;
    return data;
}

export async function moderarNarrativa(id, status, nota = null) {
    const { data, error } = await supabase
        .from('narrativas')
        .update({ status, nota_moderacao: nota })
        .eq('id', id)
        .select()
        .single();

    if (error) throw error;
    return data;
}

/**
 * Remove uma narrativa de vez — o texto e o áudio. Não tem volta: o painel
 * pede confirmação antes. Para só tirar do ar, use `moderarNarrativa` com
 * 'rejeitada'.
 */
export async function removerNarrativa(narrativa) {
    const { error } = await supabase.from('narrativas').delete().eq('id', narrativa.id);
    if (error) throw error;
    // Depois do texto: se o áudio falhar, sobra um arquivo sem dono, não uma
    // narrativa sem áudio.
    await removerAudio(narrativa.audio_path).catch(() => {});
}
