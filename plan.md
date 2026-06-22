# Plano do Projeto — Dashboard Bitcoin

## Objetivo
Dashboard web simples e visual sobre o Bitcoin, consumindo APIs gratuitas e **sem autenticação**
(CoinGecko). Prioridade em simplicidade, boa visualização e facilidade para iniciantes.

## Stack
- **Front-end:** HTML5 + CSS3 + JavaScript (ES6+) puro — sem framework, sem build.
- **Gráficos:** [Chart.js](https://www.chartjs.org/) 4 via CDN + `chartjs-adapter-date-fns`.
- **Dados:** CoinGecko Public API (`https://api.coingecko.com/api/v3`) — gratuita, sem chave, com CORS.
- **Idioma:** pt-BR (`Intl.NumberFormat` / `Intl.DateTimeFormat`).

## Estrutura
```
dash_bitcoin/
├── index.html        # Estrutura: cards, canvases, seletor de datas, tabela
├── css/style.css     # Layout responsivo (CSS Grid/Flexbox), tema escuro
├── js/api.js         # CoinGecko + cache (localStorage) + tratamento de erro
├── js/charts.js      # Helpers reutilizáveis de gráfico Chart.js
├── js/app.js         # Orquestração: dados → UI, eventos do seletor e tabela
├── plan.md           # Este arquivo
├── claude.md         # Guia do projeto para o Claude Code
└── README.md         # Como rodar
```

## Endpoints da CoinGecko
| Necessidade | Endpoint |
|---|---|
| Resumo atual (preço, 24h, máx/mín, cap, volume) | `/coins/markets?vs_currency=usd&ids=bitcoin&price_change_percentage=24h` |
| Variação semanal (7 dias) | `/coins/bitcoin/market_chart?vs_currency=usd&days=7` |
| Variação anual (365 dias) | `/coins/bitcoin/market_chart?vs_currency=usd&days=365` |
| Período por datas | `/coins/bitcoin/market_chart/range?vs_currency=usd&from={unix}&to={unix}` |

## Funcionalidades entregues
- [x] Gráfico de variação semanal (7 dias)
- [x] Gráfico de variação anual (365 dias)
- [x] Visualização clara dos dados históricos (tabela ordenável + resumo do período)
- [x] Seletor de período interativo (inputs de data + atalhos 7d/30d/90d/1a)
- [x] Cards de resumo (preço, 24h, máx/mín, market cap, volume)
- [x] Cache em `localStorage` e tratamento de limite de API (HTTP 429)
- [x] Layout responsivo (desktop e mobile)

## Limitações conhecidas (CoinGecko grátis)
- Limite de ~10–30 requisições/minuto → mitigado com cache de 60s e fallback ao último cache.
- Sem chave, o histórico fica restrito a ~365 dias.
- Granularidade automática (horária em intervalos curtos, diária em longos) — não configurável.

## Próximos passos (opcionais)
- Alternar moeda (USD/BRL) por seletor na UI.
- Exportar a tabela para CSV.
- Indicadores adicionais (médias móveis, candlestick com Lightweight Charts).
