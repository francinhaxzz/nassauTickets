// Serviço de Métricas, Auditoria e Tempo Médio de Atendimento (TM)
const senhaRepository = require('../repositories/senhaRepository');

const relatorioService = {
    async obterDashboard() {
        const senhas = await senhaRepository.listarTodas();
        const totalEmitidas = senhas.length;
        const atendidas = senhas.filter(s => s.status === 'ATENDIDA');
        const abandonadas = senhas.filter(s => s.status === 'NAO_COMPARECEU');

        // Cálculo da taxa de abandono (parâmetro histórico de 5%)
        const pctAbandono = totalEmitidas > 0 
            ? ((abandonadas.length / totalEmitidas) * 100).toFixed(1) 
            : "0.0";

        // Cálculo do TM real realizado em minutos
        let tmMedioGeralMinutos = 0;
        if (atendidas.length > 0) {
            const totalSegundos = atendidas.reduce((acc, s) => {
                if (!s.startTime || !s.endTime) return acc;
                return acc + ((new Date(s.endTime) - new Date(s.startTime)) / 1000);
            }, 0);
            tmMedioGeralMinutos = (totalSegundos / atendidas.length / 60).toFixed(1);
        }

        // Quantitativo por tipo/prioridade
        const quantitativo = {
            SP: { emitidas: senhas.filter(s => s.tipo === 'SP').length, atendidas: atendidas.filter(s => s.tipo === 'SP').length },
            SE: { emitidas: senhas.filter(s => s.tipo === 'SE').length, atendidas: atendidas.filter(s => s.tipo === 'SE').length },
            SG: { emitidas: senhas.filter(s => s.tipo === 'SG').length, atendidas: atendidas.filter(s => s.tipo === 'SG').length }
        };

        return {
            totalEmitidas,
            totalAtendidas: atendidas.length,
            totalAbandonadas: abandonadas.length,
            taxaAbandonoPercentual: pctAbandono,
            tempoMedioAtendimentoMinutos: tmMedioGeralMinutos,
            quantitativoPorPrioridade: quantitativo,
            auditoriaRecente: senhas.slice(-20).reverse()
        };
    }
};

module.exports = relatorioService;
