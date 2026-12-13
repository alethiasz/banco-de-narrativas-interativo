import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ENDERECO_DO_SITE } from '../lib/endereco';
import { Input } from '../components/ui/Input';
import { Field } from '../components/ui/Field';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ErrorState';
import { useTituloDaPagina } from '../lib/titulo';

function Register() {
    useTituloDaPagina('Criar conta');
    const navigate = useNavigate();
    const [dados, setDados] = useState({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });
    const [processando, setProcessando] = useState(false);
    const [erro, setErro] = useState(null);
    const [erroSenha, setErroSenha] = useState('');
    const [confirmacao, setConfirmacao] = useState('');

    const alterar = (e) => {
        const { name, value } = e.target;
        setDados((d) => ({ ...d, [name]: value }));
        if (name.startsWith('password')) setErroSenha('');
    };

    const enviar = async (e) => {
        e.preventDefault();

        if (dados.password !== dados.password_confirmation) {
            setErroSenha('As duas senhas estão diferentes. Digite a mesma nos dois campos.');
            return;
        }

        setProcessando(true);
        setErro(null);
        setConfirmacao('');

        const { data, error } = await supabase.auth.signUp({
            email: dados.email,
            password: dados.password,
            options: {
                data: { name: dados.name },
                // O link do e-mail de confirmação volta para cá, já com a
                // sessão. Sem isso o Supabase usa o "Site URL" do painel —
                // era assim que a confirmação caía no domínio antigo. O
                // endereço precisa estar em Authentication → URL
                // Configuration → Redirect URLs, senão o Supabase o ignora.
                emailRedirectTo: `${ENDERECO_DO_SITE}/dashboard`,
            },
        });

        if (error) {
            setErro(error);
            setProcessando(false);
            return;
        }

        // Com confirmação de e-mail ligada (padrão do Supabase) não vem sessão:
        // o usuário precisa clicar no link antes de conseguir entrar.
        if (data.session) {
            navigate('/dashboard', { replace: true });
            return;
        }

        setConfirmacao(
            'Conta criada. Enviamos um link de confirmação para o seu e-mail — ' +
                'confirme o cadastro para poder entrar.'
        );
        setProcessando(false);
    };

    return (
        <div className="mx-auto w-full max-w-lg px-gutter py-section">
            <h1 className="font-display text-2xl font-semibold text-ink">Criar conta</h1>
            <p className="mt-2 text-ink-2">
                Já tem cadastro?{' '}
                <Link to="/login" className="link-type">
                    Entrar
                </Link>
                .
            </p>

            <form onSubmit={enviar} className="mt-10">
                {erro && (
                    <div className="mb-6">
                        <ErrorState error={erro} />
                    </div>
                )}

                {confirmacao && (
                    <p
                        className="mb-6 rounded-edge border border-accent bg-accent-soft px-4 py-3 text-sm text-ink"
                        role="status"
                    >
                        <span className="label-caps block text-accent">Conta criada</span>
                        <span className="mt-1 block">{confirmacao}</span>
                    </p>
                )}

                <Field
                    label="Nome"
                    hint="Aparece junto das narrativas que você não marcar como anônimas."
                    required
                >
                    {({ id, describedBy, required }) => (
                        <Input
                            id={id}
                            name="name"
                            type="text"
                            autoComplete="name"
                            aria-describedby={describedBy}
                            required={required}
                            value={dados.name}
                            onChange={alterar}
                        />
                    )}
                </Field>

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

                <Field label="Senha" hint="Ao menos 6 caracteres." required>
                    {({ id, describedBy, required }) => (
                        <Input
                            id={id}
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            aria-describedby={describedBy}
                            minLength={6}
                            required={required}
                            value={dados.password}
                            onChange={alterar}
                        />
                    )}
                </Field>

                <Field label="Repita a senha" error={erroSenha} required>
                    {({ id, describedBy, invalid, required }) => (
                        <Input
                            id={id}
                            name="password_confirmation"
                            type="password"
                            autoComplete="new-password"
                            aria-describedby={describedBy}
                            aria-invalid={invalid || undefined}
                            required={required}
                            value={dados.password_confirmation}
                            onChange={alterar}
                        />
                    )}
                </Field>

                <Button type="submit" size="lg" className="mt-4 w-full" isLoading={processando}>
                    Criar conta
                </Button>
            </form>
        </div>
    );
}

export default Register;
