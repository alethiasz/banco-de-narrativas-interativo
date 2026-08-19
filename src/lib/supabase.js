import { createClient } from '@supabase/supabase-js';

const urlBruta = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Barra final é inofensiva; tirar evita o cliente montar caminhos com "//".
const supabaseUrl = urlBruta?.trim().replace(/\/+$/, '');

/**
 * Erro clássico: copiar da aba de API o endpoint REST
 * (https://xxx.supabase.co/rest/v1/) em vez da Project URL. O cliente monta os
 * caminhos sozinho, então a base com caminho produz `/rest/v1/auth/v1/signup`
 * e o Supabase responde "Invalid path specified in request URL" — mensagem que
 * não ajuda ninguém a achar a causa.
 */
const temCaminho = Boolean(supabaseUrl) && /^https?:\/\/[^/]+\/.+/.test(supabaseUrl);

export const problemaDeConfiguracao = !supabaseUrl || !supabaseAnonKey
    ? 'faltando'
    : !/^https?:\/\//.test(supabaseUrl)
        ? 'url-invalida'
        : temCaminho
            ? 'url-com-caminho'
            : null;

export const configuracaoOk = problemaDeConfiguracao === null;

export const urlConfigurada = urlBruta;

/** Só a origem: o que a Project URL deveria ser. */
export const urlSugerida = supabaseUrl?.match(/^https?:\/\/[^/]+/)?.[0] ?? '';

export const supabase = configuracaoOk
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null;
