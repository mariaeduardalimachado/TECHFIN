// TechFin - Relatórios (Gaby)
// Lê os lançamentos salvos pelo Erick no LocalStorage e mostra:
//  1. Receitas, despesas e saldo do período escolhido no filtro
//  2. Gráfico de linha com a evolução do saldo mês a mês (Chart.js)
//  3. Rosca de despesas por categoria (mesmo desenho do Dashboard)
// Formato de cada lançamento: { id, tipo, valor, categoria, descricao, data: "2026-12-04" }


/* ---------- CONFIGURAÇÕES ---------- */

// Cores da rosca, na ordem das categorias (da maior para a menor)
const CORES_CATEGORIAS = ["#0F3D2E", "#2E7D5B", "#A7D7B8", "#d9a441", "#7fa6c9"];

// Nome curto dos meses, para o eixo do gráfico
const NOMES_MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

// Guarda o gráfico desenhado. Antes de desenhar de novo, apagamos o antigo.
let graficoEvolucao = null;


/* ---------- FUNÇÕES AUXILIARES ---------- */

// 4200 -> "R$ 4.200,00"
function formatarMoeda(valor) {
  return Number(valor).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

// Monta o texto "2026-12" (ano-mês), igual ao começo da data dos lançamentos
function anoMes(ano, mes) {
  return ano + "-" + String(mes + 1).padStart(2, "0");
}


/* ---------- 1. MESES DO PERÍODO ESCOLHIDO ----------
   Devolve a lista de meses, do mais antigo para o mais novo.
   Ex.: "3-meses" em dezembro/2026 -> ["2026-10", "2026-11", "2026-12"] */
function mesesDoPeriodo(periodo) {
  const hoje = new Date();
  let quantidade;

  if (periodo === "mes-atual") quantidade = 1;
  else if (periodo === "3-meses") quantidade = 3;
  else if (periodo === "ano") quantidade = hoje.getMonth() + 1; // de janeiro até o mês atual
  else quantidade = 6; // "6-meses" (padrão)

  const meses = [];
  for (let i = quantidade - 1; i >= 0; i--) {
    // new Date(ano, mes - i, 1) volta i meses (o JS ajusta o ano sozinho)
    const data = new Date(hoje.getFullYear(), hoje.getMonth() - i, 1);
    meses.push(anoMes(data.getFullYear(), data.getMonth()));
  }
  return meses;
}


/* ---------- 2. INDICADORES (receitas, despesas e saldo do período) ---------- */
function mostrarIndicadores(lancamentosDoPeriodo) {
  let receitas = 0;
  let despesas = 0;

  lancamentosDoPeriodo.forEach(function (lancamento) {
    if (lancamento.tipo === "receita") receitas += Number(lancamento.valor);
    else if (lancamento.tipo === "despesa") despesas += Number(lancamento.valor);
  });

  document.getElementById("relatorio-receitas").textContent = formatarMoeda(receitas);
  document.getElementById("relatorio-despesas").textContent = formatarMoeda(despesas);
  document.getElementById("relatorio-saldo").textContent = formatarMoeda(receitas - despesas);
}


/* ---------- 3. GRÁFICO DE LINHA: EVOLUÇÃO DO SALDO ----------
   Para cada mês, o saldo é tudo o que entrou menos tudo o que saiu
   até o fim daquele mês (saldo acumulado). */
function mostrarEvolucao(todos, meses) {
  // Quanto mudou o saldo em cada mês: { "2026-11": 1350, ... }
  const variacaoDoMes = {};
  // Saldo de tudo que aconteceu ANTES do primeiro mês do período
  let saldo = 0;

  todos.forEach(function (lancamento) {
    const mes = lancamento.data.slice(0, 7);
    const valor = lancamento.tipo === "receita" ? Number(lancamento.valor) : -Number(lancamento.valor);

    if (mes < meses[0]) {
      saldo += valor;
    } else {
      variacaoDoMes[mes] = (variacaoDoMes[mes] || 0) + valor;
    }
  });

  // Vai somando mês a mês
  const rotulos = [];
  const saldos = [];
  meses.forEach(function (mes) {
    saldo += variacaoDoMes[mes] || 0;
    const partes = mes.split("-"); // ["2026", "12"]
    rotulos.push(NOMES_MESES[Number(partes[1]) - 1] + "/" + partes[0].slice(2)); // "Dez/26"
    saldos.push(Math.round(saldo * 100) / 100);
  });

  // Se a internet não carregou o Chart.js, avisa em vez de quebrar a página
  if (typeof Chart === "undefined") {
    const caixa = document.querySelector(".caixa-grafico");
    caixa.textContent = "Não foi possível carregar o gráfico (verifique a internet).";
    return;
  }

  // Apaga o gráfico anterior antes de desenhar o novo (quando o filtro muda)
  if (graficoEvolucao !== null) {
    graficoEvolucao.destroy();
  }

  const tela = document.getElementById("grafico-evolucao");

  graficoEvolucao = new Chart(tela, {
    type: "line",
    data: {
      labels: rotulos,
      datasets: [{
        label: "Saldo",
        data: saldos,
        borderColor: "#2E7D5B",
        backgroundColor: "rgba(167, 215, 184, 0.35)", // verde claro embaixo da linha
        fill: true,
        tension: 0.3,          // deixa a linha levemente curva
        pointRadius: 4,
        pointBackgroundColor: "#0F3D2E"
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false, // usa a altura da .caixa-grafico do CSS
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            // Mostra o valor em reais quando passa o mouse no ponto
            label: function (contexto) { return "Saldo: " + formatarMoeda(contexto.parsed.y); }
          }
        }
      },
      scales: {
        y: {
          ticks: {
            // Eixo com texto curto: "R$ 4.000" (sem centavos, para caber)
            callback: function (valor) { return "R$ " + Number(valor).toLocaleString("pt-BR"); }
          }
        }
      }
    }
  });
}


