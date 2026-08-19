import React from 'react';

const CAMADAS = [
    {
        termo: 'Diagnósticos',
        glosa: 'laudos, avaliações e os saberes clínicos que os produzem',
    },
    {
        termo: 'Políticas de inclusão',
        glosa: 'legislação, normativas e programas institucionais',
    },
    {
        termo: 'Práticas institucionais',
        glosa: 'matrícula, registro, encaminhamento, acompanhamento',
    },
    {
        termo: 'Expectativas pedagógicas',
        glosa: 'o que se espera que o estudante aprenda, e em quanto tempo',
    },
    {
        termo: 'Modos de nomear a diferença',
        glosa: 'as palavras disponíveis para dizer quem é esse estudante',
    },
];

/**
 * Diagrama do card conceitual E3-C02.
 *
 * O material (§4, E3-C02 e §7) pede diagrama **em HTML acessível, não imagem**,
 * com descrição textual equivalente. Então isto é uma lista ordenada de fato,
 * com os fios desenhados em CSS: quem lê com leitor de tela recebe a mesma
 * estrutura que quem enxerga — cinco camadas convergindo numa posição.
 */
export const DiagramaNEE = () => (
    <figure className="m-0">
        <figcaption className="label-caps text-muted">
            Como a categoria se torna enunciável
        </figcaption>

        <div className="mt-4 border-y border-rule py-6">
            <ol className="grid gap-3">
                {CAMADAS.map(({ termo, glosa }) => (
                    <li
                        key={termo}
                        className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 border-l-2 border-eixo-3 pl-4"
                    >
                        <span className="font-display text-md font-semibold text-ink">
                            {termo}
                        </span>
                        <span className="text-sm text-ink-2">{glosa}</span>
                    </li>
                ))}
            </ol>

            <p
                className="mt-4 text-center font-mono text-xs text-muted"
                aria-hidden="true"
            >
                ↓
            </p>

            <p className="mt-4 bg-eixo-3-soft px-4 py-3 font-display text-md text-ink">
                <span className="sr-only">
                    As cinco camadas acima convergem para:{' '}
                </span>
                a posição “estudante com NEE”
            </p>
        </div>

        <p className="measure mt-4 text-sm text-ink-2">
            <span className="label-caps text-muted">Descrição </span>
            Cinco conjuntos de práticas e discursos — diagnósticos, políticas de
            inclusão, práticas institucionais, expectativas pedagógicas e modos de
            nomear a diferença — se entrecruzam e, desse entrecruzamento, resulta
            uma posição institucional reconhecível: a de “estudante com NEE”. O
            diagrama não descreve uma condição do sujeito, e sim o campo que torna
            essa nomeação possível.
        </p>
    </figure>
);
