import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { jogoApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import { formatarPreco } from '../../lib/formato'
import {
  Carregando,
  MensagemErro,
} from '../../components/MensagensEstado'

function DetalheJogo() {
  const { id } = useParams()

  const [jogo, setJogo] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)

  useEffect(() => {
    let ativo = true

    async function carregarJogo() {
      setCarregando(true)
      setErro('')
      setJogo(null)

      try {
        const resultado = await jogoApi.buscarPorId(id)

        if (ativo) {
          setJogo(resultado)
        }
      } catch (erroApi) {
        if (ativo) {
          setErro(obterMensagemErro(erroApi))
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    carregarJogo()

    return () => {
      ativo = false
    }
  }, [id, tentativa])

  return (
    <section>
      <div className="mb-4">
        <Link to="/" className="btn btn-outline-secondary">
          ← Voltar ao catálogo
        </Link>
      </div>

      {carregando ? (
        <Carregando mensagem="Carregando detalhes do jogo..." />
      ) : erro ? (
        <MensagemErro
          mensagem={erro}
          aoTentarNovamente={() => setTentativa((valor) => valor + 1)}
        />
      ) : jogo ? (
        <article className="card shadow-sm">
          <div className="card-body p-4">
            <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-3">
              <span className="badge text-bg-secondary">
                {jogo.nomePlataforma}
              </span>

              <span className="badge text-bg-light border">
                {jogo.descricaoCondicao}
              </span>
            </div>

            <h1 className="display-5 fw-bold mb-3">
              {jogo.nome}
            </h1>

            <div className="row g-3 mb-4">
              <div className="col-6 col-md-3">
                <p className="text-muted small mb-1">Ano de lançamento</p>
                <p className="fw-semibold">{jogo.anoLancamento}</p>
              </div>

              <div className="col-6 col-md-3">
                <p className="text-muted small mb-1">Condição</p>
                <p className="fw-semibold">{jogo.descricaoCondicao}</p>
              </div>

              <div className="col-6 col-md-3">
                <p className="text-muted small mb-1">Estoque</p>
                <p className="fw-semibold">{jogo.estoque} unidade(s)</p>
              </div>

              <div className="col-6 col-md-3">
                <p className="text-muted small mb-1">Disponibilidade</p>
                <p className="fw-semibold">
                  {jogo.estoque > 0 ? 'Em estoque' : 'Esgotado'}
                </p>
              </div>
            </div>

            <hr />

            <h2 className="h5 fw-bold mb-3">Gêneros</h2>

            <div className="mb-4">
              {jogo.generos?.length > 0 ? (
                jogo.generos.map((genero) => (
                  <span
                    key={genero.id}
                    className="badge text-bg-light border me-2 mb-2"
                  >
                    {genero.nome}
                  </span>
                ))
              ) : (
                <p className="text-muted">Nenhum gênero informado.</p>
              )}
            </div>

            <h2 className="h5 fw-bold mb-2">Descrição</h2>

            <p className="text-muted">
              {jogo.descricao?.trim() || 'Descrição não disponível.'}
            </p>

            <hr />

            <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
              <div>
                <p className="text-muted small mb-1">Preço</p>
                <p className="fs-3 fw-bold text-success mb-0">
                  {formatarPreco(jogo.preco)}
                </p>
              </div>

              <Link to="/" className="btn btn-primary">
                Voltar ao catálogo
              </Link>
            </div>
          </div>
        </article>
      ) : null}
    </section>
  )
}

export default DetalheJogo
