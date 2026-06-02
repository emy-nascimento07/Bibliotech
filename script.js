
const inputLeitorNome = document.querySelector("#nomeLeitor");
const inputLeitorCpf = document.querySelector("#cpf");
const inputLeitorEmail = document.querySelector("#email");
const btnCadastro = document.querySelector("#btn-cadastro");
const listaUIClientes = document.querySelector("#lista-clientes");

const inputTituloBusca = document.querySelector('#inputTitulo');
const btnBuscarLivro = document.querySelector('#btn-buscar-livro');
const containerResultados = document.querySelector('.resultados');

const selectLeitores = document.querySelector('#select-leitores');
const selectLivros = document.querySelector('#select-livros');
const btnFinalizarEmprestimo = document.querySelector('#btn-finalizar-emprestimo');
const listaUIEmprestimos = document.querySelector('#lista-emprestimos');
const btnLimparEmprestimos = document.querySelector('#btn-limpar-emprestimos');

// Cadastro
function renderizarClientes() {
    if (!listaUIClientes) return;
    const clientes = JSON.parse(localStorage.getItem('Clientes') || '[]');
    listaUIClientes.innerHTML = clientes.map(item => `
        <div class="registro-cliente">
            <h2>${item.nome}</h2>
            <div class="info">
                <strong>CPF:</strong> ${item.cpf} <br>
                <strong>E-mail:</strong> ${item.email}
            </div>
        </div>
    `).join('');
}

if (btnCadastro) {
    btnCadastro.addEventListener('click', () => {
        const nome = inputLeitorNome.value.trim();
        const cpf = inputLeitorCpf.value.trim();
        const email = inputLeitorEmail.value.trim();
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (nome === '' || nome.length <= 2) {
            alert('O campo nome deve ter mais de 2 letras');
            return;
        } 
        if (!regex.test(email)) {
            alert('Insira um e-mail válido');
            return;
        } 
        if (!cpf) {
            alert('Insira um CPF válido');
            return;
        }

        const novoCliente = { nome, cpf, email };
        const clientesAtuais = JSON.parse(localStorage.getItem('Clientes') || '[]');
        clientesAtuais.unshift(novoCliente);
        localStorage.setItem('Clientes', JSON.stringify(clientesAtuais));
        
        inputLeitorNome.value = '';
        inputLeitorCpf.value = '';
        inputLeitorEmail.value = '';

        renderizarClientes();
    });
}

// API
async function buscarDadosAPI(titulo) {
    try {
        const buscaFormatada = encodeURIComponent(titulo);
        const resposta = await fetch(`https://openlibrary.org/search.json?q=${buscaFormatada}`);
        if (!resposta.ok) return null;
        const dados = await resposta.json();
        return dados.docs ? dados.docs.slice(0, 5) : [];
    } catch (erro) {
        console.error('Erro na requisição da Open Library:', erro);
        return null;
    }
}

