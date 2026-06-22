/**
 * api.js — Acesso à CoinGecko Public API (gratuita, sem chave).
 * Inclui cache simples em localStorage para respeitar o limite de requisições.
 */

const API_BASE = "https://api.coingecko.com/api/v3";
const MOEDA = "usd"; // troque para "brl" se quiser valores em reais
const MOEDA_ID = "bitcoin";
const CACHE_TTL_MS = 60 * 1000; // 60s

/**
 * Busca com cache em localStorage. Em caso de erro de rede/limite,
 * tenta devolver o último cache válido (mesmo que expirado).
 * @param {string} url
 * @returns {Promise<any>}
 */
async function fetchComCache(url) {
  const chave = "btc_cache:" + url;

  // 1) Cache válido (dentro do TTL)
  const bruto = localStorage.getItem(chave);
  if (bruto) {
    try {
      const { ts, dados } = JSON.parse(bruto);
      if (Date.now() - ts < CACHE_TTL_MS) return dados;
    } catch (_) { /* cache corrompido: ignora */ }
  }

  // 2) Requisição à API
  try {
    const resp = await fetch(url);
    if (resp.status === 429) {
      throw new Error("LIMITE_API"); // rate limit excedido
    }
    if (!resp.ok) {
      throw new Error("Erro " + resp.status + " ao consultar a API.");
    }
    const dados = await resp.json();
    localStorage.setItem(chave, JSON.stringify({ ts: Date.now(), dados }));
    return dados;
  } catch (erro) {
    // 3) Fallback: cache expirado, se existir
    if (bruto) {
      try { return JSON.parse(bruto).dados; } catch (_) {}
    }
    throw erro;
  }
}

/**
 * Resumo atual do mercado (preço, variação 24h, máx/mín, market cap, volume).
 * @returns {Promise<object>}
 */
async function getMarketData() {
  const url = `${API_BASE}/coins/markets?vs_currency=${MOEDA}&ids=${MOEDA_ID}`
    + `&price_change_percentage=24h`;
  const lista = await fetchComCache(url);
  return Array.isArray(lista) && lista.length ? lista[0] : null;
}

/**
 * Série temporal de preço pelos últimos N dias.
 * @param {number} dias
 * @returns {Promise<Array<{x:number, y:number}>>} pontos {x: timestamp(ms), y: preço}
 */
async function getMarketChart(dias) {
  const url = `${API_BASE}/coins/${MOEDA_ID}/market_chart`
    + `?vs_currency=${MOEDA}&days=${dias}`;
  const dados = await fetchComCache(url);
  return normalizarPrecos(dados);
}

/**
 * Série temporal de preço por intervalo de datas.
 * @param {Date} dataInicio
 * @param {Date} dataFim
 * @returns {Promise<Array<{x:number, y:number}>>}
 */
async function getMarketChartRange(dataInicio, dataFim) {
  const from = Math.floor(dataInicio.getTime() / 1000); // Unix em segundos
  const to = Math.floor(dataFim.getTime() / 1000);
  const url = `${API_BASE}/coins/${MOEDA_ID}/market_chart/range`
    + `?vs_currency=${MOEDA}&from=${from}&to=${to}`;
  const dados = await fetchComCache(url);
  return normalizarPrecos(dados);
}

/**
 * Converte a estrutura prices [[ts, preço], ...] da CoinGecko em {x, y}.
 * @param {{prices?: Array<[number, number]>}} dados
 * @returns {Array<{x:number, y:number}>}
 */
function normalizarPrecos(dados) {
  if (!dados || !Array.isArray(dados.prices)) return [];
  return dados.prices.map(([ts, preco]) => ({ x: ts, y: preco }));
}
