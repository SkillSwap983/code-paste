import Link from "next/link";
import { Avatar } from "@/components/ui";
import type { ConversationVM } from "@/components/screens/types";
import { cn } from "@/components/ui/cn";

export function ChatRow({ convo, href }: { convo: ConversationVM; href: string }) {
  const unread = convo.unread > 0;
  return (
    <Link href={href} className="flex items-center gap-3 rounded-3xl bg-card p-3 shadow-card">
      <Avatar name={convo.with.name} src={convo.with.avatarUrl} online={convo.with.online} />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className="truncate font-extrabold text-ink">{convo.with.name}</p>
          <span className={cn("shrink-0 text-xs", unread ? "font-bold text-brand-600" : "text-muted")}>{convo.lastAt}</span>
        </div>
        <div className="flex items-center justify-between gap-2">
          <p className={cn("truncate text-sm", unread ? "font-semibold text-ink" : "text-muted")}>{convo.lastMessage}</p>
          {unread && (
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-500 text-[11px] font-bold text-white">
              {convo.unread}
              <span className="sr-only"> não lidas</span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
