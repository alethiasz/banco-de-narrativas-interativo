import { supabase } from './supabase';

/**
 * Leitura e escrita da tabela `conteudo` (ver supabase/schema.sql).
 * Ler é público; gravar, restaurar e ver o histórico exigem administrador — a
 * RLS barra o resto, e estas funções lançam o erro em vez de engolir.
 */

/** Todas as coleções salvas: `{ chave: { dados, atualizado_em } }`. */
export async function carregarConteudo() {
    const { data, error } = await supabase
        .from('conteudo')
        .select('chave, dados, atualizado_em');
    if (error) throw error;
    return Object.fromEntries(data.map((l) => [l.chave, l]));
}

export async function salvarConteudo(chave, dados) {
    const { data, error } = await supabase
        .from('conteudo')
        .upsert({ chave, dados })
        .select('chave, dados, atualizado_em')
        .single();
    if (error) throw error;
    return data;
}

/** Apaga a versão do banco: o site volta ao padrão do código. Fica no histórico. */
export async function restaurarPadrao(chave) {
    const { error } = await supabase.from('conteudo').delete().eq('chave', chave);
    if (error) throw error;
}

export async function listarVersoes(chave, limite = 20) {
    const { data, error } = await supabase
        .from('conteudo_versoes')
        .select('id, dados, salvo_em, arquivado_em')
        .eq('chave', chave)
        .order('arquivado_em', { ascending: false })
        .limit(limite);
    if (error) throw error;
    return data;
}