/* ---------- 4. ROSCA: DESPESAS POR CATEGORIA ----------
   Mesma lógica do Dashboard, mas usando o período escolhido. */
function mostrarCategorias(lancamentosDoPeriodo) {
  const rosca = document.getElementById("relatorio-grafico-categorias");
  const legenda = document.getElementById("relatorio-legenda-categorias");
  legenda.innerHTML = "";

  // a) Soma as despesas de cada categoria
  const totais = {};
  let totalGeral = 0;

  lancamentosDoPeriodo.forEach(function (lancamento) {
    if (lancamento.tipo !== "despesa") return;
    const categoria = lancamento.categoria || "Outros";
    totais[categoria] = (totais[categoria] || 0) + Number(lancamento.valor);
    totalGeral += Number(lancamento.valor);
  });

  rosca.setAttribute("data-total", formatarMoeda(totalGeral));

  if (totalGeral === 0) {
    rosca.style.background = "#e3e9e4";
    adicionarNaLegenda(legenda, "Sem despesas no período", "", "#e3e9e4");
    return;
  }

  // b) Da maior para a menor; mostra as 4 maiores e junta o resto em "Outros"
  let itens = Object.keys(totais)
    .map(function (nome) { return { nome: nome, valor: totais[nome] }; })
    .sort(function (a, b) { return b.valor - a.valor; });

  if (itens.length > 5) {
    const resto = itens.slice(4).reduce(function (soma, item) { return soma + item.valor; }, 0);
    itens = itens.slice(0, 4).concat({ nome: "Outros", valor: resto });
  }

  // c) Uma fatia do conic-gradient e uma linha da legenda por categoria
  let inicio = 0;
  const fatias = [];

  itens.forEach(function (item, indice) {
    const cor = CORES_CATEGORIAS[indice];
    const fim = inicio + (item.valor / totalGeral) * 100;
    fatias.push(cor + " " + inicio + "% " + fim + "%");
    inicio = fim;

    adicionarNaLegenda(legenda, item.nome, Math.round((item.valor / totalGeral) * 100) + "%", cor);
  });

  rosca.style.background = "conic-gradient(" + fatias.join(", ") + ")";
}

// Cria uma linha da legenda: <li style="--cor:..">Nome <b>35%</b></li>
function adicionarNaLegenda(legenda, nome, porcentagem, cor) {
  const li = document.createElement("li");
  li.style.setProperty("--cor", cor);
  li.textContent = nome + " ";

  if (porcentagem) {
    const negrito = document.createElement("b");
    negrito.textContent = porcentagem;
    li.appendChild(negrito);
  }
  legenda.appendChild(li);
}


/* ---------- JUNTAR TUDO ---------- */
function atualizarRelatorio() {
  const periodo = document.getElementById("filtro-periodo").value;
  const meses = mesesDoPeriodo(periodo);

  // Só lançamentos com data válida ("2026-12-04")
  const todos = lerLista(CHAVE_LANCAMENTOS).filter(function (lancamento) {
    return typeof lancamento.data === "string" && lancamento.data.length >= 7;
  });

  // Lançamentos que caem em algum mês do período
  const doPeriodo = todos.filter(function (lancamento) {
    return meses.includes(lancamento.data.slice(0, 7));
  });

  mostrarIndicadores(doPeriodo);
  mostrarEvolucao(todos, meses);
  mostrarCategorias(doPeriodo);
}

// Filtro por período: quando a pessoa troca a opção, recalcula tudo
document.getElementById("filtro-periodo").addEventListener("change", atualizarRelatorio);

// Ao abrir a página
atualizarRelatorio();
