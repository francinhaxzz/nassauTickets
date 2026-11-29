// Repositório de acesso a dados para senhas (com suporte a banco e fallback de memória)
const pool = require('../config/database');

// Memória local para execução direta de testes sem dependência de banco ativo
let memoriaSenhas = [];
let memoriaContadores = { SP: 0, SE: 0, SG: 0, data: new Date().toISOString().slice(0, 10) };

const senhaRepository = {
    async obterContadorDiario(tipo) {
        const hoje = new Date().toISOString().slice(0, 10);
        if (memoriaContadores.data !== hoje) {
            memoriaContadores = { SP: 0, SE: 0, SG: 0, data: hoje };
        }
        memoriaContadores[tipo] = (memoriaContadores[tipo] || 0) + 1;
        return memoriaContadores[tipo];
    },

    async salvar(senha) {
        memoriaSenhas.push(senha);
        try {
            const query = `
                INSERT INTO senhas (id, tipo, status, data_emissao, chamadas_count)
                VALUES (?, ?, ?, ?, ?)
            `;
            await pool.execute(query, [senha.id, senha.tipo, senha.status, senha.emissionTime, 0]);
        } catch (err) {
            // Segue com armazenamento em memória caso MySQL não esteja ligado
        }
        return senha;
    },

    async buscarPorId(id) {
        const local = memoriaSenhas.find(s => s.id === id);
        if (local) return local;
        try {
            const [rows] = await pool.execute('SELECT * FROM senhas WHERE id = ?', [id]);
            return rows[0] || null;
        } catch (err) {
            return null;
        }
    },

    async buscarFilaPorTipo(tipo) {
        return memoriaSenhas.filter(s => s.status === 'AGUARDANDO' && s.tipo === tipo);
    },

    async buscarProximaSenhaPorTipo(tipo) {
        return memoriaSenhas.find(s => s.status === 'AGUARDANDO' && s.tipo === tipo) || null;
    },

    async atualizar(senha) {
        const idx = memoriaSenhas.findIndex(s => s.id === senha.id);
        if (idx !== -1) {
            memoriaSenhas[idx] = { ...memoriaSenhas[idx], ...senha };
        }
        try {
            const query = `
                UPDATE senhas 
                SET status = ?, guiche = ?, atendente_id = ?, data_primeira_chamada = ?, 
                    data_segunda_chamada = ?, data_inicio_atendimento = ?, data_fim_atendimento = ?, chamadas_count = ?
                WHERE id = ?
            `;
            await pool.execute(query, [
                senha.status,
                senha.guiche || null,
                senha.atendente_id || null,
                senha.callTimes?.[0] || null,
                senha.callTimes?.[1] || null,
                senha.startTime || null,
                senha.endTime || null,
                senha.callCount || 0,
                senha.id
            ]);
        } catch (err) {
            // Fallback de memória ativo
        }
        return memoriaSenhas[idx] || senha;
    },

    async listarTodas() {
        return memoriaSenhas;
    }
};

module.exports = senhaRepository;
