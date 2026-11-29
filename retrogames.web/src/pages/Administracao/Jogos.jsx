import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { jogoApi, plataformaApi, generoApi } from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import {
  Carregando,
  MensagemErro,
  EstadoVazio,
} from '../../components/MensagensEstado'
import Paginacao from '../../components/Paginacao'

const TAMANHO_PAGINA = 12

function Jogos() {
  const [jogos, setJogos] = useState([])
  const [plataformas, setPlataformas] = useState([])
  const [generos, setGeneros] = useState([])
  const [busca, setBusca] = useState('')
  const [textoBusca, setTextoBusca] = useState('')
  const [idPlataforma, setIdPlataforma] = useState('')
  const [idGenero, setIdGenero] = useState('')
  const [incluirInativos, setIncluirInativos] = useState(false)
  const [pagina, setPagina] = useState(1)
  const [totalPaginas, setTotalPaginas] = useState(0)
  const [totalItens, setTotalItens] = useState(0)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [desativandoId, setDesativandoId] = useState(null)
  const [mensagemSucesso, setMensagemSucesso] = useState('')

  const carregarFiltros = useCallback(async () => {
    try {
      const [listaPlataformas, listaGeneros] = await Promise.all([
        plataformaApi.listar(),
        generoApi.listar(),
      ])

      setPlataformas(listaPlataformas)
      setGeneros(listaGeneros)
    } catch (erroApi) {
      setErro(obterMensagemErro(erroApi))
    }
  }, [])

  useEffect(() => {
    carregarFiltros()
  }, [carregarFiltros])

  const carregarJogos = useCallback(async () => {
    setCarregando(true)
    setErro('')

    try {
      const resultado = await jogoApi.listar({
        busca: busca || undefined,
        idPlataforma: idPlataforma || undefined,
        idGenero: idGenero || undefined,
        pagina,
        tamanhoPagina: TAMANHO_PAGINA,
        incluirInativos,
      })

      setJogos(resultado.itens || [])
      setTotalPaginas(resultado.totalPaginas || 0)
      setTotalItens(resultado.totalItens || 0)
    } catch (erroApi) {
      setErro(obterMensagemErro(erroApi))
      setJogos([])
      setTotalPaginas(0)
      setTotalItens(0)
    } finally {
      setCarregando(false)
    }
  }, [busca, idPlataforma, idGenero, pagina, incluirInativos, tentativa])

  useEffect(() => {
    carregarJogos()
  }, [carregarJogos])

  function pesquisar(evento) {
    evento.preventDefault()
    setPagina(1)
    setBusca(textoBusca.trim())
  }

  async function desativar(jogo) {
    const confirmou = window.confirm(
      `Deseja realmente desativar o jogo "${jogo.nome}"?`
    )

    if (!confirmou) return

    setDesativandoId(jogo.id)
    setMensagemSucesso('')
    setErro('')

    try {
      await jogoApi.desativar(jogo.id)
      setMensagemSucesso('Jogo desativado com sucesso.')
      await carregarJogos()
    } catch (erroApi) {
      setErro(obterMensagemErro(erroApi))
    } finally {
      setDesativandoId(null)
    }
  }

  function mudarPagina(novaPagina) {
    setPagina(novaPagina)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Administração de jogos</h1>
          <p className="text-muted mb-0">
            Cadastre, edite e gerencie os jogos da loja.
          </p>
        </div>

        <Link to="/admin/jogos/novo" className="btn btn-primary">
          Novo jogo
        </Link>
      </div>

      {mensagemSucesso && (
        <div className="alert alert-success" role="status">
          {mensagemSucesso}
        </div>
      )}

      {erro && (
        <MensagemErro
          mensagem={erro}
          aoTentarNovamente={() => setTentativa((valor) => valor + 1)}
        />
      )}

      <div className="card shadow-sm mb-4">
        <div className="card-body">
          <form onSubmit={pesquisar}>
            <div className="row g-3 align-items-end">
              <div className="col-12 col-lg-4">
                <label htmlFor="buscaJogo" className="form-label">
                  Buscar jogo
                </label>
                <input
                  id="buscaJogo"
                  type="search"
                  className="form-control"
                  placeholder="Nome do jogo..."
                  value={textoBusca}
                  onChange={(evento) => setTextoBusca(evento.target.value)}
                />
              </div>

              <div className="col-12 col-md-4 col-lg-3">
                <label htmlFor="filtroPlataforma" className="form-label">
                  Plataforma
                </label>
                <select
                  id="filtroPlataforma"
                  className="form-select"
                  value={idPlataforma}
                  onChange={(evento) => {
                    setIdPlataforma(evento.target.value)
                    setPagina(1)
                  }}
                >
                  <option value="">Todas</option>
                  {plataformas.map((plataforma) => (
                    <option key={plataforma.id} value={plataforma.id}>
                      {plataforma.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-md-4 col-lg-3">
                <label htmlFor="filtroGenero" className="form-label">
                  Gênero
                </label>
                <select
                  id="filtroGenero"
                  className="form-select"
                  value={idGenero}
                  onChange={(evento) => {
                    setIdGenero(evento.target.value)
                    setPagina(1)
                  }}
                >
                  <option value="">Todos</option>
                  {generos.map((genero) => (
                    <option key={genero.id} value={genero.id}>
                      {genero.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-12 col-lg-2">
                <button type="submit" className="btn btn-outline-primary w-100">
                  Buscar
                </button>
              </div>
            </div>

            <div className="form-check mt-3">
              <input
                id="incluirInativos"
                type="checkbox"
                className="form-check-input"
                checked={incluirInativos}
                onChange={(evento) => {
                  setIncluirInativos(evento.target.checked)
                  setPagina(1)
                }}
              />
              <label className="form-check-label" htmlFor="incluirInativos">
                Incluir jogos desativados
              </label>
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-body d-flex justify-content-between align-items-center">
          <h2 className="h5 mb-0">Jogos cadastrados</h2>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={() => setTentativa((valor) => valor + 1)}
            disabled={carregando}
          >
            Atualizar
          </button>
        </div>

        <div className="card-body">
          {carregando && <Carregando mensagem="Carregando jogos..." />}

          {!carregando && !erro && jogos.length === 0 && (
            <EstadoVazio titulo="Nenhum jogo encontrado.">
              Cadastre um jogo ou altere os filtros.
            </EstadoVazio>
          )}

          {!carregando && !erro && jogos.length > 0 && (
            <>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <span className="text-muted">
                  {totalItens} {totalItens === 1 ? 'jogo' : 'jogos'}
                </span>
                <small className="text-muted">
                  Página {pagina} de {totalPaginas}
                </small>
              </div>

              <div className="table-responsive">
                <table className="table table-hover align-middle">
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Plataforma</th>
                      <th>Ano</th>
                      <th>Preço</th>
                      <th>Estoque</th>
                      <th>Status</th>
                      <th className="text-end">Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {jogos.map((jogo) => (
                      <tr key={jogo.id}>
                        <td className="fw-semibold">{jogo.nome}</td>
                        <td>{jogo.nomePlataforma}</td>
                        <td>{jogo.anoLancamento}</td>
                        <td>
                          {Number(jogo.preco).toLocaleString('pt-BR', {
                            style: 'currency',
                            currency: 'BRL',
                          })}
                        </td>
                        <td>{jogo.estoque}</td>
                        <td>
                          {jogo.ativo ? (
                            <span className="badge text-bg-success">Ativo</span>
                          ) : (
                            <span className="badge text-bg-secondary">Inativo</span>
                          )}
                        </td>
                        <td>
                          <div className="d-flex justify-content-end gap-2">
                            <Link
                              to={`/admin/jogos/${jogo.id}/editar`}
                              className="btn btn-outline-primary btn-sm"
                            >
                              Editar
                            </Link>
                            {jogo.ativo && (
                              <button
                                type="button"
                                className="btn btn-outline-danger btn-sm"
                                onClick={() => desativar(jogo)}
                                disabled={desativandoId !== null}
                              >
                                {desativandoId === jogo.id
                                  ? 'Desativando...'
                                  : 'Desativar'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <Paginacao
                pagina={pagina}
                totalPaginas={totalPaginas}
                aoMudarPagina={mudarPagina}
              />
            </>
          )}
        </div>
      </div>
    </section>
  )
}

export default Jogos
