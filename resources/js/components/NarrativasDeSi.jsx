import React, { useState, useEffect } from 'react';

function NarrativasDeSi() {
    const [narrativas, setNarrativas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedNarrativa, setSelectedNarrativa] = useState(null);

    useEffect(() => {
        fetch('/api/v1/narrativas?tipo=de_si')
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
            <h1 className="text-3xl font-bold mb-6 text-stone-800">Narrativas de Si</h1>
            <p className="text-stone-600 mb-8">
                Depoimentos de estudantes com NEE. Vídeos ou áudios com trechos das falas.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {narrativas.map(narrativa => (
                    <div
                        key={narrativa.id}
                        className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm hover:shadow-md transition-shadow"
                    >
                        <h3 className="text-xl font-semibold mb-3 text-stone-800">
                            {narrativa.titulo}
                        </h3>
                        {narrativa.autor && (
                            <p className="text-sm text-stone-600 mb-3">
                                Por: {narrativa.autor}
                            </p>
                        )}
                        <p className="text-stone-700 mb-4 line-clamp-3">
                            {narrativa.conteudo}
                        </p>
                        <div className="flex gap-2">
                            {narrativa.audio_url && (
                                <button
                                    onClick={() => setSelectedNarrativa(narrativa)}
                                    className="px-4 py-2 bg-stone-800 text-white rounded hover:bg-stone-700"
                                >
                                    Ouvir
                                </button>
                            )}
                            <button
                                onClick={() => setSelectedNarrativa(narrativa)}
                                className="px-4 py-2 bg-stone-200 text-stone-800 rounded hover:bg-stone-300"
                            >
                                Ler
                                </button>
                            <button
                                onClick={() => setSelectedNarrativa(narrativa)}
                                className="px-4 py-2 bg-stone-200 text-stone-800 rounded hover:bg-stone-300"
                            >
                                Refletir
                                </button>
                        </div>
                    </div>
                ))}
            </div>

            {selectedNarrativa && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-2xl font-bold text-stone-800">
                                {selectedNarrativa.titulo}
                            </h2>
                            <button
                                onClick={() => setSelectedNarrativa(null)}
                                className="text-stone-600 hover:text-stone-800"
                            >
                                ✕
                            </button>
                        </div>
                        {selectedNarrativa.audio_url && (
                            <audio controls className="w-full mb-4">
                                <source src={selectedNarrativa.audio_url} type="audio/mpeg" />
                            </audio>
                        )}
                        {selectedNarrativa.video_url && (
                            <video controls className="w-full mb-4">
                                <source src={selectedNarrativa.video_url} type="video/mp4" />
                            </video>
                        )}
                        <div className="prose max-w-none">
                            <p className="text-stone-700 whitespace-pre-line">
                                {selectedNarrativa.conteudo}
                            </p>
                            {selectedNarrativa.frase_destaque && (
                                <blockquote className="border-l-4 border-stone-400 pl-4 my-4 italic text-stone-600">
                                    {selectedNarrativa.frase_destaque}
                                </blockquote>
                            )}
                            {selectedNarrativa.analise_critica && (
                                <div className="mt-4 p-4 bg-stone-50 rounded">
                                    <h4 className="font-semibold mb-2">Análise Crítica</h4>
                                    <p className="text-stone-700">{selectedNarrativa.analise_critica}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default NarrativasDeSi;
