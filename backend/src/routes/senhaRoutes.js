// Rotas HTTP para manipulação de Senhas
const express = require('express');
const router = express.Router();
const senhaController = require('../controllers/senhaController');
const authAdmin = require('../middlewares/authAdmin');

// Públicas: usadas pelo Totem e pelo Painel TV
router.post('/emitir', senhaController.emitir);
router.get('/status-fila', senhaController.statusFila);

// Restritas ao Painel Interno (exigem login com a senha do admin)
router.post('/chamar', authAdmin, senhaController.chamarProxima);
router.post('/:id/chamar-novamente', authAdmin, senhaController.chamarNovamente);
router.patch('/:id/iniciar', authAdmin, senhaController.iniciar);
router.patch('/:id/finalizar', authAdmin, senhaController.finalizar);
router.patch('/:id/nao-compareceu', authAdmin, senhaController.marcarNaoCompareceu);

module.exports = router;
