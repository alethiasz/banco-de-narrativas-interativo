import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    // ProtectedRoute guarda a rota de origem — volta para lá após entrar
    const destino = location.state?.from?.pathname || '/dashboard';
    const [data, setData] = useState({ email: '', password: '' });
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setProcessing(true);
        setError('');

        const { error } = await supabase.auth.signInWithPassword({
            email: data.email,
            password: data.password,
        });

        if (error) {
            setError(error.message);
            setProcessing(false);
        } else {
            navigate(destino, { replace: true });
        }
    };

    return (
        <div className="flex-1 flex items-center justify-center p-4">
            <div className="w-full max-w-md bg-white/70 backdrop-blur-xl border border-stone-200/50 p-8 rounded-3xl shadow-2xl shadow-stone-200/50">
                <div className="text-center mb-8">
                    <h2 className="text-3xl font-extrabold text-stone-900 tracking-tight">Bem-vindo de volta</h2>
                    <p className="mt-2 text-stone-500">
                        Não tem uma conta?{' '}
                        <Link to="/register" className="font-semibold text-emerald-600 hover:text-emerald-500 transition-colors">
                            Criar uma conta
                        </Link>
                    </p>
                </div>
                
                <form onSubmit={handleSubmit} className="space-y-5">
                    {error && (
                        <div className="bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-600 px-4 py-3 rounded-xl text-sm" role="alert">
                            {error}
                        </div>
                    )}
                    
                    <div className="space-y-4">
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
                    </div>

                    <div className="pt-2">
                        <Button
                            type="submit"
                            size="lg"
                            className="w-full"
                            isLoading={processing}
                        >
                            Entrar no Painel
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}

export default Login;
