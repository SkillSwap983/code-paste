import { Placeholder } from "@/components/placeholder";

export default async function Page({ params }: PageProps<"/aulas/[id]">) {
  const { id } = await params;
  return (
    <Placeholder
      title="Detalhe da aula"
      owner="Frontend + Backend"
      todo={[`Aula ${id}`, "Descrição, tópicos, mentor e avaliações", "Escolher horário, formato e dúvidas", "Agendar (book_slot)"]}
    />
  );
}
