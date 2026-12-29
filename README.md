<div align="center">

<img src="public/og.png" alt="Mythrune: crie sua ficha de D&D 5e grátis, em português e em PDF editável" width="720" />

# Mythrune

**Sua ficha de D&D 5e pronta para a mesa, sem fazer conta e sem cadastro.**

![React 19](https://img.shields.io/badge/React-19-0F172A?logo=react)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-0F172A?logo=typescript)
![TanStack Start](https://img.shields.io/badge/TanStack-Start-0F172A)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-0F172A?logo=tailwindcss)
![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers-0F172A?logo=cloudflare)

[Acessar o site](https://diceautomata.com) · [Como funciona](#como-funciona) · [Rodar localmente](#rodando-localmente)

</div>

---

## 👋 Boas-vindas, aventureiro!

Criar o primeiro personagem de D&D costuma ser a parte mais difícil de começar a jogar. São muitas regras, uma ficha cheia de campos e várias contas antes de rolar o primeiro dado.

O **Mythrune** resolve essa parte. Você escolhe quem quer ser, um passo de cada vez, e ele cuida dos números. No final, você baixa uma ficha em PDF, em português, preenchida e ainda editável para acompanhar a campanha.

Está com pressa ou sem ideias? Um clique cria um **personagem aleatório** completo, com nome, história e magias.

### 🎯 Objetivo

Permitir que qualquer pessoa, mesmo sem nunca ter jogado RPG, chegue à mesa com uma ficha correta. De graça, em português e sem criar conta.

## ✨ O que ele faz

- **Guia passo a passo:** só avança quando a etapa está completa e explica o que falta.
- **Contas automáticas:** modificadores, proficiência, salvaguardas, perícias, pontos de vida, classe de armadura, CD e espaços de magia.
- **Do nível 1 ao 20:** com subclasses e aumentos de atributo.
- **Três formas de definir atributos:** valores padrão, compra de pontos ou 4d6.
- **Sugestão de magias:** completa a lista até o limite da classe e mantém o que você já escolheu.
- **Salvamento automático:** o rascunho fica no navegador.
- **PDF editável:** pontos de vida, equipamentos e anotações podem mudar durante a campanha.

| Raças | Classes | Antecedentes | Perícias | Truques e magias |
| :---: | :-----: | :----------: | :------: | :--------------: |
|   9   |   12    |      13      |    18    |       319        |

As regras são as da 5ª edição de 2014.

---

## Como funciona

Agora a parte técnica. As regras e a geração do PDF rodam no navegador. O servidor só entrega as páginas, renderizadas com SSR.

```mermaid
flowchart LR
    A["Assistente<br/>wizard.tsx"] --> B["Rascunho<br/>draft.ts"]
    R["Personagem aleatório<br/>random.ts"] --> B
    B <--> L[("localStorage")]
    B --> C["Motor de regras<br/>builder.ts"]
    D["Dados de D&D<br/>data.ts e spells.ts"] --> C
    C --> E["Preenchimento<br/>fillSheet.ts"]
    P["ficha-dnd.pdf<br/>335 campos"] --> E
    E --> F["PDF editável"]
```

1. **`draft.ts`** valida cada passo e descarta escolhas que deixaram de valer, como uma subclasse depois de reduzir o nível.
2. **`builder.ts`** aplica as regras e transforma as escolhas em uma ficha completa. Não depende da interface.
3. **`fillSheet.ts`** grava a ficha nos campos do PDF com `pdf-lib`, carregado só na hora do download.

As magias ficam embutidas no código, então o site não depende de uma API externa de regras.

### 🧰 Tecnologias

| Área             | Ferramentas                                 |
| ---------------- | ------------------------------------------- |
| Interface        | React 19, Tailwind CSS 4, Radix UI, Lucide  |
| Framework e rotas | TanStack Start, TanStack Router            |
| PDF              | pdf-lib                                     |
| Build            | Vite 7, Nitro, TypeScript                   |
| Qualidade        | Vitest, ESLint, Prettier                    |
| Hospedagem       | Cloudflare Workers                          |

### 📂 Estrutura

```text
public/
└── ficha-dnd.pdf        # modelo da ficha
src/
├── components/
│   ├── wizard.tsx       # assistente de criação
│   └── ui/              # componentes de interface
├── hooks/               # tema e detecção de celular
├── lib/
│   ├── dnd/             # dados, regras, magias e testes
│   ├── fillSheet/       # mapa de campos e preenchimento do PDF
│   └── site.ts          # domínio, SEO e anúncios
├── routes/              # páginas, sitemap e robots
└── server.ts            # entrada SSR com tratamento de erros
```

---

## Rodando localmente

Você precisa do **Node.js 22.12 ou superior**.

```bash
git clone https://github.com/henriqueflorencio307-sudo/dice-craft-automata.git
cd dice-craft-automata
npm install
npm run dev
```

Abra <http://localhost:8080>. Se a porta estiver ocupada, o terminal mostra qual foi usada.

### Comandos

| Comando             | O que faz                                  |
| ------------------- | ------------------------------------------ |
| `npm run dev`       | Inicia o ambiente de desenvolvimento       |
| `npm run build`     | Gera a build de produção                   |
| `npm run build:dev` | Gera a build em modo de desenvolvimento    |
| `npm run preview`   | Serve a build localmente                   |
| `npm run test`      | Executa os testes                          |
| `npm run lint`      | Verifica os padrões de código              |
| `npm run format`    | Formata o projeto                          |
| `npm run deploy`    | Gera a build e publica no Cloudflare       |

Os testes cobrem as regras, os limites de magia, o personagem aleatório e o preenchimento do PDF.

### 🚀 Deploy

O deploy exige acesso à conta do Cloudflare, então por enquanto fica com o mantenedor. O script usa a sintaxe do `cmd` e só funciona no Windows.

### 🔎 Domínio, SEO e anúncios

Tudo fica em [`src/lib/site.ts`](src/lib/site.ts):

- **`SITE_URL`**: domínio público, usado em canonical, sitemap, robots e Open Graph.
- **`AD_SLOTS`**: IDs dos blocos do AdSense. Um ID vazio esconde o espaço.
- **`ADSENSE_CLIENT`**: precisa ter o mesmo publisher de `public/ads.txt`.

---

## 📜 Créditos

A lista de magias vem do **System Reference Document 5.1**, da Wizards of the Coast LLC, disponível sob a licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/legalcode), com nomes traduzidos para o português.

Mythrune é um projeto independente, sem vínculo com a Wizards of the Coast. Dungeons & Dragons e D&D são marcas da Wizards of the Coast.

<div align="center">

**Boa aventura, e que venham os 20 naturais!** 🎲

</div>
