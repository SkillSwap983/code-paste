"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { House, MessageCircle, Search, User } from "lucide-react";

const ITEMS = [
  { href: "/inicio", label: "Início", Icon: House },
  { href: "/buscar", label: "Buscar", Icon: Search },
  { href: "/chat", label: "Chat", Icon: MessageCircle },
  { href: "/perfil", label: "Perfil", Icon: User },
];

/** Barra inferior das telas logadas (visual final fica com UI/UX). */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="sticky bottom-0 border-t bg-white">
      <ul className="mx-auto flex max-w-md justify-around py-2">
        {ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href || pathname.startsWith(`${href}/`);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center text-xs ${active ? "text-primary font-semibold" : "opacity-60"}`}
              >
                <Icon size={22} aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
