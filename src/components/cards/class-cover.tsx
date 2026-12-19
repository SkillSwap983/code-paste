import { cn } from "@/components/ui/cn";

/**
 * Capa de aula. Sem foto, usa um fundo suave por categoria (em vez de
 * capas iguais), o que deixa a lista mais variada e fácil de escanear.
 */
const COVERS: Record<string, { bg: string; emoji: string }> = {
  Tecnologia: { bg: "linear-gradient(135deg,#e4e9ff,#c9d3ff)", emoji: "💻" },
  Design: { bg: "linear-gradient(135deg,#ffe6dc,#ffc9b5)", emoji: "🎨" },
  Idiomas: { bg: "linear-gradient(135deg,#dcf5ea,#b6e8d2)", emoji: "🌍" },
  Negócios: { bg: "linear-gradient(135deg,#fff1d6,#ffdca0)", emoji: "📊" },
  Música: { bg: "linear-gradient(135deg,#ffe3ef,#ffc4dc)", emoji: "🎵" },
  "Foto/Vídeo": { bg: "linear-gradient(135deg,#dff1ff,#b9e0ff)", emoji: "📸" },
  Saúde: { bg: "linear-gradient(135deg,#e6f6dc,#c7ebb2)", emoji: "🏋️" },
  Escrita: { bg: "linear-gradient(135deg,#f5efe6,#e8dcc8)", emoji: "✏️" },
};
const FALLBACK = { bg: "linear-gradient(135deg,#eeeafe,#ddd5fc)", emoji: "🎓" };

export function ClassCover({
  category,
  src,
  className,
  emojiClassName = "text-3xl",
}: {
  category: string;
  src?: string | null;
  className?: string;
  emojiClassName?: string;
}) {
  if (src) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt="" className={cn("object-cover", className)} />;
  }
  const c = COVERS[category] ?? FALLBACK;
  return (
    <div aria-hidden className={cn("flex items-center justify-center", className)} style={{ backgroundImage: c.bg }}>
      <span className={cn("drop-shadow-sm", emojiClassName)}>{c.emoji}</span>
    </div>
  );
}
