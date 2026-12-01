
// JavaScript da página Categorias - Erick

// 1 - Pegar os elementos da página

const formulario = document.getElementById("form-categoria");

const campo_nome = document.getElementById("nome-categoria");
const campo_tipo = document.getElementById("tipo-categoria");

const lista_categorias = document.getElementById("lista-categorias");

const aviso_vazio = document.getElementById("aviso-vazio");

const contador = document.getElementById("contador-categorias");

const botao_salvar = document.getElementById("botao-salvar");
const botao_cancelar = document.getElementById("botao-cancelar");

const titulo_formulario = document.getElementById("titulo-formulario");

// Guarda o ID da categoria que está sendo editada
let id_em_edicao = null;


// 2 - Ler as categorias salvas

function lerCategorias() {
    return lerLista(CHAVE_CATEGORIAS);
}


// 3 - Salvar as categorias

function salvarCategorias(lista) {
    return salvarLista(CHAVE_CATEGORIAS, lista);
}


// 4 - Atualizar a quantidade de categorias

function atualizar_contador(quantidade) {

    if (quantidade === 1) {
        contador.textContent = "1 categoria";
    } else {
        contador.textContent = quantidade + " categorias";
    }

}


// 5 - Mostrar as categorias na tela

function mostrar_categorias() {

    const categorias = lerCategorias();

    lista_categorias.innerHTML = "";

    atualizar_contador(categorias.length);

    if (categorias.length === 0) {
        aviso_vazio.style.display = "block";
        return;
    }

    aviso_vazio.style.display = "none";

    // Organizar em ordem alfabética

    const ordenadas = categorias.slice().sort(function (a, b) {
        return a.nome.localeCompare(b.nome, "pt-BR");
    });

    // Criar um cartão para cada categoria

    ordenadas.forEach(function (categoria) {

        const cartao = document.createElement("article");
        cartao.className = "item-categoria";

        const informacoes = document.createElement("div");
        informacoes.className = "info-categoria";

        const icone = document.createElement("div");
        icone.className = "icone-categoria";
        icone.innerHTML = '<i class="fa-solid fa-layer-group"></i>';

        const textos = document.createElement("div");

        const nome = document.createElement("h3");
        nome.textContent = categoria.nome;

        const tipo = document.createElement("span");
        tipo.className = "tipo-categoria";

        tipo.textContent =
            categoria.tipo === "receita" ? "Receita" : "Despesa";

        textos.appendChild(nome);
        textos.appendChild(tipo);

        informacoes.appendChild(icone);
        informacoes.appendChild(textos);

        // Área dos botões

        const acoes = document.createElement("div");
        acoes.className = "acoes-categoria";

        // Botão editar

        const botao_editar = document.createElement("button");

        botao_editar.type = "button";
        botao_editar.className = "btn-acao btn-editar";
        botao_editar.innerHTML = '<i class="fa-solid fa-pen"></i>';
        botao_editar.title = "Editar categoria";
        botao_editar.setAttribute("aria-label", "Editar " + categoria.nome);

        botao_editar.addEventListener("click", function () {
            iniciar_edicao(categoria);
        });

        // Botão excluir

        const botao_excluir = document.createElement("button");

        botao_excluir.type = "button";
        botao_excluir.className = "btn-acao btn-excluir";
        botao_excluir.innerHTML = '<i class="fa-solid fa-trash"></i>';
        botao_excluir.title = "Excluir categoria";
        botao_excluir.setAttribute("aria-label", "Excluir " + categoria.nome);

        botao_excluir.addEventListener("click", function () {
            excluir_categoria(categoria.id);
        });

        acoes.appendChild(botao_editar);
        acoes.appendChild(botao_excluir);

        cartao.appendChild(informacoes);
        cartao.appendChild(acoes);

        lista_categorias.appendChild(cartao);

    });

}


// 6 - Iniciar edição de uma categoria

