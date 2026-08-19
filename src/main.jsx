import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import ConfiguracaoNecessaria from './pages/ConfiguracaoNecessaria.jsx'
import { configuracaoOk } from './lib/supabase'
import './index.css'

// Sem credenciais o app inteiro depende de um cliente que não existe, então
// mostramos as instruções de setup no lugar dele.
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {configuracaoOk ? <App /> : <ConfiguracaoNecessaria />}
  </React.StrictMode>,
)
