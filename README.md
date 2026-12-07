# Controle de Gastos 💸

[![CI](https://github.com/Godoy94/expense-tracker/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/expense-tracker/actions/workflows/ci.yml)

Um app simples para anotar entradas e saídas do mês e entender para onde o dinheiro está indo. Fiz o mesmo app **duas vezes**, uma em **Angular** e outra em **React**, com as mesmas funcionalidades e o mesmo visual, para comparar como cada framework resolve o mesmo problema.

## O que dá para fazer

- Cadastrar entradas e saídas com descrição, valor, data e categoria.
- Ver o total de entradas, de saídas e o saldo do mês escolhido.
- Filtrar a lista por mês e por categoria.
- Editar e excluir lançamentos.
- Ver um gráfico de gastos por categoria (com percentual) e um gráfico com as entradas e saídas dos últimos 6 meses.
- Os dados ficam salvos no `localStorage`, então nada se perde ao recarregar a página.

Alguns detalhes que cuidei:

- O valor aceita o jeito que a gente escreve no Brasil: `1.234,56`, `12,5` ou `R$ 30`.
- Não deixa salvar valor vazio, zero ou negativo, nem data inválida (tipo 30/02). As mensagens de erro aparecem embaixo de cada campo.
- As categorias mudam conforme o tipo: saída tem Alimentação, Moradia, Transporte...; entrada tem Salário, Freelance, Investimentos.
- Valores em reais e datas no formato brasileiro (`Intl.NumberFormat` com `pt-BR`).
- Acessibilidade: todos os campos têm label, erros ligados com `aria-describedby`, avisos com `role="status"` e navegação por teclado.

## Tecnologias

| Pasta | Stack |
| --- | --- |
| [`angular/`](angular) | Angular 22 (standalone components, signals, `linkedSignal`, zoneless), Tailwind CSS 4, testes com Vitest |
| [`react/`](react) | React 19, Vite, TypeScript, Tailwind CSS 4, testes com Vitest e React Testing Library, lint com oxlint |

Os gráficos são feitos só com HTML e Tailwind, sem biblioteca de gráficos.

## Como rodar

Pré-requisito: [Node.js](https://nodejs.org/) 22.22+ ou 24 (o CI usa a versão 24).

### Angular

```bash
cd angular
npm install
npm start          # abre em http://localhost:4200
npm test           # roda os testes uma vez
npm run build      # gera a versão de produção em dist/angular/browser
```

### React

```bash
cd react
npm install
npm run dev        # abre em http://localhost:5173
npm test           # roda os testes uma vez
npm run lint
npm run build      # gera a versão de produção em dist
```

## Estrutura

A parte de regras (validação, cálculos, formatação e `localStorage`) é TypeScript puro, sem depender de framework. O mesmo código está nas duas versões, e o que muda é só a camada de tela.

```
expense-tracker/
├── angular/src/app/
│   ├── core/                  # regras: models, validation, stats, format, storage
│   ├── transaction-store.ts   # estado com signals + persistência
│   ├── components/            # formulário, lista, cards de resumo e gráficos
│   └── app.ts / app.html      # tela principal e filtros
├── react/src/
│   ├── lib/                   # as mesmas regras do Angular
│   ├── hooks/useTransactions.ts
│   ├── components/            # TransactionForm, TransactionList, SummaryCards...
│   └── App.tsx
└── .github/workflows/ci.yml   # lint, testes e build das duas versões
```

## Testes

- **Regras**: leitura de valores em formato brasileiro, validação do formulário, soma de entradas e saídas (inclusive o clássico `0.1 + 0.2`), filtros, agrupamento por categoria, meses virando o ano e leitura de `localStorage` com dados quebrados.
- **Tela**: adicionar, editar, cancelar edição, excluir, filtrar por mês e categoria, mensagens de erro, persistência e gráficos. No React com Testing Library e `user-event`; no Angular com `TestBed`.

A data do sistema é fixada nos testes para eles não dependerem do dia em que rodam.

## Licença

[MIT](LICENSE) © Gustavo Godoy Domingues
