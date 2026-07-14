# 📚 Study Manager

Um gerenciador de estudos **moderno e intuitivo** para uso diário. Organize matérias, crie tarefas, acompanhe seu tempo com a técnica Pomodoro e visualize seu progresso — tudo salvo localmente no navegador, sem necessidade de conta ou banco de dados.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss&logoColor=white)

---

## ✨ Funcionalidades

- **Dashboard** — resumo dos estudos: horas da semana, tarefas pendentes, progresso da meta e gráfico dos últimos 7 dias.
- **Matérias** — cadastro, edição e exclusão de matérias com cores personalizadas e descrição.
- **Tarefas** — crie tarefas vinculadas a matérias, defina prazos, marque como concluídas e filtre por status ou matéria.
- **Calendário** — visualização mensal dos dias de estudo em estilo *heatmap* (quanto mais escuro, mais tempo estudado), com detalhes por dia.
- **Timer Pomodoro (25/5)** — iniciar, pausar, reiniciar e pular etapas. Cada ciclo de foco concluído registra automaticamente 25 minutos nas estatísticas, com opção de vincular a uma matéria.
- **Metas** — defina quantas horas quer estudar por semana e acompanhe o histórico das últimas 4 semanas.
- **Estatísticas** — horas estudadas (total e semanal), tarefas concluídas, taxa de conclusão, distribuição por matéria e progresso da meta.
- **Pesquisa global** — encontre matérias e tarefas rapidamente com `Ctrl/Cmd + K`.
- **Tema claro e escuro** — com detecção automática da preferência do sistema.
- **Totalmente responsivo** — sidebar fixa no desktop e menu deslizante no celular.

## 🛠️ Tecnologias

| Tecnologia | Uso |
| --- | --- |
| [Next.js 14](https://nextjs.org) (App Router) | Framework React com roteamento por pastas |
| [React 18](https://react.dev) | Biblioteca de interface |
| [TypeScript](https://www.typescriptlang.org) | Tipagem estática em todo o projeto |
| [Tailwind CSS](https://tailwindcss.com) | Estilização utilitária com design tokens |
| [shadcn/ui](https://ui.shadcn.com) | Componentes de UI acessíveis (Button, Card, Dialog etc.) |
| [Lucide React](https://lucide.dev) | Ícones |
| [next-themes](https://github.com/pacocoursey/next-themes) | Alternância de tema claro/escuro |
| **Local Storage** | Persistência dos dados no navegador (sem backend) |

## 🚀 Como executar

### Pré-requisitos

- [Node.js](https://nodejs.org) 18.17 ou superior
- npm (ou pnpm / yarn / bun)

### Passo a passo

```bash
# 1. Clone o repositório (ou extraia o .zip)
git clone https://github.com/seu-usuario/study-manager.git
cd study-manager

# 2. Instale as dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000) no navegador.

### Build de produção

```bash
npm run build
npm start
```

## 📁 Estrutura de pastas

```
study-manager/
├── app/                      # Rotas (App Router)
│   ├── page.tsx              # Dashboard
│   ├── materias/             # CRUD de matérias
│   ├── tarefas/              # Tarefas com filtros e pesquisa
│   ├── calendario/           # Calendário de estudos
│   ├── pomodoro/             # Timer Pomodoro 25/5
│   ├── metas/                # Metas semanais
│   ├── estatisticas/         # Estatísticas e gráficos
│   ├── layout.tsx            # Layout raiz (providers, fontes)
│   └── globals.css           # Tokens de tema (claro/escuro)
├── components/
│   ├── ui/                   # Componentes base (shadcn/ui)
│   ├── layout/               # Sidebar, topbar, pesquisa, tema
│   ├── subjects/             # Card e modal de matérias
│   ├── tasks/                # Item e modal de tarefas
│   ├── pomodoro/             # Timer com anel de progresso
│   ├── calendar/             # Calendário mensal (heatmap)
│   └── dashboard/            # Cards de estatísticas
├── context/
│   └── study-context.tsx     # Estado global + persistência
└── lib/
    ├── types.ts              # Tipos do domínio
    ├── storage.ts            # Camada de Local Storage
    ├── stats.ts              # Cálculos de estatísticas
    └── utils.ts              # Utilitários (datas, formatação, cn)
```

## 🧠 Decisões de arquitetura

- **Estado centralizado com Context API**: um único `StudyProvider` gerencia matérias, tarefas, sessões de estudo e a meta semanal. Toda alteração é persistida automaticamente no Local Storage.
- **Hidratação segura**: os dados só são lidos do Local Storage após a montagem do componente, evitando divergências entre servidor e cliente (SSR mismatch).
- **Funções puras para estatísticas**: os cálculos (horas por semana, progresso da meta, distribuição por matéria) vivem em `lib/stats.ts`, o que facilita testes e reuso.
- **Componentes pequenos e reutilizáveis**: `StatCard`, `TaskItem`, `ConfirmDialog` e afins são usados em várias páginas.
- **Acessibilidade**: navegação por teclado, `aria-labels`, foco visível e suporte a `prefers-reduced-motion`.

## 💾 Sobre os dados

Todos os dados ficam salvos no **Local Storage** do navegador, na chave `study-manager:v1`. Isso significa que:

- Não é necessário criar conta nem configurar banco de dados.
- Os dados são privados e ficam apenas no seu dispositivo.
- Limpar os dados do navegador apaga as informações do app.

## 📄 Licença

Este projeto está sob a licença MIT. Sinta-se livre para usar, modificar e distribuir.
