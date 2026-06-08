import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/Button';
import { BookText, Users, Map, FileText, Share2, Mic } from 'lucide-react';

function Home() {
    const sections = [
        { path: '/narrativas-de-si', title: 'Narrativas de Si', description: 'Depoimentos íntimos e pessoais de estudantes com NEE.', icon: BookText, color: 'text-emerald-600', bg: 'bg-emerald-50', border: 'group-hover:border-emerald-300' },
        { path: '/narrativas-sobre-si', title: 'Narrativas Sobre Si', description: 'Relatos de docentes, colegas e equipe NAPNE.', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50', border: 'group-hover:border-blue-300' },
        { path: '/cartografias', title: 'Cartografias', description: 'Mapeamentos e análises discursivas detalhadas das falas.', icon: Map, color: 'text-amber-600', bg: 'bg-amber-50', border: 'group-hover:border-amber-300' },
        { path: '/dispositivos', title: 'Dispositivos', description: 'Leis, Instruções Normativas e Políticas de Inclusão.', icon: FileText, color: 'text-purple-600', bg: 'bg-purple-50', border: 'group-hover:border-purple-300' },
        { path: '/materiais', title: 'Materiais Didáticos', description: 'Recursos inclusivos e adaptados para compartilhamento.', icon: Share2, color: 'text-rose-600', bg: 'bg-rose-50', border: 'group-hover:border-rose-300' },
        { path: '/envie-sua-voz', title: 'Envie sua Voz', description: 'Contribua com sua própria narrativa para o banco.', icon: Mic, color: 'text-indigo-600', bg: 'bg-indigo-50', border: 'group-hover:border-indigo-300' },
    ];

    return (
        <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-24">
            
            {/* Hero Section */}
            <div className="text-center max-w-3xl mx-auto mb-16 animate-in fade-in slide-in-from-bottom-8 duration-700">
                <h1 className="text-4xl md:text-6xl font-extrabold text-stone-900 tracking-tight mb-6">
                    Experiências em <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-blue-600">Movimento</span>
                </h1>
                <p className="text-xl text-stone-600 leading-relaxed mb-8">
                    Um Banco de Narrativas Interativo dedicado à inclusão, escuta ativa e compartilhamento de vivências no ambiente educacional.
                </p>
                <div className="flex items-center justify-center gap-4">
                    <Link to="/register">
                        <Button size="lg" className="shadow-lg shadow-emerald-500/20">
                            Participar Agora
                        </Button>
                    </Link>
                    <Link to="/materiais">
                        <Button variant="outline" size="lg">
                            Explorar Acervo
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Grid de Categorias */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 relative z-10">
                {sections.map((section, index) => {
                    const Icon = section.icon;
                    return (
                        <Link
                            key={section.path}
                            to={section.path}
                            className={`group relative p-8 bg-white/60 backdrop-blur-md rounded-2xl border border-stone-200/60 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ${section.border} overflow-hidden`}
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            {/* Efeito de brilho de fundo no Hover */}
                            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/0 opacity-0 group-hover:opacity-100 transition-opacity" />
                            
                            <div className={`${section.bg} w-14 h-14 rounded-xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110 duration-300`}>
                                <Icon className={`h-7 w-7 ${section.color}`} />
                            </div>
                            <h3 className="text-xl font-bold text-stone-800 mb-3">{section.title}</h3>
                            <p className="text-stone-600 leading-relaxed">{section.description}</p>
                        </Link>
                    )
                })}
            </div>
            
        </div>
    );
}

export default Home;
