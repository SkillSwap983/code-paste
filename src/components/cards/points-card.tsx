"use client";

import { AccountLevelBadge, ACCOUNT_LEVEL_INFO, ProgressBar } from "@/components/ui";
import type { CurrentUserVM } from "@/components/screens/types";

/** Cartão de saldo de pontos e progresso de nível (topo da Home). */
export function PointsCard({ user }: { user: CurrentUserVM }) {
  const p = user.levelProgress;
  return (
    <section aria-label="Seus pontos e nível" className="rounded-3xl border border-white/15 bg-white/10 p-4 text-white backdrop-blur">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-white/85">Saldo de pontos</p>
          <p className="mt-0.5 text-4xl leading-none font-extrabold">
            {user.points} <span className="text-lg font-semibold text-white/80">pts</span>
          </p>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <p className="text-xs text-white/85">Nível da conta</p>
          <AccountLevelBadge level={user.level} className="bg-white" />
        </div>
      </div>
      {p && (
        <>
          <ProgressBar value={p.value} max={p.max} label={`Progresso até ${ACCOUNT_LEVEL_INFO[p.nextLevel].label}`} className="mt-4" />
          <p className="mt-2 text-xs text-white/90">
            {p.value}/{p.max} {p.label} para chegar a {ACCOUNT_LEVEL_INFO[p.nextLevel].label}
          </p>
        </>
      )}
    </section>
  );
}
