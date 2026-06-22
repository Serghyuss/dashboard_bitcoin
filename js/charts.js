/**
 * charts.js — Helpers reutilizáveis para os gráficos de linha (Chart.js).
 */

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: MOEDA === "brl" ? "BRL" : "USD",
  maximumFractionDigits: 2,
});

const formatadorData = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** Formata um valor numérico como moeda pt-BR. */
function formatarMoeda(valor) {
  if (valor == null || Number.isNaN(valor)) return "—";
  return formatadorMoeda.format(valor);
}

/** Formata um timestamp (ms) como data pt-BR. */
function formatarData(ts) {
  return formatadorData.format(new Date(ts));
}

/**
 * Cria um gráfico de linha de preço ao longo do tempo.
 * @param {string} canvasId
 * @param {Array<{x:number, y:number}>} pontos
 * @returns {Chart}
 */
function criarGraficoLinha(canvasId, pontos) {
  const ctx = document.getElementById(canvasId).getContext("2d");

  const gradiente = ctx.createLinearGradient(0, 0, 0, 300);
  gradiente.addColorStop(0, "rgba(247, 147, 26, 0.35)");
  gradiente.addColorStop(1, "rgba(247, 147, 26, 0)");

  return new Chart(ctx, {
    type: "line",
    data: {
      datasets: [{
        label: "Preço",
        data: pontos,
        borderColor: "#f7931a",
        backgroundColor: gradiente,
        borderWidth: 2,
        fill: true,
        pointRadius: 0,
        pointHoverRadius: 5,
        tension: 0.2,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: "index", intersect: false },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            title: (itens) => formatarData(itens[0].parsed.x),
            label: (item) => formatarMoeda(item.parsed.y),
          },
        },
      },
      scales: {
        x: {
          type: "time",
          time: { tooltipFormat: "dd/MM/yyyy" },
          grid: { color: "rgba(255,255,255,0.05)" },
          ticks: { color: "#9aa3b8", maxTicksLimit: 8 },
        },
        y: {
          grid: { color: "rgba(255,255,255,0.05)" },
          ticks: {
            color: "#9aa3b8",
            callback: (v) => formatadorMoeda.format(v).replace(/[,]00$/, ""),
          },
        },
      },
    },
  });
}

/**
 * Atualiza os dados de um gráfico existente sem recriá-lo.
 * @param {Chart} grafico
 * @param {Array<{x:number, y:number}>} pontos
 */
function atualizarGrafico(grafico, pontos) {
  grafico.data.datasets[0].data = pontos;
  grafico.update();
}
