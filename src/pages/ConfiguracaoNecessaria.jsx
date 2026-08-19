import React from 'react';
import { Settings, ExternalLink } from 'lucide-react';
import { problemaDeConfiguracao, urlConfigurada, urlSugerida } from '../lib/supabase';

const Passo = ({ numero, titulo, children }) => (
    <li className="flex gap-4">
        <span className="shrink-0 h-7 w-7 rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm flex items-center justify-center">
            {numero}
        </span>
        <div className="pt-0.5">
            <p className="font-semibold text-stone-800">{titulo}</p>
            <div className="text-stone-600 text-sm mt-1 space-y-2">{children}</div>
        </div>
    </li>
);

const Codigo = ({ children }) => (
    <pre className="bg-stone-900 text-stone-100 rounded-xl p-3 text-xs overflow-x-auto">
        <code>{children}</code>
    </pre>
);

/**
 * Mostrada no lugar do app quando falta configuração do Supabase. É a primeira
 * coisa que alguém vê ao clonar o projeto, então explica o caminho inteiro.
 */
function ConfiguracaoNecessaria() {
    const urlInvalida = problemaDeConfiguracao === 'url-invalida';
    const urlComCaminho = problemaDeConfiguracao === 'url-com-caminho';

    return (
        <div className="min-h-screen bg-stone-50 flex items-center justify-center p-4 py-12">
            <div className="w-full max-w-xl">
                <div className="bg-amber-100 w-14 h-14 rounded-2xl flex items-center justify-center mb-6">
                    <Settings className="h-7 w-7 text-amber-600" />
                </div>

                <h1 className="text-3xl font-extrabold text-stone-900 tracking-tight mb-3">
                    Falta configurar o Supabase
                </h1>

                {urlComCaminho ? (
                    <div className="mb-8 space-y-3">
                        <p className="text-stone-600">
                            A <code className="text-sm bg-stone-200 px-1.5 py-0.5 rounded">VITE_SUPABASE_URL</code>{' '}
                            tem um caminho a mais. Parece que foi copiado o endpoint da API REST
                            em vez da <strong>Project URL</strong> — o cliente monta os caminhos
                            sozinho, então a chamada acaba virando algo como{' '}
                            <code className="text-xs bg-stone-200 px-1.5 py-0.5 rounded">/rest/v1/auth/v1/signup</code>.
                        </p>
                        <div className="rounded-xl border border-stone-200 overflow-hidden text-sm">
                            <div className="flex gap-3 px-4 py-2.5 bg-red-50 border-b border-stone-200">
                                <span className="font-semibold text-red-700 shrink-0">está:</span>
                                <code className="text-red-700 break-all">{urlConfigurada}</code>
                            </div>
                            <div className="flex gap-3 px-4 py-2.5 bg-emerald-50">
                                <span className="font-semibold text-emerald-700 shrink-0">use:</span>
                                <code className="text-emerald-700 break-all">{urlSugerida}</code>
                            </div>
                        </div>
                    </div>
                ) : urlInvalida ? (
                    <p className="text-stone-600 mb-8">
                        A variável <code className="text-sm bg-stone-200 px-1.5 py-0.5 rounded">VITE_SUPABASE_URL</code>{' '}
                        não é uma URL válida (valor atual:{' '}
                        <span className="text-red-600">&quot;{urlConfigurada}&quot;</span>). Ela precisa
                        começar com <code className="text-sm bg-stone-200 px-1.5 py-0.5 rounded">https://</code>.
                    </p>
                ) : (
                    <p className="text-stone-600 mb-8">
                        O aplicativo guarda as narrativas no Supabase. Faltam as credenciais
                        do seu projeto — leva uns dois minutos.
                    </p>
                )}

                <ol className="space-y-6 bg-white border border-stone-200 rounded-2xl p-6">
                    <Passo numero="1" titulo="Crie um projeto no Supabase">
                        <p>
                            <a
                                href="https://supabase.com/dashboard"
                                target="_blank"
                                rel="noreferrer"
                                className="text-emerald-600 font-medium hover:text-emerald-700 inline-flex items-center gap-1"
                            >
                                supabase.com/dashboard
                                <ExternalLink className="h-3 w-3" />
                            </a>{' '}
                            — o plano gratuito basta.
                        </p>
                    </Passo>

                    <Passo numero="2" titulo="Copie as credenciais para o .env">
                        <p>
                            No painel do projeto, vá em <strong>Settings → API</strong> e copie a
                            <em> Project URL</em> e a <em>anon public key</em> para o arquivo{' '}
                            <code className="text-xs bg-stone-200 px-1.5 py-0.5 rounded">.env</code>{' '}
                            na raiz:
                        </p>
                        <Codigo>{`VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGci...`}</Codigo>
                    </Passo>

                    <Passo numero="3" titulo="Crie as tabelas">
                        <p>
                            Ainda no painel, abra o <strong>SQL Editor</strong> e execute o
                            conteúdo de{' '}
                            <code className="text-xs bg-stone-200 px-1.5 py-0.5 rounded">supabase/schema.sql</code>.
                        </p>
                    </Passo>

                    <Passo numero="4" titulo="Reinicie o servidor">
                        <p>
                            O Vite lê o <code className="text-xs bg-stone-200 px-1.5 py-0.5 rounded">.env</code>{' '}
                            só na inicialização — salvar o arquivo não basta.
                        </p>
                        <Codigo>npm run dev</Codigo>
                    </Passo>
                </ol>

                <p className="text-sm text-stone-500 mt-6">
                    O passo a passo completo também está no{' '}
                    <code className="text-xs bg-stone-200 px-1.5 py-0.5 rounded">README.md</code>.
                </p>
            </div>
        </div>
    );
}

export default ConfiguracaoNecessaria;
