/** Página provisória: mostra o que cada frente vai construir nesta rota. */
export function Placeholder({ title, owner, todo }: { title: string; owner: string; todo: string[] }) {
  return (
    <section className="p-6">
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-1 text-sm opacity-70">Em construção · {owner}</p>
      <ul className="mt-4 list-disc pl-5 text-sm">
        {todo.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
