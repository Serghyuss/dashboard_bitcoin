/**
 * app.js — Orquestração do dashboard: carrega dados, popula UI e liga eventos.
 */

// Estado dos gráficos e da tabela
let graficoSemanal = null;
let graficoAnual = null;
let graficoPersonalizado = null;
let pontosPersonalizados = [];
let ordemDescendente = true; // tabela: mais recente primeiro

// ===== Inicialização =====
document.addEventListener("DOMContentLoaded", () => {
  configurarSeletorDatas();
  ligarEventos();
  iniciar();
});

async function iniciar() {
  // Carrega em paralelo: resumo, gráfico semanal e anual
  await Promise.all([
    carregarResumo(),
    carregarGraficoSemanal(),
    carregarGraficoAnual(),
  ]);
  // Período personalizado inicia com os últimos 30 dias
  carregarPersonalizadoPorDias(30);
}

// ===== Resumo (cards + cabeçalho) =====
async function carregarResumo() {
  try {
    const d = await getMarketData();
    if (!d) throw new Error("Sem dados de mercado.");

    const variacao = d.price_change_percentage_24h ?? 0;
    const alta = variacao >= 0;
    const sinal = alta ? "+" : "";
    const classe = alta ? "alta" : "baixa";

    // Cabeçalho
    definirTexto("precoAtual", formatarMoeda(d.current_price));
    const badge = document.getElementById("variacao24h");
    badge.textContent = `${sinal}${variacao.toFixed(2)}%`;
    badge.className = `badge badge--${classe}`;

    // Cards
    definirTexto("cardPreco", formatarMoeda(d.current_price));
    const cardVar = document.getElementById("cardVariacao");
    cardVar.textContent = `${sinal}${variacao.toFixed(2)}%`;
    cardVar.className = `card__valor card__valor--${classe}`;
    definirTexto("cardMax", formatarMoeda(d.high_24h));
    definirTexto("cardMin", formatarMoeda(d.low_24h));
    definirTexto("cardMarketCap", formatarMoeda(d.market_cap));
    definirTexto("cardVolume", formatarMoeda(d.total_volume));
  } catch (erro) {
    mostrarAviso(erro);
  }
}

// ===== Gráficos fixos =====
async function carregarGraficoSemanal() {
  try {
    const pontos = await getMarketChart(7);
    graficoSemanal = criarGraficoLinha("chartSemanal", pontos);
  } catch (erro) {
    mostrarAviso(erro);
  } finally {
    ocultar("loadingSemanal");
  }
}

async function carregarGraficoAnual() {
  try {
    const pontos = await getMarketChart(365);
    graficoAnual = criarGraficoLinha("chartAnual", pontos);
  } catch (erro) {
    mostrarAviso(erro);
  } finally {
    ocultar("loadingAnual");
  }
}

// ===== Período personalizado =====
async function carregarPersonalizado(dataInicio, dataFim) {
  exibir("loadingPersonalizado");
  try {
    const pontos = await getMarketChartRange(dataInicio, dataFim);
    pontosPersonalizados = pontos;

    if (graficoPersonalizado) {
      atualizarGrafico(graficoPersonalizado, pontos);
    } else {
      graficoPersonalizado = criarGraficoLinha("chartPersonalizado", pontos);
    }
    renderizarTabela();
    renderizarResumoPeriodo();
  } catch (erro) {
    mostrarAviso(erro);
  } finally {
    ocultar("loadingPersonalizado");
  }
}

function carregarPersonalizadoPorDias(dias) {
  const fim = new Date();
  const inicio = new Date();
  inicio.setDate(fim.getDate() - dias);
  document.getElementById("dataInicio").value = paraInputDate(inicio);
  document.getElementById("dataFim").value = paraInputDate(fim);
  marcarAtalhoAtivo(dias);
  carregarPersonalizado(inicio, fim);
}

