import { createTheme, type MantineColorsTuple } from "@mantine/core";

/**
 * Tema Mantine do SkillSwap, paleta "Lavanda & Mel".
 * brand[6] = #6549D5 (primária). Mudou uma cor? Ajuste também src/app/globals.css.
 */
const brand: MantineColorsTuple = [
  "#f6f4ff",
  "#eeeafe",
  "#ddd5fc",
  "#c2b4f8",
  "#9f8af1",
  "#7c63e6",
  "#6549d5",
  "#5b3fd0",
  "#5338b8",
  "#2f2068",
];

export const theme = createTheme({
  primaryColor: "brand",
  primaryShade: 6,
  colors: { brand },
  black: "#22203a",
  fontFamily: 'var(--font-jakarta), "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  headings: { fontFamily: 'var(--font-jakarta), "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif', fontWeight: "800" },
  defaultRadius: "lg",
  radius: { xs: "6px", sm: "10px", md: "12px", lg: "16px", xl: "24px" },
  defaultGradient: { from: "#6549d5", to: "#7c63e6", deg: 135 },
  focusRing: "auto",
  respectReducedMotion: true,
  cursorType: "pointer",
  components: {
    Button: { defaultProps: { radius: "lg", fw: 700 } },
    TextInput: { defaultProps: { radius: "lg", size: "md", variant: "filled" } },
    Textarea: { defaultProps: { radius: "lg", size: "md", variant: "filled" } },
    Card: { defaultProps: { radius: "lg", shadow: "none" } },
    Badge: { defaultProps: { radius: "xl", variant: "light", tt: "none" } },
    SegmentedControl: { defaultProps: { radius: "lg", fullWidth: true, color: "brand", size: "md" } },
    Chip: { defaultProps: { radius: "xl", size: "md", variant: "filled" } },
    ActionIcon: { defaultProps: { radius: "xl", variant: "subtle" } },
  },
});
