import React, { useRef, useState } from 'react';
import { Copy } from 'lucide-react';
import { Field } from './ui/Field';
import { Textarea } from './ui/Textarea';
import { Button } from './ui/Button';
import { cn } from '../lib/utils';

/** Último recurso quando a Clipboard API não existe (http sem TLS, navegador antigo). */
function copiarPorSelecao(campo, texto) {
    const auxiliar = document.createElement('textarea');
    auxiliar.value = texto;
    auxiliar.setAttribute('readonly', '');
    auxiliar.style.position = 'fixed';
    auxiliar.style.opacity = '0';
    document.body.appendChild(auxiliar);
    auxiliar.select();
    const ok = document.execCommand('copy');
    auxiliar.remove();
    campo?.focus();
    return ok;
}

/**
 * Diário de reflexão de um percurso (especificação §2 e §7; guia §5).
 *
 * Nada é salvo: nem no servidor, nem no navegador. O §2 proíbe guardar
 * respostas "sem nova definição de privacidade", e o texto pode conter
 * informação sobre estudantes reais. O único caminho de saída é o botão
 * "Copiar reflexão", e o resultado é anunciado numa região de status (WCAG
 * 4.1.3) — copiar não deixa nada visível na tela, então aqui o sucesso
 * precisa ser dito.
 */
export const DiarioDeReflexao = ({ tituloDoPercurso }) => {
    const [texto, setTexto] = useState('');
    const [aviso, setAviso] = useState(null);
    const campo = useRef(null);

    const copiar = async () => {
        if (!texto.trim()) {
            setAviso({
                tom: 'erro',
                msg: 'O campo está vazio. Escreva sua reflexão antes de copiar.',
            });
            campo.current?.focus();
            return;
        }

        // O título vai junto para a reflexão não perder o contexto quando for
        // colada num documento com várias outras.
        const conteudo = `${tituloDoPercurso}\n\n${texto}`;

        let ok;
        try {
            await navigator.clipboard.writeText(conteudo);
            ok = true;
        } catch {
            ok = copiarPorSelecao(campo.current, conteudo);
        }

        setAviso(
            ok
                ? {
                      tom: 'ok',
                      msg: 'Reflexão copiada. Cole onde preferir para guardá-la.',
                  }
                : {
                      tom: 'erro',
                      msg: 'Não foi possível copiar automaticamente. Selecione o texto no campo e use Ctrl+C (ou Cmd+C).',
                  }
        );
    };

    return (
        <div>
            <Field
                label="Sua reflexão"
                hint="Nada do que você escreve aqui é salvo ou enviado. Ao sair da página, o texto se perde — use “Copiar reflexão” para guardá-lo."
            >
                {({ id, describedBy }) => (
                    <Textarea
                        id={id}
                        ref={campo}
                        value={texto}
                        onChange={(e) => {
                            setTexto(e.target.value);
                            setAviso(null);
                        }}
                        aria-describedby={describedBy}
                        className="min-h-40"
                    />
                )}
            </Field>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
                <Button type="button" variant="outline" onClick={copiar}>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copiar reflexão
                </Button>

                {/* A região existe desde o início — uma região de status criada
                    junto com a mensagem nem sempre é anunciada. */}
                <p
                    role="status"
                    className={cn(
                        'min-h-5 text-sm',
                        aviso?.tom === 'erro' ? 'text-flag' : 'text-accent'
                    )}
                >
                    {aviso?.msg}
                </p>
            </div>
        </div>
    );
};
