import React from 'react';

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

/**
 * Faixa de erro: fio capilar em toda a volta, não tarja grossa de um lado.
 * O rótulo escrito carrega o sinal; a cor apenas reforça.
 */
export const ErrorState = ({ error }) => (
    <div
        className="rounded-edge border border-flag bg-flag-soft px-4 py-3 text-sm"
        role="alert"
    >
        <p className="label-caps text-flag">Erro</p>
        <p className="measure mt-1 text-ink">{mensagemLegivel(error)}</p>
    </div>
);
