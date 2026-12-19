import type { MessageVM } from "@/components/screens/types";
import { cn } from "@/components/ui/cn";

export function MessageBubble({ message }: { message: MessageVM }) {
  return (
    <li className={cn("flex flex-col", message.mine ? "items-end" : "items-start")}>
      <p
        className={cn(
          "max-w-[80%] rounded-3xl px-4 py-2.5 text-[15px] leading-snug",
          message.mine ? "rounded-br-md bg-brand-500 text-white" : "rounded-bl-md bg-card text-ink shadow-card",
        )}
      >
        <span className="sr-only">{message.mine ? "Você: " : "Mensagem: "}</span>
        {message.text}
      </p>
      <time className="mt-1 px-2 text-[11px] text-muted">{message.at}</time>
    </li>
  );
}
