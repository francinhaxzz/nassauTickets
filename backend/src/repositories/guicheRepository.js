// Repositório de estado dos guichês operacionais
const pool = require('../config/database');

const memoriaGuiches = {
    'Guichê 01': { id: 'Guichê 01', atendente_nome: 'João F.', status: 'LIVRE', senha_atual_id: null },
    'Guichê 02': { id: 'Guichê 02', atendente_nome: 'Maria S.', status: 'LIVRE', senha_atual_id: null },
    'Guichê 03': { id: 'Guichê 03', atendente_nome: 'Carlos E.', status: 'LIVRE', senha_atual_id: null },
    'Guichê 04': { id: 'Guichê 04', atendente_nome: 'Ana P.', status: 'LIVRE', senha_atual_id: null }
};

const guicheRepository = {
    async obterPorId(guicheId) {
        return memoriaGuiches[guicheId] || { id: guicheId, atendente_nome: 'Atendente', status: 'LIVRE', senha_atual_id: null };
    },

    async vincularSenha(guicheId, senhaId) {
        if (!memoriaGuiches[guicheId]) {
            memoriaGuiches[guicheId] = { id: guicheId, atendente_nome: 'Atendente', status: 'OCUPADO', senha_atual_id: senhaId };
        } else {
            memoriaGuiches[guicheId].status = 'OCUPADO';
            memoriaGuiches[guicheId].senha_atual_id = senhaId;
        }
        return memoriaGuiches[guicheId];
    },

    async desvincularSenha(guicheId) {
        if (memoriaGuiches[guicheId]) {
            memoriaGuiches[guicheId].status = 'LIVRE';
            memoriaGuiches[guicheId].senha_atual_id = null;
        }
        return memoriaGuiches[guicheId];
    },

    async listarTodos() {
        return Object.values(memoriaGuiches);
    }
};

module.exports = guicheRepository;
