import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout'
import RotaProtegida from './components/RotaProtegida'
import Catalogo from './pages/Catalogo/Catalogo'
import DetalheJogo from './pages/Catalogo/DetalheJogo'
import Login from './pages/Autenticacao/Login'
import Jogos from './pages/Administracao/Jogos'
import FormularioJogo from './pages/Administracao/FormularioJogo'
import Plataforma from './pages/Auxiliares/Plataforma'
import NaoEncontrada from './pages/NaoEncontrada'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Catalogo />} />
        <Route path="jogos/:id" element={<DetalheJogo />} />
        <Route path="login" element={<Login />} />

        <Route element={<RotaProtegida somenteAdministrador />}>
          <Route path="admin">
            <Route path="jogos" element={<Jogos />} />
            <Route path="jogos/novo" element={<FormularioJogo />} />
            <Route path="jogos/:id/editar" element={<FormularioJogo />} />
            <Route path="plataformas" element={<Plataforma />} />
          </Route>
        </Route>

        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}

export default App
