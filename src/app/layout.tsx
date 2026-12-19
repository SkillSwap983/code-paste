import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SkillSwap", template: "%s · SkillSwap" },
  description: "Aprenda. Ensine. Cresça juntos. Troque habilidades usando pontos, sem dinheiro.",
  applicationName: "SkillSwap",
  appleWebApp: { capable: true, title: "SkillSwap", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#5b2eff",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