function iniciar_edicao(categoria) {

    id_em_edicao = categoria.id;

    campo_nome.value = categoria.nome;
    campo_tipo.value = categoria.tipo;

    titulo_formulario.textContent = "Editar categoria";

    botao_salvar.innerHTML =
        '<i class="fa-solid fa-check"></i> Salvar alterações';

    botao_cancelar.hidden = false;

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


// 7 - Cancelar edição

function cancelar_edicao() {

    id_em_edicao = null;

    formulario.reset();

    titulo_formulario.textContent = "Nova categoria";

    botao_salvar.innerHTML =
        '<i class="fa-solid fa-plus"></i> Salvar categoria';

    botao_cancelar.hidden = true;

}

botao_cancelar.addEventListener("click", cancelar_edicao);


// 8 - Cadastrar ou editar categoria

formulario.addEventListener("submit", function (evento) {

    evento.preventDefault();

    const nome = campo_nome.value.trim();
    const tipo = campo_tipo.value;

    if (nome === "") {
        alert("Digite o nome da categoria.");
        return;
    }

    const categorias = lerCategorias();

    // Verificar categorias duplicadas

    const duplicada = categorias.some(function (categoria) {

        return (
            categoria.nome.toLocaleLowerCase("pt-BR") ===
            nome.toLocaleLowerCase("pt-BR") &&
            categoria.tipo === tipo &&
            categoria.id !== id_em_edicao
        );

    });

    if (duplicada) {
        alert("Já existe uma categoria com esse nome e tipo.");
        return;
    }

    // MODO EDIÇÃO

    if (id_em_edicao !== null) {

        const categoria_antiga = categorias.find(function (categoria) {
            return categoria.id === id_em_edicao;
        });

        if (!categoria_antiga) {

            alert("Categoria não encontrada.");

            cancelar_edicao();
            mostrar_categorias();

            return;
        }

        const nome_antigo = categoria_antiga.nome;
        const tipo_antigo = categoria_antiga.tipo;

        // Atualizar os dados

        categorias.forEach(function (categoria) {

            if (categoria.id === id_em_edicao) {
                categoria.nome = nome;
                categoria.tipo = tipo;
            }

        });

        if (!salvarCategorias(categorias)) {
            return;
        }

        // Atualizar lançamentos relacionados

        if (nome_antigo !== nome || tipo_antigo !== tipo) {

            const lancamentos = lerLista(CHAVE_LANCAMENTOS);

            let houve_alteracao = false;

            lancamentos.forEach(function (lancamento) {

                if (
                    lancamento.categoria === nome_antigo &&
                    lancamento.tipo === tipo_antigo
                ) {

                    lancamento.categoria = nome;
                    lancamento.tipo = tipo;

                    houve_alteracao = true;

                }

            });

            if (houve_alteracao) {

                const salvou = salvarLista(CHAVE_LANCAMENTOS, lancamentos);

                if (!salvou) {
                    alert(
                        "A categoria foi atualizada, mas não foi possível atualizar os lançamentos."
                    );
                }

            }

        }

        alert("Categoria atualizada com sucesso!");

    }

    // MODO NOVO CADASTRO

    else {

        const nova_categoria = {
            id: Date.now(),
            nome: nome,
            tipo: tipo
        };

        categorias.push(nova_categoria);

        if (!salvarCategorias(categorias)) {
            return;
        }

        alert("Categoria cadastrada com sucesso!");

    }

    cancelar_edicao();

    mostrar_categorias();

});


// 9 - Excluir uma categoria

function excluir_categoria(id) {

    const categorias = lerCategorias();

    const categoria = categorias.find(function (item) {
        return item.id === id;
    });

    if (!categoria) {
        alert("Categoria não encontrada.");
        return;
    }

    // Verificar se algum lançamento utiliza a categoria

    const lancamentos = lerLista(CHAVE_LANCAMENTOS);

    const esta_em_uso = lancamentos.some(function (lancamento) {

        return (
            lancamento.categoria === categoria.nome &&
            lancamento.tipo === categoria.tipo
        );

    });

    if (esta_em_uso) {

        alert(
            "Não é possível excluir esta categoria porque ela está sendo utilizada em um lançamento."
        );

        return;
    }

    const confirmar = confirm(
        "Deseja realmente excluir a categoria " +
        categoria.nome +
        "?"
    );

    if (!confirmar) {
        return;
    }

    // Criar lista sem a categoria excluída

    const nova_lista = categorias.filter(function (item) {
        return item.id !== id;
    });

    if (!salvarCategorias(nova_lista)) {
        return;
    }

    if (id_em_edicao === id) {
        cancelar_edicao();
    }

    alert("Categoria excluída com sucesso!");

    mostrar_categorias();

}


// 10 - Carregar categorias ao abrir a página

// Erick (correção) - cria as categorias padrão na primeira vez que o sistema é aberto
garantirCategoriasPadrao();

mostrar_categorias();


// 11 - Botão Sair

// Erick (correção) - apaga o usuário logado antes de ir para o login
// (o Dashboard da Gabi já faz isso; as outras páginas precisam fazer também)
const botao_sair = document.querySelector(".sair");

if (botao_sair) {
    botao_sair.addEventListener("click", function () {
        apagarDado(CHAVE_USUARIO);
    });
}
