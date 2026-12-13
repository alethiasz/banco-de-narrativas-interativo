/**
 * Endereço público do site, definido no vite.config.js
 * (https://repositoriodenarrativas.com no build).
 *
 * Em desenvolvimento vale a própria origem, para o link de confirmação de
 * cadastro voltar ao servidor local, seja qual for a porta.
 */
export const ENDERECO_DO_SITE = import.meta.env.DEV
    ? window.location.origin
    : import.meta.env.VITE_ENDERECO_DO_SITE;
