const { tratarErro, selecionar } = require('./helpers');

// Fábrica de controladores: gera POST, GET (lista e por id), PUT e DELETE para um Model.
//  - campos:  campos aceitos no body
//  - include: relacionamentos que devem vir junto na resposta
//  - nome:    nome da entidade usado nas mensagens
module.exports = function crudController(Model, { nome, campos, include = [] }) {
  return {
    async criar(req, res) {
      try {
        const criado = await Model.create(selecionar(req.body, campos));
        const completo = await Model.findByPk(criado.id, { include });
        res.status(201).json(completo);
      } catch (e) { tratarErro(res, e, 'criar'); }
    },

    async listar(req, res) {
      try {
        const registros = await Model.findAll({ include, order: [['id', 'ASC']] });
        res.status(200).json(registros);
      } catch (e) { tratarErro(res, e, 'listar'); }
    },

    async buscar(req, res) {
      try {
        const registro = await Model.findByPk(req.params.id, { include });
        if (!registro) return res.status(404).json({ erro: `${nome} não encontrado(a)` });
        res.status(200).json(registro);
      } catch (e) { tratarErro(res, e, 'buscar'); }
    },

    async atualizar(req, res) {
      try {
        const registro = await Model.findByPk(req.params.id);
        if (!registro) return res.status(404).json({ erro: `${nome} não encontrado(a)` });
        await registro.update(selecionar(req.body, campos));
        const completo = await Model.findByPk(registro.id, { include });
        res.status(200).json(completo);
      } catch (e) { tratarErro(res, e, 'atualizar'); }
    },

    async remover(req, res) {
      try {
        const registro = await Model.findByPk(req.params.id);
        if (!registro) return res.status(404).json({ erro: `${nome} não encontrado(a)` });
        await registro.destroy();
        res.status(200).json({ mensagem: `${nome} removido(a) com sucesso` });
      } catch (e) { tratarErro(res, e, 'remover'); }
    }
  };
};
