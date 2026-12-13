import React from 'react';
import { Link } from 'react-router-dom';
import { Download } from 'lucide-react';
import { LinkExterno } from './LinkExterno';
import { tipoDoArquivo } from '../lib/arquivos';

/**
 * Desenha os blocos de uma aba criada no painel.
 *
 * Cada tipo tem um só jeito de aparecer, no padrão do Long Document
 * (design.md): o administrador escolhe o que dizer, não como pintar. Bloco
 * incompleto (imagem sem endereço, link sem rótulo) simplesmente não aparece.
 * Os títulos são h2 — o h1 é o título da aba.
 */
const Bloco = ({ bloco }) => {
    switch (bloco.tipo) {
        case 'titulo':
            return bloco.texto ? (
                <h2 className="mt-12 font-display text-2xl font-semibold text-ink first:mt-0">
                    {bloco.texto}
                </h2>
            ) : null;

        case 'paragrafo':
            return bloco.texto ? (
                <p className="measure mt-5 whitespace-pre-line text-ink">{bloco.texto}</p>
            ) : null;

        case 'lista': {
            const itens = (bloco.itens ?? []).filter((i) => i?.trim());
            if (!itens.length) return null;
            const Tag = bloco.numerada ? 'ol' : 'ul';
            return (
                <Tag
                    className={
                        bloco.numerada
                            ? 'measure mt-5 grid list-decimal gap-2 pl-6 text-ink marker:font-mono marker:text-muted'
                            : 'measure mt-5 grid list-disc gap-2 pl-6 text-ink marker:text-muted'
                    }
                >
                    {itens.map((item, i) => (
                        <li key={i}>{item}</li>
                    ))}
                </Tag>
            );
        }

        case 'citacao':
            return bloco.texto ? (
                <figure className="m-0 mt-8 border-l-2 border-accent pl-5">
                    <blockquote className="measure text-lg leading-normal text-ink">
                        <p className="whitespace-pre-line">“{bloco.texto}”</p>
                    </blockquote>
                    {bloco.fonte && (
                        <figcaption className="mt-3 font-mono text-xs text-muted">
                            {bloco.fonte}
                        </figcaption>
                    )}
                </figure>
            ) : null;

        case 'imagem':
            // Sem texto alternativo a imagem não entra: o painel exige, e aqui
            // fica a segunda trava.
            return bloco.url && bloco.alt ? (
                <figure className="m-0 mt-8">
                    <img
                        src={bloco.url}
                        alt={bloco.alt}
                        loading="lazy"
                        className="h-auto max-w-full rounded-edge border border-rule"
                    />
                    {bloco.legenda && (
                        <figcaption className="measure mt-2 text-sm text-ink-2">
                            {bloco.legenda}
                        </figcaption>
                    )}
                </figure>
            ) : null;

        case 'arquivo':
            return bloco.url ? (
                <p className="mt-6">
                    <a
                        href={bloco.url}
                        download
                        className="link-type inline-flex items-baseline gap-2"
                    >
                        <Download className="h-4 w-4 shrink-0 self-center" aria-hidden="true" />
                        <span>{bloco.rotulo || 'Baixar arquivo'}</span>
                        <span className="font-mono text-xs text-muted">
                            ({tipoDoArquivo(bloco.url)})
                        </span>
                    </a>
                    {bloco.descricao && (
                        <span className="measure mt-1 block text-sm text-ink-2">
                            {bloco.descricao}
                        </span>
                    )}
                </p>
            ) : null;

        case 'link': {
            if (!bloco.url || !bloco.rotulo) return null;
            const interno = bloco.url.startsWith('/');
            return (
                <p className="mt-6">
                    {interno ? (
                        <Link to={bloco.url} className="link-type">
                            {bloco.rotulo}
                        </Link>
                    ) : (
                        <LinkExterno href={bloco.url}>{bloco.rotulo}</LinkExterno>
                    )}
                </p>
            );
        }

        default:
            return null;
    }
};

export const Blocos = ({ blocos = [] }) => (
    <div>
        {blocos.map((bloco, i) => (
            <Bloco key={bloco.id ?? i} bloco={bloco} />
        ))}
    </div>
);
