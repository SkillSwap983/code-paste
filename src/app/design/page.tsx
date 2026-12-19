import Link from "next/link";
import {
  AccountLevelBadge,
  Badge,
  Card,
  LevelBadge,
  PointsBadge,
} from "@/components/ui";
import { AppShell } from "@/components/screens";
import { Showcase } from "./showcase";

export const metadata = { title: "Design system", robots: { index: false } };

const SCREENS = [
  ["entrar", "Entrar (link mágico + Google)"],
  ["inicio", "Início com pontos"],
  ["buscar", "Busca por categoria e nível"],
  ["aula", "Detalhe da aula"],
  ["aula-sem-pontos", "Detalhe da aula sem pontos suficientes"],
  ["agendar", "Agendamento"],
  ["chat", "Lista de conversas"],
  ["conversa", "Conversa"],
  ["perfil", "Perfil (Ensina / Aprende / Histórico)"],
  ["boas-vindas", "Primeiro acesso (cadastro em 3 passos)"],
  ["agendamentos", "Meus agendamentos (próximas e histórico)"],
  ["editar-perfil", "Editar perfil e habilidades"],
  ["nova-aula", "Nova aula (mentor)"],
  ["horarios", "Horários da aula (mentor)"],
] as const;

const COLORS = [
  ["brand-500", "#6549D5", "Violeta (primária)"],
  ["brand-700", "#5338B8", "Violeta escuro"],
  ["brand-100", "#EEEAFE", "Lavanda"],
  ["peach", "#FF8B6B", "Pêssego (calor)"],
  ["points-star", "#F5A524", "Mel (pontos)"],
  ["success-bright", "#34C79A", "Menta (sucesso)"],
  ["ink", "#22203A", "Texto"],
  ["muted", "#67647C", "Texto secundário"],
  ["surface", "#FBFAF7", "Fundo papel"],
  ["danger", "#B4233C", "Erro"],
];

/** Vitrine do design system e índice das telas (só para a equipe). */
export default function DesignPage() {
  return (
    <AppShell className="space-y-8 px-5 py-10">
      <header>
        <h1 className="text-3xl font-extrabold">Design system</h1>
        <p className="text-muted">
          Mantine + Tailwind, fonte Plus Jakarta Sans, paleta “Lavanda & Mel”.
        </p>
      </header>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Telas</h2>
        <ul className="space-y-2">
          {SCREENS.map(([slug, label]) => (
            <li key={slug}>
              <Link
                href={`/design/${slug}`}
                className="block rounded-2xl bg-card px-4 py-3 font-bold shadow-card hover:bg-brand-100"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Cores</h2>
        <ul className="grid grid-cols-2 gap-2">
          {COLORS.map(([token, hex, name]) => (
            <li
              key={token}
              className="flex items-center gap-3 rounded-2xl bg-card p-2 shadow-card"
            >
              <span
                className="size-10 rounded-xl border border-line"
                style={{ background: hex }}
              />
              <span className="text-xs">
                <strong className="block text-sm">{name}</strong>
                {token} · {hex}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-extrabold">Etiquetas</h2>
        <Card className="flex flex-wrap gap-2 p-4">
          <LevelBadge level="basica" />
          <LevelBadge level="intermediaria" />
          <LevelBadge level="avancada" />
          <PointsBadge points={15} />
          <PointsBadge points={30} sign="+" />
          <AccountLevelBadge level="basico" />
          <AccountLevelBadge level="intermediario" />
          <AccountLevelBadge level="avancado" />
          <Badge tone="success">Confirmada</Badge>
        </Card>
      </section>

      <Showcase />
    </AppShell>
  );
}
