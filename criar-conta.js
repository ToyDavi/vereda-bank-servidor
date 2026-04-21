const express = require('express');
const router = express.Router();
const cpfDoVereda = require('./cpfvereda.js');
const {bcryptVereda} = require('./bcryptvereda.js');
const admin = require('firebase-admin');
const db = admin.firestore();


router.post('/criar-conta', async (req, res) => {
    const body = req.body;
    const headers = req.headers;
    
    if (body === undefined || !body || Object.keys(body).length === 0) {
        return res.status(400).json({ message: "Body is missing." });
    };

    if (headers === undefined || !headers || Object.keys(headers).length === 0) {
        return res.status(400).json({ message: "Headers is missing." });
    };

    
    const senha = body["senha"];
    const Nome = body["nome"];
    const email = body["email"];
    
    if (Nome === undefined || !Nome || typeof Nome !== 'string' || Nome.trim() === '') {
        return res.status(400).json({ message: 'Name is invalid.' });
    };
    
    if (senha === undefined || !senha || typeof senha !== 'string' || senha.trim() === '') {
        return res.status(400).json({ message: 'Password is missing or invalid.' });
    };

    if (email === undefined || !email || typeof email !== 'string' || email.trim() === '') {
        return res.status(400).json({ message: 'Email is missing or invalid.' });
    };

    try {
        const cpf = await cpfDoVereda.VE(cpfDoVereda.GerarCPF());
        const HashDaSenha = await bcryptVereda.Hashear(senha);

        if (HashDaSenha === null) {
            return res.status(500).json({ message: 'Internal server error' });
        };

        const dados = {
            nome: Nome,
            cpf: cpf,
            email: email,
            senha: HashDaSenha,
            saldo: 0,
            idade: null
        };

        const referencia = db.collection('contas').doc(cpf);
        await referencia.set(dados);
        console.log('Criado com sucesso! Dados: ', dados);
        return res.status(201).json({ message: "Criado com sucesso.", cpf: cpf});
    } catch(err) {
        console.log(err);
        return res.status(500).json({ message: 'Erro interno do servidor.' });
    };
});

module.exports = router;
