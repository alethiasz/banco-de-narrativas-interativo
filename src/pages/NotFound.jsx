import React from 'react';
import { Link } from 'react-router-dom';
import { useConteudo } from '../contexts/conteudo';
import { useTituloDaPagina } from '../lib/titulo';

/**
 * 404 · macroestrutura Long Document. Também é a tela que `ProtectedRoute`
 * mostra a quem não é moderador — por isso nada aqui revela que a rota existe.
 */
function NotFound() {
    const { eixos } = useConteudo();
    useTituloDaPagina('Página não encontrada');
    return (
        <div className="mx-auto w-full max-w-3xl px-gutter py-section">
            <p className="label-caps text-muted">Erro 404</p>
            <h1 className="mt-2 font-display text-display-s font-semibold text-ink">
                Esta página não existe
            </h1>
            <p className="measure mt-4 text-md text-ink-2">
                O endereço pode ter mudado, ou o link que trouxe você até aqui estava
                incompleto. O ambiente inteiro cabe na lista abaixo.
            </p>

            <ul className="mt-10 border-t border-ink">
                {eixos.map((eixo) => {
                    const Icon = eixo.icon;
                    return (
                        <li key={eixo.id} className="border-b border-rule-2">
                            <Link
                                to={eixo.path}
                                className="group grid grid-cols-[2rem_1fr] items-baseline gap-x-4 py-4"
                            >
                                <Icon
                                    className={`h-4 w-4 self-center ${eixo.classes.texto}`}
                                    aria-hidden="true"
                                />
                                <span className="font-display text-md text-ink underline-offset-[6px] group-hover:underline">
                                    {eixo.rotulo} · {eixo.curto}
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>

            <p className="mt-8">
                <Link to="/" className="link-type no-wrap-label">
                    Voltar ao índice
                </Link>
            </p>
        </div>
    );
}

export default NotFound;
