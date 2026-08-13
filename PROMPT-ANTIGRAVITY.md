# Prompt para continuar o Poupi no Antigravity

Copie tudo abaixo da linha e cole no Antigravity com a pasta do projeto aberta.

---

Você vai continuar o desenvolvimento do **Poupi**, um app de gestão de finanças pessoais
já iniciado nesta pasta. Leia primeiro o `README.md` e os arquivos citados abaixo antes
de escrever qualquer código — a base já existe e deve ser reaproveitada, não recriada.

## Stack

Expo SDK 57, React Native 0.86, React 19, **expo-router** (rotas por arquivo em `src/app`),
TypeScript strict, AsyncStorage, expo-crypto, `@expo/vector-icons` (Ionicons), `expo-image`.
Alias `@/*` aponta para `src/*`. Não instale bibliotecas de UI nem de estado —
o design system e os contextos já existem.

## Identidade visual (obrigatória)

- Fundo **branco**, verde `#4CAF50` como cor principal, amarelo `#F9CF3B` como destaque.
- Despesas usam `colors.expense` (`#E5533D`).
- **Nunca** escreva cor literal numa tela: importe de `@/theme` (`colors`, `spacing`,
  `radius`, `fontSize`, `shadow`, `typography`).
- O mascote é o porquinho **Dindim**. Use `<Dindim />`, `<DindimSays />` e `<PoupiLogo />`
  de `@/components/dindim`. O Dindim aparece no login, no card de saldo, nos estados
  vazios e dando dicas — as falas ficam em `@/constants/dindim-messages`.
- Textos em português do Brasil, tom acolhedor e simples (o app é para quem não entende
  de finanças). Moeda sempre via `formatCurrency` de `@/utils/format`.

## O que JÁ está pronto (use, não reescreva)

- `src/theme/` — tokens de design.
- `src/types/index.ts` — `User`, `Transaction`, `Goal`, `Category`, `MonthSummary`.
- `src/utils/format.ts` — `formatCurrency`, `parseCurrencyInput`, `maskCurrencyInput`,
  `formatPercent`, `firstName`, `initials`.
- `src/utils/date.ts` — `monthKey`, `monthLabel`, `addMonths`, `todayISO`, `formatDate`,
  `friendlyDate`, `maskDate`, `fromBRDate`, `monthsUntil`, `isPast`.
- `src/constants/categories.ts` — categorias de receita e despesa com ícone e cor,
  `GOAL_ICONS`, `GOAL_COLORS`, `getCategory`, `categoriesByType`.
- `src/services/storage.ts` e `src/services/auth.ts` — persistência local e login
  offline com hash SHA-256.
- `src/contexts/auth-context.tsx` — `useAuth()`: `user`, `loading`, `signIn`, `signUp`,
  `signOut`, `updateProfile`.
- `src/contexts/finance-context.tsx` — `useFinance()`: `transactions`, `goals`,
  `selectedMonth`, `setSelectedMonth`, `monthTransactions`, `summary`, `totalSaved`,
  `addTransaction`, `updateTransaction`, `removeTransaction`, `addGoal`, `updateGoal`,
  `removeGoal`, `depositToGoal`, `expensesByCategory`, `monthlyHistory`.
- `src/components/ui/` — `Screen`, `Button`, `Input`, `Card`, `ProgressBar`,
  `SectionHeader`, `EmptyState`.
- `src/components/` — `Dindim`/`DindimSays`/`PoupiLogo`, `BalanceCard`,
  `TransactionItem`, `GoalCard`, `CategoryPicker`, `TypeSwitch`, `CategoryBreakdown`.
- `src/app/_layout.tsx` (providers + Stack), `src/app/index.tsx` (gate de sessão),
  `src/app/(auth)/_layout.tsx`, `src/app/(auth)/login.tsx`.

## O que FALTA — implemente nesta ordem

1. **`src/app/(auth)/cadastro.tsx`**
   Espelhe o visual do `login.tsx`. Campos: nome, e-mail, senha, confirmar senha e
   "quanto você recebe por mês" (opcional, com `maskCurrencyInput` + `parseCurrencyInput`).
   Validação inline com o `error` do `<Input />` (senha mínima de 6 caracteres, e-mail
   válido, senhas iguais). Ao concluir, chame `signUp` e `router.replace('/(tabs)')`.
   Link de volta para o login.

