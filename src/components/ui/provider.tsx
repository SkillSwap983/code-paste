"use client";

import type { ReactNode } from "react";
import { MantineProvider, type CSSVariablesResolver } from "@mantine/core";
import { theme } from "./theme";

const resolver: CSSVariablesResolver = () => ({
  variables: {},
  light: {
    "--mantine-color-body": "#fbfaf7",
    "--mantine-color-text": "#22203a",
    "--mantine-color-dimmed": "#67647c",
  },
  dark: {},
});

/** Provedor do design system. Usado uma vez, no layout raiz. */
export function UIProvider({ children }: { children: ReactNode }) {
  return (
    <MantineProvider theme={theme} cssVariablesResolver={resolver} defaultColorScheme="light" forceColorScheme="light">
      {children}
    </MantineProvider>
  );
}
