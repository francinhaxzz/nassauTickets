// Rotas HTTP para manipulação de Senhas
const express = require('express');
const router = express.Router();
const senhaController = require('../controllers/senhaController');

router.post('/emitir', senhaController.emitir);
router.post('/chamar', senhaController.chamarProxima);
router.post('/:id/chamar-novamente', senhaController.chamarNovamente);
router.patch('/:id/iniciar', senhaController.iniciar);
router.patch('/:id/finalizar', senhaController.finalizar);
router.patch('/:id/nao-compareceu', senhaController.marcarNaoCompareceu);
router.get('/status-fila', senhaController.statusFila);

module.exports = router;
