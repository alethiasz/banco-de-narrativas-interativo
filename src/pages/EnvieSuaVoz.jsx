import React from 'react';
import { Mic } from 'lucide-react';
import { NarrativaForm } from '../components/NarrativaForm';

function EnvieSuaVoz() {
    return (
        <div className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="bg-indigo-50 w-16 h-16 rounded-2xl flex items-center justify-center mb-6">
                <Mic className="h-8 w-8 text-indigo-600" />
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold text-stone-900 tracking-tight mb-4">
                Envie sua Voz
            </h1>
            <p className="text-lg text-stone-600 leading-relaxed mb-10">
                Sua experiência importa. Escreva, grave um áudio, ou os dois — e escolha
                em qual seção do acervo ela se encaixa. Toda narrativa passa por revisão
                antes de ser publicada.
            </p>

            <NarrativaForm />
        </div>
    );
}

export default EnvieSuaVoz;
