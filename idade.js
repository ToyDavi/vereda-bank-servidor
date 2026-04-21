const express = require('express');
const router = express.Router();

const admin = require('firebase-admin');

// Tenta inicializar apenas se ainda não foi inicializado
if (!admin.apps.length) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();

// Lembre-se de importar a instância do seu banco de dados Firestore
// Exemplo: const db = require('../firebaseConfig'); 

router.post('/age', async (req, res) => {
    const { idade, cpf } = req.body;

    // Validação básica para garantir que os dados chegaram
    if (!idade || !cpf) {
        return res.status(400).json({ error: "Os campos 'idade' e 'cpf' são obrigatórios." });
        console.log("Campos de idade primeiro erro");
    }

    try {
        // Referência direta ao documento usando o CPF
        const contaRef = db.collection('contas').doc(cpf);
        const contaSnap = await contaRef.get();

        // Verifica se o documento realmente existe no Firestore
        if (!contaSnap.exists) {
            return res.status(404).json({ error: "Conta não encontrada para o CPF informado." });
            console.log("Conta não encontrada segundo erro");
        }

        // Como o doc existe, atualizamos apenas o campo 'idade'
        await contaRef.update({
            idade: idade
        });

        return res.status(200).json({ 
            message: "Idade atualizada com sucesso!", 
            novaIdade: idade 
        });

        console.log("'sucesso'");

    } catch (error) {
        console.error("Erro ao buscar/atualizar o Firestore:", error);
        return res.status(500).json({ error: "Erro interno no servidor ao processar a requisição." });
    }
});

module.exports = router;
