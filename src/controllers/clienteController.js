const { Cliente } = require('../models');
const crudController = require('./crudController');

module.exports = crudController(Cliente, {
  nome: 'Cliente',
  campos: ['nome', 'telefone', 'endereco']
});
