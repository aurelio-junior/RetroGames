import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  jogoApi,
  plataformaApi,
  generoApi,
  condicaoJogoApi,
} from '../../api/servicos'
import {
  obterMensagemErro,
  obterErrosDosCampos,
} from '../../api/erros'
import {
  Carregando,
  MensagemErro,
} from '../../components/MensagensEstado'

const formularioInicial = {
  nome: '',
  descricao: '',
  anoLancamento: '',
  preco: '',
  estoque: '0',
  idPlataforma: '',
  idCondicaoJogo: '',
  idsGeneros: [],
}

function mensagemCampo(erros, campo) {
  const erro = erros?.[campo]

  if (Array.isArray(erro)) return erro[0] || ''
  return typeof erro === 'string' ? erro : ''
}

function FormularioJogo() {
  const { id } = useParams()
  const navigate = useNavigate()
  const estaEditando = Boolean(id)

  const [formulario, setFormulario] = useState(formularioInicial)
  const [plataformas, setPlataformas] = useState([])
  const [generos, setGeneros] = useState([])
  const [condicoes, setCondicoes] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroCarregamento, setErroCarregamento] = useState('')
  const [erroOperacao, setErroOperacao] = useState('')
  const [errosCampos, setErrosCampos] = useState({})
  const [enviando, setEnviando] = useState(false)

  useEffect(() => {
    let ativo = true

    async function carregarDados() {
      setCarregando(true)
      setErroCarregamento('')

      try {
        const [listaPlataformas, listaGeneros, listaCondicoes, jogo] =
          await Promise.all([
            plataformaApi.listar(),
            generoApi.listar(),
            condicaoJogoApi.listar(),
            estaEditando ? jogoApi.buscarPorId(id) : Promise.resolve(null),
          ])

        if (!ativo) return

        setPlataformas(listaPlataformas)
        setGeneros(listaGeneros)
        setCondicoes(listaCondicoes)

        if (jogo) {
          setFormulario({
            nome: jogo.nome ?? '',
            descricao: jogo.descricao ?? '',
            anoLancamento: String(jogo.anoLancamento ?? ''),
            preco: String(jogo.preco ?? ''),
            estoque: String(jogo.estoque ?? 0),
            idPlataforma: String(jogo.idPlataforma ?? ''),
            idCondicaoJogo: String(jogo.idCondicaoJogo ?? ''),
            idsGeneros: (jogo.generos || []).map((genero) => genero.id),
          })
        }
      } catch (erroApi) {
        if (ativo) {
          setErroCarregamento(obterMensagemErro(erroApi))
        }
      } finally {
        if (ativo) setCarregando(false)
      }
    }

    carregarDados()

    return () => {
      ativo = false
    }
  }, [id, estaEditando])

  function atualizarCampo(evento) {
    const { name, value } = evento.target

    setFormulario((atual) => ({
      ...atual,
      [name]: value,
    }))

    setErrosCampos((atuais) => ({
      ...atuais,
      [name]: undefined,
    }))
  }

  function alternarGenero(idGenero) {
    setFormulario((atual) => {
      const selecionados = atual.idsGeneros.includes(idGenero)
        ? atual.idsGeneros.filter((idAtual) => idAtual !== idGenero)
        : [...atual.idsGeneros, idGenero]

      return { ...atual, idsGeneros: selecionados }
    })

    setErrosCampos((atuais) => ({
      ...atuais,
      idsGeneros: undefined,
    }))
  }

  async function salvar(evento) {
    evento.preventDefault()
    setEnviando(true)
    setErroOperacao('')
    setErrosCampos({})

    const dados = {
      nome: formulario.nome.trim(),
      descricao: formulario.descricao.trim() || null,
      anoLancamento: Number(formulario.anoLancamento),
      preco: Number(formulario.preco),
      estoque: Number(formulario.estoque),
      idPlataforma: Number(formulario.idPlataforma),
      idCondicaoJogo: Number(formulario.idCondicaoJogo),
      idsGeneros: formulario.idsGeneros,
    }

    try {
      if (estaEditando) {
        await jogoApi.alterar(id, dados)
      } else {
        await jogoApi.inserir(dados)
      }

      navigate('/admin/jogos', {
        state: {
          mensagem: estaEditando
            ? 'Jogo alterado com sucesso.'
            : 'Jogo cadastrado com sucesso.',
        },
      })
    } catch (erroApi) {
      setErroOperacao(obterMensagemErro(erroApi))
      setErrosCampos(obterErrosDosCampos(erroApi))
    } finally {
      setEnviando(false)
    }
  }

  if (carregando) {
    return <Carregando mensagem="Carregando dados do formulário..." />
  }

  if (erroCarregamento) {
    return (
      <section className="container py-4">
        <MensagemErro mensagem={erroCarregamento} />
        <Link to="/admin/jogos" className="btn btn-outline-secondary">
          Voltar para jogos
        </Link>
      </section>
    )
  }

  return (
    <section className="container py-4">
      <div className="mb-4">
        <Link
          to="/admin/jogos"
          className="text-decoration-none small"
        >
          ← Voltar para jogos
        </Link>
        <h1 className="h3 fw-bold mt-2">
          {estaEditando ? 'Editar jogo' : 'Cadastrar jogo'}
        </h1>
        <p className="text-muted mb-0">
          Informe os dados do jogo e suas classificações.
        </p>
      </div>

      {erroOperacao && (
        <div className="alert alert-danger" role="alert">
          {erroOperacao}
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={salvar} noValidate>
            <div className="row g-3">
              <div className="col-12">
                <label htmlFor="nome" className="form-label">
                  Nome do jogo
                </label>
                <input
                  id="nome"
                  name="nome"
                  className={`form-control ${errosCampos.nome ? 'is-invalid' : ''}`}
                  value={formulario.nome}
                  onChange={atualizarCampo}
                  disabled={enviando}
                />
                {mensagemCampo(errosCampos, 'nome') && (
                  <div className="invalid-feedback">
                    {mensagemCampo(errosCampos, 'nome')}
                  </div>
                )}
              </div>

              <div className="col-12">
                <label htmlFor="descricao" className="form-label">
                  Descrição
                </label>
                <textarea
                  id="descricao"
                  name="descricao"
                  className="form-control"
                  rows="4"
                  value={formulario.descricao}
                  onChange={atualizarCampo}
                  disabled={enviando}
                />
              </div>

              <div className="col-12 col-md-4">
                <label htmlFor="anoLancamento" className="form-label">
                  Ano de lançamento
                </label>
                <input
                  id="anoLancamento"
                  name="anoLancamento"
                  type="number"
                  className={`form-control ${errosCampos.anoLancamento ? 'is-invalid' : ''}`}
                  value={formulario.anoLancamento}
                  onChange={atualizarCampo}
                  disabled={enviando}
                />
                {mensagemCampo(errosCampos, 'anoLancamento') && (
                  <div className="invalid-feedback">
                    {mensagemCampo(errosCampos, 'anoLancamento')}
                  </div>
                )}
              </div>

              <div className="col-12 col-md-4">
                <label htmlFor="preco" className="form-label">
                  Preço (R$)
                </label>
                <input
                  id="preco"
                  name="preco"
                  type="number"
                  min="0.01"
                  step="0.01"
                  className={`form-control ${errosCampos.preco ? 'is-invalid' : ''}`}
                  value={formulario.preco}
                  onChange={atualizarCampo}
                  disabled={enviando}
                />
                {mensagemCampo(errosCampos, 'preco') && (
                  <div className="invalid-feedback">
                    {mensagemCampo(errosCampos, 'preco')}
                  </div>
                )}
              </div>

              <div className="col-12 col-md-4">
                <label htmlFor="estoque" className="form-label">
                  Estoque
                </label>
                <input
                  id="estoque"
                  name="estoque"
                  type="number"
                  min="0"
                  step="1"
                  className={`form-control ${errosCampos.estoque ? 'is-invalid' : ''}`}
                  value={formulario.estoque}
                  onChange={atualizarCampo}
                  disabled={enviando}
                />
                {mensagemCampo(errosCampos, 'estoque') && (
                  <div className="invalid-feedback">
                    {mensagemCampo(errosCampos, 'estoque')}
                  </div>
                )}
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="idPlataforma" className="form-label">
                  Plataforma
                </label>
                <select
                  id="idPlataforma"
                  name="idPlataforma"
                  className={`form-select ${errosCampos.idPlataforma ? 'is-invalid' : ''}`}
                  value={formulario.idPlataforma}
                  onChange={atualizarCampo}
                  disabled={enviando}
                >
                  <option value="">Selecione uma plataforma</option>
                  {plataformas.map((plataforma) => (
                    <option key={plataforma.id} value={plataforma.id}>
                      {plataforma.nome}
                    </option>
                  ))}
                </select>
                {mensagemCampo(errosCampos, 'idPlataforma') && (
                  <div className="invalid-feedback">
                    {mensagemCampo(errosCampos, 'idPlataforma')}
                  </div>
                )}
              </div>

              <div className="col-12 col-md-6">
                <label htmlFor="idCondicaoJogo" className="form-label">
                  Condição do jogo
                </label>
                <select
                  id="idCondicaoJogo"
                  name="idCondicaoJogo"
                  className={`form-select ${errosCampos.idCondicaoJogo ? 'is-invalid' : ''}`}
                  value={formulario.idCondicaoJogo}
                  onChange={atualizarCampo}
                  disabled={enviando}
                >
                  <option value="">Selecione uma condição</option>
                  {condicoes.map((condicao) => (
                    <option key={condicao.id} value={condicao.id}>
                      {condicao.descricao}
                    </option>
                  ))}
                </select>
                {mensagemCampo(errosCampos, 'idCondicaoJogo') && (
                  <div className="invalid-feedback">
                    {mensagemCampo(errosCampos, 'idCondicaoJogo')}
                  </div>
                )}
              </div>

              <div className="col-12">
                <fieldset
                  className={`border rounded p-3 ${errosCampos.idsGeneros ? 'border-danger' : ''}`}
                >
                  <legend className="float-none w-auto px-2 fs-6">
                    Gêneros
                  </legend>

                  <div className="row g-2">
                    {generos.map((genero) => (
                      <div className="col-12 col-sm-6 col-lg-4" key={genero.id}>
                        <div className="form-check">
                          <input
                            id={`genero-${genero.id}`}
                            type="checkbox"
                            className="form-check-input"
                            checked={formulario.idsGeneros.includes(genero.id)}
                            onChange={() => alternarGenero(genero.id)}
                            disabled={enviando}
                          />
                          <label
                            className="form-check-label"
                            htmlFor={`genero-${genero.id}`}
                          >
                            {genero.nome}
                          </label>
                        </div>
                      </div>
                    ))}
                  </div>

                  {mensagemCampo(errosCampos, 'idsGeneros') && (
                    <div className="text-danger small mt-2">
                      {mensagemCampo(errosCampos, 'idsGeneros')}
                    </div>
                  )}
                </fieldset>
              </div>
            </div>

            <div className="d-flex flex-wrap gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={enviando}
              >
                {enviando
                  ? 'Salvando...'
                  : estaEditando
                    ? 'Salvar alterações'
                    : 'Cadastrar jogo'}
              </button>

              <Link
                to="/admin/jogos"
                className="btn btn-outline-secondary"
              >
                Cancelar
              </Link>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

export default FormularioJogo
