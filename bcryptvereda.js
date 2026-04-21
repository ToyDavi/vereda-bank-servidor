const bcrypt = require('bcrypt');
const saltRounds = 12;
const admin = require('firebase-admin');

// Tenta inicializar apenas se ainda não foi inicializado
if (!admin.apps.length) {
    const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    admin.initializeApp({
        credential: admin.credential.cert(serviceAccount)
    });
}

const db = admin.firestore();

const bcryptVereda = {
    async Comparar(senhaDigitada, usuario) {
        const usuarioDoc = await db.collection('contas').doc(usuario).get();
        if (!usuarioDoc.exists) return false;
        
        const data = usuarioDoc.data();
        const senha = data.senha;

        return await bcrypt.compare(senhaDigitada, senha);
    },

    async CompararHashQ(dado, hash) {
        return await bcrypt.compare(dado, hash);
    },

    async Hashear(dadoDigitado) {
        try {
            return await bcrypt.hash(dadoDigitado, saltRounds);
        } catch(error) {
            console.error("Erro no Hash:", error);
            return null;
        }
    }
};

module.exports = { bcryptVereda };
