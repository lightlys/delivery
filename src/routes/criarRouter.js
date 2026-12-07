const express = require('express');

// Monta as 5 rotas REST de um controlador
module.exports = function criarRouter(controller) {
  const router = express.Router();

  // Valida o :id antes de chegar ao controlador
  router.param('id', (req, res, next, id) => {
    if (!/^\d+$/.test(id)) return res.status(400).json({ erro: 'ID inválido' });
    next();
  });

  router.post('/', controller.criar);        // Criar
  router.get('/', controller.listar);        // Listar
  router.get('/:id', controller.buscar);     // Buscar por id
  router.put('/:id', controller.atualizar);  // Atualizar
  router.delete('/:id', controller.remover); // Remover

  return router;
};
