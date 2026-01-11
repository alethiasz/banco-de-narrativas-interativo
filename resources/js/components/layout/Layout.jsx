import React, { useState, useEffect } from 'react';
import { Link, useLocation, Outlet, useNavigate } from 'react-router-dom';

function Layout() {
    const location = useLocation();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Verificar se o usuário está autenticado
        // Isso será verificado pelo backend quando necessário
        setUser(null);
    }, []);

    const handleLogout = async () => {
        try {
            await fetch('/logout', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || '',
                    'Accept': 'application/json',
                },
                credentials: 'same-origin'
            });
            setUser(null);
            navigate('/');
            window.location.reload();
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
        }
    };

    const sections = [
        { path: '/narrativas-de-si', title: 'Narrativas de Si' },
        { path: '/narrativas-sobre-si', title: 'Narrativas Sobre Si' },
        { path: '/cartografias', title: 'Cartografias' },
        { path: '/dispositivos', title: 'Dispositivos' },
        { path: '/materiais', title: 'Materiais' },
        { path: '/envie-sua-voz', title: 'Envie sua Voz' },
    ];

    const getPageTitle = () => {
        if (location.pathname === '/') {
            return 'Experiências em Movimento';
        }
        const section = sections.find(s => s.path === location.pathname);
        return section ? section.title : 'Banco de Narrativas Interativo';
    };

    return (
        <div className="min-h-screen bg-stone-50">
            <header className="bg-white border-b border-stone-200 shadow-sm">
                <div className="container mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <Link
                            to="/"
                            className="text-2xl font-bold text-stone-800 hover:text-stone-600"
                        >
                            {getPageTitle()}
                        </Link>
                        <div className="flex items-center gap-4">
                            <nav className="flex gap-4">
                                {sections.map((section) => (
                                    <Link
                                        key={section.path}
                                        to={section.path}
                                        className={`px-3 py-2 rounded text-sm transition-colors ${
                                            location.pathname === section.path
                                                ? 'bg-stone-800 text-white'
                                                : 'text-stone-600 hover:bg-stone-100'
                                        }`}
                                    >
                                        {section.title}
                                    </Link>
                                ))}
                            </nav>
                            {user ? (
                                <div className="flex items-center gap-2">
                                    <Link
                                        to="/dashboard"
                                        className="px-3 py-2 rounded text-sm text-stone-600 hover:bg-stone-100"
                                    >
                                        Dashboard
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="px-3 py-2 rounded text-sm text-stone-600 hover:bg-stone-100"
                                    >
                                        Sair
                                    </button>
                                </div>
                            ) : (
                                <div className="flex items-center gap-2">
                                    <Link
                                        to="/login"
                                        className="px-3 py-2 rounded text-sm text-stone-600 hover:bg-stone-100"
                                    >
                                        Entrar
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="px-3 py-2 rounded text-sm bg-stone-800 text-white hover:bg-stone-700"
                                    >
                                        Registrar
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </header>
            <main className="container mx-auto py-8">
                <Outlet />
            </main>
        </div>
    );
}

export default Layout;
