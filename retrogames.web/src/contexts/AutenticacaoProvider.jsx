import { useCallback, useEffect, useMemo, useState } from 'react'
import { autenticacaoApi } from '../api/servicos'
import AutenticacaoContext from './autenticacaoContext'

export function AutenticacaoProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [carregando, setCarregando] = useState(true)

  useEffect(() => {
    let ativo = true

    async function verificarSessao() {
      try {
        const usuarioAtual = await autenticacaoApi.usuarioAtual()

        if (ativo) {
          setUsuario(usuarioAtual)
        }
      } catch {
        if (ativo) {
          setUsuario(null)
        }
      } finally {
        if (ativo) {
          setCarregando(false)
        }
      }
    }

    function tratarSessaoExpirada() {
      setUsuario(null)
    }

    window.addEventListener('sessao:expirada', tratarSessaoExpirada)
    verificarSessao()

    return () => {
      ativo = false
      window.removeEventListener('sessao:expirada', tratarSessaoExpirada)
    }
  }, [])

  const entrar = useCallback(async (email, senha) => {
    const usuarioAutenticado = await autenticacaoApi.entrar(email, senha)
    setUsuario(usuarioAutenticado)
    return usuarioAutenticado
  }, [])

  const sair = useCallback(async () => {
    try {
      await autenticacaoApi.sair()
    } finally {
      setUsuario(null)
    }
  }, [])

  const valor = useMemo(() => ({
    usuario,
    carregando,
    estaAutenticado: Boolean(usuario),
    ehAdministrador: usuario?.idPerfil === 1,
    entrar,
    sair,
  }), [usuario, carregando, entrar, sair])

  return (
    <AutenticacaoContext.Provider value={valor}>
      {children}
    </AutenticacaoContext.Provider>
  )
}
