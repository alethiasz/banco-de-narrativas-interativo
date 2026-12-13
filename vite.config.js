import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Endereço canônico do site. Vale para:
// - a imagem de compartilhamento: og:image precisa de URL absoluta, porque
//   WhatsApp, Facebook e LinkedIn ignoram caminho relativo;
// - o link de confirmação de cadastro: sem ele, o Supabase devolve a pessoa
//   para o "Site URL" do painel (src/lib/endereco.js).
// VITE_SITE_URL sobrepõe, p.ex. para testar um build local.
const DOMINIO = 'https://repositoriodenarrativas.com'

export default defineConfig(({ command }) => {
  const endereco = (
    process.env.VITE_SITE_URL ||
    (command === 'serve' ? 'http://localhost:5173' : DOMINIO)
  ).replace(/\/$/, '')

  return {
    plugins: [
      react(),
      tailwindcss(),
      // Troca %ENDERECO_DO_SITE% no index.html.
      {
        name: 'endereco-do-site',
        transformIndexHtml: (html) =>
          html.replaceAll('%ENDERECO_DO_SITE%', endereco),
      },
    ],
    define: {
      'import.meta.env.VITE_ENDERECO_DO_SITE': JSON.stringify(endereco),
    },
  }
})
