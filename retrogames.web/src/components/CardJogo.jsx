import { Link } from 'react-router-dom'
import { formatarPreco } from '../lib/formato'

function CardJogo({ jogo }) {
  const esgotado = jogo.estoque <= 0

  return (
    <article className="card h-100 shadow-sm">
      <div className="card-body d-flex flex-column">
        <div className="d-flex justify-content-between align-items-start gap-2 mb-2">
          <span className="badge text-bg-secondary">
            {jogo.nomePlataforma}
          </span>
          {esgotado && (
            <span className="badge text-bg-danger">Esgotado</span>
          )}
        </div>

        <h2 className="h5 card-title">{jogo.nome}</h2>

        <p className="text-muted small mb-2">
          {jogo.anoLancamento} · {jogo.descricaoCondicao}
        </p>

        <div className="mb-3">
          {jogo.generos?.map((genero) => (
            <span key={genero} className="badge text-bg-light border me-1 mb-1">
              {genero}
            </span>
          ))}
        </div>

        <div className="mt-auto">
          <p className="fs-5 fw-bold text-success mb-2">
            {formatarPreco(jogo.preco)}
          </p>

          <p className="small text-muted mb-3">
            Estoque: {jogo.estoque}
          </p>

          <Link
            className="btn btn-primary w-100"
            to={`/jogos/${jogo.id}`}
          >
            Ver detalhes
          </Link>
        </div>
      </div>
    </article>
  )
}

export default CardJogo
