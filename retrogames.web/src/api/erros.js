export function obterMensagemErro(erro) {
  if (!erro?.response) {
    return 'Não foi possível conectar ao servidor.'
  }

  return erro.response.data?.errorMessage
    || 'Ocorreu um erro ao processar a solicitação.'
}

export function obterErrosDosCampos(erro) {
  const resposta = erro?.response?.data

  if (resposta?.responseCode !== 3) {
    return {}
  }

  const erros = resposta.data

  if (!erros || typeof erros !== 'object' || Array.isArray(erros)) {
    return {}
  }

  return erros
}
