import React, { useState, useEffect } from 'react';

function Cartografias() {
    const [cartografias, setCartografias] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedCartografia, setSelectedCartografia] = useState(null);

    useEffect(() => {
        fetch('/api/v1/cartografias')
            .then(res => res.json())
            .then(data => {
                setCartografias(data);
                setLoading(false);
            })
            .catch(err => {
                console.error('Erro ao carregar cartografias:', err);
                setLoading(false);
            });
    }, []);

    if (loading) {
        return <div className="p-8 text-center">Carregando...</div>;
    }

    return (
        <div className="p-8">
            <h1 className="text-3xl font-bold mb-6 text-stone-800">Cartografias</h1>
            <p className="text-stone-600 mb-8">
                Pequenos textos com análise discursiva das falas. Associação com conceitos como
                subjetivação, governo, norma, discurso, biopolítica.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {cartografias.map(cartografia => (
                    <div
                        key={cartografia.id}
                        className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                        onClick={() => setSelectedCartografia(cartografia)}
                    >
                        <h3 className="text-xl font-semibold mb-3 text-stone-800">
                            {cartografia.titulo}
                        </h3>
                        <p className="text-stone-700 mb-4 line-clamp-3">
                            {cartografia.analise_discursiva}
                        </p>
                        {cartografia.conceitos && cartografia.conceitos.length > 0 && (
                            <div className="flex flex-wrap gap-2">
                                {cartografia.conceitos.map((conceito, idx) => (
                                    <span
                                        key={idx}
                                        className="px-2 py-1 bg-stone-200 text-stone-700 rounded text-xs"
                                    >
                                        {conceito}
                                    </span>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {selectedCartografia && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-start mb-4">
                            <h2 className="text-2xl font-bold text-stone-800">
                                {selectedCartografia.titulo}
                            </h2>
                            <button
                                onClick={() => setSelectedCartografia(null)}
                                className="text-stone-600 hover:text-stone-800"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="prose max-w-none">
                            <p className="text-stone-700 whitespace-pre-line mb-4">
                                {selectedCartografia.analise_discursiva}
                            </p>
                            {selectedCartografia.conceitos && selectedCartografia.conceitos.length > 0 && (
                                <div className="mb-4">
                                    <h4 className="font-semibold mb-2">Conceitos Relacionados:</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedCartografia.conceitos.map((conceito, idx) => (
                                            <span
                                                key={idx}
                                                className="px-3 py-1 bg-stone-200 text-stone-700 rounded"
                                            >
                                                {conceito}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                            {selectedCartografia.narrativa && (
                                <div className="mt-4 p-4 bg-stone-50 rounded">
                                    <h4 className="font-semibold mb-2">Narrativa Relacionada:</h4>
                                    <p className="text-stone-700">{selectedCartografia.narrativa.titulo}</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Cartografias;
