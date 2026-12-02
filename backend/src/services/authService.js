// Serviço de autenticação do Painel Interno (admin) — senha única definida no .env
const crypto = require('crypto');

const DURACAO_TOKEN_MS = (Number(process.env.ADMIN_SESSAO_HORAS) || 8) * 60 * 60 * 1000;

// Se ADMIN_TOKEN_SECRET não estiver no .env, gera um segredo aleatório a cada início
// do servidor (as sessões abertas expiram quando o servidor reinicia).
const SEGREDO = process.env.ADMIN_TOKEN_SECRET || crypto.randomBytes(32).toString('hex');

function senhaConfigurada() {
    return Boolean(process.env.ADMIN_PASSWORD);
}

// Compara em tempo constante para não vazar informação pelo tempo de resposta
function senhaCorreta(senhaInformada) {
    if (!senhaConfigurada() || typeof senhaInformada !== 'string') return false;
    const a = crypto.createHash('sha256').update(senhaInformada).digest();
    const b = crypto.createHash('sha256').update(process.env.ADMIN_PASSWORD).digest();
    return crypto.timingSafeEqual(a, b);
}

function assinar(conteudo) {
    return crypto.createHmac('sha256', SEGREDO).update(conteudo).digest('base64url');
}

// Token no formato <payload base64url>.<assinatura HMAC>
function gerarToken() {
    const expiraEm = Date.now() + DURACAO_TOKEN_MS;
    const payload = Buffer.from(JSON.stringify({ perfil: 'admin', exp: expiraEm })).toString('base64url');
    return { token: `${payload}.${assinar(payload)}`, expiraEm };
}

function validarToken(token) {
    if (typeof token !== 'string' || !token.includes('.')) return false;
    const [payload, assinatura] = token.split('.');
    const esperada = assinar(payload);
    if (!assinatura || assinatura.length !== esperada.length) return false;
    if (!crypto.timingSafeEqual(Buffer.from(assinatura), Buffer.from(esperada))) return false;

    try {
        const dados = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
        return dados.perfil === 'admin' && Date.now() < dados.exp;
    } catch {
        return false;
    }
}

module.exports = { senhaConfigurada, senhaCorreta, gerarToken, validarToken };
