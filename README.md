# Delivery - Trabalho Avaliativo 3 (Programação Web II)

Aplicação Full Stack: Node.js + Express + Sequelize + PostgreSQL no backend; HTML, CSS e JavaScript (fetch) no frontend.

## Como rodar

1. Instale o PostgreSQL e crie o banco:
   ```sql
   CREATE DATABASE delivery;
   ```
2. Copie `.env.example` para `.env` e coloque usuário e senha do seu Postgres.
3. Instale as dependências: `npm install`
4. Crie as tabelas e os dados de teste: `npm run seed` (apaga e recria as tabelas)
5. Inicie: `npm start` e abra http://localhost:3000

## Modelagem

- `categorias` 1:N `produtos` (produtos.categoriaId)
- `clientes` 1:N `pedidos` (pedidos.clienteId)
- `pedidos` 1:N `itens_pedido` (itens_pedido.pedidoId) e `produtos` 1:N `itens_pedido` (itens_pedido.produtoId)

## Endpoints (CRUD completo)

| Recurso | Rotas |
|---|---|
| Categorias | POST/GET `/api/categorias`, GET/PUT/DELETE `/api/categorias/:id` |
| Produtos | POST/GET `/api/produtos`, GET/PUT/DELETE `/api/produtos/:id` |
| Clientes | POST/GET `/api/clientes`, GET/PUT/DELETE `/api/clientes/:id` |
| Pedidos | POST/GET `/api/pedidos` (filtro `?status=`), GET/PUT/DELETE `/api/pedidos/:id` |

Exemplo de criação de pedido:
```json
POST /api/pedidos
{ "clienteId": 1, "observacao": "Sem cebola", "itens": [ { "produtoId": 1, "quantidade": 2 } ] }
```

Status HTTP: 200 (ok), 201 (criado), 400 (dados inválidos), 404 (não encontrado), 409 (registro em uso), 500 (erro interno).