2. **`src/app/(tabs)/_layout.tsx`**
   `<Tabs>` do expo-router, 4 abas com Ionicons: **Início** (`index`, ícone `home`),
   **Transações** (`transacoes`, `swap-vertical`), **Metas** (`metas`, `flag`) e
   **Perfil** (`perfil`, `person`). Ativo em `colors.green`, inativo em `colors.muted`,
   barra branca com borda `colors.border`, `headerShown: false`.
   Proteja a rota: se `!user && !loading`, `<Redirect href="/(auth)/login" />`.

3. **`src/app/(tabs)/index.tsx` — Início**
   Saudação "Oi, {firstName(user.name)} 👋", `<BalanceCard />` ligado a `summary`,
   `selectedMonth` e `addMonths` (setas de mês), `<DindimSays message={dindimTip(summary,
   goals.length > 0)} />`, card "Para onde foi seu dinheiro" com `<CategoryBreakdown
   data={expensesByCategory()} />`, prévia das 2 metas mais próximas de concluir com
   `<GoalCard compact />` e os 5 últimos lançamentos com `<TransactionItem />`.
   Botão flutuante "+" abrindo `/nova-transacao`. Use `<EmptyState />` quando não houver
   dados. `ScrollView` com `showsVerticalScrollIndicator={false}`.

4. **`src/app/(tabs)/transacoes.tsx`**
   Lista completa do mês com `FlatList`, seletor de mês, filtro Todas/Recebi/Gastei,
   busca por descrição, cabeçalho com total de entradas e saídas, e agrupamento por dia
   usando `friendlyDate`. Toque longo abre `Alert` para excluir (`removeTransaction`).

5. **`src/app/(tabs)/metas.tsx`**
   Lista de `<GoalCard />` separando metas em andamento e concluídas, resumo do total
   guardado (`totalSaved`), botão "Nova meta" para `/nova-meta` e `<EmptyState />` com o
   texto `EMPTY_GOALS`.

6. **`src/app/(tabs)/perfil.tsx`**
   Avatar com `initials(user.name)`, nome e e-mail, campo de renda mensal editável
   (`updateProfile`), estatísticas (total de lançamentos, metas concluídas, mês mais
   econômico via `monthlyHistory(6)`) e botão "Sair" com `Alert` de confirmação
   chamando `signOut()` + `router.replace('/(auth)/login')`.

7. **`src/app/nova-transacao.tsx`** (modal)
   `<TypeSwitch />` para receita/despesa, campo de valor grande com máscara de moeda,
   `<CategoryPicker />` filtrado pelo tipo, descrição, data com `maskDate`/`fromBRDate`
   (padrão `todayISO()`), e botão Salvar chamando `addTransaction`. Fecha com
   `router.back()`. Aceita `?tipo=income|expense` por `useLocalSearchParams`.

8. **`src/app/nova-meta.tsx`** (modal)
   Título, valor alvo, valor já guardado (opcional), prazo opcional com máscara de data,
   escolha de ícone entre `GOAL_ICONS` e de cor entre `GOAL_COLORS`, prévia ao vivo com
   `<GoalCard />` e dica do Dindim mostrando quanto guardar por mês (`monthsUntil`).
   Salva com `addGoal`.

9. **`src/app/meta/[id].tsx`**
   Detalhe da meta: progresso grande, valor que falta, botões de depósito rápido
   (R$ 50 / R$ 100 / outro valor) chamando `depositToGoal`, editar e excluir com
   confirmação. Ao bater a meta, mostre `GOAL_COMPLETED` com o Dindim.

10. **Reative as opções de modal** em `src/app/_layout.tsx`: depois que os arquivos
    existirem, declare `<Stack.Screen name="nova-transacao" options={{ presentation:
    'modal', animation: 'slide_from_bottom' }} />` e o mesmo para `nova-meta`.

## Regras de qualidade

- TypeScript strict, sem `any`; tipe as props de cada componente.
- `StyleSheet.create` no fim do arquivo, um estilo por responsabilidade — sem estilo inline
  além de valores dinâmicos (cor de categoria, largura de progresso).
- Toda tela começa com `<Screen>` de `@/components/ui/screen`.
- Formulários: `KeyboardAvoidingView` + `ScrollView keyboardShouldPersistTaps="handled"`.
- Acessibilidade: `accessibilityRole` e `accessibilityLabel` em tudo que for tocável.
- Comentários curtos e só onde a intenção não é óbvia — em português.
- Ao terminar cada tela, rode `npx tsc --noEmit` e corrija os erros antes de seguir.
