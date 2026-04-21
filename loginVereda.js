const express = require('express');
const router = express.Router();
const admin = require('firebase-admin');
const db = admin.firestore();

const { bcryptVereda } = require('./bcryptvereda.js');



router.get('/logar-ou-informacoes', async (req, res) => {
    const headers = req.headers;

    if (headers === undefined || !headers || Object.keys(headers).length === 0) {
        return res.status(400).json({ message: 'Headers is missing' });
    };
    const senha = req.headers["senha"];
    const usuario = req.headers["usuariocpf"];

    if (senha === undefined || typeof senha !== 'string' || senha.trim() === '') {
        return res.status(400).json({ message: "Invalid password."});
    };

    if (usuario === undefined || typeof usuario !== 'string' || usuario.trim() === "") {
        return res.status(400).json({ message: "Invalid user." });
    }

    try {
        const referenciaDaConta = await db.collection('contas').doc(usuario).get();

        if (!referenciaDaConta.exists) {
            return res.status(404).json({ message: 'Usuário não existe.' });
        };

        const data = referenciaDaConta.data();
        
        const Certo = await bcryptVereda.Comparar(senha, usuario);

        if (!Certo) {
            return res.status(401).json({ message: 'Senha incorreta.' });
        };

        const nome = data.nome;
        const saldo = data.saldo;
        const idade = data.idade;
        res.status(200).json({ message: '200 Sucess', name: nome, saldo: saldo, idade: idade });
        console.log('Sucesso! Conta nome: ', nome, ' , saldo: ', saldo, ' , CPF: ', usuario);
    } catch(err) {
        console.log(err);
        return res.status(500).json({ message: 'HTTP 500: Erro interno do servidor.' });
    }
});


module.exports = router;
