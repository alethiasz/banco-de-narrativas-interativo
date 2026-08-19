import React from 'react';
import { AlertTriangle } from 'lucide-react';

/** Traduz as falhas mais comuns; o resto cai na mensagem original. */
function mensagemLegivel(error) {
    const bruta = error?.message || String(error);

    if (/Failed to fetch|NetworkError|Load failed/i.test(bruta)) {
        return 'Não foi possível falar com o servidor. Verifique sua conexão e tente de novo.';
    }
    if (/JWT|not authenticated|session/i.test(bruta)) {
        return 'Sua sessão expirou. Entre novamente para continuar.';
    }
    if (/row-level security|permission denied/i.test(bruta)) {
        return 'Você não tem permissão para esta ação.';
    }
    return bruta;
}

export const ErrorState = ({ error }) => (
    <div
        className="bg-red-50/80 backdrop-blur-sm border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm flex items-start gap-3"
        role="alert"
    >
        <AlertTriangle className="h-5 w-5 shrink-0 mt-0.5" />
        <div>
            <p className="font-semibold">Algo deu errado</p>
            <p className="text-red-600">{mensagemLegivel(error)}</p>
        </div>
    </div>
);
