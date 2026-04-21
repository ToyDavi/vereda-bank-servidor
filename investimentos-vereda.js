const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');
const db = admin.firestore();
const { bcryptVereda } = require('./bcrypt-vereda');

// --- FUNÇÕES AUXILIARES ---

async function SaldoSuficiente(Valor, CPF) {
    try {
        const snap = await db.collection('contas').doc(CPF).get(); // Adicionado await

        if (!snap.exists) {
            return { error: "Conta não encontrada." };
        }

        const data = snap.data();
        // Retorna true se tiver saldo, false se não tiver
        return data.saldo >= Valor; 

    } catch (err) {
        console.error(err);
        return { error: "Erro ao consultar saldo." };
    }
}

async function VerificarInvestimentos(CPF) {
    try {
        const snapshot = await db.collection('contas').doc(CPF).get();
        if (!snapshot.exists) return { erro: "CPF não encontrado." };

        const data = snapshot.data();
        if (!data.investimentos) {
            await db.collection('contas').doc(CPF).update({ investimentos: [] });
            data.investimentos = [];
        }
        return { sucesso: true, investimentos: data.investimentos };
    } catch (err) {
        return { erro: err.message };
    }
}

async function CriarInvestimento(Nome, ValorInvestido, TaxaDeJuros, CPF) {
    try {
        const check = await VerificarInvestimentos(CPF);
        if (check.erro) return check;

        const novoInvest = { 
            nome: Nome, 
            valorInicial: ValorInvestido, 
            valorAtual: ValorInvestido, 
            taxa: TaxaDeJuros, 
            dataInicio: new Date(), 
            ultimaAtualizacao: new Date(), 
            id: Date.now() 
        };
        
        await db.collection('contas').doc(CPF).update({
            investimentos: admin.firestore.FieldValue.arrayUnion(novoInvest),
            saldo: admin.firestore.FieldValue.increment(-ValorInvestido) // DESCONTA DO SALDO!
        });

        return { sucesso: true };
    } catch (err) {
        return { erro: err.message };
    }
}

// --- ROTA ---

router.post('/criar-investimento', async (req, res) => {
    const { senha, cpf } = req.headers; // Pegando do header
    const { investimento } = req.body;

    // Validação básica de existência
    if (!senha || !cpf || !investimento || Object.keys(investimento).length === 0) {
        return res.status(400).json({ message: "Dados incompletos no Header ou Body." });
    }

    if (!investimento.investido || investimento.investido < 1) {
        return res.status(400).json({ message: "Valor inválido (mínimo R$ 1)." });
    }
    
    try {
        // 1. Validar Senha
        const senhaValida = await bcryptVereda.Comparar(senha, cpf);
        if (!senhaValida) return res.status(401).json({ message: "Senha incorreta." });

        // 2. Verificar Saldo
        const temSuficiente = await SaldoSuficiente(investimento.investido, cpf);
        
        if (temSuficiente.error) return res.status(500).json({ message: temSuficiente.error });
        if (temSuficiente === false) return res.status(403).json({ message: "Saldo insuficiente." });

        // 3. Criar e Descontar
        const resultado = await CriarInvestimento("Poupança", investimento.investido, 10, cpf);

        if (!resultado.sucesso) {
            return res.status(500).json({ message: "Erro ao processar investimento." });
        }

        return res.status(200).json({ message: "Investimento realizado com sucesso!" });

    } catch (err) {
        console.log(err);
        return res.status(500).json({ message: "Erro interno." });
    }
});

module.exports = router; // Corrigido para exportar o router
