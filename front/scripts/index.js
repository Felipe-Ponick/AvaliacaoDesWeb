const apiUrl = 'http://localhost:3000/api/v1';

async function requisicao(path, options) {
    const response = await fetch(`${apiUrl}${path}`, options);
    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || `Erro na requisição (${response.status}).`);
    }

    return data;
}

async function executarComFeedback(acao) {
    const resultado = document.getElementById('resultado');

    try {
        resultado.innerText = await acao();
    } catch (error) {
        resultado.innerText = `Erro: ${error.message}`;
    }
}

async function criar() {
    await executarComFeedback(async () => {
        const produto = {
            id: document.getElementById('id').value,
            nomeProduto: document.getElementById('nomeProduto').value,
            quantidadeInicial: document.getElementById('quantidade').value,
            entradaSaida: true,
            responsavel: document.getElementById('responsavel').value
        };

        const data = await requisicao('/CadastroProduto', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(produto)
        });

        return data.message;
    });
}

async function buscarTodos() {
    await executarComFeedback(async () => {
        const produtos = await requisicao('/ConsultaProdutos');
        const lista = document.getElementById('listaProdutos');
        lista.innerHTML = '';

        produtos.forEach(produto => {
            const item = document.createElement('li');
            item.textContent = `ID: ${produto.id} | Produto: ${produto.nomeProduto} | Quantidade: ${produto.quantidade} | Responsável: ${produto.responsavel}`;
            lista.appendChild(item);
        });

        return produtos.length
            ? `${produtos.length} produto(s) encontrado(s).`
            : 'Nenhum produto cadastrado.';
    });
}

async function alterar() {
    await executarComFeedback(async () => {
        const id = document.getElementById('id').value;
        const quantidadeAlterar = document.getElementById('quantidade').value;
        const entradaSaida = document.getElementById('entradaSaida').value === 'true';
        const produto = await requisicao(
            `/MovimentarEstoque/${encodeURIComponent(id)}`,
            {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ quantidadeAlterar, entradaSaida })
            }
        );

        return `Movimentação registrada. Estoque atual de ${produto.nomeProduto}: ${produto.quantidade}.`;
    });
}

async function deletar() {
    await executarComFeedback(async () => {
        const id = document.getElementById('id').value;
        const data = await requisicao(
            `/RemoverProdutoDoEstoque/${encodeURIComponent(id)}`,
            { method: 'DELETE' }
        );

        return data.message;
    });
}
