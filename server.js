require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./src/models');
const rotas = require('./src/routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public')); // serve o frontend

app.use('/api', rotas);

// Rota de API inexistente
app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));

// JSON malformado e erros inesperados
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido' });
  console.error(err);
  res.status(500).json({ erro: 'Erro interno do servidor' });
});

sequelize.authenticate()
  .then(() => sequelize.sync()) // cria as tabelas se ainda não existirem
  .then(() => app.listen(PORT, () => console.log(`Servidor rodando em http://localhost:${PORT}`)))
  .catch((e) => {
    console.error('Falha ao conectar no PostgreSQL. Confira o arquivo .env:', e.message);
    process.exit(1);
  });
