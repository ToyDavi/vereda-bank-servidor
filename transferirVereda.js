const express = require('express');
const router = express.Router();
const { bcryptVereda } = require('./bcryptvereda.js');
const admin = require('firebase-admin');
const db = admin.firestore();



router.post('/transferir', async (req, res) => {
    const body = req.body;

    if (body === undefined || !body || Object.keys(body).length === 0) {
        return res.status(400).json({ message: 'Body is missing' });
    };

    const remetentecpf = req.body["remetente"];
    const autorizacao = req.headers["authorization"];
    const destinatariocpf = req.body["destinatario"];
    const valor = req.body['valor'];

    // VERIFICAÇÕES DA REQUISIÇÃO

    if (valor === undefined || !valor || typeof valor !== 'number') {
        return res.status(400).json({ message: 'O valor é inválido ou está faltando.' });
    };

    

    if (remetentecpf === undefined || !remetentecpf || typeof remetentecpf !== 'string' || remetentecpf.trim() === '') {
        return res.status(400).json({ message: 'O remetente é inválido ou está faltando.' });
    };

    if (autorizacao === undefined || !autorizacao || typeof autorizacao !== 'string' || autorizacao.trim() === '') {
        return res.status(400).json({ message: 'Autorização é inválida ou está faltando.' });
    };

    if (destinatariocpf === undefined || !destinatariocpf || typeof destinatariocpf !== 'string' || destinatariocpf.trim() === '') {
        return res.status(400).json({ message: 'Destinatario é inválido ou está faltando.' });
    };

    // PRINCIPAL

    if (destinatariocpf === remetentecpf) {
        return res.status(403).json({ message: 'Você não pode fazer uma transferência para si mesmo!' });
    };

    if (valor < 1) {
        return res.status(400).json({ message: 'Por favor, insira um valor válido.' });
    };
    
    try {
        const contaReferencia = await db.collection('contas').doc(remetentecpf).get();
        const destinatarioReferencia = await db.collection('contas').doc(destinatariocpf).get();

        // VERIFICAÇÃO SE POSSUI CONTA
        if (!contaReferencia.exists) {
            return res.status(404).json({ message: 'O usuário não existe!' });
        };

        if (!destinatarioReferencia.exists) {
            return res.status(404).json({ message: 'O destinatário não existe!' });
        };

        // USUÁRIOS POSSUEM CONTA

        const dataDaConta = contaReferencia.data();
        const saldo = dataDaConta.saldo;
        const dataDoDest = destinatarioReferencia.data();
        const saldoDest = dataDoDest.saldo;
        const nomeDoDest = dataDoDest.nome;
        const Certo = await bcryptVereda.Comparar(autorizacao, remetentecpf);

        if (!Certo) {
            return res.status(403).json({ message: 'Senha inválida!' });
        }
        if (saldo < valor) {
           return res.status(403).json({ message: 'Você não tem saldo suficiente para essa transação!' });
        };

        // Saldo do destinatário é o saldo dele, mais o valor da transferência.
        const NovoSaldoDesti = saldoDest + valor;

        // Saldo do remetente é o saldo dele, menos o valor da transferencia.
        const NovoSaldoRemet = saldo - valor;

        const referenciaParaSetRemetente = await db.collection('contas').doc(remetentecpf);
        const referenciaParaSetDestinatario = await db.collection('contas').doc(destinatariocpf);

        referenciaParaSetRemetente.update({ saldo: NovoSaldoRemet });
        referenciaParaSetDestinatario.update({ saldo: NovoSaldoDesti });

        const data = {
            remetente: dataDaConta.nome,
            destinatario: nomeDoDest,
            valor: valor,
            remetenteCPF: remetentecpf,
            destinatarioCPF: destinatariocpf,
            data: Date.now()
        };

        await db.collection('transacoes').add(data);
        console.log("Transação adicionada.");
        console.log('Nova transação feita! Remetente CPF: ', remetentecpf, ' . Destinatário CPF: ', destinatariocpf);
        res.status(200).json({ message: 'Sucesso.', DestName: nomeDoDest, saldoAtual: NovoSaldoRemet });
    } catch(err)  {
        console.log(err);
        res.status(500).json({ message: 'HTTP 500 Internal Server Error' });
    };
});

module.exports = router;
