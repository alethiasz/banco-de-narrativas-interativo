import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

const AJUDA =
    'Copie `.env.example` para `.env` e preencha VITE_SUPABASE_URL e ' +
    'VITE_SUPABASE_ANON_KEY com as credenciais do seu projeto ' +
    '(Supabase Dashboard → Settings → API). Reinicie o servidor depois de editar o .env.';

if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error(`Supabase não configurado. ${AJUDA}`);
}

if (!/^https?:\/\//.test(supabaseUrl)) {
    throw new Error(
        `VITE_SUPABASE_URL não é uma URL válida (recebido: "${supabaseUrl}"). ${AJUDA}`
    );
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
