# Dashboard Bitcoin ₿

Dashboard web simples e visual sobre o Bitcoin, usando a API gratuita e sem autenticação da
[CoinGecko](https://www.coingecko.com). Feito com **HTML + CSS + JavaScript puro** e **Chart.js** —
sem build, sem dependências para instalar.

## Funcionalidades
- 📈 Gráfico de variação **semanal** (7 dias)
- 📊 Gráfico de variação **anual** (365 dias)
- 🗓️ **Seletor de período interativo** (datas + atalhos 7d / 30d / 90d / 1a)
- 📋 **Tabela de dados históricos** ordenável, com variação acumulada do período
- 💳 Cards de resumo: preço atual, variação 24h, máxima/mínima, market cap e volume
- 💾 Cache local (60s) para respeitar o limite de requisições da API

## Como rodar

### Opção 1 — abrir direto
Dê duplo clique em `index.html`.

### Opção 2 — servir via HTTP (recomendado)
```bash
python -m http.server 8000
```
Depois acesse <http://localhost:8000>.

> Alternativas: `npx serve` ou a extensão **Live Server** do VS Code.

## Estrutura
```
dash_bitcoin/
├── index.html        # Estrutura da página
├── css/style.css     # Estilos (tema escuro, responsivo)
├── js/api.js         # Acesso à CoinGecko + cache
├── js/charts.js      # Gráficos (Chart.js)
├── js/app.js         # Lógica e eventos
├── plan.md           # Plano do projeto
├── claude.md         # Guia para desenvolvimento
└── README.md         # Este arquivo
```

## Configuração
- Para exibir valores em **reais**, altere a constante `MOEDA` em `js/api.js` de `"usd"` para `"brl"`.

## Limitações
A API gratuita da CoinGecko tem limite de requisições por minuto e histórico de até ~365 dias.
Em caso de limite atingido, o dashboard usa o cache e mostra um aviso.

---
Projeto educacional — **não é recomendação de investimento**. Dados por CoinGecko.
