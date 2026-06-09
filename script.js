// Querys da página de login
const inputUsuarioLogin = document.getElementById('input-usuario');
const inputSenhaLogin = document.getElementById('input-senha-login');
const btnLogin = document.getElementById('btn-login');

// Querys da página de cadastro
const inputNomeCadastro = document.getElementById('nomeLeitor');
const inputCpf = document.getElementById('cpf');
const inputEmail = document.getElementById('email');
const inputSenhaCadastro = document.getElementById('senha-cadastro');
const btnCadastro = document.getElementById('btn-cadastro');

// Querys da página de empréstimo
const selectLivros = document.querySelector('#select-livros');
const btnFinalizarEmprestimo = document.querySelector('#btn-finalizar-emprestimo');

// Querys da página de busca
const inputTituloBusca = document.querySelector('#inputTitulo');
const btnBuscarLivro = document.querySelector('#btn-buscar-livro');
const containerResultados = document.querySelector('.resultados');

// Querys da página de painel
const listaUIClientes = document.querySelector("#lista-clientes");
const listaUIEmprestimos = document.querySelector('#lista-emprestimos');
const btnLimparEmprestimos = document.querySelector('#btn-limpar-emprestimos');
const btnLimparClientes = document.querySelector('#btn-limpar-clientes');
const btnSair = document.querySelector("#btn-sair");

// -------------------------------------------------------------------------------------- //

if (btnLogin) {
    btnLogin.addEventListener('click', () => {
        const usuario = inputUsuarioLogin.value.trim();
        const senha = inputSenhaLogin.value.trim();

        if (usuario === "" || senha === "") {
            alert("Por favor, preencha todos os campos de login.");
            return;
        }

        if (usuario === 'admin' && senha === 'admin') {
            window.location.href = 'pages-admin/painel.html';
            return;
        }

        const clientes = JSON.parse(localStorage.getItem('Clientes') || '[]');
        const leitorEncontrado = clientes.find(c => (c.nome === usuario || c.email === usuario) && c.senha === senha);

        if (leitorEncontrado) {
            localStorage.setItem('UsuarioLogado', JSON.stringify(leitorEncontrado));
            alert(`Bem-vindo(a), ${leitorEncontrado.nome}!`);
            window.location.href = 'pages-leitor/busca.html';
        } else {
            alert('Usuário não encontrado. Redirecionando para o cadastro...');
            window.location.href = 'pages-leitor/cadastro.html';
        }
    });
}

function renderizarClientes() {
    if (!listaUIClientes) return;
    const clientes = JSON.parse(localStorage.getItem('Clientes') || '[]');

    if (clientes.length === 0) {
        listaUIClientes.innerHTML = '<p style="color: #64748b; font-style: italic; font-size: 0.9rem;">Nenhum cliente cadastrado.</p>';
        return;
    }

    listaUIClientes.innerHTML = clientes.map(item => `
        <div class="registro-cliente" style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 14px; border-radius: 10px; border-left: 4px solid #0284c7; margin-top: 10px; text-align: left;">
            <h3 style="font-size: 0.95rem; color: #1e293b; margin-bottom: 4px;">${item.nome}</h3>
            <div class="info" style="font-size: 0.8rem; color: #64748b;">
                <strong>CPF:</strong> ${item.cpf} <br>
                <strong>E-mail:</strong> ${item.email}
            </div>
        </div>
    `).join('');
}

if (btnCadastro) {
    btnCadastro.addEventListener('click', () => {
        if (!inputNomeCadastro || !inputCpf || !inputEmail || !inputSenhaCadastro) return;

        const nome = inputNomeCadastro.value.trim();
        const cpf = inputCpf.value.trim();
        const email = inputEmail.value.trim();
        const senha = inputSenhaCadastro.value.trim();
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (nome === '' || nome.length <= 2) {
            alert('O campo nome deve ter mais de 2 letras');
            return;
        }
        if (!regex.test(email)) {
            alert('Insira um e-mail válido');
            return;
        }
        if (cpf === '' || cpf.length !== 11 || !/^\d+$/.test(cpf)) {
            alert('Insira um CPF válido');
            return;
        }
        if (senha === '' || senha.length < 6) {
            alert('A senha deve ter pelo menos 6 caracteres');
            return;
        }

        const novoCliente = { nome, cpf, email, senha };
        const clientesAtuais = JSON.parse(localStorage.getItem('Clientes') || '[]');
        clientesAtuais.unshift(novoCliente);
        localStorage.setItem('Clientes', JSON.stringify(clientesAtuais));

        inputNomeCadastro.value = '';
        inputCpf.value = '';
        inputEmail.value = '';
        inputSenhaCadastro.value = '';

        alert("Sucesso! Cliente cadastrado com sucesso.");
        window.location.href = '../index.html'; 
    });
}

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
        containerResultados.innerHTML = '<p style="color: #64748b; font-style: italic; font-size: 0.9rem;">Nenhum livro encontrado.</p>';
        return;
    }

    containerResultados.innerHTML = livros.map(item => {
        const titulo = item.title || "Título Desconhecido";
        const autores = item.author_name ? item.author_name.join(', ') : "Autor Desconhecido";
        const capa = item.cover_i
            ? `https://covers.openlibrary.org/b/id/${item.cover_i}-M.jpg`
            : "https://via.placeholder.com/120x180?text=Sem+Capa";

        const tituloTratado = titulo.replace(/'/g, " ");

        return `
            <div class="card-livro" style="display: flex; gap: 14px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; margin-top: 10px; border-radius: 10px; align-items: center;">
                <img src="${capa}" style="width: 45px; height: 65px; object-fit: cover; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <div style="flex: 1; text-align: left;">
                    <h3 style="font-size: 0.95rem; color: #1e293b; margin: 0 0 4px 0;">${titulo}</h3>
                    <p style="font-size: 0.8rem; color: #64748b; margin: 0;">${autores}</p>
                </div>
                <button onclick="selecionarLivroEAvancar('${tituloTratado}', '${capa}')" style="width: auto; padding: 6px 12px; font-size: 0.8rem; background: #007bc4; color: #ffffff; border: none; border-radius: 6px; cursor: pointer; font-weight:600;">Selecionar</button>
            </div>
        `;
    }).join('');
}

