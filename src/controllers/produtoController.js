const { Produto, Categoria } = require('../models');
const crudController = require('./crudController');

module.exports = crudController(Produto, {
  nome: 'Produto',
  campos: ['nome', 'descricao', 'preco', 'disponivel', 'categoriaId'],
  include: [{ model: Categoria, as: 'categoria' }]
});
