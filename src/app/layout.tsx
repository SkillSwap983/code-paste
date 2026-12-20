import type { Metadata, Viewport } from "next";
import { Analytics } from "@vercel/analytics/next";
import { ColorSchemeScript, mantineHtmlProps } from "@mantine/core";
import { UIProvider } from "@/components/ui/provider";
import { jakarta } from "@/components/ui/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "SkillSwap", template: "%s · SkillSwap" },
  description: "Aprenda. Ensine. Cresça juntos. Troque habilidades usando pontos, sem dinheiro.",
  applicationName: "SkillSwap",
  appleWebApp: { capable: true, title: "SkillSwap", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  themeColor: "#6549d5",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${jakarta.variable} h-full antialiased`} {...mantineHtmlProps}>
      <head>
        <ColorSchemeScript forceColorScheme="light" />
      </head>
      <body className="flex min-h-full flex-col">
        <UIProvider>{children}</UIProvider>
        <Analytics />
      </body>
    </html>
  );
}
