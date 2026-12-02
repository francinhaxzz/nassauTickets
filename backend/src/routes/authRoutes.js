// Rotas HTTP de autenticação do Painel Interno
const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authAdmin = require('../middlewares/authAdmin');

router.post('/login', authController.login);
router.get('/verificar', authAdmin, authController.verificar);

module.exports = router;
