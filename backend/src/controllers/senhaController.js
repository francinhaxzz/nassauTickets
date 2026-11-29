// Controlador HTTP das Rotas de Senhas
const filaService = require('../services/filaService');

const senhaController = {
    // POST /api/senhas/emitir
    async emitir(req, res) {
        try {
            const { tipo } = req.body;
            if (!['SP', 'SE', 'SG'].includes(tipo)) {
                return res.status(400).json({ erro: 'Tipo de senha inválido. Utilize SP, SE ou SG.' });
            }

            const senha = await filaService.gerarSenha(tipo);
            return res.status(201).json({
                sucesso: true,
                mensagem: 'Senha emitida com sucesso',
                senha
            });
        } catch (err) {
            return res.status(500).json({ erro: err.message });
        }
    },

    // POST /api/senhas/chamar
    async chamarProxima(req, res) {
        try {
            const { guiche, atendente } = req.body;
            if (!guiche) {
                return res.status(400).json({ erro: 'Identificação do guichê é obrigatória.' });
            }

            const senha = await filaService.chamarProxima(guiche, atendente);
            if (!senha) {
                return res.status(200).json({ sucesso: false, mensagem: 'Não há utentes na fila de espera.' });
            }

            return res.status(200).json({
                sucesso: true,
                mensagem: 'Próxima senha chamada com sucesso',
                senha
            });
        } catch (err) {
            return res.status(400).json({ erro: err.message });
        }
    },

    // POST /api/senhas/:id/chamar-novamente
    async chamarNovamente(req, res) {
        try {
            const { id } = req.params;
            const { guiche } = req.body;
            const senha = await filaService.chamarNovamente(id, guiche);
            return res.status(200).json({ sucesso: true, mensagem: 'Última chamada realizada', senha });
        } catch (err) {
            return res.status(400).json({ erro: err.message });
        }
    },

    // PATCH /api/senhas/:id/iniciar
    async iniciar(req, res) {
        try {
            const { id } = req.params;
            const senha = await filaService.iniciarAtendimento(id);
            return res.status(200).json({ sucesso: true, mensagem: 'Atendimento iniciado', senha });
        } catch (err) {
            return res.status(400).json({ erro: err.message });
        }
    },

    // PATCH /api/senhas/:id/finalizar
    async finalizar(req, res) {
        try {
            const { id } = req.params;
            const { guiche } = req.body;
            const senha = await filaService.finalizarAtendimento(id, guiche);
            return res.status(200).json({ sucesso: true, mensagem: 'Atendimento finalizado com sucesso', senha });
        } catch (err) {
            return res.status(400).json({ erro: err.message });
        }
    },

    // PATCH /api/senhas/:id/nao-compareceu
    async marcarNaoCompareceu(req, res) {
        try {
            const { id } = req.params;
            const { guiche } = req.body;
            const senha = await filaService.marcarNaoCompareceu(id, guiche);
            return res.status(200).json({ sucesso: true, mensagem: 'Senha descartada por não comparecimento', senha });
        } catch (err) {
            return res.status(400).json({ erro: err.message });
        }
    },

    // GET /api/senhas/fila-status
    async statusFila(req, res) {
        try {
            const status = await filaService.obterStatusFilas();
            return res.status(200).json(status);
        } catch (err) {
            return res.status(500).json({ erro: err.message });
        }
    }
};

module.exports = senhaController;
