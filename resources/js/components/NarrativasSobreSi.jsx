import React, { useState, useEffect } from 'react';

function NarrativasSobreSi() {
    const [narrativas, setNarrativas] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/v1/narrativas?tipo=sobre_si')
            .then(res => res.json())
            .then(data => {
                setNarrativas(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Erro ao carregar narrativas:', err);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <div className="p-8 text-center">Carregando...</div>;
    }

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-stone-800">Narrativas Sobre Si</h1>
            <p className="text-stone-600 mb-8">
                Relatos de docentes, colegas, NAPNE. Frases que expressam discursos sobre inclusão.
            </p>

            <div className="space-y-6">
                {narrativas.map(narrativa => (
                    <div
                        key={narrativa.id}
                        className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm"
                    >
                        <div className="flex items-start justify-between mb-3">
                            <h3 className="text-xl font-semibold text-stone-800">
                                {narrativa.titulo}
                            </h3>
                            {narrativa.tipo_autor && (
                                <span className="px-3 py-1 bg-stone-200 text-stone-700 rounded text-sm">
                                    {narrativa.tipo_autor}
                                </span>
                            )}
                        </div>
                        {narrativa.autor && (
                            <p className="text-sm text-stone-600 mb-3">
                                Por: {narrativa.autor}
                            </p>
                        )}
                        <p className="text-stone-700 mb-4">{narrativa.conteudo}</p>
                        {narrativa.frase_destaque && (
                            <div className="p-4 bg-yellow-50 border-l-4 border-yellow-400 mb-4">
                                <p className="font-semibold text-stone-800 mb-2">Frase em Destaque:</p>
                                <p className="text-stone-700 italic">"{narrativa.frase_destaque}"</p>
                            </div>
                        )}
                        {narrativa.analise_critica && (
                            <div className="p-4 bg-blue-50 border-l-4 border-blue-400">
                                <p className="font-semibold text-stone-800 mb-2">Análise Crítica:</p>
                                <p className="text-stone-700">{narrativa.analise_critica}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

export default NarrativasSobreSi;
