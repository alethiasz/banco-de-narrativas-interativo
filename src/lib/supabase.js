import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

/**
 * Por que não lançar um erro aqui: um throw no carregamento do módulo impede o
 * React de montar, e o usuário vê uma tela branca com a explicação escondida no
 * console. Em vez disso o main.jsx checa esta flag e mostra a tela de setup.
 */
export const configuracaoOk =
    Boolean(supabaseUrl && supabaseAnonKey) && /^https?:\/\//.test(supabaseUrl);

export const problemaDeConfiguracao = !supabaseUrl || !supabaseAnonKey
    ? 'faltando'
    : !/^https?:\/\//.test(supabaseUrl)
        ? 'url-invalida'
        : null;

export const urlConfigurada = supabaseUrl;

export const supabase = configuracaoOk
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
