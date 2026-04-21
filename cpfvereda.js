const { cpf } = require('cpf-cnpj-validator');
const admin = require('firebase-admin');
const db = admin.firestore();

const cpfVereda = {
    // 1. Removido o nome repetido da função e ajustado para sintaxe de objeto
    GerarCPF() {
        const numero = cpf.generate();
        return cpf.format(numero);
    },

    // 2. Ajustado para async Nome() e usando 'this' para chamar funções do próprio objeto
    async VE(cpfParaChecar) {
        const Snap = await db.collection('contas').doc(cpfParaChecar).get();

        if (Snap.exists) {
            // Se o CPF já existe, gera um novo e tenta de novo (Recursão)
            const cpfNovo = this.GerarCPF();
            return await this.VE(cpfNovo);
        } else {
            return cpfParaChecar;
        }
    }
};

// 3. Exportando com o nome correto que você definiu lá em cima
module.exports = cpfVereda;
