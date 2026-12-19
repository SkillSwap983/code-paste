import { Placeholder } from "@/components/placeholder";

export const metadata = { title: "Início" };

export default function Page() {
  return (
    <Placeholder
      title="Início"
      owner="Frontend"
      todo={["Saldo de pontos e nível da conta", "Próxima aula agendada", "Aulas recomendadas e categorias"]}
    />
  );
}
