import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Input } from '../components/ui/Input';
import { Field } from '../components/ui/Field';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ErrorState';
import { useTituloDaPagina } from '../lib/titulo';

function Login() {
    useTituloDaPagina('Entrar');
    const navigate = useNavigate();
    const location = useLocation();
    // ProtectedRoute guarda a rota de origem — volta para lá após entrar
    const destino = location.state?.from?.pathname || '/dashboard';

    const [dados, setDados] = useState({ email: '', password: '' });
    const [processando, setProcessando] = useState(false);
    const [erro, setErro] = useState(null);

    const alterar = (e) => {
        const { name, value } = e.target;
        setDados((d) => ({ ...d, [name]: value }));
    };

    const enviar = async (e) => {
        e.preventDefault();
        setProcessando(true);
        setErro(null);

        const { error } = await supabase.auth.signInWithPassword({
            email: dados.email,
            password: dados.password,
        });

        if (error) {
            setErro(error);
            setProcessando(false);
        } else {
            navigate(destino, { replace: true });
        }
    };

    return (
        <div className="mx-auto w-full max-w-lg px-gutter py-section">
            <h1 className="font-display text-2xl font-semibold text-ink">Entrar</h1>
            <p className="mt-2 text-ink-2">
                Ainda não tem conta?{' '}
                <Link to="/register" className="link-type">
                    Criar uma
                </Link>
                .
            </p>

            <form onSubmit={enviar} className="mt-10">
                {erro && (
                    <div className="mb-6">
                        <ErrorState error={erro} />
                    </div>
                )}

                <Field label="E-mail" required>
                    {({ id, required }) => (
                        <Input
                            id={id}
                            name="email"
                            type="email"
                            autoComplete="email"
                            required={required}
                            value={dados.email}
                            onChange={alterar}
                            placeholder="voce@exemplo.br"
                        />
                    )}
                </Field>

                <Field label="Senha" required>
                    {({ id, required }) => (
                        <Input
                            id={id}
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            required={required}
                            value={dados.password}
                            onChange={alterar}
                        />
                    )}
                </Field>

                <Button type="submit" size="lg" className="mt-4 w-full" isLoading={processando}>
                    Entrar
                </Button>
            </form>
        </div>
    );
}

export default Login;
