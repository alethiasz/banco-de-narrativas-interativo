import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { buscarNarrativa } from '../lib/narrativas';
import { NarrativaForm } from '../components/NarrativaForm';
import { PageSpinner } from '../components/ui/Spinner';
import { ErrorState } from '../components/ErrorState';
import { EmptyState } from '../components/EmptyState';
import { useTituloDaPagina } from '../lib/titulo';

function EditarNarrativa() {
    useTituloDaPagina('Editar narrativa');
    const { id } = useParams();
    const [narrativa, setNarrativa] = useState(null);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        let ativo = true;
        buscarNarrativa(id)
            .then((d) => ativo && setNarrativa(d))
            .catch((e) => ativo && setErro(e))
            .finally(() => ativo && setCarregando(false));
        return () => {
            ativo = false;
        };
    }, [id]);

    if (carregando) return <PageSpinner label="Carregando narrativa" />;

    return (
        <div className="mx-auto w-full max-w-3xl px-gutter py-section">
            <Link
                to="/minhas-narrativas"
                className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-[0.14em] text-muted underline-offset-4 hover:text-ink hover:underline"
            >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                Minhas narrativas
            </Link>

            {erro && (
                <div className="mt-8">
                    <ErrorState error={erro} />
                </div>
            )}

            {!erro && !narrativa && (
                <EmptyState
                    className="mt-8"
                    title="Narrativa não encontrada"
                    description="Ela pode ter sido removida, ou você não tem permissão para editá-la."
                />
            )}

            {narrativa && (
                <>
                    <h1 className="mt-8 border-b border-ink pb-6 font-display text-display-s font-semibold text-ink">
                        Editar narrativa
                    </h1>
                    <div className="mt-10">
                        <NarrativaForm narrativa={narrativa} />
                    </div>
                </>
            )}
        </div>
    );
}

export default EditarNarrativa;
