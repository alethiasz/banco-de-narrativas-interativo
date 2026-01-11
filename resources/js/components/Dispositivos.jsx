import React, { useState, useEffect } from 'react';

function Dispositivos() {
    const [dispositivos, setDispositivos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        const url = filter === 'all' 
            ? '/api/v1/dispositivos'
            : `/api/v1/dispositivos?tipo=${filter}`;
        
        fetch(url)
            .then(res => res.json())
            .then(data => {
                setDispositivos(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Erro ao carregar dispositivos:', err);
                setLoading(false);
            });
    }, [filter]);

    if (loading) {
        return <div className="p-8 text-center">Carregando...</div>;
    }

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-stone-800">Dispositivos</h1>
            <p className="text-stone-600 mb-8">
                Leis, Instruções Normativas, Políticas Institucionais. Trechos comentados, em linguagem acessível.
            </p>

            <div className="mb-6 flex gap-2">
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
                <button
                    onClick={() => setFilter('lei')}
                    className={`px-4 py-2 rounded ${
                        filter === 'lei'
                            ? 'bg-stone-800 text-white'
                            : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                    }`}
                >
                    Leis
                </button>
                <button
                    onClick={() => setFilter('instrucao_normativa')}
                    className={`px-4 py-2 rounded ${
                        filter === 'instrucao_normativa'
                            ? 'bg-stone-800 text-white'
                            : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                    }`}
                >
                    Instruções Normativas
                </button>
                <button
                    onClick={() => setFilter('politica_institucional')}
                    className={`px-4 py-2 rounded ${
                        filter === 'politica_institucional'
                            ? 'bg-stone-800 text-white'
                            : 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                    }`}
                >
                    Políticas Institucionais
                </button>
            </div>

            <div className="space-y-6">
                {dispositivos.map(dispositivo => (
                    <div
                        key={dispositivo.id}
                        className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm"
                    >
                        <div className="flex items-start justify-between mb-3">
                            <div>
                                <h3 className="text-xl font-semibold text-stone-800">
                                    {dispositivo.titulo}
                                </h3>
                                {dispositivo.numero && (
                                    <p className="text-sm text-stone-600">
                                        {dispositivo.numero}
                                        {dispositivo.data && ` - ${new Date(dispositivo.data).toLocaleDateString('pt-BR')}`}
                                    </p>
                                )}
                            </div>
                            <span className="px-3 py-1 bg-stone-200 text-stone-700 rounded text-sm">
                                {dispositivo.tipo.replace('_', ' ')}
                            </span>
                        </div>
                        <div className="prose max-w-none">
                            <p className="text-stone-700 mb-4 whitespace-pre-line">
                                {dispositivo.conteudo}
                            </p>
                            {dispositivo.comentario && (
                                <div className="p-4 bg-blue-50 border-l-4 border-blue-400 mb-4">
                                    <p className="font-semibold text-stone-800 mb-2">Comentário:</p>
                                    <p className="text-stone-700">{dispositivo.comentario}</p>
                                </div>
                            )}
                            {dispositivo.linguagem_acessivel && (
                                <div className="p-4 bg-green-50 border-l-4 border-green-400">
                                    <p className="font-semibold text-stone-800 mb-2">Em Linguagem Acessível:</p>
                                    <p className="text-stone-700">{dispositivo.linguagem_acessivel}</p>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Dispositivos;
