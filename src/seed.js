// Recria as tabelas e insere dados de teste. ATENÇÃO: apaga os dados existentes.
const { sequelize, Categoria, Produto, Cliente, Pedido, ItemPedido } = require('./models');

(async () => {
  try {
    await sequelize.sync({ force: true });

    const [pizzas, lanches, bebidas, sobremesas] = await Categoria.bulkCreate([
      { nome: 'Pizzas' }, { nome: 'Lanches' }, { nome: 'Bebidas' }, { nome: 'Sobremesas' }
    ], { returning: true });

    const produtos = await Produto.bulkCreate([
      { nome: 'Pizza Margherita', descricao: 'Molho de tomate, mussarela e manjericão', preco: 39.9, categoriaId: pizzas.id },
      { nome: 'Pizza Calabresa', descricao: 'Calabresa fatiada e cebola', preco: 42.5, categoriaId: pizzas.id },
      { nome: 'X-Burger', descricao: 'Pão, hambúrguer, queijo e salada', preco: 24.9, categoriaId: lanches.id },
      { nome: 'X-Bacon', descricao: 'Hambúrguer, queijo e bacon crocante', preco: 29.9, categoriaId: lanches.id },
      { nome: 'Refrigerante Lata', descricao: '350 ml', preco: 6.0, categoriaId: bebidas.id },
      { nome: 'Suco Natural', descricao: 'Laranja, 500 ml', preco: 9.5, categoriaId: bebidas.id },
      { nome: 'Pudim', descricao: 'Pudim de leite condensado', preco: 12.0, categoriaId: sobremesas.id },
      { nome: 'Brownie', descricao: 'Com sorvete de creme', preco: 15.0, categoriaId: sobremesas.id, disponivel: false }
    ], { returning: true });

    const clientes = await Cliente.bulkCreate([
      { nome: 'Maria Silva', telefone: '(47) 99999-1111', endereco: 'Rua das Flores, 120' },
      { nome: 'João Souza', telefone: '(47) 99999-2222', endereco: 'Av. Central, 450' },
      { nome: 'Ana Pereira', telefone: '(47) 99999-3333', endereco: 'Rua XV de Novembro, 88' }
    ], { returning: true });

    const pedido = await Pedido.create({
      clienteId: clientes[0].id, total: 52.9, observacao: 'Sem cebola', status: 'em_preparo'
    });
    await ItemPedido.bulkCreate([
      { pedidoId: pedido.id, produtoId: produtos[0].id, quantidade: 1, precoUnitario: 39.9 },
      { pedidoId: pedido.id, produtoId: produtos[5].id, quantidade: 1, precoUnitario: 9.5 },
      { pedidoId: pedido.id, produtoId: produtos[4].id, quantidade: 0 + 1, precoUnitario: 6.0 }
    ]);
    await pedido.update({ total: 55.4 });

    console.log('Banco populado com sucesso!');
  } catch (e) {
    console.error('Erro no seed:', e.message);
  } finally {
    await sequelize.close();
  }
})();
