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
        // Conta bloqueada perde os poderes no banco (ver eh_moderador() em
        // supabase/schema.sql); aqui a interface acompanha.
        ehModerador:
            perfil?.ativo !== false &&
            ['moderador', 'administrador'].includes(perfil?.papel),
        ehAdmin: perfil?.ativo !== false && perfil?.papel === 'administrador',
        bloqueado: perfil?.ativo === false,
        signOut: () => supabase.auth.signOut(),
    };

    if (loading) {
        return (
            <div className="flex min-h-dvh items-center justify-center bg-paper">
                <Loader2
                    className="h-6 w-6 animate-spin text-muted"
                    role="status"
                    aria-label="Carregando"
                />
            </div>
        );
    }

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
