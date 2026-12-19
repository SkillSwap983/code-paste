"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, House, MessageCircle, Plus, Search, User } from "lucide-react";
import { cn } from "./cn";

const items = [
  { href: "/inicio", label: "Início", icon: House },
  { href: "/buscar", label: "Buscar aulas", icon: Search },
  { href: "/agendamentos", label: "Agendamentos", icon: CalendarDays },
  { href: "/chat", label: "Mensagens", icon: MessageCircle },
  { href: "/perfil", label: "Meu perfil", icon: User },
];

/**
 * Menu lateral: só ícones no tablet (md, 80px), completo no computador (lg, 256px).
 * No celular, use BottomNav.
 */
export function SideNav({ unreadChats = 0 }: { unreadChats?: number }) {
  const pathname = usePathname();
  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-20 flex-col border-r border-line bg-card px-3 py-6 md:flex lg:w-64 lg:px-4">
      <Link
        href="/inicio"
        aria-label="SkillSwap, início"
        className="mb-8 flex items-center justify-center gap-3 px-1 lg:justify-start lg:px-2"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icons/icon-192.png" alt="" width={40} height={40} className="size-10 rounded-xl" />
        <span className="hidden text-xl font-extrabold tracking-tight text-ink lg:inline">SkillSwap</span>
      </Link>
      <nav aria-label="Navegação principal">
        <ul className="space-y-1">
          {items.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(`${href}/`);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  title={label}
                  className={cn(
                    "relative flex h-11 items-center justify-center gap-3 rounded-xl px-3 text-sm font-semibold transition lg:justify-start",
                    active ? "bg-brand-100 text-brand-700" : "text-muted hover:bg-brand-50 hover:text-ink",
                  )}
                >
                  <Icon aria-hidden className="size-5 shrink-0" strokeWidth={active ? 2.5 : 2} />
                  <span className="sr-only lg:not-sr-only lg:flex-1">{label}</span>
                  {href === "/chat" && unreadChats > 0 && (
                    <span className="absolute top-1 right-1 rounded-full bg-brand-500 px-1.5 text-[10px] leading-4 font-bold text-white lg:static lg:px-2 lg:text-[11px] lg:leading-5">
                      {unreadChats}
                      <span className="sr-only"> não lidas</span>
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="mt-auto hidden rounded-2xl bg-peach-soft p-4 lg:block">
        <p className="text-sm font-extrabold text-ink">Ensine o que você sabe</p>
        <p className="mt-1 text-xs text-muted">Cada aula dada vira pontos para você aprender algo novo.</p>
        <Link
          href="/aulas/nova"
          className="bg-cta shadow-cta mt-3 flex h-10 items-center justify-center gap-1.5 rounded-xl text-sm font-bold text-white hover:brightness-110"
        >
          <Plus aria-hidden className="size-4" /> Criar aula
        </Link>
      </div>
      <Link
        href="/aulas/nova"
        aria-label="Criar aula"
        title="Criar aula"
        className="bg-cta shadow-cta mt-auto flex size-12 items-center justify-center self-center rounded-2xl text-white lg:hidden"
      >
        <Plus aria-hidden className="size-5" />
      </Link>
    </aside>
  );
}
