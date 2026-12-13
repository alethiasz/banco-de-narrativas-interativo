import React from 'react';
import { problemaDeConfiguracao, urlConfigurada, urlSugerida } from '../lib/supabase';
import { useTituloDaPagina } from '../lib/titulo';

const Passo = ({ numero, titulo, children }) => (
    <li className="grid grid-cols-[1.5rem_1fr] gap-x-4 border-b border-rule-2 py-6">
        <span className="font-mono text-xs text-muted" aria-hidden="true">
            {numero}
        </span>
        <div>
            <p className="font-display text-md font-semibold text-ink">{titulo}</p>
            <div className="measure mt-2 space-y-3 text-sm text-ink-2">{children}</div>
        </div>
    </li>
);

/** Bloco de código com moldura tipográfica — sem cromo de janela desenhado. */
const Codigo = ({ children }) => (
    <pre className="overflow-x-auto rounded-edge border border-rule bg-paper-2 p-3 font-mono text-xs text-ink">
        <code>{children}</code>
    </pre>
);

const Termo = ({ children }) => (
    <code className="rounded-edge bg-paper-3 px-1 py-0.5 font-mono text-xs text-ink">
        {children}
    </code>
);

/**
 * Mostrada no lugar do app quando falta configuração do Supabase. É a primeira
 * coisa que alguém vê ao clonar o projeto, então explica o caminho inteiro.
 *
 * Fica fora do MainLayout: sem Supabase não há sessão, então não há navbar.
 */
function ConfiguracaoNecessaria() {
    useTituloDaPagina('Configuração necessária');
    const urlInvalida = problemaDeConfiguracao === 'url-invalida';
    const urlComCaminho = problemaDeConfiguracao === 'url-com-caminho';

    return (
        <div className="min-h-dvh bg-paper">
            <div className="mx-auto w-full max-w-2xl px-gutter py-section">
                <p className="label-caps text-muted">Configuração</p>
                <h1 className="mt-2 font-display text-display-s font-semibold text-ink">
                    Falta configurar o Supabase
                </h1>

                {urlComCaminho ? (
                    <div className="mt-6 space-y-4">
                        <p className="measure text-md text-ink-2">
                            A <Termo>VITE_SUPABASE_URL</Termo> tem um caminho a mais.
                            Parece que foi copiado o endpoint da API REST em vez da{' '}
                            <strong className="text-ink">Project URL</strong> — o cliente
                            monta os caminhos sozinho, então a chamada acaba virando algo
                            como <Termo>/rest/v1/auth/v1/signup</Termo>.
                        </p>
                        <dl className="border-y border-rule text-sm">
                            <div className="flex gap-3 border-b border-rule-2 py-2.5">
                                <dt className="label-caps shrink-0 pt-1 text-flag">Está</dt>
                                <dd className="min-w-0 break-all font-mono text-xs text-ink">
                                    {urlConfigurada}
                                </dd>
                            </div>
                            <div className="flex gap-3 py-2.5">
                                <dt className="label-caps shrink-0 pt-1 text-accent">Use</dt>
                                <dd className="min-w-0 break-all font-mono text-xs text-ink">
                                    {urlSugerida}
                                </dd>
                            </div>
                        </dl>
                    </div>
                ) : urlInvalida ? (
                    <p className="measure mt-6 text-md text-ink-2">
                        A variável <Termo>VITE_SUPABASE_URL</Termo> não é uma URL válida
                        (valor atual: <Termo>{urlConfigurada}</Termo>). Ela precisa
                        começar com <Termo>https://</Termo>.
                    </p>
                ) : (
                    <p className="measure mt-6 text-md text-ink-2">
                        O aplicativo guarda as narrativas no Supabase. Faltam as
                        credenciais do seu projeto — leva uns dois minutos.
                    </p>
                )}

                <ol className="mt-10 border-t border-ink">
                    <Passo numero="1" titulo="Crie um projeto no Supabase">
                        <p>
                            <a
                                href="https://supabase.com/dashboard"
                                target="_blank"
                                rel="noreferrer"
                                className="link-type"
                            >
                                supabase.com/dashboard
                            </a>{' '}
                            — o plano gratuito basta.
                        </p>
                    </Passo>

                    <Passo numero="2" titulo="Copie as credenciais para o .env">
                        <p>
                            No painel do projeto, vá em{' '}
                            <strong className="text-ink">Settings → API</strong> e copie a{' '}
                            <em>Project URL</em> e a <em>anon public key</em> para o
                            arquivo <Termo>.env</Termo> na raiz:
                        </p>
                        <Codigo>{`VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci…`}</Codigo>
                    </Passo>

                    <Passo numero="3" titulo="Crie as tabelas">
                        <p>
                            Ainda no painel, abra o{' '}
                            <strong className="text-ink">SQL Editor</strong> e execute o
                            conteúdo de <Termo>supabase/schema.sql</Termo>.
                        </p>
                    </Passo>

                    <Passo numero="4" titulo="Reinicie o servidor">
                        <p>
                            O Vite lê o <Termo>.env</Termo> só na inicialização — salvar o
                            arquivo não basta.
                        </p>
                        <Codigo>npm run dev</Codigo>
                    </Passo>
                </ol>

                <p className="mt-8 text-sm text-muted">
                    O passo a passo completo também está no <Termo>README.md</Termo>.
                </p>
            </div>
        </div>
    );
}

export default ConfiguracaoNecessaria;