// ===== Tabela e resumo do período =====
function renderizarTabela() {
  const corpo = document.getElementById("tabelaCorpo");
  if (!pontosPersonalizados.length) {
    corpo.innerHTML = '<tr><td colspan="2" class="tabela__vazio">Sem dados.</td></tr>';
    return;
  }
  const ordenados = [...pontosPersonalizados].sort(
    (a, b) => (ordemDescendente ? b.x - a.x : a.x - b.x)
  );
  corpo.innerHTML = ordenados
    .map((p) => `<tr><td>${formatarData(p.x)}</td><td>${formatarMoeda(p.y)}</td></tr>`)
    .join("");
}

function renderizarResumoPeriodo() {
  const el = document.getElementById("resumoPeriodo");
  if (!pontosPersonalizados.length) { el.textContent = "—"; return; }

  const ordenados = [...pontosPersonalizados].sort((a, b) => a.x - b.x);
  const primeiro = ordenados[0].y;
  const ultimo = ordenados[ordenados.length - 1].y;
  const variacao = ((ultimo - primeiro) / primeiro) * 100;
  const sinal = variacao >= 0 ? "+" : "";

  el.textContent =
    `${ordenados.length} registros · ${formatarData(ordenados[0].x)} → `
    + `${formatarData(ordenados[ordenados.length - 1].x)} · `
    + `Variação no período: ${sinal}${variacao.toFixed(2)}%`;
}

// ===== Eventos =====
function ligarEventos() {
  document.querySelectorAll(".btn-atalho").forEach((btn) => {
    btn.addEventListener("click", () => {
      carregarPersonalizadoPorDias(Number(btn.dataset.dias));
    });
  });

  document.getElementById("btnAtualizar").addEventListener("click", () => {
    const inicio = lerInputDate("dataInicio");
    const fim = lerInputDate("dataFim");
    if (!validarPeriodo(inicio, fim)) return;
    marcarAtalhoAtivo(null);
    carregarPersonalizado(inicio, fim);
  });

  document.getElementById("btnOrdenar").addEventListener("click", (e) => {
    ordemDescendente = !ordemDescendente;
    e.target.textContent = ordemDescendente
      ? "Ordenar: mais recente"
      : "Ordenar: mais antigo";
    renderizarTabela();
  });
}

function validarPeriodo(inicio, fim) {
  if (!inicio || !fim) {
    mostrarAviso(new Error("Selecione as duas datas (de e até)."));
    return false;
  }
  if (inicio > fim) {
    mostrarAviso(new Error("A data inicial não pode ser maior que a final."));
    return false;
  }
  if (fim > new Date()) {
    mostrarAviso(new Error("A data final não pode estar no futuro."));
    return false;
  }
  esconderAviso();
  return true;
}

// ===== Seletor de datas: limites =====
function configurarSeletorDatas() {
  const hoje = paraInputDate(new Date());
  document.getElementById("dataInicio").max = hoje;
  document.getElementById("dataFim").max = hoje;
}

// ===== Utilidades =====
function definirTexto(id, texto) { document.getElementById(id).textContent = texto; }
function ocultar(id) { document.getElementById(id).classList.add("oculto"); }
function exibir(id) { document.getElementById(id).classList.remove("oculto"); }

function paraInputDate(data) {
  // yyyy-mm-dd no fuso local
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function lerInputDate(id) {
  const valor = document.getElementById(id).value;
  return valor ? new Date(valor + "T00:00:00") : null;
}

function marcarAtalhoAtivo(dias) {
  document.querySelectorAll(".btn-atalho").forEach((btn) => {
    btn.classList.toggle("ativo", Number(btn.dataset.dias) === dias);
  });
}

function mostrarAviso(erro) {
  const el = document.getElementById("aviso");
  const msg = erro && erro.message === "LIMITE_API"
    ? "Limite de requisições da CoinGecko atingido. Aguarde alguns segundos e recarregue."
    : "Não foi possível carregar os dados. " + (erro?.message || "Tente novamente.");
  el.textContent = msg;
  el.classList.remove("oculto");
}

function esconderAviso() {
  document.getElementById("aviso").classList.add("oculto");
}
