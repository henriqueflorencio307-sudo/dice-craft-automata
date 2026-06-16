# dnd-filler 🐉

Preenche automaticamente a ficha D&D 5e (PT-BR) a partir de um JSON.

## Instalação

```bash
npm install
```

## Uso

```bash
# Gera exemplo.json + ficha de exemplo
npx ts-node fillSheet.ts --exemplo

# Preenche sua ficha
npx ts-node fillSheet.ts meu-personagem.json

# Com nome de saída customizado
npx ts-node fillSheet.ts meu-personagem.json ficha-aldric.pdf
```

## Setup

Coloque o PDF da ficha na mesma pasta com o nome exato:
```
D&D 5ed - Ficha Editável.pdf
```

## Auto-cálculo

Se você fornecer os **valores dos atributos** (força, destreza, etc.) e marcar
quais **proficiências** o personagem tem, o script calcula automaticamente:

- Modificadores de atributo
- Bônus de proficiência (pelo nível)
- Valores de salvaguarda
- Valores de todas as perícias
- Sabedoria Passiva (Percepção)

## Estrutura do JSON

Veja `exemplo.json` gerado por `--exemplo` para referência completa.

Campos principais:

```json
{
  "nomePersonagem": "Aldric Ferroforte",
  "classeENivel": "Guerreiro 5",
  "raca": "Humano",
  "alinhamento": "Leal e Bom",

  "forca": 18,
  "destreza": 14,
  "constituicao": 16,
  "inteligencia": 10,
  "sabedoria": 12,
  "carisma": 8,

  "profSalvForca": true,
  "profSalvConstituicao": true,
  "profAtletismo": true,
  "profPercepcao": true,

  "classeArmadura": 17,
  "pontosVidaMaximos": 52,

  "ataque1Nome": "Espada Longa",
  "ataque1Bonus": "+7",
  "ataque1DanoTipo": "1d8+4 / Cortante",

  "tracosPersonalidade": "...",
  "ideais": "...",
  "vinculos": "...",
  "fraquezas": "...",

  "truques": ["Mão Mágica", "Luz"],

  "magia1TotalEspacos": 4,
  "magia1Lista": [
    { "nome": "Míssil Mágico", "prepared": true },
    { "nome": "Escudo" }
  ]
}
```

Todos os campos são opcionais — preencha só o que quiser.
