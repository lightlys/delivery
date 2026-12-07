const { Categoria } = require('../models');
const crudController = require('./crudController');

module.exports = crudController(Categoria, { nome: 'Categoria', campos: ['nome'] });
