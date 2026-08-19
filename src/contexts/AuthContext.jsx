import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { buscarPerfil } from '../lib/perfis';
import { AuthContext } from './auth';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [session, setSession] = useState(null);
    const [perfil, setPerfil] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let ativo = true;

        // O perfil traz o `papel`, que decide o acesso à moderação. Uma falha
        // aqui não pode travar o login: o usuário segue como participante.
        const aplicar = async (session) => {
            if (!ativo) return;
            setSession(session);
            setUser(session?.user ?? null);

            if (session?.user) {
                const p = await buscarPerfil(session.user.id).catch(() => null);
                if (ativo) setPerfil(p);
            } else {
                setPerfil(null);
            }

            if (ativo) setLoading(false);
        };

        supabase.auth.getSession().then(({ data }) => aplicar(data.session));

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (_event, session) => { aplicar(session); }
        );

        return () => {
            ativo = false;
            subscription.unsubscribe();
        };
    }, []);

    const value = {
        session,
        user,
        perfil,
        ehModerador: perfil?.papel === 'moderador',
        signOut: () => supabase.auth.signOut(),
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-stone-50 flex items-center justify-center">
                <Loader2 className="h-8 w-8 text-emerald-600 animate-spin" aria-label="Carregando" />
            </div>
        );
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
