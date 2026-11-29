import { useCallback, useEffect, useState } from 'react'
import { plataformaApi } from '../../api/servicos'
import {
  obterMensagemErro,
  obterErrosDosCampos,
} from '../../api/erros'
import {
  Carregando,
  MensagemErro,
  EstadoVazio,
} from '../../components/MensagensEstado'

const formularioInicial = {
  nome: '',
  fabricante: '',
  anoLancamento: '',
}

function mensagemCampo(erros, campo) {
  const erro = erros?.[campo]

  if (Array.isArray(erro)) {
    return erro[0] || ''
  }

  return typeof erro === 'string' ? erro : ''
}

function Plataforma() {
  const [plataformas, setPlataformas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroCarregamento, setErroCarregamento] = useState('')
  const [formulario, setFormulario] = useState(formularioInicial)
  const [plataformaEmEdicao, setPlataformaEmEdicao] = useState(null)
  const [errosCampos, setErrosCampos] = useState({})
  const [erroOperacao, setErroOperacao] = useState('')
  const [mensagemSucesso, setMensagemSucesso] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [excluindoId, setExcluindoId] = useState(null)

  const carregarPlataformas = useCallback(async () => {
    setCarregando(true)
    setErroCarregamento('')

    try {
      const dados = await plataformaApi.listar()
      setPlataformas(Array.isArray(dados) ? dados : [])
    } catch (erro) {
      setErroCarregamento(obterMensagemErro(erro))
    } finally {
      setCarregando(false)
    }
  }, [])

  useEffect(() => {
    carregarPlataformas()
  }, [carregarPlataformas])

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

  function limparFormulario() {
    setFormulario(formularioInicial)
    setPlataformaEmEdicao(null)
    setErrosCampos({})
    setErroOperacao('')
    setMensagemSucesso('')
  }

  function iniciarEdicao(plataforma) {
    setPlataformaEmEdicao(plataforma)
    setFormulario({
      nome: plataforma.nome ?? '',
      fabricante: plataforma.fabricante ?? '',
      anoLancamento: String(plataforma.anoLancamento ?? ''),
    })
    setErrosCampos({})
    setErroOperacao('')
    setMensagemSucesso('')
  }

  async function salvar(evento) {
    evento.preventDefault()

    setEnviando(true)
    setErrosCampos({})
    setErroOperacao('')
    setMensagemSucesso('')

    const dados = {
      nome: formulario.nome.trim(),
      fabricante: formulario.fabricante.trim(),
      anoLancamento: Number(formulario.anoLancamento),
    }

    try {
      let mensagem

      if (plataformaEmEdicao) {
        await plataformaApi.alterar(plataformaEmEdicao.id, dados)
        mensagem = 'Plataforma alterada com sucesso.'
      } else {
        await plataformaApi.inserir(dados)
        mensagem = 'Plataforma cadastrada com sucesso.'
      }

      limparFormulario()
      setMensagemSucesso(mensagem)
      await carregarPlataformas()
    } catch (erro) {
      setErroOperacao(obterMensagemErro(erro))
      setErrosCampos(obterErrosDosCampos(erro))
    } finally {
      setEnviando(false)
    }
  }

  async function excluir(plataforma) {
    const confirmou = window.confirm(
      `Deseja realmente excluir a plataforma "${plataforma.nome}"?`
    )

    if (!confirmou) {
      return
    }

    setExcluindoId(plataforma.id)
    setErroOperacao('')
    setMensagemSucesso('')

    try {
      await plataformaApi.excluir(plataforma.id)

      if (plataformaEmEdicao?.id === plataforma.id) {
        limparFormulario()
      }

      setMensagemSucesso('Plataforma excluída com sucesso.')
      await carregarPlataformas()
    } catch (erro) {
      setErroOperacao(obterMensagemErro(erro))
    } finally {
      setExcluindoId(null)
    }
  }

  return (
    <section className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h1 className="h3 fw-bold mb-1">Administração de plataformas</h1>
          <p className="text-muted mb-0">
            Cadastre, altere e exclua plataformas de jogos.
          </p>
        </div>
      </div>

      {mensagemSucesso && (
        <div className="alert alert-success" role="status">
          {mensagemSucesso}
        </div>
      )}

      {erroOperacao && (
        <div className="alert alert-danger" role="alert">
          {erroOperacao}
        </div>
      )}

      <div className="card shadow-sm mb-4">
        <div className="card-header bg-body">
          <h2 className="h5 mb-0">
            {plataformaEmEdicao ? 'Editar plataforma' : 'Nova plataforma'}
          </h2>
        </div>

        <div className="card-body">
          <form onSubmit={salvar} noValidate>
            <div className="row g-3">
              <div className="col-md-5">
                <label htmlFor="nome" className="form-label">
                  Nome
                </label>
                <input
                  id="nome"
                  name="nome"
                  type="text"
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

              <div className="col-md-4">
                <label htmlFor="fabricante" className="form-label">
                  Fabricante
                </label>
                <input
                  id="fabricante"
                  name="fabricante"
                  type="text"
                  className={`form-control ${errosCampos.fabricante ? 'is-invalid' : ''}`}
                  value={formulario.fabricante}
                  onChange={atualizarCampo}
                  disabled={enviando}
                />
                {mensagemCampo(errosCampos, 'fabricante') && (
                  <div className="invalid-feedback">
                    {mensagemCampo(errosCampos, 'fabricante')}
                  </div>
                )}
              </div>

              <div className="col-md-3">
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
            </div>

            <div className="d-flex flex-wrap gap-2 mt-4">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={enviando}
              >
                {enviando
                  ? 'Salvando...'
                  : plataformaEmEdicao
                    ? 'Salvar alterações'
                    : 'Cadastrar plataforma'}
              </button>

              {plataformaEmEdicao && (
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={limparFormulario}
                  disabled={enviando}
                >
                  Cancelar edição
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

      <div className="card shadow-sm">
        <div className="card-header bg-body d-flex justify-content-between align-items-center">
          <h2 className="h5 mb-0">Plataformas cadastradas</h2>
          <button
            type="button"
            className="btn btn-outline-secondary btn-sm"
            onClick={carregarPlataformas}
            disabled={carregando}
          >
            Atualizar lista
          </button>
        </div>

        <div className="card-body">
          {carregando && (
            <Carregando mensagem="Carregando plataformas..." />
          )}

          {!carregando && erroCarregamento && (
            <MensagemErro
              mensagem={erroCarregamento}
              aoTentarNovamente={carregarPlataformas}
            />
          )}

          {!carregando && !erroCarregamento && plataformas.length === 0 && (
            <EstadoVazio titulo="Nenhuma plataforma cadastrada.">
              Cadastre a primeira plataforma usando o formulário acima.
            </EstadoVazio>
          )}

          {!carregando && !erroCarregamento && plataformas.length > 0 && (
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Fabricante</th>
                    <th>Ano</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {plataformas.map((plataforma) => (
                    <tr key={plataforma.id}>
                      <td className="fw-semibold">{plataforma.nome}</td>
                      <td>{plataforma.fabricante}</td>
                      <td>{plataforma.anoLancamento}</td>
                      <td>
                        <div className="d-flex justify-content-end gap-2">
                          <button
                            type="button"
                            className="btn btn-outline-primary btn-sm"
                            onClick={() => iniciarEdicao(plataforma)}
                            disabled={excluindoId !== null}
                          >
                            Editar
                          </button>
                          <button
                            type="button"
                            className="btn btn-outline-danger btn-sm"
                            onClick={() => excluir(plataforma)}
                            disabled={excluindoId !== null}
                          >
                            {excluindoId === plataforma.id
                              ? 'Excluindo...'
                              : 'Excluir'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Plataforma

