# Design do SkillSwap

Dono: thread de UI/UX. Prévia viva em **`/design`** (rode `npm run dev` e abra `http://localhost:3000/design`).

![Telas no celular](design/telas-mobile.png)

## Direção visual

Objetivo: uma experiência leve, acolhedora e humana, que passe confiança para quem
ensina e vontade de aprender para quem chega. Partimos do protótipo do Figma Make
(roxo + Plus Jakarta Sans) e suavizamos o que parecia genérico.

Referências e o que pegamos de cada uma:

| Referência | O que inspirou aqui |
| --- | --- |
| **Headspace** | Cores quentes e calmas, cantos bem arredondados, tom de voz gentil |
| **Duolingo** | Pontos e níveis sempre visíveis e celebrados, progresso claro |
| **Airbnb** | Fundo branco quente, muito respiro, pessoas reais no centro (fotos/iniciais coloridas) |
| **Calm / Notion** | Hierarquia tipográfica limpa, sombras quase invisíveis |

## Paleta "Lavanda & Mel"

| Papel | Token | Cor |
| --- | --- | --- |
| Primária (botões, links, seleção) | `brand-500` | `#6549D5` |
| Primária escura | `brand-700` | `#5338B8` |
| Lavanda (fundos suaves) | `brand-100` | `#EEEAFE` |
| Pêssego (calor humano, decorativo) | `peach` | `#FF8B6B` |
| Mel (pontos) | `points-star` / `points` | `#F5A524` / `#8A4B08` |
| Menta (sucesso) | `success-bright` / `success` | `#34C79A` / `#0F7A5A` |
| Texto | `ink` | `#22203A` |
| Texto secundário | `muted` | `#67647C` |
| Fundo papel quente | `surface` | `#FBFAF7` |
| Erro | `danger` | `#B4233C` |

Por que mudou em relação ao Figma: o roxo elétrico `#5B2EFF` cansa a vista em telas
inteiras e lembra app genérico de fintech. O violeta `#6549D5` é mais calmo, mantém a
identidade e passa no contraste AA com texto branco (6:1). O fundo lilás frio virou
um branco papel levemente quente, e entraram mel e pêssego para dar calor.

Níveis de aula: Básica (verde), Intermediária (amarelo), Avançada (violeta), sempre
com o preço em pontos (15/30/50). Nível da conta: Básico 🌱, Intermediário 🚀, Avançado 🏆
(espelha `profiles.account_level`).

## Tipografia e forma

- Fonte: **Plus Jakarta Sans** (400 a 800), carregada por `next/font`.
- Títulos em 800, corpo em 400/500, nada abaixo de 11px.
- Raios: 16px (campos, botões), 20px (cards), 32px (folhas sobre o topo).
- Sombras tingidas de violeta, bem leves.

## Como usar

- Componentes: `import { Button, Input, Card, LevelBadge, PointsBadge, ... } from "@/components/ui"`.
  São wrappers do Mantine com o tema aplicado. Para algo que não existe, use o
  componente do Mantine direto (`@mantine/core`); ele já sai com o tema.
- Layout e espaçamento: classes do Tailwind com os tokens (`bg-surface`, `text-muted`,
  `bg-brand-500`, `shadow-card`, `rounded-card`, `bg-hero`, `bg-cta`).
- Telas: `src/components/screens/*` recebem dados por props (tipos em `types.ts`) e
  avisam ações por callbacks. Exemplos com dados falsos em `src/app/design/[tela]/preview.tsx`.

## Acessibilidade (checklist)

- Contraste AA em todo texto (verificado por script com a fórmula WCAG).
- Alvos de toque com 44px ou mais; foco visível em violeta.
- Campos com rótulo, dica e erro ligados por aria (o Mantine faz isso).
- Seleções (dia, horário, filtros, abas) usam rádio/aba com navegação por teclado.
- Notas em estrelas e contadores têm texto para leitor de tela.
- `prefers-reduced-motion` desliga animações.
- Idioma `pt-BR` no documento.

## Responsividade (celular, tablet e web)

O SkillSwap funciona como app no celular e como site no computador.

![Telas no computador](design/telas-desktop.png)

| Faixa | Largura | Navegação | Conteúdo |
| --- | --- | --- | --- |
| Celular | até 767px | Barra inferior (BottomNav) | Coluna única de até 480px |
| Tablet | `md` 768px+ | Menu lateral só com ícones (80px) | Coluna única mais larga, grades de 2 colunas |
| Computador | `lg` 1024px+ | Menu lateral completo (256px) com "Criar aula" | Até 1024px; telas de detalhe em 2 colunas |

Padrões para novas telas:

- Envolva a tela em `AppShell`. Blocos com margem própria usam `px-5 md:px-0`.
- Listas de cards: `grid gap-3 lg:grid-cols-2 xl:grid-cols-3` (cards verticais podem usar `md:grid-cols-2`).
- Formulários: `md:max-w-2xl`.
- Telas de detalhe: `lg:grid lg:grid-cols-[1fr_340px] lg:gap-8`, com a ação principal num aside
  `lg:sticky lg:top-6`. A barra fixa de rodapé do celular leva `md:hidden`.
- Login: tela dividida no computador (marca e benefícios à esquerda, formulário à direita).
- A barra inferior some nas telas de detalhe (aula, conversa), que têm ação própria no rodapé.
