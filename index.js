const express = require('express');
const app = express();
const cors = require('cors');
const admin = require('firebase-admin');
const serviceAccount = require('./vereda-bank-firebase-adminsdk-fbsvc-4f00ed157d.json');
app.use(express.json());

const corsOptions = {

    origin: 'https://vereda-bank.netlify.app', 
    

    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    
    credentials: true 
};


app.use(cors(corsOptions)); 

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();


const { bcryptVereda } = require('./bcryptvereda.js');
const autorizacaoR = "123";
const porta = process.env.PORT || 3000;
const saltRounds = 12;
const rotaRewards = require('./vereda-rewards.js');
const cpf = require('cpf-cnpj-validator').cpf;
const rotaCriar = require('./criar-conta.js');
const rotaTransferir = require('./transferirVereda.js');
const rotaLogin = require('./loginVereda.js');
const rotaIdade = require('./idade.js');

app.use(rotaCriar);
app.use(rotaTransferir);
app.use(rotaLogin);
app.use(rotaRewards);
app.use(rotaIdade);

// ----> ROTAS QUE NÃO EXISTEM MAIS <----

app.post('/autorizarcompra', (req, res) => {
    res.status(410).json({ message: 'O Vereda backend não é mais um serviço público, por favor, não usar mais a rota autorizarcompra, atualizarsaldo ou GET saldo.' });
});

app.post('/atualizarsaldo', (req, res) => {
    res.status(410).json({ message: 'O Vereda backend não é mais um serviço público, por favor, não usar mais a rota autorizarcompra, atualizarsaldo ou GET saldo.' });
});

app.get('/saldo', (req, res) => {
    res.status(410).json({ message: 'O Vereda backend não é mais um serviço público, por favor, não usar mais a rota autorizarcompra, atualizarsaldo ou GET saldo.' });
});


// ----> INICIALIZAÇÃO DO SERVIDOR <----
app.listen(porta, () => {
    console.log('Rodando na porta ', porta);

});
