// Rotas HTTP para Guichês e Relatórios de Gestão
const express = require('express');
const router = express.Router();
const guicheController = require('../controllers/guicheController');

router.get('/', guicheController.listar);
router.get('/relatorio-gestao', guicheController.relatorio);

module.exports = router;
