import React from 'react';
import { NarrativaForm } from '../components/NarrativaForm';
import { useTituloDaPagina } from '../lib/titulo';

function EnvieSuaVoz() {
    useTituloDaPagina('Envie sua voz');
    return (
        <div className="mx-auto w-full max-w-3xl px-gutter py-section">
            <header className="border-b border-ink pb-6">
                <h1 className="font-display text-display-s font-semibold text-ink">
                    Envie sua voz
                </h1>
                <p className="measure mt-3 text-md text-ink-2">
                    Escreva o relato, grave em áudio, ou as duas coisas. Escolha em qual
                    seção do acervo ele entra. Toda narrativa passa por revisão antes de
                    ser publicada, e você pode publicar sem assinar o nome.
                </p>
            </header>

            <div className="mt-10">
                <NarrativaForm />
            </div>
        </div>
    );
}

export default EnvieSuaVoz;
