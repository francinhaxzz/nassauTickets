// Controlador de Guichês e Dashboard de Gestão
const guicheRepository = require('../repositories/guicheRepository');
const relatorioService = require('../services/relatorioService');

const guicheController = {
    // GET /api/guiches
    async listar(req, res) {
        try {
            const guiches = await guicheRepository.listarTodos();
            return res.status(200).json(guiches);
        } catch (err) {
            return res.status(500).json({ erro: err.message });
        }
    },

    // GET /api/guiches/relatorio
    async relatorio(req, res) {
        try {
            const dashboard = await relatorioService.obterDashboard();
            return res.status(200).json(dashboard);
        } catch (err) {
            return res.status(500).json({ erro: err.message });
        }
    }
};

module.exports = guicheController;
