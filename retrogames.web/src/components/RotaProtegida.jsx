import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAutenticacao } from '../hooks/useAutenticacao'

function RotaProtegida({ somenteAdministrador = false }) {
  const {
    carregando,
    estaAutenticado,
    ehAdministrador,
  } = useAutenticacao()

  const location = useLocation()

  if (carregando) {
    return (
      <div className="text-center py-5" role="status">
        <div className="spinner-border text-primary" aria-hidden="true"></div>
        <p className="mt-3 mb-0">Verificando sessão...</p>
      </div>
    )
  }

  if (!estaAutenticado) {
    const destino = `${location.pathname}${location.search}`

    return (
      <Navigate
        to={`/login?voltarPara=${encodeURIComponent(destino)}`}
        replace
      />
    )
  }

  if (somenteAdministrador && !ehAdministrador) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

export default RotaProtegida
