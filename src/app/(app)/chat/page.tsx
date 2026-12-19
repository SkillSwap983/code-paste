import { Placeholder } from "@/components/placeholder";

export const metadata = { title: "Chat" };

export default function Page() {
  return (
    <Placeholder
      title="Chat"
      owner="Frontend + Backend"
      todo={["Lista de conversas ordenada pela última mensagem", "Contador de não lidas"]}
    />
  );
}
