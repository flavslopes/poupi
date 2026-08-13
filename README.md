# Poupi 🐷

App de gestão de finanças pessoais com o mascote **Dindim**, o porquinho.
Feito com **Expo (SDK 57) + React Native + expo-router + TypeScript**.

## Identidade visual

| Token | Cor | Uso |
| --- | --- | --- |
| `colors.background` | `#FFFFFF` | fundo de todas as telas |
| `colors.green` | `#4CAF50` | cor principal (botões, saldo, receitas) |
| `colors.greenDark` | `#2E7D32` | títulos e textos sobre verde claro |
| `colors.yellow` | `#F9CF3B` | destaques, dicas do Dindim, badges |
| `colors.expense` | `#E5533D` | despesas (único tom fora da paleta, para leitura financeira) |

Tokens em [src/theme/colors.ts](src/theme/colors.ts) e [src/theme/index.ts](src/theme/index.ts).
**Nunca escreva cor literal nas telas** — sempre importe de `@/theme`.

## Arte

Os SVGs originais tinham um sprite sheet de 3072×2048 embutido em base64.
Recortei cada peça, deixei o fundo transparente e gerei os PNGs usados no app:

- `assets/brand/poupi-logo.png` — logo completo (porquinho + wordmark)
- `assets/brand/dindim-moeda.png` — Dindim com a moeda (telas de destaque)
- `assets/brand/dindim.png` — Dindim de frente (balões, estados vazios)
- `assets/brand/svg/` — os SVGs originais, preservados
- `assets/images/` — ícone do app, splash e favicon, gerados a partir do logo

## Como rodar

```bash
npm install
npx expo start
```

Depois é só ler o QR Code com o app **Expo Go** (Android) ou com a Câmera (iOS).
Celular e computador precisam estar na mesma rede Wi-Fi.
Se a rede bloquear, use `npx expo start --tunnel`.

## Estrutura

```
assets/
  brand/            arte do Dindim e do logo
  images/           ícone, splash e favicon
src/
  app/              rotas (expo-router, file-based)
    _layout.tsx       providers globais + Stack raiz
    index.tsx         decide entre login e app
    (auth)/           login e cadastro
    (tabs)/           área logada (Início, Transações, Metas, Perfil)
  components/       componentes de domínio (BalanceCard, GoalCard, Dindim…)
    ui/             design system (Button, Input, Card, ProgressBar…)
  constants/        categorias e falas do Dindim
  contexts/         auth-context e finance-context
  services/         auth local e AsyncStorage
  theme/            cores, espaçamentos, tipografia, sombras
  types/            tipos do domínio
  utils/            formatação de moeda e datas
```

## Dados

Tudo é **offline-first** no AsyncStorage — nada sai do aparelho.
A senha é guardada como hash SHA-256 com sal ([src/services/auth.ts](src/services/auth.ts)).
Para plugar um back-end, troque apenas `src/services/`; os contextos não mudam.

## Estado atual

Concluído: tema, tipos, utilitários, storage, autenticação local, contextos,
design system, componentes de domínio, layout raiz, splash gate e tela de login.

Falta: cadastro, abas (Início/Transações/Metas/Perfil), modais de novo lançamento
e nova meta, e a tela de detalhe da meta. Veja `PROMPT-ANTIGRAVITY.md`.
