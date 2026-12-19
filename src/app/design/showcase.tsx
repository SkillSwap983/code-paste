"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import {
  Avatar,
  Button,
  Card,
  ChipGroup,
  Input,
  ProgressBar,
  Rating,
  Segmented,
  Skeleton,
} from "@/components/ui";

export function Showcase() {
  const [seg, setSeg] = useState("aulas");
  const [chip, setChip] = useState("todos");
  return (
    <>
      <section>
        <h2 className="mb-3 text-lg font-extrabold">Botões</h2>
        <Card className="flex flex-col gap-3 p-4">
          <Button size="lg" fullWidth>
            Primário
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary">Secundário</Button>
            <Button variant="outline">Contorno</Button>
            <Button variant="ghost">Fantasma</Button>
            <Button variant="danger">Perigo</Button>
            <Button loading>Carregando</Button>
            <Button disabled>Desativado</Button>
          </div>
        </Card>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-extrabold">Campos</h2>
        <Card className="flex flex-col gap-4 p-4">
          <Input
            label="E-mail"
            placeholder="voce@email.com"
            hint="Usamos só para o login."
          />
          <Input
            label="Com erro"
            defaultValue="ana@"
            error="Digite um e-mail válido."
          />
          <Input
            aria-label="Buscar"
            placeholder="Buscar habilidades..."
            icon={<Search className="size-4" />}
          />
        </Card>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-extrabold">Seleção</h2>
        <Card className="flex flex-col gap-4 overflow-hidden p-4">
          <Segmented
            label="Exemplo"
            value={seg}
            onChange={setSeg}
            options={[
              { value: "aulas", label: "Aulas" },
              { value: "instrutores", label: "Instrutores" },
            ]}
          />
          <ChipGroup
            label="Nível"
            value={chip}
            onChange={setChip}
            options={[
              { value: "todos", label: "Todos" },
              { value: "basica", label: "Básica" },
              { value: "intermediaria", label: "Intermediária" },
              { value: "avancada", label: "Avançada" },
            ]}
          />
        </Card>
      </section>
      <section>
        <h2 className="mb-3 text-lg font-extrabold">Outros</h2>
        <Card className="flex flex-col gap-4 p-4">
          <div className="flex items-center gap-3">
            <Avatar name="Ana Costa" online />
            <Avatar name="Carlos Mendes" size="lg" />
            <Rating value={4.7} count={127} />
          </div>
          <div className="bg-hero rounded-2xl p-4">
            <ProgressBar value={3} max={5} label="Exemplo de progresso" />
          </div>
          <Skeleton className="h-16 w-full" />
        </Card>
      </section>
    </>
  );
}
