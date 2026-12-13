import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { MainLayout } from './layouts/MainLayout';
import { PageSpinner } from './components/ui/Spinner';
import { secoesDoAcervo } from './lib/sections';
import { eixos } from './lib/eixos';

// Carregadas sob demanda: o primeiro acesso não paga pelo painel nem pelo
// formulário de envio, que a maioria dos visitantes nunca abre.
const Home = lazy(() => import('./pages/Home'));
const Eixo = lazy(() => import('./pages/Eixo'));
const Busca = lazy(() => import('./pages/Busca'));
const Dua = lazy(() => import('./pages/Dua'));
const PercursoDua = lazy(() => import('./pages/PercursoDua'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Section = lazy(() => import('./pages/Section'));
const NarrativaDetail = lazy(() => import('./pages/NarrativaDetail'));
const EnvieSuaVoz = lazy(() => import('./pages/EnvieSuaVoz'));
const MinhasNarrativas = lazy(() => import('./pages/MinhasNarrativas'));
const EditarNarrativa = lazy(() => import('./pages/EditarNarrativa'));
const Moderacao = lazy(() => import('./pages/Moderacao'));
const NotFound = lazy(() => import('./pages/NotFound'));

function App() {
  return (
    <AuthProvider>
      <Router>
        <Suspense fallback={<PageSpinner />}>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              {/* Eixos do Produto Educacional — gerados a partir de
                  src/lib/eixos.js, do mesmo jeito que as seções do acervo. */}
              {eixos.map((eixo) => (
                <Route
                  key={eixo.id}
                  path={eixo.path}
                  element={<Eixo eixoId={eixo.id} />}
                />
              ))}

              {/* Aba "Narrativas e DUA" — conteúdo em src/lib/dua.js */}
              <Route path="/dua" element={<Dua />} />
              <Route path="/dua/percursos/:slug" element={<PercursoDua />} />

              <Route path="/busca" element={<Busca />} />

              {/* Seções do acervo — geradas a partir de src/lib/sections.js */}
              {secoesDoAcervo.map((secao) => (
                <Route
                  key={secao.path}
                  path={secao.path}
                  element={<Section slug={secao.path.slice(1)} />}
                />
              ))}

              <Route path="/narrativa/:id" element={<NarrativaDetail />} />

              {/* Rotas protegidas */}
              <Route
                path="/envie-sua-voz"
                element={
                  <ProtectedRoute>
                    <EnvieSuaVoz />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/minhas-narrativas"
                element={
                  <ProtectedRoute>
                    <MinhasNarrativas />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/narrativa/:id/editar"
                element={
                  <ProtectedRoute>
                    <EditarNarrativa />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/moderacao"
                element={
                  <ProtectedRoute moderador>
                    <Moderacao />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />

              <Route path="*" element={<NotFound />} />
            </Route>
          </Routes>
        </Suspense>
      </Router>
    </AuthProvider>
  );
}

export default App;
