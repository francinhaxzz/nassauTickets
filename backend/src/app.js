// Servidor Principal Express (API REST NassauTickets)
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const express = require('express');
const cors = require('cors');

const senhaRoutes = require('./routes/senhaRoutes');
const guicheRoutes = require('./routes/guicheRoutes');
const authRoutes = require('./routes/authRoutes');

if (!process.env.ADMIN_PASSWORD) {
    console.warn('[AVISO] ADMIN_PASSWORD não definida em backend/.env — o login do painel interno ficará indisponível.');
}

const app = express();

// Middlewares essenciais
app.use(cors());
app.use(express.json());

// Se desejar servir as páginas do front-end diretamente pelo backend
app.use(express.static(path.join(__dirname, '../../frontend')));

// Registro de Rotas da API
app.use('/api/auth', authRoutes);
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
