# TanStack Start TypeScript

Aplicação web moderna construída com **React 19**, **TypeScript**, **TanStack Start**, **TanStack Router**, **TanStack Query** e **Tailwind CSS 4**, utilizando componentes acessíveis baseados em **Radix UI** e validação de formulários com **React Hook Form** e **Zod**.

## 🚀 Tecnologias

### Core

* React 19
* TypeScript
* Vite 7
* TanStack Start
* TanStack Router
* TanStack Query

### UI & Estilização

* Tailwind CSS 4
* Radix UI
* Lucide React
* CVA (Class Variance Authority)
* Tailwind Merge
* Sonner
* Vaul
* Embla Carousel
* Recharts

### Formulários e Validação

* React Hook Form
* Zod
* Hook Form Resolvers

### Utilitários

* Date-fns
* PDF-lib
* Input OTP

### Qualidade de Código

* ESLint
* Prettier
* Vitest
* Testing Library

### Deploy

* Cloudflare Workers
* Wrangler
* Nitro

---

## 📂 Estrutura do Projeto

```text
src/
├── components/
├── routes/
├── hooks/
├── services/
├── lib/
├── types/
├── providers/
└── styles/
```

A estrutura segue boas práticas para aplicações escaláveis utilizando roteamento baseado em arquivos, gerenciamento de estado remoto com TanStack Query e componentes reutilizáveis.

---

## ⚙️ Instalação

Clone o repositório:

```bash
git clone <repository-url>
```

Instale as dependências:

```bash
npm install
```

---

## 🖥️ Desenvolvimento

Inicie o ambiente de desenvolvimento:

```bash
npm run dev
```

A aplicação ficará disponível em:

```text
http://localhost:3000
```

---

## 📦 Build

Gerar build de produção:

```bash
npm run build
```

Gerar build em modo desenvolvimento:

```bash
npm run build:dev
```

Visualizar a build localmente:

```bash
npm run preview
```

---

## 🧪 Testes

Executar testes:

```bash
npm run test
```

---

## 🔍 Lint

Verificar padrões de código:

```bash
npm run lint
```

---

## 🎨 Formatação

Formatar todo o projeto:

```bash
npm run format
```

---

## 🚀 Deploy

Realizar build e deploy para Cloudflare Workers:

```bash
npm run deploy
```

Será necessário acesso ao perfil do Cloudflare para fazer o deploy então pode deixar essa etapa comigo por enquanto

---

## 🔎 Domínio, SEO e anúncios

Tudo fica em `src/lib/site.ts`:

* `SITE_URL`: domínio público. Alimenta canonical, sitemap, robots e Open Graph.
* `AD_SLOTS`: IDs dos blocos do AdSense. Um ID vazio esconde o espaço.

O `public/ads.txt` precisa ter o mesmo publisher de `ADSENSE_CLIENT`.

---

## ✨ Principais Recursos

* Renderização moderna com React 19
* Roteamento tipado com TanStack Router
* Data Fetching e Cache com TanStack Query
* Formulários tipados e validados com Zod
* Componentes acessíveis utilizando Radix UI
* Design responsivo com Tailwind CSS 4
* Sistema de notificações com Sonner
* Geração e manipulação de PDFs
* Gráficos interativos com Recharts
* Testes automatizados com Vitest e Testing Library
* Deploy otimizado para Cloudflare
