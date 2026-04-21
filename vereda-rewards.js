const express = require('express');
const router = express.Router();
const {bcryptVereda} = require('./bcryptvereda.js');
const admin = require('firebase-admin');
const db = admin.firestore();

router.post("/reedemar-giftcard", async (req, res) => {
    const body = req.body;
    const headers = req.headers;
    if (body === undefined || !body || Object.keys(body).length === 0) {
        return res.status(400).json({ message: "Corpo incompleto." })
    };

    if (headers === undefined || !headers || Object.keys(headers).length === 0) {
        return res.status(400).json({ message: "Headers faltando." });
    };
    
    const codigo = body["code"];
    const id = body["userid"];
    const apikey = headers["api-key"];
    if (id === undefined || !id || typeof id !== 'string' || id.trim() === '') {
        return res.status(400).json({ message:  "ID inválido." });
    };

    if (codigo === undefined || !codigo || typeof codigo !== 'string' || codigo.trim() === '') {
        return res.status(400).json({ message: "Código inválido." });
    };

    if (apikey === undefined || !apikey || typeof apikey !== 'string' || apikey.trim() === '') {
        return res.status(400).json({ message: "API Key está faltando." });
    };

    
    try {
        const codigoRef = await db.collection('codigos').doc(codigo).get();

        if (!codigoRef.exists) {
            return res.status(404).json({ message: "Código inválido ou não encontrado." });
        };

        const objeto = db.collection('codigos').doc(codigo);
        const datona = codigoRef.data();
        const apioriginalhash = datona.apikey;
        const certo = await bcryptVereda.CompararHashQ(apikey, apioriginalhash);

        if (!certo) {
            return res.status(403).json({ message: "API Key inválida." });
        };

        const usado = datona.usado;

        if (usado) {
            return res.status(403).json({ message: "Código já usado." });
        };

        const valor = datona.valor;
        
        await objeto.update({ usado: true, id: id, resgatado: true });
        
        return res.status(200).json({ message: "Sucesso - Valor: rewardvalue", rewardvalue: valor });
    } catch(err) {
        console.log(err);
        return res.status(500).json({ message: "HTTP 500 - Internal Server Error" })
    };
});

module.exports = router;