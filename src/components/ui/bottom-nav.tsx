"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, MessageCircle, Search, User } from "lucide-react";
import { cn } from "./cn";

const items = [
  { href: "/inicio", label: "Início", icon: House },
  { href: "/buscar", label: "Buscar", icon: Search },
  { href: "/chat", label: "Chat", icon: MessageCircle },
  { href: "/perfil", label: "Perfil", icon: User },
];

/** Barra de navegação inferior do app no celular (abaixo de md). No computador, SideNav. */
export function BottomNav({ unreadChats = 0 }: { unreadChats?: number }) {
  const pathname = usePathname();
  // Telas de detalhe (aula, conversa) têm ação fixa própria no rodapé.
  if (/^\/(aulas|chat)\/[^/]+/.test(pathname)) return null;
  return (
    <>
    <div aria-hidden className="h-24 shrink-0 md:hidden" />
    <nav
      aria-label="Navegação principal"
      className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-line bg-card/95 backdrop-blur md:hidden"
    >
      <ul className="mx-auto flex max-w-md justify-around px-2 pt-1.5">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-w-16 flex-col items-center gap-0.5 rounded-xl px-3 py-1 text-[11px] font-semibold",
                  active ? "text-brand-600" : "text-muted hover:text-ink",
                )}
              >
                <span
                  className={cn(
                    "relative flex h-8 w-12 items-center justify-center rounded-full transition",
                    active && "bg-brand-100",
                  )}
                >
                  <Icon aria-hidden className="size-5" strokeWidth={active ? 2.5 : 2} />
                  {href === "/chat" && unreadChats > 0 && (
                    <span className="absolute -top-0.5 right-1 min-w-4 rounded-full bg-brand-500 px-1 text-[10px] leading-4 text-white">
                      {unreadChats}
                      <span className="sr-only"> mensagens não lidas</span>
                    </span>
                  )}
                </span>
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
    </>
  );
}
