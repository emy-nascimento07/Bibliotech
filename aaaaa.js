// ==========================================
// 1. MAPEAMENTO DE ELEMENTOS DO DOM
// ==========================================
const inputUsuario = document.querySelector("#input-usuario");
const inputSenha = document.querySelector("#input-senha-login");
const btnLogin = document.querySelector("#btn-login");

const inputLeitorNome = document.querySelector("#nomeLeitor");
const inputLeitorCpf = document.querySelector("#cpf");
const inputLeitorEmail = document.querySelector("#email");
const inputLeitorSenha = document.querySelector("#senha-cadastro");
const btnCadastro = document.querySelector("#btn-cadastro");
const listaUIClientes = document.querySelector("#lista-clientes");

const inputTituloBusca = document.querySelector('#inputTitulo');
const btnBuscarLivro = document.querySelector('#btn-buscar-livro');
const containerResultados = document.querySelector('.resultados');

const selectLivros = document.querySelector('#select-livros');
const btnFinalizarEmprestimo = document.querySelector('#btn-finalizar-emprestimo');
const listaUIEmprestimos = document.querySelector('#lista-emprestimos');
const btnLimparEmprestimos = document.querySelector('#btn-limpar-emprestimos');
const btnSair = document.querySelector("#btn-sair");


// ==========================================
// 2. FLUXO DE LOGIN
// ==========================================
if (btnLogin) {
    btnLogin.addEventListener('click', () => {
        const usuario = inputUsuario.value.trim();
        const senha = inputSenha.value.trim();

        if (usuario === "" || senha === "") {
            alert("Por favor, preencha todos os campos de login.");
            return;
        }

        if (usuario === 'admin' && senha === 'admin') {
            window.location.href = '../pages-admin/painel.html';
            return;
        } 
        
        const clientes = JSON.parse(localStorage.getItem('Clientes') || '[]');
        const leitorEncontrado = clientes.find(c => (c.nome === usuario || c.email === usuario) && c.senha === senha);

        if (leitorEncontrado) {
            localStorage.setItem('UsuarioLogado', JSON.stringify(leitorEncontrado));
            
            alert(`Bem-vindo(a), ${leitorEncontrado.nome}!`);
            window.location.href = '../pages-leitor/busca.html'; 
        } else {
            alert('Redirecionando para o cadastro...');
            window.location.href = '../pages-leitor/cadastro.html';
        }
    });
}


// ==========================================
// 3. FLUXO DE CADASTRO DE CLIENTES
// ==========================================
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
        if (!inputLeitorNome || !inputLeitorCpf || !inputLeitorEmail || !inputLeitorSenha) return;

        const nome = inputLeitorNome.value.trim();
        const cpf = inputLeitorCpf.value.trim();
        const email = inputLeitorEmail.value.trim();
        const senha = inputLeitorSenha.value.trim();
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
        
        inputLeitorNome.value = '';
        inputLeitorCpf.value = '';
        inputLeitorEmail.value = '';
        inputLeitorSenha.value = '';

        alert('Cliente cadastrado com sucesso!');
        renderizarClientes();
    });
}


// ==========================================
// 4. BUSCA DE LIVROS (API)
// ==========================================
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

        const tTratado = titulo.replace(/'/g, "\\'");
        const cTratada = capa.replace(/'/g, "\\'");

        return `
            <div class="card-livro" style="display: flex; gap: 14px; background: #f8fafc; border: 1px solid #e2e8f0; padding: 12px; margin-top: 10px; border-radius: 10px; align-items: center;">
                <img src="${capa}" style="width: 45px; height: 65px; object-fit: cover; border-radius: 6px; box-shadow: 0 2px 4px rgba(0,0,0,0.1);">
                <div style="flex: 1; text-align: left;">
                    <h3 style="font-size: 0.95rem; color: #1e293b; margin: 0 0 4px 0;">${titulo}</h3>
                    <p style="font-size: 0.8rem; color: #64748b; margin: 0;">${autores}</p>
                </div>
                <button onclick="selecionarLivroEAvancar('${tTratado}', '${cTratada}')" style="width: auto; padding: 6px 12px; font-size: 0.8rem; background: #e2e8f0; color: #334155; border: none; border-radius: 6px; cursor: pointer; font-weight:600;">Selecionar</button>
            </div>
        `;
    }).join('');
}

window.selecionarLivroEAvancar = function(titulo, capa) {
    const livroEscolhido = { titulo, capa };
    
    localStorage.setItem('LivroSelecionadoProvisorio', JSON.stringify(livroEscolhido));

    const livrosConsultados = JSON.parse(localStorage.getItem('HistorialLivros') || '[]');
    const jaExiste = livrosConsultados.some(l => l.titulo === titulo);
    if (!jaExiste) {
        livrosConsultados.push(livroEscolhido);
        localStorage.setItem('HistorialLivros', JSON.stringify(livrosConsultados));
    }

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


// FLUXO DE EMPRÉSTIMOS
function carregarDadosSelects() {

    if (selectLeitores) {
        const clientes = JSON.parse(localStorage.getItem('Clientes') || '[]');
        selectLeitores.innerHTML = '<option value="">Selecione o cliente</option>' + 
            clientes.map(c => `<option value="${c.nome}">${c.nome}</option>`).join('');
    }

    if (selectLivros) {
        const livros = JSON.parse(localStorage.getItem('HistorialLivros') || '[]');
        const ultimoSelecionado = JSON.parse(localStorage.getItem('LivroSelecionadoProvisorio'));

        selectLivros.innerHTML = '<option value="">Selecione o livro</option>' + 
            livros.map(l => {
                const marcasSelecionado = (ultimoSelecionado && l.titulo === ultimoSelecionado.titulo) ? 'selected' : '';
                return `<option value="${l.titulo}" ${marcasSelecionado}>${l.titulo}</option>`;
            }).join('');
    }
}


    btnFinalizarEmprestimo.addEventListener('click', () => {
        if (!selectLivros) return;

        // Captura automática quando o usuário loga
        const usuarioLogado = JSON.parse(localStorage.getItem('UsuarioLogado'));

        if (!usuarioLogado) {
            alert("Erro: Faça login para poder solicitar empréstimos.");
            window.location.href = '../index.html';
            return;
        }

        const nomeCliente = usuarioLogado.nome; 
        const tituloLivro = selectLivros.value;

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

        selectLivros.value = "";
        localStorage.removeItem('LivroSelecionadoProvisorio');

        alert(`Empréstimo registrado com sucesso para ${nomeCliente}!`);
        renderizarEmprestimosAtivos();
    });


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

// BOTAO SAIR (LIMPA DA MEMÓRIA)
if (btnSair) {
    btnSair.addEventListener('click', () => {
        localStorage.removeItem('UsuarioLogado');
    });
}


// INICIALIZAÇÃO AUTOMÁTICA
function atualizarTudo() {
    renderizarClientes();
    carregarDadosSelects();
    renderizarEmprestimosAtivos();
}

atualizarTudo();