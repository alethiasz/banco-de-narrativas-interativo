import { supabase } from './supabase';

/**
 * Arquivos do site — imagens, PDFs e outros materiais enviados pelo painel.
 * Bucket público 'arquivos' (ver supabase/schema.sql): qualquer pessoa abre
 * pelo link; só administrador envia, lista e apaga.
 */
export const BUCKET_ARQUIVOS = 'arquivos';

/** 50 MB — o mesmo limite do bucket. */
export const TAMANHO_MAXIMO = 50 * 1024 * 1024;

/** Nome seguro para URL, preservando a extensão e o nome legível. */
function nomeSeguro(nome) {
    const ponto = nome.lastIndexOf('.');
    const base = ponto > 0 ? nome.slice(0, ponto) : nome;
    const ext = ponto > 0 ? nome.slice(ponto + 1).toLowerCase() : '';
    const limpo = base
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 60) || 'arquivo';
    // O carimbo evita que um envio novo substitua outro de mesmo nome.
    const carimbo = Date.now().toString(36);
    return ext ? `${limpo}-${carimbo}.${ext}` : `${limpo}-${carimbo}`;
}

export function urlPublica(caminho) {
    return supabase.storage.from(BUCKET_ARQUIVOS).getPublicUrl(caminho).data.publicUrl;
}

export async function listarArquivos() {
    const { data, error } = await supabase.storage.from(BUCKET_ARQUIVOS).list('', {
        limit: 1000,
        sortBy: { column: 'created_at', order: 'desc' },
    });
    if (error) throw error;
    return data
        .filter((a) => a.id) // pastas vêm sem id
        .map((a) => ({
            caminho: a.name,
            tamanho: a.metadata?.size ?? 0,
            tipo: a.metadata?.mimetype ?? '',
            criado_em: a.created_at,
            url: urlPublica(a.name),
        }));
}

export async function enviarArquivo(arquivo) {
    if (arquivo.size > TAMANHO_MAXIMO) {
        throw new Error('O arquivo passa de 50 MB, o limite do site.');
    }
    const caminho = nomeSeguro(arquivo.name);
    const { error } = await supabase.storage
        .from(BUCKET_ARQUIVOS)
        .upload(caminho, arquivo, { contentType: arquivo.type || undefined });
    if (error) throw error;
    return { caminho, url: urlPublica(caminho) };
}

export async function apagarArquivo(caminho) {
    const { error } = await supabase.storage.from(BUCKET_ARQUIVOS).remove([caminho]);
    if (error) throw error;
}

export function formatarTamanho(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

/** Tipo legível pelo nome do arquivo — o que o link de download anuncia. */
export function tipoDoArquivo(url = '') {
    const ext = url.split('?')[0].split('.').pop().toLowerCase();
    const tipos = {
        pdf: 'PDF',
        doc: 'Word',
        docx: 'Word',
        odt: 'documento',
        ppt: 'PowerPoint',
        pptx: 'PowerPoint',
        odp: 'apresentação',
        xls: 'planilha',
        xlsx: 'planilha',
        ods: 'planilha',
        csv: 'planilha',
        jpg: 'imagem',
        jpeg: 'imagem',
        png: 'imagem',
        webp: 'imagem',
        gif: 'imagem',
        svg: 'imagem',
        mp3: 'áudio',
        wav: 'áudio',
        ogg: 'áudio',
        m4a: 'áudio',
        mp4: 'vídeo',
        webm: 'vídeo',
        zip: 'ZIP',
        txt: 'texto',
    };
    return tipos[ext] ?? ext.toUpperCase();
}
