import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { buscarNarrativa } from '../lib/narrativas';
import { NarrativaForm } from '../components/NarrativaForm';
import { PageSpinner } from '../components/ui/Spinner';
import { ErrorState } from '../components/ErrorState';
import { EmptyState } from '../components/EmptyState';

function EditarNarrativa() {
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
        return () => { ativo = false; };
    }, [id]);

    if (carregando) return <PageSpinner />;

    return (
        <div className="flex-1 w-full max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <Link
                to="/minhas-narrativas"
                className="inline-flex items-center gap-2 text-sm text-stone-500 hover:text-stone-800 transition-colors mb-6"
            >
                <ArrowLeft className="h-4 w-4" />
                Minhas narrativas
            </Link>

            {erro && <ErrorState error={erro} />}

            {!erro && !narrativa && (
                <EmptyState
                    title="Narrativa não encontrada"
                    description="Ela pode ter sido removida, ou você não tem permissão para editá-la."
                />
            )}

            {narrativa && (
                <>
                    <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight mb-8">
                        Editar narrativa
                    </h1>
                    <NarrativaForm narrativa={narrativa} />
                </>
            )}
        </div>
    );
}

export default EditarNarrativa;
