import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/auth';
import { BookOpen, LogOut, Mic, ShieldCheck } from 'lucide-react';
import { Button } from '../components/ui/Button';

export const MainLayout = () => {
    const { user, ehModerador, signOut } = useAuth();
    const location = useLocation();

    return (
        <div className="min-h-screen bg-stone-50 flex flex-col font-sans selection:bg-emerald-200 selection:text-emerald-900">
            {/* Navbar */}
            <header className="sticky top-0 z-50 w-full border-b border-stone-200/50 bg-white/80 backdrop-blur-md">
                <div className="max-w-7xl mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="bg-emerald-100 p-2 rounded-xl group-hover:bg-emerald-200 transition-colors">
                            <BookOpen className="h-5 w-5 text-emerald-600" />
                        </div>
                        <span className="font-bold text-xl tracking-tight text-stone-800">Banco de Narrativas</span>
                    </Link>

                    <nav className="flex items-center gap-4">
                        {!user ? (
                            <>
                                {location.pathname !== '/login' && (
                                    <Link to="/login" className="text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors">
                                        Entrar
                                    </Link>
                                )}
                                {location.pathname !== '/register' && (
                                    <Link to="/register">
                                        <Button size="sm">Criar Conta</Button>
                                    </Link>
                                )}
                            </>
                        ) : (
                            <>
                                <Link to="/dashboard" className="text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors hidden sm:block">
                                    Painel
                                </Link>
                                <Link to="/minhas-narrativas" className="text-sm font-medium text-stone-600 hover:text-stone-900 transition-colors hidden md:block">
                                    Minhas Narrativas
                                </Link>
                                {ehModerador && (
                                    <Link to="/moderacao" className="text-sm font-medium text-amber-700 hover:text-amber-800 transition-colors hidden md:flex items-center gap-1.5">
                                        <ShieldCheck className="h-4 w-4" />
                                        Moderação
                                    </Link>
                                )}
                                <Link to="/envie-sua-voz" className="hidden sm:block">
                                    <Button size="sm">
                                        <Mic className="h-4 w-4 mr-1.5" />
                                        Enviar
                                    </Button>
                                </Link>
                                <div className="flex items-center gap-2 pl-4 border-l border-stone-200">
                                    <div className="h-8 w-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold uppercase">
                                        {(user?.user_metadata?.name || user?.email || 'U').charAt(0)}
                                    </div>
                                    <button
                                        onClick={signOut}
                                        className="p-2 text-stone-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                        title="Sair"
                                    >
                                        <LogOut className="h-4 w-4" />
                                    </button>
                                </div>
                            </>
                        )}
                    </nav>
                </div>
            </header>

            {/* Main Content (Outlet) */}
            <main className="flex-1 flex flex-col relative">
                {/* Efeito visual de fundo difuso (opcional) */}
                <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none -z-10">
                    <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-emerald-300/20 blur-3xl opacity-50" />
                    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-300/20 blur-3xl opacity-50" />
                </div>
                
                <Outlet />
            </main>

            {/* Footer simples */}
            <footer className="py-6 text-center text-sm text-stone-500 border-t border-stone-200 bg-white">
                <p>&copy; {new Date().getFullYear()} Experiências em Movimento. Todos os direitos reservados.</p>
            </footer>
        </div>
    );
};
