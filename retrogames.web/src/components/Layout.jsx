import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAutenticacao } from '../hooks/useAutenticacao'

function Layout() {
  const { usuario, estaAutenticado, ehAdministrador, sair } = useAutenticacao()
  const navigate = useNavigate()

  async function handleSair() {
    try {
      await sair()
    } catch {
      // O contexto limpa o usuário mesmo se a requisição falhar.
    }

    navigate('/', { replace: true })
  }

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-dark">
        <div className="container">
          <NavLink className="navbar-brand fw-bold" to="/">
            RetroGames
          </NavLink>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#menuPrincipal"
            aria-controls="menuPrincipal"
            aria-expanded="false"
            aria-label="Abrir menu de navegação"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="menuPrincipal">
            <ul className="navbar-nav ms-auto align-items-lg-center">
              <li className="nav-item">
                <NavLink
                  to="/"
                  end
                  className={({ isActive }) =>
                    `nav-link${isActive ? ' active' : ''}`
                  }
                >
                  Catálogo
                </NavLink>
              </li>

              {ehAdministrador && (
                <li className="nav-item dropdown">
                  <button
                    className="nav-link dropdown-toggle btn btn-link"
                    type="button"
                    data-bs-toggle="dropdown"
                    aria-expanded="false"
                  >
                    Administração
                  </button>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li>
                      <NavLink className="dropdown-item" to="/admin/jogos">
                        Jogos
                      </NavLink>
                    </li>
                    <li>
                      <NavLink className="dropdown-item" to="/admin/plataformas">
                        Plataformas
                      </NavLink>
                    </li>
                  </ul>
                </li>
              )}

              {estaAutenticado ? (
                <>
                  <li className="nav-item">
                    <span className="nav-link">
                      Olá, {usuario?.nome}
                    </span>
                  </li>
                  <li className="nav-item">
                    <button
                      type="button"
                      className="btn btn-outline-light btn-sm ms-lg-2"
                      onClick={handleSair}
                    >
                      Sair
                    </button>
                  </li>
                </>
              ) : (
                <li className="nav-item">
                  <NavLink
                    to="/login"
                    className={({ isActive }) =>
                      `nav-link${isActive ? ' active' : ''}`
                    }
                  >
                    Entrar
                  </NavLink>
                </li>
              )}
            </ul>
          </div>
        </div>
      </nav>

      <main className="container py-5">
        <Outlet />
      </main>

      <footer className="bg-dark text-light text-center py-3 mt-auto">
        <div className="container">
          <small>RetroGames - Catálogo de jogos retrô</small>
        </div>
      </footer>
    </>
  )
}

export default Layout
