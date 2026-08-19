import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

function Register() {
    const navigate = useNavigate();
    const [data, setData] = useState({ name: '', email: '', password: '', password_confirmation: '' });
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setProcessing(true);
        setError('');
        setSuccess('');

        if (data.password !== data.password_confirmation) {
            setError("As senhas não coincidem");
            setProcessing(false);
            return;
        }

        const { data: signUpData, error: authError } = await supabase.auth.signUp({
            email: data.email,
            password: data.password,
            options: {
                data: {
                    name: data.name,
                }
            }
        });

        if (authError) {
            setError(authError.message);
            setProcessing(false);
            return;
        }

        // Com confirmação de e-mail ligada (padrão do Supabase) não vem sessão:
        // o usuário precisa clicar no link antes de conseguir entrar.
        if (signUpData.session) {
            navigate('/dashboard', { replace: true });
            return;
        }

        setSuccess(
            'Conta criada! Enviamos um link de confirmação para o seu e-mail. ' +
            'Confirme o cadastro para poder entrar.'
        );
        setProcessing(false);
    };

    return (
        <div className="flex-1 flex items-center justify-center p-4 py-12">
            <div className="w-full max-w-md bg-white/70 backdrop-blur-xl border border-stone-200/50 p-8 rounded-3xl shadow-2xl shadow-stone-200/50">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Criar Conta</h2>
                    <p className="mt-2 text-stone-500">
                        Já possui cadastro?{' '}
                        <Link to="/login" className="font-semibold text-emerald-600 hover:text-emerald-500 transition-colors">
                            Faça login
                        </Link>
                    </p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                        <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm" role="alert">
                            {error}
                        </div>
                    )}
                    {success && (
                        <div className="bg-emerald-50/80 backdrop-blur-sm border border-emerald-200 text-emerald-600 px-4 py-3 rounded-xl text-sm" role="alert">
                            {success}
                        </div>
                    )}
                    
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">Nome Completo</label>
                            <Input
                                name="name"
                                type="text"
                                required
                                value={data.name}
                                onChange={handleChange}
                                placeholder="Seu nome"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">E-mail</label>
                            <Input
                                name="email"
                                type="email"
                                required
                                value={data.email}
                                onChange={handleChange}
                                placeholder="seu@email.com"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">Senha</label>
                            <Input
                                name="password"
                                type="password"
                                required
                                value={data.password}
                                onChange={handleChange}
                                placeholder="••••••••"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-stone-700 mb-1.5 ml-1">Confirmar Senha</label>
                            <Input
                                name="password_confirmation"
                                type="password"
                                required
                                value={data.password_confirmation}
                                onChange={handleChange}
                                placeholder="••••••••"
                            />
                        </div>
                    </div>

                    <div className="pt-2">
                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            isLoading={processing}
                        >
                            Finalizar Cadastro
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Register;
