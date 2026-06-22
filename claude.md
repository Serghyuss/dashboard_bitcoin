# claude.md — Guia do Projeto Dashboard Bitcoin

Documento de contexto para o Claude Code (e outros desenvolvedores) trabalharem neste projeto.

## Visão geral
Dashboard estático (sem backend) que exibe dados do Bitcoin a partir da CoinGecko Public API.
Stack: **HTML + CSS + JavaScript puro** com **Chart.js** via CDN. Interface em **português (pt-BR)**.

## Como rodar
O projeto é estático. Há duas formas:

1. **Abrir direto:** dê duplo clique em `index.html`.
2. **Servir via HTTP (recomendado)** — evita bloqueios de `file://` e simula produção:
   ```bash
   python -m http.server 8000
   # acesse http://localhost:8000
   ```
   Alternativas: `npx serve` ou a extensão "Live Server" do VS Code.

Não há etapa de build, instalação de dependências nem variáveis de ambiente.

## Estrutura dos arquivos
- `index.html` — marcação: cabeçalho, cards, `<canvas>` dos gráficos, seletor de datas, tabela.
- `css/style.css` — tema escuro, CSS Grid responsivo, classes de estado (`.oculto`, `--alta`/`--baixa`).
- `js/api.js` — acesso à CoinGecko + cache em `localStorage`. Constantes no topo: `MOEDA`, `MOEDA_ID`, `CACHE_TTL_MS`.
- `js/charts.js` — helpers de gráfico: `criarGraficoLinha`, `atualizarGrafico`, formatadores pt-BR.
- `js/app.js` — orquestração (estado, carregamento, eventos, tabela, validação de datas).

A ordem de carregamento dos scripts em `index.html` importa: Chart.js → adaptador → `api.js` → `charts.js` → `app.js`.

## Convenções de código
- Nomes de variáveis/funções em **português** (ex.: `carregarResumo`, `formatarMoeda`).
- JS modular por arquivo, sem bundler; funções globais compartilhadas entre arquivos.
- Formatação de moeda/data sempre via `Intl` (`formatarMoeda`, `formatarData` em `charts.js`).
- Datas trocadas com a API em **timestamp Unix em segundos**; internamente em ms (`{x, y}`).

## API CoinGecko — pontos de atenção
- Base: `https://api.coingecko.com/api/v3`. Gratuita, **sem chave**, com CORS habilitado.
- **Limite de taxa** (~10–30 req/min): há cache de 60s em `localStorage` e fallback ao último
  cache quando ocorre erro/HTTP 429. Evite recarregar muitas vezes em sequência durante testes.
- **Histórico** sem chave fica restrito a ~365 dias — suficiente para os requisitos atuais.
- **Granularidade** é automática conforme o intervalo (não é parametrizável no plano grátis).
- Para mudar a moeda, altere a constante `MOEDA` em `js/api.js` (`"usd"` ou `"brl"`) — o
  formatador de moeda em `charts.js` segue essa constante.

## Como testar (manual)
1. Servir e abrir o dashboard; confirmar cards, gráfico de 7d e de 365d carregando.
2. Usar atalhos (7d/30d/90d/1a) e o seletor de datas → gráfico personalizado + tabela atualizam.
3. Datas inválidas (de > até, futuro, vazias) → deve exibir aviso e não quebrar.
4. Recarregar várias vezes → ao atingir o limite, aviso amigável e uso do cache.
5. Reduzir a janela → cards e gráficos colapsam para coluna única.

## Tarefas / backlog
- [ ] Seletor de moeda (USD/BRL) na própria UI.
- [ ] Exportar tabela histórica para CSV.
- [ ] Tema claro alternável (já há base via variáveis CSS).
- [ ] Testes automatizados leves (ex.: validação de `normalizarPrecos` e `validarPeriodo`).
