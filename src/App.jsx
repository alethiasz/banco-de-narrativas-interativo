import { lazy, Suspense } from 'react';
import { BrowserRouter as Router, Navigate, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ConteudoProvider } from './contexts/ConteudoContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { MainLayout } from './layouts/MainLayout';
import { PageSpinner } from './components/ui/Spinner';
import { slugsDoAcervo } from './lib/sections';

// Carregadas sob demanda: o primeiro acesso não paga pelo painel nem pelo
// formulário de envio, que a maioria dos visitantes nunca abre.
const Home = lazy(() => import('./pages/Home'));
const Eixo = lazy(() => import('./pages/Eixo'));
const Busca = lazy(() => import('./pages/Busca'));
const Dua = lazy(() => import('./pages/Dua'));
const PercursoDua = lazy(() => import('./pages/PercursoDua'));
const Pagina = lazy(() => import('./pages/Pagina'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Section = lazy(() => import('./pages/Section'));
const NarrativaDetail = lazy(() => import('./pages/NarrativaDetail'));
const EnvieSuaVoz = lazy(() => import('./pages/EnvieSuaVoz'));
const MinhasNarrativas = lazy(() => import('./pages/MinhasNarrativas'));
const EditarNarrativa = lazy(() => import('./pages/EditarNarrativa'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Painel administrativo
const AdminInicio = lazy(() => import('./pages/admin/AdminInicio'));
const AdminNarrativas = lazy(() => import('./pages/admin/AdminNarrativas'));
const AdminUsuarios = lazy(() => import('./pages/admin/AdminUsuarios'));
const AdminConteudo = lazy(() => import('./pages/admin/AdminConteudo'));
const AdminEditor = lazy(() => import('./pages/admin/AdminEditor'));
const AdminArquivos = lazy(() => import('./pages/admin/AdminArquivos'));

function App() {
  return (
    <AuthProvider>
      <ConteudoProvider>
        <Router>
          <Suspense fallback={<PageSpinner />}>
            <Routes>
              <Route element={<MainLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Eixos — conteúdo editável pelo painel (chave 'eixos'). */}
                <Route path="/eixos/:eixoId" element={<Eixo />} />

                {/* Aba "Narrativas e DUA" — chave 'dua' */}
                <Route path="/dua" element={<Dua />} />
                <Route path="/dua/percursos/:slug" element={<PercursoDua />} />

                <Route path="/busca" element={<Busca />} />

                {/* Seções do acervo — o conjunto é fixo (CHECK no banco). */}
                {slugsDoAcervo.map((slug) => (
                  <Route key={slug} path={`/${slug}`} element={<Section slug={slug} />} />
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
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />

                {/* Painel: moderador vê Narrativas; administrador vê tudo. */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute papel="moderador">
                      <AdminInicio />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/narrativas"
                  element={
                    <ProtectedRoute papel="moderador">
                      <AdminNarrativas />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/usuarios"
                  element={
                    <ProtectedRoute papel="administrador">
                      <AdminUsuarios />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/conteudo"
                  element={
                    <ProtectedRoute papel="administrador">
                      <AdminConteudo />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/conteudo/:chave"
                  element={
                    <ProtectedRoute papel="administrador">
                      <AdminEditor />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin/arquivos"
                  element={
                    <ProtectedRoute papel="administrador">
                      <AdminArquivos />
                    </ProtectedRoute>
                  }
                />
                {/* Endereço antigo da moderação */}
                <Route path="/moderacao" element={<Navigate to="/admin/narrativas" replace />} />

                {/* Abas criadas no painel; o que não for aba cai no 404. */}
                <Route path="/:slug" element={<Pagina />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </Suspense>
        </Router>
      </ConteudoProvider>
    </AuthProvider>
  );
}

export default App;
