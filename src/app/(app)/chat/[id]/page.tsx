import { Placeholder } from "@/components/placeholder";

export default async function Page({ params }: PageProps<"/chat/[id]">) {
  const { id } = await params;
  return (
    <Placeholder
      title="Conversa"
      owner="Frontend + Backend"
      todo={[`Conversa ${id}`, "Mensagens em tempo real (Supabase Realtime)", "Denunciar e bloquear usuário"]}
    />
  );
}
