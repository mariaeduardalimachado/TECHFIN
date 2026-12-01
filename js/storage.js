
// STORAGE - ARMAZENAMENTO DE DADOS DO TECHFIN


// Chaves utilizadas no LocalStorage
const CHAVE_USUARIO = "usuarioLogado";
const CHAVE_LANCAMENTOS = "lancamentos";
const CHAVE_CATEGORIAS = "categorias";
const CHAVE_METAS = "metas";

// LER LISTAS

function lerLista(chave) {
    try {
        const lista = JSON.parse(localStorage.getItem(chave));

        return Array.isArray(lista) ? lista : [];
    } catch (erro) {
        console.error("Erro ao ler lista:", erro);
        return [];
    }
}


// LER OBJETOS


function lerObjeto(chave) {
    try {
        return JSON.parse(localStorage.getItem(chave));
    } catch (erro) {
        console.error("Erro ao ler objeto:", erro);
        return null;
    }
}


// SALVAR DADOS


function salvarDado(chave, valor) {
    try {
        localStorage.setItem(chave, JSON.stringify(valor));
        return true;
    } catch (erro) {
        console.error("Erro ao salvar os dados:", erro);
        alert("Não foi possível salvar os dados.");
        return false;
    }
}

// SALVAR LISTAS


function salvarLista(chave, lista) {
    if (!Array.isArray(lista)) {
        console.error("O valor informado não é uma lista.");
        return false;
    }

    return salvarDado(chave, lista);
}


// APAGAR DADOS


function apagarDado(chave) {
    localStorage.removeItem(chave);
}


// OBTER NOME DO USUÁRIO


function obterNomeUsuario() {
    const usuario = lerObjeto(CHAVE_USUARIO);

    return usuario && usuario.nome
        ? usuario.nome
        : "Usuário";
}


// CATEGORIAS PADRÃO (Erick)
// Na primeira vez que o sistema abre, não existe nenhuma categoria cadastrada.
// Como o formulário de Lançamentos só deixa escolher categorias já cadastradas,
// o usuário ficaria "travado". Por isso criamos algumas categorias iniciais.
// Só roda se a chave ainda NÃO existe no LocalStorage: se o usuário apagar todas
// as categorias de propósito, elas não voltam sozinhas.
// Os nomes combinam com os ícones que a Gabi usa no Dashboard.

function garantirCategoriasPadrao() {
    if (localStorage.getItem(CHAVE_CATEGORIAS) !== null) {
        return;
    }

    const padrao = [
        { nome: "Moradia", tipo: "despesa" },
        { nome: "Alimentação", tipo: "despesa" },
        { nome: "Transporte", tipo: "despesa" },
        { nome: "Lazer", tipo: "despesa" },
        { nome: "Saúde", tipo: "despesa" },
        { nome: "Educação", tipo: "despesa" },
        { nome: "Salário", tipo: "receita" },
        { nome: "Freelance", tipo: "receita" },
        { nome: "Investimentos", tipo: "receita" }
    ];

    // Cada categoria precisa de um id único (somamos o índice para não repetir)
    const base = Date.now();

    const categorias = padrao.map(function (categoria, indice) {
        return {
            id: base + indice,
            nome: categoria.nome,
            tipo: categoria.tipo
        };
    });

    salvarLista(CHAVE_CATEGORIAS, categorias);
}


// PROTEÇÃO DAS PÁGINAS INTERNAS (integração do grupo)
// Dashboard, Lançamentos, Categorias, Metas e Relatórios só abrem
// se alguém tiver feito login (a Duda grava "usuarioLogado" no login.js).
// Se não tiver ninguém logado, a pessoa volta para a tela de login.
// Todas as páginas internas ficam na mesma "altura" de pasta,
// por isso o caminho "../login/login.html" serve para todas.

function verificarLogin() {
    const usuario = lerObjeto(CHAVE_USUARIO);

    if (!usuario || !usuario.nome) {
        window.location.href = "../login/login.html";
        return false;
    }

    return true;
}


// BOTÃO SAIR (igual em todas as páginas internas)
// Ao clicar em "Sair", apagamos só o usuário logado.
// Os lançamentos, categorias e metas continuam salvos.

function configurarBotaoSair() {
    const botaoSair = document.querySelector(".sair");

    if (botaoSair) {
        botaoSair.addEventListener("click", function () {
            apagarDado(CHAVE_USUARIO);
        });
    }
}


// Roda assim que o storage.js é carregado em uma página interna
// (o <body> dessas páginas tem a classe "area-logada")
if (document.body && document.body.classList.contains("area-logada")) {
    verificarLogin();
    configurarBotaoSair();
    garantirCategoriasPadrao();
}
