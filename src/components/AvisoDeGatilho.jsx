import React, { useId, useState } from 'react';
import { TriangleAlert } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

/** Frase do aviso: o motivo escrito por quem enviou, ou uma genérica. */
const textoDoAviso = (motivo) =>
    motivo
        ? `Quem enviou avisou que o relato fala de: ${motivo}.`
        : 'Quem enviou avisou que o relato pode ser difícil de ler ou ouvir.';

/** Etiqueta curta para listas — texto escrito, a cor só reforça. */
export const EtiquetaDeGatilho = ({ className }) => (
    <Badge tone="espera" className={className}>
        Aviso de gatilho
    </Badge>
);

/**
 * Narrativa com aviso de gatilho: o aviso vem primeiro e o relato (texto e
 * áudio) só aparece quando a pessoa escolhe ler. O mesmo botão esconde de
 * novo, então o foco nunca se perde. Sem aviso, `children` aparece direto.
 */
export const RelatoComAviso = ({ aviso, motivo, children }) => {
    const [aberto, setAberto] = useState(false);
    const id = useId();

    if (!aviso) return children;

    return (
        <>
            <div
                className="measure mt-8 rounded-edge border border-hold bg-paper-2 px-4 py-4"
                role="note"
                aria-labelledby={`${id}-titulo`}
            >
                <p
                    id={`${id}-titulo`}
                    className="label-caps flex items-center gap-2 text-hold"
                >
                    <TriangleAlert className="h-4 w-4" aria-hidden="true" />
                    Aviso de gatilho
                </p>
                <p className="mt-2 text-sm text-ink">{textoDoAviso(motivo)}</p>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-4"
                    aria-expanded={aberto}
                    aria-controls={`${id}-relato`}
                    onClick={() => setAberto(!aberto)}
                >
                    {aberto ? 'Esconder a narrativa' : 'Ler a narrativa'}
                </Button>
            </div>
            <div id={`${id}-relato`} hidden={!aberto}>
                {aberto && children}
            </div>
        </>
    );
};

/** Texto do aviso para listas e para a moderação. */
export const ResumoDoAviso = ({ motivo, className }) => (
    <p className={className}>{textoDoAviso(motivo)}</p>
);
