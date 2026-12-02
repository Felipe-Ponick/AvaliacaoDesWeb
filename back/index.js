import express from 'express';
import db from './repository/index.js';
import cors from 'cors';

const app = express();
const port = 3000;
app.use(express.json())
app.use(cors())

// C
app.post('/api/v1/CadastroProduto', (req, res) => {
    const { id, nomeProduto, responsavel } = req.body;
    const quantidadeInicial = Number(req.body.quantidadeInicial);
    if (!id || !nomeProduto || !responsavel ||
        !quantidadeInicial || quantidadeInicial <= 0) {
        return res.status(400).send({ message: "Preencha todos os dados do produto." })
    }
    db.push({ id, nomeProduto, entradaSaida: true, quantidade: quantidadeInicial, responsavel })
    res.status(201).send({ message: "Produto cadastrado no estoque!"})
});

// R
app.get('/api/v1/ConsultaProdutos', (req, res) => {
  res.send(db);
});

app.get('/api/v1/ConsultaProduto/:id', (req, res) => {
  const { id } = req.params;
  const produto = db.find(p => p.id == id);
 
  if (!produto) {
    return res.send({ message: 'Produto não encontrado.' });
  }
 
  res.send(produto);
});
   
// U
app.put('/api/v1/MovimentarEstoque/:id', (req, res) => {
    const { id } = req.params;
    const produto = db.find(p => p.id == id);
    const { entradaSaida } = req.body;
    const quantidadeAlterar = Number(req.body.quantidadeAlterar);

    if (!produto) {
        return res.status(404).send({ message: 'Produto não encontrado.' });
    }

    if (!quantidadeAlterar || quantidadeAlterar <= 0 ||
        typeof entradaSaida !== 'boolean') {
        return res.status(400).send({ message: 'Informe uma quantidade positiva e escolha entrada ou saída.' });
    }

    const saldoAtual = Number(produto.quantidade);
    const novoSaldo = entradaSaida
        ? saldoAtual + quantidadeAlterar
        : saldoAtual - quantidadeAlterar;

    if (novoSaldo < 0) {
        return res.status(400).send({ message: 'Estoque insuficiente para essa saída.' });
    }

    produto.quantidade = novoSaldo;
    produto.entradaSaida = entradaSaida;
    res.send(produto);
});
 
// D
app.delete('/api/v1/RemoverProdutoDoEstoque/:id', (req, res) => {
    const { id } = req.params;
    const index = db.findIndex(p => p.id == id);
 
    if (index === -1) {
        return res.status(404).send({ message: 'Produto não encontrado.' });
    }
 
    db.splice(index, 1);
 
    res.send({ message: 'Produto removido do estoque !' });
}); 
 
 
app.listen(port, () => {
console.log(`Servidor rodando em http://localhost:${port}`);
});