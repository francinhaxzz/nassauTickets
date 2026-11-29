// Servidor Principal Express (API REST NassauTickets)
const express = require('express');
const cors = require('cors');
const path = require('path');

const senhaRoutes = require('./routes/senhaRoutes');
const guicheRoutes = require('./routes/guicheRoutes');

const app = express();

// Middlewares essenciais
app.use(cors());
app.use(express.json());

// Se desejar servir as páginas do front-end diretamente pelo backend
app.use(express.static(path.join(__dirname, '../../frontend')));

// Registro de Rotas da API
app.use('/api/senhas', senhaRoutes);
app.use('/api/guiches', guicheRoutes);

// Rota de Healthcheck
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'API NassauTickets ativa', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Servidor rodando com sucesso na porta ${PORT}`);
    console.log(`Documentação / Endpoints: http://localhost:${PORT}/health`);
});

module.exports = app;
