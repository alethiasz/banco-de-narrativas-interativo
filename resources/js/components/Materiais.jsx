import React, { useState, useEffect } from 'react';

function Materiais() {
    const [materiais, setMateriais] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const url = filter === 'all' 
            ? '/api/v1/materials'
            : `/api/v1/materials?tipo=${filter}`;
        
        fetch(url)
            .then(res => res.json())
            .then(data => {
                setMateriais(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Erro ao carregar materiais:', err);
                setLoading(false);
            });
    }, [filter]);

    if (loading) {
        return <div className="p-8 text-center">Carregando...</div>;
    }

    const tipoLabels = {
        cartilha: 'Cartilha',
        podcast: 'Podcast',
        card_educativo: 'Card Educativo',
        glossario: 'Glossário',
        sugestao_pratica: 'Sugestão de Prática',
    };

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-stone-800">Materiais para Compartilhar</h1>
            <p className="text-stone-600 mb-8">
                Recursos didáticos produzidos a partir das narrativas: cartilhas, podcasts, cards educativos,
                glossário acessível, sugestões de práticas pedagógicas.
            </p>

            <div className="mb-6 flex flex-wrap gap-2">
                <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded ${
                        filter === 'all'
                            ? 'bg-stone-800 text-white'
                            : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                    }`}
                >
                    Todos
                </button>
                {Object.keys(tipoLabels).map(tipo => (
                    <button
                        key={tipo}
                        onClick={() => setFilter(tipo)}
                        className={`px-4 py-2 rounded ${
                            filter === tipo
                                ? 'bg-stone-800 text-white'
                                : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                        }`}
                    >
                        {tipoLabels[tipo]}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {materiais.map(material => (
                    <div
                        key={material.id}
                        className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm hover:shadow-md transition-shadow"
                    >
                        <div className="mb-3">
                            <span className="px-3 py-1 bg-stone-200 text-stone-700 rounded text-xs">
                                {tipoLabels[material.tipo] || material.tipo}
                            </span>
                        </div>
                        <h3 className="text-xl font-semibold mb-3 text-stone-800">
                            {material.titulo}
                        </h3>
                        <p className="text-stone-700 mb-4 line-clamp-3">
                            {material.descricao}
                        </p>
                        <div className="flex gap-2">
                            {material.arquivo_url && (
                                <a
                                    href={material.arquivo_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2 bg-stone-800 text-white rounded hover:bg-stone-700 text-sm"
                                >
                                    Baixar
                                </a>
                            )}
                            {material.audio_url && (
                                <a
                                    href={material.audio_url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-4 py-2 bg-stone-200 text-stone-800 rounded hover:bg-stone-300 text-sm"
                                >
                                    Ouvir
                                </a>
                            )}
                        </div>
                        {material.tags && material.tags.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-2">
                                {material.tags.map((tag, idx) => (
                                    <span
                                        key={idx}
                                        className="px-2 py-1 bg-stone-100 text-stone-600 rounded text-xs"
                                    >
                                        #{tag}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Materiais;
