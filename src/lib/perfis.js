import { supabase } from './supabase';

export async function buscarPerfil(id) {
    const { data, error } = await supabase
        .from('perfis')
        .select('id, nome, papel, ativo')
        .eq('id', id)
        .maybeSingle();

    if (error) throw error;
    return data;
}

// ---------------------------------------------------------------------------
// Administração de usuários. As mudanças de papel, bloqueio e exclusão passam
// por funções do banco (supabase/schema.sql) que checam se quem pede é
// administrador e impedem que alguém tire o próprio acesso.
// ---------------------------------------------------------------------------

export const PAPEIS = {
    participante: {
        rotulo: 'Participante',
        descricao: 'Envia e edita as próprias narrativas.',
    },
    moderador: {
        rotulo: 'Moderador',
        descricao: 'Também aprova, rejeita e remove narrativas de qualquer pessoa.',
    },
    administrador: {
        rotulo: 'Administrador',
        descricao:
            'Pode tudo: também gerencia usuários, edita textos, abas e arquivos do site.',
    },
};

/** Todos os perfis, com a contagem de narrativas de cada um. Só administrador. */
export async function listarUsuarios() {
    const [perfis, narrativas] = await Promise.all([
        supabase
            .from('perfis')
            .select('id, nome, email, papel, ativo, criado_em')
            .order('criado_em', { ascending: false }),
        supabase.from('narrativas').select('autor_id'),
    ]);
    if (perfis.error) throw perfis.error;
    if (narrativas.error) throw narrativas.error;

    const porAutor = {};
    for (const { autor_id } of narrativas.data) {
        porAutor[autor_id] = (porAutor[autor_id] ?? 0) + 1;
    }
    return perfis.data.map((p) => ({ ...p, narrativas: porAutor[p.id] ?? 0 }));
}

export async function definirPapel(id, papel) {
    const { error } = await supabase.rpc('admin_definir_papel', {
        alvo: id,
        novo_papel: papel,
    });
    if (error) throw error;
}

export async function definirAtivo(id, ativo) {
    const { error } = await supabase.rpc('admin_definir_ativo', {
        alvo: id,
        novo_ativo: ativo,
    });
    if (error) throw error;
}

/**
 * Exclui a conta e tudo o que a pessoa enviou. Os áudios saem do storage
 * primeiro — depois que a conta some, não há mais como saber quais eram.
 */
export async function excluirUsuario(id) {
    const { data, error } = await supabase
        .from('narrativas')
        .select('audio_path')
        .eq('autor_id', id)
        .not('audio_path', 'is', null);
    if (error) throw error;

    const caminhos = data.map((n) => n.audio_path);
    if (caminhos.length) {
        await supabase.storage.from('narrativas').remove(caminhos);
    }

    const { error: erroRpc } = await supabase.rpc('admin_excluir_usuario', { alvo: id });
    if (erroRpc) throw erroRpc;
}
