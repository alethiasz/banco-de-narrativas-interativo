import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { PATH_DUA } from '../lib/dua';
import { useConteudo } from '../contexts/conteudo';
import { useTituloDaPagina } from '../lib/titulo';
import { MarcaDoEixo } from '../components/MarcaDoEixo';
import { DiarioDeReflexao } from '../components/DiarioDeReflexao';
import { Badge } from '../components/ui/Badge';
import { cn } from '../lib/utils';
import NotFound from './NotFound';

/** Bloco do percurso: título em versalete, conteúdo abaixo — como no card. */
const Bloco = ({ id, titulo, children, className }) => (
    <section aria-labelledby={id} className={cn('mt-12', className)}>
        <h2 id={id} className="label-caps text-muted">
            {titulo}
        </h2>
        <div className="mt-3">{children}</div>
    </section>
);

/**
 * Excerto do percurso (guia §4): `<blockquote>` com o texto literal e a
 * identificação acadêmica FORA da citação, num `<figcaption>`.
 *
 * Enquanto a coordenação não aprovar (`validado: false`), o build de produção
 * não mostra nem o excerto nem os créditos — ver o portão em src/lib/dua.js.
 */
const Excerto = ({ percurso, eixo }) => {
    const { excertoVisivel } = useConteudo();
    if (!excertoVisivel(percurso)) {
        return (
            <p
                className="measure border border-rule bg-paper-2 px-4 py-3 text-sm text-ink"
                role="note"
            >
                <span className="label-caps block text-hold">
                    Em conferência editorial
                </span>
                <span className="mt-1 block">
                    O excerto deste percurso e seus créditos serão publicados depois
                    da aprovação da coordenação do produto educacional.
                </span>
            </p>
        );
    }

    const { excerto } = percurso;
    return (
        <figure className={cn('m-0 border-l-2 pl-5', eixo.classes.borda)}>
            {!percurso.validado && (
                <p className="mb-3">
                    <Badge tone="espera">Em conferência editorial</Badge>
                </p>
            )}
            <blockquote className="measure text-lg leading-normal text-ink">
                <p>“{excerto.texto}”</p>
            </blockquote>
            <figcaption className="mt-3 font-mono text-xs text-muted">
                Fonte do excerto: {excerto.fonte}.
            </figcaption>
        </figure>
    );
};

