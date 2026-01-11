import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
    const sections = [
        { path: '/narrativas-de-si', title: 'Narrativas de Si', description: 'Depoimentos de estudantes com NEE' },
        { path: '/narrativas-sobre-si', title: 'Narrativas Sobre Si', description: 'Relatos de docentes, colegas e NAPNE' },
        { path: '/cartografias', title: 'Cartografias', description: 'Análises discursivas das falas' },
        { path: '/dispositivos', title: 'Dispositivos', description: 'Leis, Instruções Normativas e Políticas' },
        { path: '/materiais', title: 'Materiais para Compartilhar', description: 'Recursos didáticos produzidos' },
        { path: '/envie-sua-voz', title: 'Envie sua Voz', description: 'Envie sua narrativa' },
    ];

    return (
        <div className="p-8 text-center">
            <h1 className="text-4xl font-bold mb-4 text-stone-800">
                EXPERIÊNCIAS EM MOVIMENTO
            </h1>
            <p className="text-lg text-stone-600 mb-8">
                Banco de Narrativas Interativo
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-4xl mx-auto">
                {sections.map((section) => (
                    <Link
                        key={section.path}
                        to={section.path}
                        className="p-6 bg-stone-50 hover:bg-stone-100 rounded-lg border border-stone-200 transition-colors text-left block"
                    >
                        <h3 className="font-semibold text-stone-800 mb-2">{section.title}</h3>
                        <p className="text-sm text-stone-600">{section.description}</p>
                    </Link>
                ))}
            </div>
        </div>
    );
}

export default Home;
