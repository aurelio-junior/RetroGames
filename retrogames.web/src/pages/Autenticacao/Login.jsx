import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { obterMensagemErro } from '../../api/erros'
import { useAutenticacao } from '../../hooks/useAutenticacao'

function Login() {
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [mensagemErro, setMensagemErro] = useState('')

  const { entrar } = useAutenticacao()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  async function handleSubmit(evento) {
    evento.preventDefault()
    setMensagemErro('')
    setEnviando(true)

    try {
      await entrar(email, senha)

      const voltarPara = searchParams.get('voltarPara')
      const destino = voltarPara?.startsWith('/') && !voltarPara.startsWith('//')
        ? voltarPara
        : '/'

      navigate(destino, { replace: true })
    } catch (erro) {
      setMensagemErro(obterMensagemErro(erro))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-md-7 col-lg-5">
        <div className="card shadow-sm border-0">
          <div className="card-body p-4 p-md-5">
            <div className="text-center mb-4">
              <h1 className="h3 fw-bold">Entrar</h1>
              <p className="text-secondary mb-0">
                Acesse sua conta RetroGames
              </p>
            </div>

            {mensagemErro && (
              <div className="alert alert-danger" role="alert">
                {mensagemErro}
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="mb-3">
                <label htmlFor="email" className="form-label">
                  E-mail
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-control"
                  value={email}
                  onChange={(evento) => setEmail(evento.target.value)}
                  autoComplete="username"
                  required
                  disabled={enviando}
                />
              </div>

              <div className="mb-4">
                <label htmlFor="senha" className="form-label">
                  Senha
                </label>
                <input
                  id="senha"
                  type="password"
                  className="form-control"
                  value={senha}
                  onChange={(evento) => setSenha(evento.target.value)}
                  autoComplete="current-password"
                  required
                  disabled={enviando}
                />
              </div>

              <button
                type="submit"
                className="btn btn-dark w-100"
                disabled={enviando}
              >
                {enviando ? 'Entrando...' : 'Entrar'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login
