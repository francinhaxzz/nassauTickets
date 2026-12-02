// Serviço de Fila e Regras de Negócio do Atendimento Laboratorial
const senhaRepository = require('../repositories/senhaRepository');
const guicheRepository = require('../repositories/guicheRepository');

let lastCalledType = null; // Regra de alternância da fila: [SP] -> [SE|SG] -> [SP] -> [SE|SG]

const filaService = {
    // Validação de horário de funcionamento (07h às 17h)
    verificarExpediente() {
        const agora = new Date();
        const hora = agora.getHours();
        return hora >= 7 && hora < 17;
    },

    // Geração de senha no formato padronizado: YYMMDD-PPSQ (ex: 261129-SP001)
    async gerarSenha(tipo) {
        const agora = new Date();
        const yy = String(agora.getFullYear()).slice(-2);
        const mm = String(agora.getMonth() + 1).padStart(2, '0');
        const dd = String(agora.getDate()).padStart(2, '0');

        const sequencial = await senhaRepository.obterContadorDiario(tipo);
        const sq = String(sequencial).padStart(3, '0');
        const codigo = `${yy}${mm}${dd}-${tipo}${sq}`;

        const novaSenha = {
            id: codigo,
            tipo: tipo,
            status: 'AGUARDANDO',
            emissionTime: agora.toISOString(),
            callTimes: [],
            startTime: null,
            endTime: null,
            guiche: null,
            atendente_id: null,
            callCount: 0
        };

        await senhaRepository.salvar(novaSenha);
        return novaSenha;
    },

    // Algoritmo de Priorização conforme especificação UNINASSAU:
    // [SP] -> [SE|SG] -> [SP] -> [SE|SG]
    async selecionarProximaSenha() {
        const filaSP = await senhaRepository.buscarFilaPorTipo('SP');
        const filaSE = await senhaRepository.buscarFilaPorTipo('SE');
        const filaSG = await senhaRepository.buscarFilaPorTipo('SG');

        let escolhida = null;

        if (lastCalledType !== 'SP' && filaSP.length > 0) {
            escolhida = filaSP[0];
            lastCalledType = 'SP';
        } else {
            if (filaSE.length > 0) {
                escolhida = filaSE[0];
                lastCalledType = 'SE';
            } else if (filaSG.length > 0) {
                escolhida = filaSG[0];
                lastCalledType = 'SG';
            } else if (filaSP.length > 0) {
                escolhida = filaSP[0];
                lastCalledType = 'SP';
            }
        }

        return escolhida;
    },

    // Chamar próxima senha com trava de segurança de guichê
    async chamarProxima(guicheId, atendenteNome) {
        const guiche = await guicheRepository.obterPorId(guicheId);

        // TRAVA OPERACIONAL: Não permite chamar se o guichê já possui atendimento pendente
        if (guiche.status === 'OCUPADO' && guiche.senha_atual_id) {
            const senhaAtual = await senhaRepository.buscarPorId(guiche.senha_atual_id);
            if (senhaAtual && !['ATENDIDA', 'NAO_COMPARECEU'].includes(senhaAtual.status)) {
                throw new Error(`O ${guicheId} já possui a senha ${senhaAtual.id} em andamento. Conclua o atendimento atual antes de chamar a próxima.`);
            }
        }

        const proxima = await this.selecionarProximaSenha();
        if (!proxima) {
            return null;
        }

        const agora = new Date().toISOString();
        proxima.status = 'CHAMADA';
        proxima.guiche = guicheId;
        proxima.atendente_id = atendenteNome || 'Atendente';
        proxima.callCount = 1;
        proxima.callTimes = [agora];

        await senhaRepository.atualizar(proxima);
        await guicheRepository.vincularSenha(guicheId, proxima.id);

        return proxima;
    },

    // Chamar novamente (Segunda chamada / Última chamada)
    async chamarNovamente(senhaId, guicheId) {
        const senha = await senhaRepository.buscarPorId(senhaId);
        if (!senha) throw new Error('Senha não encontrada.');

        if (senha.status === 'EM_ATENDIMENTO') {
            throw new Error('A senha já está em atendimento.');
        }

        const agora = new Date().toISOString();
        senha.status = 'CHAMADA_NOVAMENTE';
        senha.callCount = (senha.callCount || 1) + 1;
        senha.callTimes.push(agora);

        await senhaRepository.atualizar(senha);
        return senha;
    },

    // Iniciar atendimento presencial no guichê
    async iniciarAtendimento(senhaId) {
        const senha = await senhaRepository.buscarPorId(senhaId);
        if (!senha) throw new Error('Senha não encontrada.');

        senha.status = 'EM_ATENDIMENTO';
        senha.startTime = new Date().toISOString();

        await senhaRepository.atualizar(senha);
        return senha;
    },

    // Finalizar atendimento com sucesso
    async finalizarAtendimento(senhaId, guicheId) {
        const senha = await senhaRepository.buscarPorId(senhaId);
        if (!senha) throw new Error('Senha não encontrada.');

        senha.status = 'ATENDIDA';
        senha.endTime = new Date().toISOString();

        await senhaRepository.atualizar(senha);
        await guicheRepository.desvincularSenha(guicheId || senha.guiche);

        return senha;
    },

    // Marcar como não compareceu (abandono do utente)
    async marcarNaoCompareceu(senhaId, guicheId) {
        const senha = await senhaRepository.buscarPorId(senhaId);
        if (!senha) throw new Error('Senha não encontrada.');

        senha.status = 'NAO_COMPARECEU';
        senha.endTime = new Date().toISOString();

        await senhaRepository.atualizar(senha);
        await guicheRepository.desvincularSenha(guicheId || senha.guiche);

        return senha;
    },

    // Resumo do tamanho das filas por prioridade
    async obterStatusFilas() {
        const filaSP = await senhaRepository.buscarFilaPorTipo('SP');
        const filaSE = await senhaRepository.buscarFilaPorTipo('SE');
        const filaSG = await senhaRepository.buscarFilaPorTipo('SG');

        return {
            SP: filaSP.length,
            SE: filaSE.length,
            SG: filaSG.length
        };
    }
};

module.exports = filaService;
