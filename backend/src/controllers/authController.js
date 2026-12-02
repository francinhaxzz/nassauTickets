// Controlador de autenticação do Painel Interno
const authService = require('../services/authService');

// Limite simples contra tentativas repetidas: 5 erros por IP bloqueiam por 1 minuto
const MAX_TENTATIVAS = 5;
const BLOQUEIO_MS = 60 * 1000;
const tentativas = new Map(); // ip -> { erros, bloqueadoAte }

const authController = {
    // POST /api/auth/login  { senha }
    login(req, res) {
        if (!authService.senhaConfigurada()) {
            return res.status(503).json({ erro: 'Senha do admin não configurada no servidor (ADMIN_PASSWORD no .env).' });
        }

        const ip = req.ip;
        const registro = tentativas.get(ip) || { erros: 0, bloqueadoAte: 0 };

        if (registro.bloqueadoAte > Date.now()) {
            const segundos = Math.ceil((registro.bloqueadoAte - Date.now()) / 1000);
            return res.status(429).json({ erro: `Muitas tentativas. Tente novamente em ${segundos}s.` });
        }

        const { senha } = req.body || {};
        if (!authService.senhaCorreta(senha)) {
            registro.erros += 1;
            if (registro.erros >= MAX_TENTATIVAS) {
                registro.erros = 0;
                registro.bloqueadoAte = Date.now() + BLOQUEIO_MS;
            }
            tentativas.set(ip, registro);
            return res.status(401).json({ erro: 'Senha incorreta.' });
        }

        tentativas.delete(ip);
        const { token, expiraEm } = authService.gerarToken();
        return res.status(200).json({ sucesso: true, token, expiraEm });
    },

    // GET /api/auth/verificar  (protegida pelo middleware authAdmin)
    verificar(req, res) {
        return res.status(200).json({ sucesso: true });
    }
};

module.exports = authController;
