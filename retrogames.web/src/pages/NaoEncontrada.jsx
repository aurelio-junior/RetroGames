import { Link } from 'react-router-dom'

function NaoEncontrada() {
  return (
    <section className="text-center py-5">
      <h1 className="display-4 fw-bold">404</h1>
      <h2 className="h4">Página não encontrada</h2>
      <p className="text-muted">
        O endereço acessado não corresponde a uma página disponível.
      </p>
      <Link className="btn btn-primary" to="/">
        Voltar ao catálogo
      </Link>
    </section>
  )
}

export default NaoEncontrada
