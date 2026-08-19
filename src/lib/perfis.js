import { supabase } from './supabase';

export async function buscarPerfil(id) {
    const { data, error } = await supabase
        .from('perfis')
        .select('id, nome, papel')
        .eq('id', id)
        .maybeSingle();

    if (error) throw error;
    return data;
}
