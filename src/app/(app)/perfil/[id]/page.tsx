import { Placeholder } from "@/components/placeholder";

export default async function Page({ params }: PageProps<"/perfil/[id]">) {
  const { id } = await params;
  return (
    <Placeholder
      title="Perfil do mentor"
      owner="Frontend"
      todo={[`Usuário ${id}`, "Nível, nota média, horas ensinadas", "Aulas publicadas"]}
    />
  );
}
