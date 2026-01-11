import React, { useState } from 'react';

function EnvieSuaVoz() {
    const [formData, setFormData] = useState({
        tipo: 'de_si',
        titulo: '',
        conteudo: '',
        autor: '',
        tipo_autor: '',
        audio_url: '',
        video_url: '',
        frase_destaque: '',
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const response = await fetch('/api/v1/narrativas', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.content || ''
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setSubmitted(true);
                setFormData({
                    tipo: 'de_si',
                    titulo: '',
                    conteudo: '',
                    autor: '',
                    tipo_autor: '',
                    audio_url: '',
                    video_url: '',
                    frase_destaque: '',
                });
            } else {
                alert('Erro ao enviar narrativa. Tente novamente.');
            }
        } catch (error) {
            console.error('Erro:', error);
            alert('Erro ao enviar narrativa. Tente novamente.');
        } finally {
            setSubmitting(false);
        }
    };

    if (submitted) {
        return (
            <div className="p-8 text-center">
                <div className="bg-green-50 border border-green-200 rounded-lg p-6 max-w-md mx-auto">
                    <h2 className="text-2xl font-bold text-green-800 mb-4">
                        Narrativa Enviada!
                    </h2>
                    <p className="text-green-700 mb-4">
                        Sua narrativa foi enviada com sucesso e será analisada pela equipe.
                    </p>
                    <button
                        onClick={() => setSubmitted(false)}
                        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                    >
                        Enviar Outra Narrativa
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="p-8 max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-6 text-stone-800">Envie sua Voz</h1>
            <p className="text-stone-600 mb-8">
                Espaço para que outros estudantes/servidores enviem suas narrativas (com curadoria).
                Formulário seguro e simples.
            </p>

            <form onSubmit={handleSubmit} className="bg-white p-6 rounded-lg border border-stone-200 shadow-sm">
                <div className="mb-4">
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                        Tipo de Narrativa
                    </label>
                    <select
                        name="tipo"
                        value={formData.tipo}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-stone-500"
                        required
                    >
                        <option value="de_si">Narrativa de Si</option>
                        <option value="sobre_si">Narrativa Sobre Si</option>
                    </select>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                        Título *
                    </label>
                    <input
                        type="text"
                        name="titulo"
                        value={formData.titulo}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-stone-500"
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                        Conteúdo *
                    </label>
                    <textarea
                        name="conteudo"
                        value={formData.conteudo}
                        onChange={handleChange}
                        rows="6"
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-stone-500"
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                        Autor
                    </label>
                    <input
                        type="text"
                        name="autor"
                        value={formData.autor}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-stone-500"
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                        Tipo de Autor
                    </label>
                    <select
                        name="tipo_autor"
                        value={formData.tipo_autor}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-stone-500"
                    >
                        <option value="">Selecione...</option>
                        <option value="estudante">Estudante</option>
                        <option value="docente">Docente</option>
                        <option value="colega">Colega</option>
                        <option value="napne">NAPNE</option>
                    </select>
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                        URL do Áudio (opcional)
                    </label>
                    <input
                        type="url"
                        name="audio_url"
                        value={formData.audio_url}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-stone-500"
                    />
                </div>

                <div className="mb-4">
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                        URL do Vídeo (opcional)
                    </label>
                    <input
                        type="url"
                        name="video_url"
                        value={formData.video_url}
                        onChange={handleChange}
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-stone-500"
                    />
                </div>

                <div className="mb-6">
                    <label className="block text-sm font-medium text-stone-700 mb-2">
                        Frase em Destaque (opcional)
                    </label>
                    <textarea
                        name="frase_destaque"
                        value={formData.frase_destaque}
                        onChange={handleChange}
                        rows="2"
                        className="w-full px-3 py-2 border border-stone-300 rounded-md focus:outline-none focus:ring-2 focus:ring-stone-500"
                    />
                </div>

                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full px-4 py-2 bg-stone-800 text-white rounded hover:bg-stone-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {submitting ? 'Enviando...' : 'Enviar Narrativa'}
                </button>
            </form>
        </div>
    );
}

export default EnvieSuaVoz;
