import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookText } from 'lucide-react';
import { secaoPorSlug } from '../lib/sections';
import { listarPublicadas } from '../lib/narrativas';
import { Button } from '../components/ui/Button';
import { PageSpinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import NotFound from './NotFound';

const formatarData = (iso) =>
    new Date(iso).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });

const resumir = (texto, limite = 220) => {
    if (!texto) return 'Narrativa em áudio.';
    return texto.length <= limite ? texto : `${texto.slice(0, limite).trimEnd()}…`;
};

/** `slug` vem das rotas geradas em src/App.jsx a partir de src/lib/sections.js. */
function Section({ slug }) {
    const secao = secaoPorSlug(slug);

    const [narrativas, setNarrativas] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState(null);

    useEffect(() => {
        if (!secao) return;
        // Sem setCarregando(true) aqui: cada seção é uma Route distinta, então
        // trocar de seção remonta o componente com o estado inicial.
        let ativo = true;

        listarPublicadas(slug)
            .then((d) => ativo && setNarrativas(d))
            .catch((e) => ativo && setErro(e))
            .finally(() => ativo && setCarregando(false));

        return () => { ativo = false; };
    }, [slug, secao]);

    if (!secao) return <NotFound />;

    const Icon = secao.icon;

    return (
        <div className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className={`${secao.bg} w-16 h-16 rounded-2xl flex items-center justify-center mb-6`}>
                <Icon className={`h-8 w-8 ${secao.color}`} />
            </div>

            <h1 className="text-4xl md:text-5xl font-extrabold text-stone-900 tracking-tight mb-4">
                {secao.title}
            </h1>
            <p className="text-lg text-stone-600 leading-relaxed mb-10">{secao.description}</p>

            {erro && <div className="mb-6"><ErrorState error={erro} /></div>}

            {carregando ? (
                <PageSpinner />
            ) : narrativas.length === 0 && !erro ? (
                <EmptyState
                    icon={BookText}
                    title="Nenhuma narrativa publicada ainda"
                    description="Esta seção do acervo está começando. Sua contribuição pode ser a primeira."
                    action={
                        <Link to="/envie-sua-voz">
                            <Button>Enviar minha narrativa</Button>
                        </Link>
                    }
                />
            ) : (
                <ul className="space-y-4">
                    {narrativas.map((n) => (
                        <li key={n.id}>
                            <Link
                                to={`/narrativa/${n.id}`}
                                className="block bg-white/60 backdrop-blur-md border border-stone-200/60 rounded-2xl p-6 hover:shadow-lg hover:-translate-y-0.5 transition-all duration-300"
                            >
                                <h2 className="text-xl font-bold text-stone-800 mb-2">{n.titulo}</h2>
                                <p className="text-stone-600 leading-relaxed mb-4">
                                    {resumir(n.conteudo)}
                                </p>
                                <p className="text-sm text-stone-400">
                                    {n.anonima || !n.autor_nome ? 'Anônimo' : n.autor_nome}
                                    {' · '}
                                    {formatarData(n.criado_em)}
                                </p>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default Section;
