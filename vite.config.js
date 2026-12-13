import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Endereço público do site. A imagem de compartilhamento (og:image) precisa
// de URL absoluta — WhatsApp, Facebook e LinkedIn ignoram caminho relativo.
// Na Vercel vem do domínio de produção do projeto; VITE_SITE_URL sobrepõe.
const enderecoDoSite = (
  process.env.VITE_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:5173')
).replace(/\/$/, '')

/** Troca %ENDERECO_DO_SITE% no index.html pelo endereço acima. */
const enderecoNoHtml = {
  name: 'endereco-do-site',
  transformIndexHtml: (html) =>
    html.replaceAll('%ENDERECO_DO_SITE%', enderecoDoSite),
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    enderecoNoHtml,
  ],
})
