import { Preview } from "./preview";

export const metadata = { title: "Design · prévia", robots: { index: false } };

export default async function Page({ params }: PageProps<"/design/[tela]">) {
  const { tela } = await params;
  return <Preview tela={tela} />;
}
