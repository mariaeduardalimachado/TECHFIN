
// javascript da página de Metas - Erick

// Formato de cada meta salva no LocalStorage (chave "metas"):
// { id, nome, valorAlvo, valorAtual, prazo }
// ex.: { id: 1732380000000, nome: "Viagem", valorAlvo: 3000, valorAtual: 750, prazo: "2027-07-01" }

// 1- Pegar os elementos da página
const formulario = document.getElementById("form-meta");
const lista_metas = document.getElementById("lista-metas");
const aviso_vazio = document.getElementById("aviso-vazio");
const contador = document.getElementById("contador-metas");
const titulo_formulario = document.getElementById("titulo-formulario");

const botao_salvar = document.getElementById("botao-salvar");
const botao_cancelar = document.getElementById("botao-cancelar");

const campo_nome = document.getElementById("nome-meta");
const campo_valor_alvo = document.getElementById("valor-alvo");
const campo_valor_atual = document.getElementById("valor-atual");
const campo_prazo = document.getElementById("prazo-meta");

// Guarda o id da meta que está sendo editada (null = nenhuma, é um cadastro novo)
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

// Transforma "2026-11-22" em um objeto Date (meia-noite, horário local)
// (new Date("2026-11-22") usaria o fuso UTC e poderia errar o dia)
function texto_para_data(data_texto) {
    const partes = data_texto.split("-");
    return new Date(Number(partes[0]), Number(partes[1]) - 1, Number(partes[2]));
}

// Quantos dias faltam até o prazo (negativo = já passou)
function dias_ate_o_prazo(prazo) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    // Math.round porque mudança de horário de verão pode deixar o dia com 23h ou 25h
    return Math.round((texto_para_data(prazo) - hoje) / 86400000);
}

// Data de hoje no formato do campo date: "2026-11-23"
function data_de_hoje() {
    const hoje = new Date();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    return hoje.getFullYear() + "-" + mes + "-" + dia;
}

// Converte o que a pessoa digitou em número (aceita "1500,50" e "1500.50")
function ler_numero(texto) {
    return Number(String(texto).trim().replace(",", "."));
}


// 3- CÁLCULO DO PROGRESSO
// progresso (%) = valor guardado / valor da meta x 100
// Math.floor para não mostrar "100%" quando ainda faltam alguns centavos.
// Math.min para a barra nunca passar de 100%, mesmo guardando mais que o necessário.
function calcular_progresso(meta) {
    if (!meta.valorAlvo || meta.valorAlvo <= 0) return 0;

    const porcentagem = Math.floor((meta.valorAtual / meta.valorAlvo) * 100);

    return Math.min(100, Math.max(0, porcentagem));
}

// Quanto ainda falta para chegar na meta (nunca negativo)
function calcular_falta(meta) {
    return Math.max(0, meta.valorAlvo - meta.valorAtual);
}


// 4- Criar os pedaços do cartão da meta

// Criar um elemento com classe e texto
function criar_elemento(tag, classe, texto) {
    const elemento = document.createElement(tag);
    if (classe) elemento.className = classe;
    if (texto !== undefined) elemento.textContent = texto;
    return elemento;
}

// Criar um botão que roda uma função ao ser clicado
function criar_botao(texto, classe, acao) {
    const botao = document.createElement("button");
    botao.type = "button"; // "button" para não enviar o formulário
    botao.textContent = texto;
    botao.className = "btn-acao " + classe;
    botao.addEventListener("click", acao);
    return botao;
}