window.selecionarLivroEAvancar = function (titulo, capa) {
    localStorage.setItem('LivroSelecionadoProvisorio', `${titulo}|${capa}`);
    window.location.href = 'emprestimos.html'; 
}

if (btnBuscarLivro) {
    btnBuscarLivro.addEventListener('click', async () => {
        if (!inputTituloBusca) return;
        const termo = inputTituloBusca.value.trim();
        if (termo === '') {
            alert('Digite um título para buscar!');
            return;
        }
        containerResultados.innerHTML = '<p style="color: #64748b; font-style: italic; font-size: 0.9rem;">Buscando na Open Library...</p>';
        const livros = await buscarDadosAPI(termo);
        renderizarLivrosBuscados(livros);
    });
}

function carregarDadosSelects() {
    if (selectLivros) {
        const provisorio = localStorage.getItem('LivroSelecionadoProvisorio');

        if (provisorio) {
            const partes = provisorio.split('|');
            const titulo = partes[0];
            selectLivros.innerHTML = `
                <option value="${provisorio}" selected>${titulo}</option>
                <option value="">-- Selecionar outro livro --</option>
            `;
        } else {
            selectLivros.innerHTML = '<option value="">Nenhum livro selecionado. Vá para a busca.</option>';
        }
    }
}

if (btnFinalizarEmprestimo) {
    btnFinalizarEmprestimo.addEventListener('click', () => {
        const usuarioLogado = JSON.parse(localStorage.getItem('UsuarioLogado'));

        if (!usuarioLogado) {
            alert("Erro: Faça login para poder solicitar empréstimos.");
            window.location.href = '../index.html';
            return;
        }

        const nomeCliente = usuarioLogado.nome;
        const valorSelect = selectLivros.value;

        if (valorSelect === "") {
            alert("Selecione um livro válido!");
            return;
        }

        const partes = valorSelect.split('|');
        const tituloLivro = partes[0];
        const fotoCapa = partes[1] || "https://via.placeholder.com/120x180?text=Livro";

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

        selectLivros.innerHTML = '<option value="">Nenhum livro selecionado</option>';
        localStorage.removeItem('LivroSelecionadoProvisorio');

        alert(`Empréstimo registrado com sucesso para ${nomeCliente}!`);
        renderizarEmprestimosAtivos();
    });
}

function renderizarEmprestimosAtivos() {
    if (!listaUIEmprestimos) return;
    const emprestimos = JSON.parse(localStorage.getItem('EmprestimosAtivos') || '[]');

    if (emprestimos.length === 0) {
        listaUIEmprestimos.innerHTML = '<p style="color: #64748b; font-style: italic; font-size: 0.9rem;">Nenhum empréstimo ativo no momento.</p>';
        return;
    }

    listaUIEmprestimos.innerHTML = emprestimos.map(item => `
        <div class="registro-cliente" style="display: flex; gap: 14px; align-items: center; background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; margin-top: 10px; border-radius: 10px; border-left: 4px solid #10b981; text-align: left;">
            <img src="${item.fotoCapa}" style="width: 42px; height: 58px; object-fit: cover; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
            <div style="flex: 1;">
                <h3 style="font-size: 0.95rem; color: #1e293b; margin: 0 0 4px 0;">${item.titulo}</h3>
                <div class="info" style="font-size: 0.8rem; color: #64748b;">
                    <strong>Leitor:</strong> ${item.nome} <br>
                    <span style="color: #ef4444; font-weight: 600;">Devolução: ${item.dataDevolucao}</span>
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

if (btnLimparClientes) {
    btnLimparClientes.addEventListener('click', () => {
        localStorage.removeItem('Clientes');
        renderizarClientes();
    });
}

if (btnSair) {
    btnSair.addEventListener('click', () => {
        localStorage.removeItem('UsuarioLogado');
    });
}

function atualizarTudo() {
    renderizarClientes();
    carregarDadosSelects();
    renderizarEmprestimosAtivos();
}

atualizarTudo();