function Conteudo({ slug }) {
    const { dua, percursoPorSlug, eixoPorId, cardPorId } = useConteudo();
    const percurso = dua.ativo === false ? null : percursoPorSlug(slug);
    useTituloDaPagina(percurso ? `${percurso.titulo} · ${dua.rotuloMenu}` : null);

    if (!percurso) return <NotFound />;

    const { percursos } = dua;

    const eixo = eixoPorId(percurso.eixo);
    const card = percurso.origem ? cardPorId(percurso.origem.cardId) : null;
    const indice = percursos.indexOf(percurso);
    const anterior = percursos[indice - 1];
    const proximo = percursos[indice + 1];

    // O retorno vai ao card do excerto quando ele existe no Banco; senão, ao
    // eixo. O hash abre o card já expandido (ver Eixo.jsx).
    const retorno = card
        ? { to: `${eixo.path}#${card.slug}`, rotulo: `Ler o card “${card.titulo}” no ${eixo.rotulo}` }
        : { to: eixo.path, rotulo: `Ver o ${eixo.rotulo} — ${eixo.titulo}` };

    return (
        <article className="mx-auto w-full max-w-3xl px-gutter py-section">
            <nav aria-label="Você está em" className="text-sm">
                <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-ink-2">
                    <li>
                        <Link to={PATH_DUA} className="link-type">
                            {dua.rotuloMenu}
                        </Link>
                    </li>
                    <li aria-hidden="true">/</li>
                    <li>
                        <Link to={`${PATH_DUA}#percursos`} className="link-type">
                            Percursos formativos
                        </Link>
                    </li>
                </ol>
            </nav>

            <header className="mt-8">
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <MarcaDoEixo eixo={eixo} />
                    <span className="font-mono text-xs text-muted">
                        Percurso {percurso.numero} de {percursos.length}
                    </span>
                </p>
                <h1 className="mt-4 font-display text-display-s font-semibold text-ink">
                    {percurso.titulo}
                </h1>
                <hr className="rule-double mt-8" aria-hidden="true" />
            </header>

            <Bloco id="excerto" titulo="Excerto" className="mt-10">
                <Excerto percurso={percurso} eixo={eixo} />
            </Bloco>

            <Bloco id="leitura" titulo="Leitura problematizadora">
                <div className="measure grid gap-4 text-md leading-relaxed text-ink">
                    {percurso.leitura.map((p, i) => (
                        <p key={i}>{p}</p>
                    ))}
                </div>
            </Bloco>

            <Bloco id="dialogo" titulo="Diálogo com o DUA">
                <div className="measure grid gap-4 text-md leading-relaxed text-ink">
                    {percurso.dialogo.map((p, i) => (
                        <p key={i}>{p}</p>
                    ))}
                </div>
            </Bloco>

            <Bloco id="perguntas" titulo="Perguntas para reflexão">
                <ul className="measure grid gap-3">
                    {percurso.perguntas.map((q, i) => (
                        <li
                            key={i}
                            className="grid grid-cols-[auto_1fr] gap-x-3 text-ink"
                        >
                            <span
                                className={cn('font-mono text-sm', eixo.classes.texto)}
                                aria-hidden="true"
                            >
                                ?
                            </span>
                            <span>{q}</span>
                        </li>
                    ))}
                </ul>
            </Bloco>

            <Bloco id="atividade" titulo="Atividade">
                <h3 className="font-display text-xl font-semibold text-ink">
                    {percurso.atividade.titulo}
                </h3>
                <p className="measure mt-3 text-ink">{percurso.atividade.descricao}</p>
                <p className="measure mt-4 text-sm text-ink-2">
                    <span className="font-medium text-ink">Produto formativo:</span>{' '}
                    {percurso.atividade.produto}
                </p>
            </Bloco>

            <Bloco id="aprofundar" titulo="Para aprofundar">
                <p className="measure text-sm text-ink-2">{percurso.aprofundar}</p>
                <p className="mt-3 text-sm">
                    <Link to={`${PATH_DUA}#fundamentos`} className="link-type">
                        Ver as referências na biblioteca
                    </Link>
                </p>
            </Bloco>

            <Bloco
                id="diario"
                titulo="Diário de reflexão"
                className="border-t border-rule pt-10"
            >
                <p className="measure mb-5 text-sm text-ink-2">
                    Um espaço livre para registrar o que este percurso provocou. Não
                    há resposta esperada.
                </p>
                <DiarioDeReflexao tituloDoPercurso={percurso.titulo} />
            </Bloco>

            <Bloco id="origem" titulo="No eixo original">
                <p className="text-sm">
                    <Link to={retorno.to} className="link-type">
                        {retorno.rotulo}
                    </Link>
                </p>
            </Bloco>

            <nav
                aria-label="Outros percursos"
                className="mt-14 grid gap-4 border-t border-ink pt-6 sm:grid-cols-2"
            >
                {anterior ? (
                    <Link to={anterior.path} className="group block">
                        <span className="label-caps flex items-center gap-1.5 text-muted">
                            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                            Percurso anterior
                        </span>
                        <span className="grow-underline mt-1.5 font-display text-md font-semibold text-ink">
                            {anterior.titulo}
                        </span>
                    </Link>
                ) : (
                    <span />
                )}
                {proximo && (
                    <Link to={proximo.path} className="group block sm:text-right">
                        <span className="label-caps flex items-center gap-1.5 text-muted sm:justify-end">
                            Próximo percurso
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <span className="grow-underline mt-1.5 font-display text-md font-semibold text-ink">
                            {proximo.titulo}
                        </span>
                    </Link>
                )}
            </nav>
        </article>
    );
}

/**
 * Um percurso formativo · macroestrutura Long Document.
 *
 * `key={slug}` remonta a página ao ir de um percurso para o seguinte — o
 * diário de reflexão começa vazio em cada um, em vez de carregar o texto do
 * anterior.
 */
function PercursoDua() {
    const { slug } = useParams();
    return <Conteudo key={slug} slug={slug} />;
}

export default PercursoDua;