function renderizarLivrosBuscados(livros) {
    if (!containerResultados) return;
    if (!livros || livros.length === 0) {
        containerResultados.innerHTML = '<p>Nenhum livro encontrado.</p>';
        return;
    }

    containerResultados.innerHTML = livros.map(item => {
        const titulo = item.title || "Título Desconhecido";
        const autores = item.author_name ? item.author_name.join(', ') : "Autor Desconhecido";
        const capa = item.cover_i 
            ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg` 
            : "https://via.placeholder.com/120x180?text=Sem+Capa";

        const tTratado = titulo.replace(/'/g, "\\'");
        const cTratada = capa.replace(/'/g, "\\'");

        return `
            <div class="card-livro" style="display: flex; gap: 10px; background: #f1f1f1; padding: 10px; margin-top: 10px; border-radius: 10px; align-items: center;">
                <img src="${capa}" style="width: 50px; height: 75px; object-fit: cover; border-radius: 5px;">
                <div style="flex: 1; text-align: left;">
                    <h3 style="font-size: 1rem;">${titulo}</h3>
                    <p style="font-size: 0.85rem; color: #666;">${autores}</p>
                </div>
                <button onclick="selecionarLivroEAvancar('${tTratado}', '${cTratada}')" style="width: auto; padding: 5px 10px; font-size: 0.8rem;">Selecionar</button>
            </div>
        `;
    }).join('');
}

function selecionarLivroEAvancar(titulo, capa) {
    const livroEscolhido = { titulo, capa };
    
    localStorage.setItem('LivroSelecionadoProvisorio', JSON.stringify(livroEscolhido));

    const livrosConsultados = JSON.parse(localStorage.getItem('HistorialLivros') || '[]');
    const jaExiste = livrosConsultados.some(l => l.titulo === titulo);
    if (!jaExiste) {
        livrosConsultados.push(livroEscolhido);
        localStorage.setItem('HistorialLivros', JSON.stringify(livrosConsultados));
    }

    // Redireciona 
    window.location.href = 'emprestimos.html';
}

if (btnBuscarLivro) {
    btnBuscarLivro.addEventListener('click', async () => {
        const termo = inputTituloBusca.value.trim();
        if (termo === '') {
            alert('Digite um título para buscar!');
            return;
        }
        containerResultados.innerHTML = '<p>Buscando na Open Library...</p>';
        const livros = await buscarDadosAPI(termo);
        renderizarLivrosBuscados(livros);
    });
}

// Empréstimos
function carregarDadosSelects() {
    if (!selectLeitores || !selectLivros) return;

    const clientes = JSON.parse(localStorage.getItem('Clientes') || '[]');
    selectLeitores.innerHTML = '<option value="">Selecione o cliente</option>' + 
        clientes.map(c => `<option value="${c.nome}">${c.nome}</option>`).join('');

    const livros = JSON.parse(localStorage.getItem('HistorialLivros') || '[]');
    const ultimoSelecionado = JSON.parse(localStorage.getItem('LivroSelecionadoProvisorio'));

    selectLivros.innerHTML = '<option value="">Selecione o livro</option>' + 
        livros.map(l => {
            const marcasSelecionado = (ultimoSelecionado && l.titulo === ultimoSelecionado.titulo) ? 'selected' : '';
            return `<option value="${l.titulo}" ${marcasSelecionado}>${l.titulo}</option>`;
        }).join('');
}

if (btnFinalizarEmprestimo) {
    btnFinalizarEmprestimo.addEventListener('click', () => {
        const nomeCliente = selectLeitores.value;
        const tituloLivro = selectLivros.value;

        if (nomeCliente === "") {
            alert("Selecione um cliente da lista!");
            return;
        }
        if (tituloLivro === "") {
            alert("Selecione um livro da lista!");
            return;
        }

        const livros = JSON.parse(localStorage.getItem('HistorialLivros') || '[]');
        const livroCompleto = livros.find(l => l.titulo === tituloLivro);
        const fotoCapa = livroCompleto ? livroCompleto.capa : "https://via.placeholder.com/120x180?text=Sem+Capa";

        const dataDevolucao = new Date();
        dataDevolucao.setDate(dataDevolucao.getDate() + 7);

        const novoEmprestimo = {
            nome: nomeCliente,
            titulo: tituloLivro,
            fotoCapa: fotoCapa,
            dataDevolucao: dataDevolucao.toLocaleDateString('pt-BR')
        };

        const emprestimosAtuais = JSON.parse(localStorage.getItem('EmprestimosAtivos') || '[]');
        emprestimosAtuais.unshift(novoEmprestimo);
        localStorage.setItem('EmprestimosAtivos', JSON.stringify(emprestimosAtuais));

        selectLeitores.value = "";
        selectLivros.value = "";
        localStorage.removeItem('LivroSelecionadoProvisorio');

        alert("Empréstimo Registrado com Sucesso!");
        renderizarEmprestimosAtivos();
    });
}

function renderizarEmprestimosAtivos() {
    if (!listaUIEmprestimos) return;
    const emprestimos = JSON.parse(localStorage.getItem('EmprestimosAtivos') || '[]');

    if (emprestimos.length === 0) {
        listaUIEmprestimos.innerHTML = '<p>Nenhum empréstimo ativo no momento.</p>';
        return;
    }

    listaUIEmprestimos.innerHTML = emprestimos.map(item => `
        <div class="registro-cliente" style="display: flex; gap: 15px; align-items: center; background: #f1f1f1; margin-top: 10px;">
            <img src="${item.fotoCapa}" style="width: 45px; height: 65px; object-fit: cover; border-radius: 4px;">
            <div>
                <h2 style="font-size: 1rem; margin: 0;">${item.titulo}</h2>
                <div class="info">
                    <strong>Leitor:</strong> ${item.nome} <br>
                    <small style="color: #e53e3e; font-weight: bold;">Devolução: ${item.dataDevolucao}</small>
                </div>
            </div>
        </div>
    `).join('');
}

if (btnLimparEmprestimos) {
    btnLimparEmprestimos.addEventListener('click', () => {
        localStorage.removeItem('EmprestimosAtivos');
        renderizarEmprestimosAtivos();
    });
}

// Sincroniza e renderiza os dados sempre que a página carrega
function atualizarTudo() {
    renderizarClientes();
    carregarDadosSelects();
    renderizarEmprestimosAtivos();
}

atualizarTudo();