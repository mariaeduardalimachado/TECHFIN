
// javascript da página de Lançamentos - Erick

// 1- Pegar os elementos da página
const formulario = document.getElementById("form-lancamento");
const corpo_tabela = document.getElementById("corpo-tabela");
const aviso_vazio = document.getElementById("aviso-vazio");
const botao_salvar = formulario.querySelector("button[type='submit']");
// Erick (correção) - botão de cancelar a edição (fica escondido até clicar em Editar)
const botao_cancelar = document.getElementById("botao-cancelar");

const campo_descricao = document.getElementById("descricao");
const campo_valor = document.getElementById("valor");
const campo_tipo = document.getElementById("tipo");
const campo_categoria = document.getElementById("categoria");
const campo_data = document.getElementById("data");

// Guarda o id do lançamento que está sendo editado (null = nenhum, é um cadastro novo)
let id_em_edicao = null;


// 2- funções auxiliares

// 4200 em "R$ 4.200,00"
function formatar_moeda(valor) {
    return Number(valor).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// colocar data padrão Brasil Ex: "2026-11-22" para "22/11/2026"
function formatar_data(data_texto) {
    if (!data_texto) return "";

    const partes = data_texto.split("-");
    return partes[2] + "/" + partes[1] + "/" + partes[0];
}

// Criar uma célula <td> com um texto dentro
function criar_celula(texto) {
    const celula = document.createElement("td");
    celula.textContent = texto;
    return celula;
}

// Criar um botão (Editar ou Excluir) que roda uma função ao ser clicado
function criar_botao(texto, classe, acao) {
    const botao = document.createElement("button");
    botao.type = "button"; // "button" para não enviar o formulário
    botao.textContent = texto;
    botao.className = "btn-acao " + classe;
    botao.addEventListener("click", acao);
    return botao;
}


// Erick - usa a data local do computador, para não "pular" de dia por causa do fuso horário
function data_de_hoje() {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return hoje.getFullYear() + "-" + mes + "-" + dia;
}


// 2.1- Carregar as categorias cadastradas na página Categorias
function carregar_categorias(categoria_selecionada = "") {

    // Lê as categorias salvas no armazenamento compartilhado
    const categorias = lerLista(CHAVE_CATEGORIAS);

    // Guarda apenas as categorias do tipo escolhido no lançamento
    const categorias_filtradas = categorias.filter(function (categoria) {
        return categoria.tipo === campo_tipo.value;
    });

    // Limpa as opções antigas
    campo_categoria.innerHTML = "";

    // Opção inicial
    const opcao_inicial = document.createElement("option");
    opcao_inicial.value = "";
    opcao_inicial.textContent = "Selecione uma categoria";
    campo_categoria.appendChild(opcao_inicial);

    // Cria uma opção para cada categoria compatível
    categorias_filtradas.forEach(function (categoria) {
        const opcao = document.createElement("option");

        opcao.value = categoria.nome;
        opcao.textContent = categoria.nome;

        campo_categoria.appendChild(opcao);
    });

    // Mantém a categoria selecionada quando estiver editando
    if (categoria_selecionada) {
        campo_categoria.value = categoria_selecionada;
    }
}


// 3- mostrar os lançamentos na tabela
function mostrar_tabela() {
    const lista = lerLista(CHAVE_LANCAMENTOS);

    // Apaga as linhas antigas
    corpo_tabela.innerHTML = "";

    // Quando sem lançamentos: mostra aviso e para por aqui
    if (lista.length === 0) {
        aviso_vazio.style.display = "block";
        return;
    }

    aviso_vazio.style.display = "none";

    // O mais recente primeiro (vai copiar a lista pra não bagunçar a original)
    const ordenada = lista.slice().sort(function (a, b) {
        return b.data.localeCompare(a.data) || (b.id - a.id);
    });

    // vai criar uma linha <tr> para cada lançamento
    ordenada.forEach(function (lancamento) {
        const linha = document.createElement("tr");
        const ehReceita = lancamento.tipo === "receita";

        linha.appendChild(criar_celula(formatar_data(lancamento.data)));
        linha.appendChild(criar_celula(lancamento.descricao));
        linha.appendChild(criar_celula(lancamento.categoria));
        linha.appendChild(criar_celula(ehReceita ? "Receita" : "Despesa"));

        // Célula de valor: com sinal e cor (das classes da Gabi já criadas)
        const celula_valor = criar_celula(
            (ehReceita ? "+ " : "- ") + formatar_moeda(lancamento.valor)
        );

        celula_valor.className = ehReceita ? "valor-receita" : "valor-despesa";
        linha.appendChild(celula_valor);

        // Célula de ações: botões Editar e Excluir
        const celula_acoes = document.createElement("td");

        celula_acoes.appendChild(criar_botao("Editar", "btn-editar", function () {
            iniciar_edicao(lancamento);
        }));

        celula_acoes.appendChild(criar_botao("Excluir", "btn-excluir", function () {
            excluir_lancamento(lancamento.id);
        }));

        linha.appendChild(celula_acoes);

        corpo_tabela.appendChild(linha);
    });
}


// 4- Excluir um lançamento
function excluir_lancamento(id) {

    // Pergunta antes de apagar
    if (!confirm("Deseja realmente excluir este lançamento?")) {
        return;
    }

    // Cria uma lista nova com tudo, menos o lançamento que tem esse id
    const lista = lerLista(CHAVE_LANCAMENTOS);

    const nova_lista = lista.filter(function (lancamento) {
        return lancamento.id !== id;
    });

    // Erick - salva usando salvarLista e verifica se conseguiu salvar
    const salvou = salvarLista(CHAVE_LANCAMENTOS, nova_lista);

    if (!salvou) {
        alert("Não foi possível excluir o lançamento.");
        return;
    }

    // Se estava editando justamente este lançamento, cancela a edição
    if (id_em_edicao === id) {
        sair_da_edicao();
    }

    mostrar_tabela();
}


// 5- Editar um lançamento
// Preenche o formulário com os dados do lançamento escolhido
function iniciar_edicao(lancamento) {
    id_em_edicao = lancamento.id;

    campo_descricao.value = lancamento.descricao;
    campo_valor.value = lancamento.valor;
    campo_tipo.value = lancamento.tipo;

    // Erick - carrega as categorias correspondentes ao tipo do lançamento
    carregar_categorias(lancamento.categoria);

    campo_data.value = lancamento.data;

    botao_salvar.textContent = "Salvar alterações";

    // Erick (correção) - mostra o botão de cancelar enquanto estiver editando
    botao_cancelar.hidden = false;

    // Sobe a tela até o formulário
    window.scrollTo({ top: 0, behavior: "smooth" });
}


// Volta o formulário ao modo "cadastro novo"
function sair_da_edicao() {
    id_em_edicao = null;

    formulario.reset();

    botao_salvar.textContent = "Salvar lançamento";

    // Erick (correção) - esconde o botão de cancelar e já deixa a data de hoje preenchida
    botao_cancelar.hidden = true;
    campo_data.value = data_de_hoje();

    // Erick - atualiza as categorias depois de limpar o formulário
    carregar_categorias();
}

// Erick (correção) - clicar em "Cancelar edição" volta o formulário ao modo "cadastro novo"
botao_cancelar.addEventListener("click", sair_da_edicao);


// 6- Cadastrar (ou salvar a edição de) um lançamento
formulario.addEventListener("submit", function (evento) {

    // impede a página de recarregar
    evento.preventDefault();

    // Leitura do que a pessoa preencheu
    const descricao = campo_descricao.value.trim();
    const valor = Number(campo_valor.value);
    const tipo = campo_tipo.value;
    const categoria = campo_categoria.value;
    const data = campo_data.value;

    // Validação
    if (descricao === "") {
        alert("Digite uma descrição.");
        return;
    }

    if (!Number.isFinite(valor) || valor <= 0) {
        alert("O valor precisa ser maior que zero.");
        return;
    }

    if (categoria === "") {
        alert("Selecione uma categoria.");
        return;
    }

    if (data === "") {
        alert("Informe a data do lançamento.");
        return;
    }

    // Erick - verifica se a categoria escolhida ainda existe e corresponde ao tipo
    const categorias = lerLista(CHAVE_CATEGORIAS);

    const categoria_valida = categorias.some(function (item) {
        return item.nome === categoria && item.tipo === tipo;
    });

    if (!categoria_valida) {
        alert("Selecione uma categoria válida para o tipo de lançamento escolhido.");
        carregar_categorias();
        return;
    }

    // Ler a lista salva
    const lista = lerLista(CHAVE_LANCAMENTOS);

    if (id_em_edicao !== null) {

        // MODO EDIÇÃO: acha o lançamento pelo id e troca os dados dele
        const indice = lista.findIndex(function (lancamento) {
            return lancamento.id === id_em_edicao;
        });

        if (indice === -1) {
            alert("Não foi possível encontrar o lançamento para editar.");
            sair_da_edicao();
            return;
        }

        lista[indice].tipo = tipo;
        lista[indice].valor = valor;
        lista[indice].categoria = categoria;
        lista[indice].descricao = descricao;
        lista[indice].data = data;

    } else {

        // MODO NOVO: Montar os nomes de campo que o dashboard da Gabi espera
        const novo_lancamento = {
            id: Date.now(),
            tipo: tipo,
            valor: valor,
            categoria: categoria,
            descricao: descricao,
            data: data
        };

        lista.push(novo_lancamento);
    }

    // Erick - salva a lista e verifica se o armazenamento confirmou o salvamento
    const salvou = salvarLista(CHAVE_LANCAMENTOS, lista);

    if (!salvou) {
        alert("Não foi possível salvar o lançamento. Tente novamente.");
        return;
    }

    // limpar o formulário e voltar ao modo "novo"
    sair_da_edicao();

    // atualizar a tabela
    mostrar_tabela();

});


// Erick - quando o tipo muda, atualiza as categorias disponíveis
campo_tipo.addEventListener("change", function () {
    carregar_categorias();
});


// 7- Ao abrir a página

// Erick (correção) - cria as categorias padrão na primeira vez (senão a lista de categorias ficaria vazia)
garantirCategoriasPadrao();

// Erick (correção) - já deixa a data de hoje preenchida no formulário
campo_data.value = data_de_hoje();

// Erick - carrega primeiro as categorias e depois mostra os lançamentos
carregar_categorias();
mostrar_tabela();

// Erick (correção) - botão Sair: apaga o usuário logado antes de ir para o login
// (o Dashboard da Gabi já faz isso; as outras páginas precisam fazer também)
const botao_sair = document.querySelector(".sair");

if (botao_sair) {
    botao_sair.addEventListener("click", function () {
        apagarDado(CHAVE_USUARIO);
    });
}