// Monta o cartão (article) de uma meta
function criar_cartao(meta) {
    const progresso = calcular_progresso(meta);
    const concluida = meta.valorAtual >= meta.valorAlvo;
    const dias = dias_ate_o_prazo(meta.prazo);

    // Define a etiqueta de status e a frase do prazo
    let texto_status = "Em andamento";
    let classe_status = "status-andamento";
    let texto_prazo = "Prazo: " + formatar_data(meta.prazo);

    if (concluida) {
        texto_status = "Concluída";
        classe_status = "status-concluida";
    } else if (dias < 0) {
        texto_status = "Atrasada";
        classe_status = "status-atrasada";
        texto_prazo += " (venceu há " + Math.abs(dias) + (Math.abs(dias) === 1 ? " dia)" : " dias)");
    } else if (dias === 0) {
        texto_prazo += " (vence hoje)";
    } else {
        texto_prazo += " (faltam " + dias + (dias === 1 ? " dia)" : " dias)");
    }

    const cartao = criar_elemento("article", "item-meta");

    // Nome + status
    const topo = criar_elemento("div", "meta-topo");
    topo.appendChild(criar_elemento("h3", "", meta.nome));
    topo.appendChild(criar_elemento("span", "status-meta " + classe_status, texto_status));
    cartao.appendChild(topo);

    // Barra de progresso (a largura da barra verde é o próprio %)
    const barra = criar_elemento("div", "barra-progresso");
    barra.setAttribute("role", "progressbar");
    barra.setAttribute("aria-valuemin", "0");
    barra.setAttribute("aria-valuemax", "100");
    barra.setAttribute("aria-valuenow", String(progresso));

    const preenchida = criar_elemento("div", "barra-preenchida" + (concluida ? " completa" : ""));
    preenchida.style.width = progresso + "%";
    barra.appendChild(preenchida);
    cartao.appendChild(barra);

    // "R$ 750,00 de R$ 3.000,00"  e  "25%"
    const valores = criar_elemento("div", "meta-valores");
    valores.appendChild(criar_elemento("span", "", formatar_moeda(meta.valorAtual) + " de " + formatar_moeda(meta.valorAlvo)));
    valores.appendChild(criar_elemento("strong", "", progresso + "%"));
    cartao.appendChild(valores);

    // Quanto falta e prazo
    cartao.appendChild(criar_elemento(
        "p", "meta-detalhe",
        concluida ? "Meta alcançada! 🎉" : "Faltam " + formatar_moeda(calcular_falta(meta))
    ));
    cartao.appendChild(criar_elemento("p", "meta-detalhe", texto_prazo));

    // Botões
    const acoes = criar_elemento("div", "acoes-meta");

    acoes.appendChild(criar_botao("Adicionar valor", "btn-adicionar", function () {
        adicionar_valor(meta.id);
    }));

    acoes.appendChild(criar_botao("Editar", "btn-editar", function () {
        iniciar_edicao(meta);
    }));

    acoes.appendChild(criar_botao("Excluir", "btn-excluir", function () {
        excluir_meta(meta.id);
    }));

    cartao.appendChild(acoes);

    return cartao;
}


// 5- mostrar as metas na tela
function mostrar_metas() {
    const metas = lerLista(CHAVE_METAS);

    // Apaga os cartões antigos
    lista_metas.innerHTML = "";

    // Atualiza o contador ("1 meta" / "2 metas")
    contador.textContent = metas.length + (metas.length === 1 ? " meta" : " metas");

    // Quando sem metas: mostra aviso e para por aqui
    if (metas.length === 0) {
        aviso_vazio.style.display = "block";
        return;
    }

    aviso_vazio.style.display = "none";

    // Ordem: as não concluídas primeiro, e dentro delas o prazo mais próximo primeiro
    // (slice copia a lista para não bagunçar a original)
    const ordenadas = metas.slice().sort(function (a, b) {
        const a_concluida = a.valorAtual >= a.valorAlvo;
        const b_concluida = b.valorAtual >= b.valorAlvo;

        if (a_concluida !== b_concluida) {
            return a_concluida ? 1 : -1;
        }

        return a.prazo.localeCompare(b.prazo);
    });

    ordenadas.forEach(function (meta) {
        lista_metas.appendChild(criar_cartao(meta));
    });
}


// 6- Adicionar um valor guardado a uma meta (aporte)
function adicionar_valor(id) {
    const metas = lerLista(CHAVE_METAS);

    const meta = metas.find(function (item) {
        return item.id === id;
    });

    if (!meta) {
        alert("Meta não encontrada.");
        return;
    }

    const resposta = prompt("Quanto você quer adicionar à meta \"" + meta.nome + "\"? (R$)");

    // Cancelou a janelinha
    if (resposta === null) {
        return;
    }

    const valor = ler_numero(resposta);

    if (!Number.isFinite(valor) || valor <= 0) {
        alert("Digite um valor maior que zero.");
        return;
    }

    // Soma e arredonda para 2 casas (evita 0.1 + 0.2 = 0.30000000000000004)
    meta.valorAtual = Math.round((meta.valorAtual + valor) * 100) / 100;

    if (!salvarLista(CHAVE_METAS, metas)) {
        return;
    }

    mostrar_metas();
}


