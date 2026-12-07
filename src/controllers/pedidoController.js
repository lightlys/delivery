const { sequelize, Pedido, ItemPedido, Cliente, Produto } = require('../models');
const { erro, tratarErro, selecionar } = require('./helpers');

const incluir = [
  { model: Cliente, as: 'cliente' },
  { model: ItemPedido, as: 'itens', include: [{ model: Produto, as: 'produto' }] }
];

// POST /api/pedidos
// body: { clienteId, observacao, itens: [{ produtoId, quantidade }] }
exports.criar = async (req, res) => {
  const { clienteId, observacao, itens } = req.body;
  if (!clienteId || !Array.isArray(itens) || itens.length === 0) {
    return res.status(400).json({ erro: 'Informe o clienteId e ao menos um item no pedido' });
  }

  try {
    // Transação: ou salva o pedido E os itens, ou não salva nada
    const pedidoId = await sequelize.transaction(async (t) => {
      const cliente = await Cliente.findByPk(clienteId, { transaction: t });
      if (!cliente) throw erro(404, 'Cliente não encontrado');

      let total = 0;
      const linhas = [];
      for (const item of itens) {
        const quantidade = Number(item.quantidade);
        if (!Number.isInteger(quantidade) || quantidade < 1) {
          throw erro(400, 'Quantidade inválida: use um número inteiro maior que zero');
        }
        const produto = await Produto.findByPk(item.produtoId, { transaction: t });
        if (!produto) throw erro(404, `Produto ${item.produtoId} não encontrado`);
        if (!produto.disponivel) throw erro(400, `O produto "${produto.nome}" está indisponível`);

        total += Number(produto.preco) * quantidade;
        linhas.push({ produtoId: produto.id, quantidade, precoUnitario: produto.preco });
      }

      const pedido = await Pedido.create(
        { clienteId, observacao, total: Math.round(total * 100) / 100 },
        { transaction: t }
      );
      await ItemPedido.bulkCreate(
        linhas.map((l) => ({ ...l, pedidoId: pedido.id })),
        { transaction: t }
      );
      return pedido.id;
    });

    const completo = await Pedido.findByPk(pedidoId, { include: incluir });
    res.status(201).json(completo);
  } catch (e) { tratarErro(res, e, 'criar'); }
};

// GET /api/pedidos
exports.listar = async (req, res) => {
  try {
    const where = req.query.status ? { status: req.query.status } : undefined;
    const pedidos = await Pedido.findAll({ where, include: incluir, order: [['id', 'DESC']] });
    res.status(200).json(pedidos);
  } catch (e) { tratarErro(res, e, 'listar'); }
};

// GET /api/pedidos/:id
exports.buscar = async (req, res) => {
  try {
    const pedido = await Pedido.findByPk(req.params.id, { include: incluir });
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });
    res.status(200).json(pedido);
  } catch (e) { tratarErro(res, e, 'buscar'); }
};

// PUT /api/pedidos/:id  (somente status e observação podem mudar)
exports.atualizar = async (req, res) => {
  try {
    const pedido = await Pedido.findByPk(req.params.id);
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });
    await pedido.update(selecionar(req.body, ['status', 'observacao']));
    const completo = await Pedido.findByPk(pedido.id, { include: incluir });
    res.status(200).json(completo);
  } catch (e) { tratarErro(res, e, 'atualizar'); }
};

// DELETE /api/pedidos/:id  (os itens são apagados em cascata)
exports.remover = async (req, res) => {
  try {
    const pedido = await Pedido.findByPk(req.params.id);
    if (!pedido) return res.status(404).json({ erro: 'Pedido não encontrado' });
    await pedido.destroy();
    res.status(200).json({ mensagem: 'Pedido removido com sucesso' });
  } catch (e) { tratarErro(res, e, 'remover'); }
};
