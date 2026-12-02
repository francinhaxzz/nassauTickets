// Middleware que exige o token do admin (header "Authorization: Bearer <token>")
const authService = require('../services/authService');

function authAdmin(req, res, next) {
    const cabecalho = req.headers.authorization || '';
    const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : null;

    if (!authService.validarToken(token)) {
        return res.status(401).json({ erro: 'Acesso restrito. Faça login no painel interno.' });
    }
    return next();
}

module.exports = authAdmin;
