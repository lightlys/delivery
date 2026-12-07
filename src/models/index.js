const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const STATUS_PEDIDO = ['recebido', 'em_preparo', 'saiu_para_entrega', 'entregue', 'cancelado'];

// ---------- Entidades ----------
const Categoria = sequelize.define('Categoria', {
  nome: { type: DataTypes.STRING(60), allowNull: false, unique: true, validate: { notEmpty: true } }
}, { tableName: 'categorias' });

const Produto = sequelize.define('Produto', {
  nome: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true } },
  descricao: { type: DataTypes.STRING(255), allowNull: true },
  preco: { type: DataTypes.DECIMAL(10, 2), allowNull: false, validate: { min: 0 } },
  disponivel: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }
}, { tableName: 'produtos' });

const Cliente = sequelize.define('Cliente', {
  nome: { type: DataTypes.STRING(100), allowNull: false, validate: { notEmpty: true } },
  telefone: { type: DataTypes.STRING(20), allowNull: false, validate: { notEmpty: true } },
  endereco: { type: DataTypes.STRING(255), allowNull: false, validate: { notEmpty: true } }
}, { tableName: 'clientes' });

const Pedido = sequelize.define('Pedido', {
  status: {
    type: DataTypes.STRING(30), allowNull: false, defaultValue: 'recebido',
    validate: { isIn: [STATUS_PEDIDO] }
  },
  total: { type: DataTypes.DECIMAL(10, 2), allowNull: false, defaultValue: 0 },
  observacao: { type: DataTypes.STRING(255), allowNull: true }
}, { tableName: 'pedidos' });

const ItemPedido = sequelize.define('ItemPedido', {
  quantidade: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 1 } },
  precoUnitario: { type: DataTypes.DECIMAL(10, 2), allowNull: false }
}, { tableName: 'itens_pedido' });

// ---------- Relacionamentos (geram as chaves estrangeiras) ----------
// Categoria 1:N Produto
Categoria.hasMany(Produto, { foreignKey: { name: 'categoriaId', allowNull: false }, as: 'produtos' });
Produto.belongsTo(Categoria, { foreignKey: { name: 'categoriaId', allowNull: false }, as: 'categoria' });

// Cliente 1:N Pedido
Cliente.hasMany(Pedido, { foreignKey: { name: 'clienteId', allowNull: false }, as: 'pedidos' });
Pedido.belongsTo(Cliente, { foreignKey: { name: 'clienteId', allowNull: false }, as: 'cliente' });

// Pedido 1:N ItemPedido (apagar o pedido apaga os itens)
Pedido.hasMany(ItemPedido, { foreignKey: { name: 'pedidoId', allowNull: false }, as: 'itens', onDelete: 'CASCADE' });
ItemPedido.belongsTo(Pedido, { foreignKey: { name: 'pedidoId', allowNull: false }, as: 'pedido', onDelete: 'CASCADE' });

// Produto 1:N ItemPedido
Produto.hasMany(ItemPedido, { foreignKey: { name: 'produtoId', allowNull: false }, as: 'itensPedido' });
ItemPedido.belongsTo(Produto, { foreignKey: { name: 'produtoId', allowNull: false }, as: 'produto' });

module.exports = { sequelize, STATUS_PEDIDO, Categoria, Produto, Cliente, Pedido, ItemPedido };
