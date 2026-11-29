import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  jogoApi,
  plataformaApi,
  generoApi,
} from '../../api/servicos'
import { obterMensagemErro } from '../../api/erros'
import {
  Carregando,
  MensagemErro,
  EstadoVazio,
} from '../../components/MensagensEstado'
import CardJogo from '../../components/CardJogo'
import Paginacao from '../../components/Paginacao'

const TAMANHO_PAGINA = 12

function Catalogo() {
  const [searchParams, setSearchParams] = useSearchParams()

  const busca = searchParams.get('busca') || ''
  const idPlataforma = searchParams.get('idPlataforma') || ''
  const idGenero = searchParams.get('idGenero') || ''
  const pagina = Math.max(1, Number(searchParams.get('pagina')) || 1)

  const [textoBusca, setTextoBusca] = useState(busca)
  const [jogos, setJogos] = useState([])
  const [totalPaginas, setTotalPaginas] = useState(0)
  const [totalItens, setTotalItens] = useState(0)
  const [plataformas, setPlataformas] = useState([])
  const [generos, setGeneros] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [erroFiltros, setErroFiltros] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [tentativaFiltros, setTentativaFiltros] = useState(0)

  useEffect(() => {
    setTextoBusca(busca)
  }, [busca])

  useEffect(() => {
    let ativo = true

    async function carregarFiltros() {
      try {
        const [listaPlataformas, listaGeneros] = await Promise.all([
          plataformaApi.listar(),
          generoApi.listar(),
        ])

        if (ativo) {
          setPlataformas(listaPlataformas)
          setGeneros(listaGeneros)
          setErroFiltros('')
        }
      } catch (erroApi) {
        if (ativo) {
          setErroFiltros(obterMensagemErro(erroApi))
        }
      }
    }

    carregarFiltros()

    return () => {
      ativo = false
    }
  }, [tentativaFiltros])

  useEffect(() => {
    let ativo = true

    async function carregarJogos() {
      setCarregando(true)
      setErro('')

      try {
        const resultado = await jogoApi.listar({
          busca: busca || undefined,
          idPlataforma: idPlataforma || undefined,
          idGenero: idGenero || undefined,
          pagina,
          tamanhoPagina: TAMANHO_PAGINA,
        })

        if (ativo) {
          setJogos(resultado.itens)
          setTotalPaginas(resultado.totalPaginas)
          setTotalItens(resultado.totalItens)
        }
      } catch (erroApi) {
        if (ativo) {
          setErro(obterMensagemErro(erroApi))
          setJogos([])
          setTotalPaginas(0)
          setTotalItens(0)
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregarJogos()

    return () => {
      ativo = false
    }
  }, [busca, idPlataforma, idGenero, pagina, tentativa])

  const atualizarFiltros = useCallback((alteracoes) => {
    const novosParametros = new URLSearchParams(searchParams)

    Object.entries(alteracoes).forEach(([chave, valor]) => {
      if (valor) {
        novosParametros.set(chave, valor)
      } else {
        novosParametros.delete(chave)
      }
    })

    novosParametros.set('pagina', '1')
    setSearchParams(novosParametros)
  }, [searchParams, setSearchParams])

  function pesquisar(evento) {
    evento.preventDefault()
    atualizarFiltros({ busca: textoBusca.trim() })
  }

  function mudarPagina(novaPagina) {
    const novosParametros = new URLSearchParams(searchParams)
    novosParametros.set('pagina', String(novaPagina))
    setSearchParams(novosParametros)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <section>
      <div className="mb-4">
        <h1 className="display-5 fw-bold">Catálogo de jogos</h1>
        <p className="text-muted">
          Explore os clássicos dos videogames.
        </p>
      </div>

      <form onSubmit={pesquisar} className="row g-3 mb-4">
        <div className="col-12 col-lg-5">
          <label htmlFor="busca" className="form-label">
            Buscar jogo
          </label>
          <input
            id="busca"
            type="search"
            className="form-control"
            placeholder="Digite o nome do jogo..."
            value={textoBusca}
            onChange={(evento) => setTextoBusca(evento.target.value)}
          />
        </div>

        <div className="col-12 col-md-5 col-lg-3">
          <label htmlFor="plataforma" className="form-label">
            Plataforma
          </label>
          <select
            id="plataforma"
            className="form-select"
            value={idPlataforma}
            onChange={(evento) =>
              atualizarFiltros({ idPlataforma: evento.target.value })
            }
          >
            <option value="">Todas as plataformas</option>
            {plataformas.map((plataforma) => (
              <option key={plataforma.id} value={plataforma.id}>
                {plataforma.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-5 col-lg-2">
          <label htmlFor="genero" className="form-label">
            Gênero
          </label>
          <select
            id="genero"
            className="form-select"
            value={idGenero}
            onChange={(evento) =>
              atualizarFiltros({ idGenero: evento.target.value })
            }
          >
            <option value="">Todos os gêneros</option>
            {generos.map((genero) => (
              <option key={genero.id} value={genero.id}>
                {genero.nome}
              </option>
            ))}
          </select>
        </div>

        <div className="col-12 col-md-2 col-lg-2 d-flex align-items-end">
          <button type="submit" className="btn btn-primary w-100">
            Buscar
          </button>
        </div>
      </form>

      {erroFiltros && (
        <MensagemErro
          mensagem={erroFiltros}
          aoTentarNovamente={() => setTentativaFiltros((valor) => valor + 1)}
        />
      )}

      {carregando ? (
        <Carregando mensagem="Carregando jogos..." />
      ) : erro ? (
        <MensagemErro
          mensagem={erro}
          aoTentarNovamente={() => setTentativa((valor) => valor + 1)}
        />
      ) : jogos.length === 0 ? (
        <EstadoVazio titulo="Nenhum jogo encontrado.">
          Tente alterar a busca ou os filtros selecionados.
        </EstadoVazio>
      ) : (
        <>
          <div className="d-flex justify-content-between align-items-center mb-3">
            <p className="text-muted mb-0">
              {totalItens} {totalItens === 1 ? 'jogo encontrado' : 'jogos encontrados'}
            </p>
            <small className="text-muted">
              Página {pagina} de {totalPaginas}
            </small>
          </div>

          <div className="row g-4">
            {jogos.map((jogo) => (
              <div className="col-12 col-md-6 col-lg-4" key={jogo.id}>
                <CardJogo jogo={jogo} />
              </div>
            ))}
          </div>

          <Paginacao
            pagina={pagina}
            totalPaginas={totalPaginas}
            aoMudarPagina={mudarPagina}
          />
        </>
      )}
    </section>
  )
}

export default Catalogo
