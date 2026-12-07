const express = require('express');
const criarRouter = require('./criarRouter');

const router = express.Router();

router.use('/categorias', criarRouter(require('../controllers/categoriaController')));
router.use('/produtos', criarRouter(require('../controllers/produtoController')));
router.use('/clientes', criarRouter(require('../controllers/clienteController')));
router.use('/pedidos', criarRouter(require('../controllers/pedidoController')));

module.exports = router;