// 7- Excluir uma meta
function excluir_meta(id) {

    // Pergunta antes de apagar
    if (!confirm("Deseja realmente excluir esta meta?")) {
        return;
    }

    // Cria uma lista nova com tudo, menos a meta que tem esse id
    const metas = lerLista(CHAVE_METAS);

    const nova_lista = metas.filter(function (meta) {
        return meta.id !== id;
    });

    if (!salvarLista(CHAVE_METAS, nova_lista)) {
        alert("Não foi possível excluir a meta.");
        return;
    }

    // Se estava editando justamente esta meta, cancela a edição
    if (id_em_edicao === id) {
        sair_da_edicao();
    }

    mostrar_metas();
}


// 8- Editar uma meta
// Preenche o formulário com os dados da meta escolhida
function iniciar_edicao(meta) {
    id_em_edicao = meta.id;

    campo_nome.value = meta.nome;
    campo_valor_alvo.value = meta.valorAlvo;
    campo_valor_atual.value = meta.valorAtual;
    campo_prazo.value = meta.prazo;

    titulo_formulario.textContent = "Editar meta";
    botao_salvar.textContent = "Salvar alterações";
    botao_cancelar.hidden = false;

    // Sobe a tela até o formulário
    window.scrollTo({ top: 0, behavior: "smooth" });
}

// Volta o formulário ao modo "cadastro novo"
function sair_da_edicao() {
    id_em_edicao = null;

    formulario.reset();

    titulo_formulario.textContent = "Nova meta";
    botao_salvar.textContent = "Salvar meta";
    botao_cancelar.hidden = true;
}

botao_cancelar.addEventListener("click", sair_da_edicao);


// 9- Cadastrar (ou salvar a edição de) uma meta
formulario.addEventListener("submit", function (evento) {

    // impede a página de recarregar
    evento.preventDefault();

    // Leitura do que a pessoa preencheu
    const nome = campo_nome.value.trim();
    const valorAlvo = ler_numero(campo_valor_alvo.value);
    const valorAtual = ler_numero(campo_valor_atual.value === "" ? "0" : campo_valor_atual.value);
    const prazo = campo_prazo.value;

    // Validação
    if (nome === "") {
        alert("Digite o nome da meta.");
        return;
    }

    if (!Number.isFinite(valorAlvo) || valorAlvo <= 0) {
        alert("O valor da meta precisa ser maior que zero.");
        return;
    }

    if (!Number.isFinite(valorAtual) || valorAtual < 0) {
        alert("O valor já guardado não pode ser negativo.");
        return;
    }

    if (prazo === "") {
        alert("Informe o prazo da meta.");
        return;
    }

    // Ler a lista salva
    const metas = lerLista(CHAVE_METAS);

    if (id_em_edicao !== null) {

        // MODO EDIÇÃO: acha a meta pelo id e troca os dados dela
        const indice = metas.findIndex(function (meta) {
            return meta.id === id_em_edicao;
        });

        if (indice === -1) {
            alert("Não foi possível encontrar a meta para editar.");
            sair_da_edicao();
            mostrar_metas();
            return;
        }

        metas[indice].nome = nome;
        metas[indice].valorAlvo = valorAlvo;
        metas[indice].valorAtual = valorAtual;
        metas[indice].prazo = prazo;

    } else {

        // MODO NOVO: cria a meta com um id único
        metas.push({
            id: Date.now(),
            nome: nome,
            valorAlvo: valorAlvo,
            valorAtual: valorAtual,
            prazo: prazo
        });
    }

    // salva a lista e verifica se o armazenamento confirmou o salvamento
    if (!salvarLista(CHAVE_METAS, metas)) {
        alert("Não foi possível salvar a meta. Tente novamente.");
        return;
    }

    // limpar o formulário e voltar ao modo "novo"
    sair_da_edicao();

    // atualizar a lista
    mostrar_metas();
});


// 10- Botão Sair: apaga o usuário logado antes de ir para o login
const botao_sair = document.querySelector(".sair");

if (botao_sair) {
    botao_sair.addEventListener("click", function () {
        apagarDado(CHAVE_USUARIO);
    });
}


// 11- Ao abrir a página
mostrar_metas();
