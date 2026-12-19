import { Placeholder } from "@/components/placeholder";

export const metadata = { title: "Buscar" };

export default function Page() {
  return (
    <Placeholder
      title="Buscar"
      owner="Frontend"
      todo={["Busca por texto", "Filtro por categoria e nível", "Lista de aulas com preço em pontos"]}
    />
  );
}
