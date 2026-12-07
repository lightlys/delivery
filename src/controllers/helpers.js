const { ValidationError, ForeignKeyConstraintError } = require('sequelize');

// Cria um erro com status HTTP para ser tratado em tratarErro()
function erro(status, mensagem) {
  const e = new Error(mensagem);
  e.status = status;
  return e;
}

// Converte qualquer erro na resposta HTTP adequada
function tratarErro(res, e, acao) {
  if (e.status) return res.status(e.status).json({ erro: e.message });

  if (e instanceof ValidationError) {
    // inclui UniqueConstraintError (valor duplicado)
    return res.status(400).json({ erro: e.errors.map((x) => x.message).join('; ') });
  }
  if (e instanceof ForeignKeyConstraintError) {
    if (acao === 'remover') {
      return res.status(409).json({ erro: 'Não é possível remover: existem registros vinculados a este item' });
    }
    return res.status(400).json({ erro: 'Referência inválida: o registro relacionado não existe' });
  }
  console.error(e);
  return res.status(500).json({ erro: 'Erro interno do servidor' });
}

// Copia somente os campos permitidos do body (evita enviar campos indevidos)
function selecionar(origem, campos) {
  const resultado = {};
  for (const campo of campos) {
    if (origem[campo] !== undefined) resultado[campo] = origem[campo];
  }
  return resultado;
}

module.exports = { erro, tratarErro, selecionar };
