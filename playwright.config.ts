import { defineConfig, devices } from "@playwright/test";

/**
 * Testes end-to-end do SkillSwap.
 * Rodam contra um Supabase local (Docker) iniciado por `npm run e2e:local` ou pelo CI.
 * Nunca aponte estes testes para o Supabase de produção: eles criam usuários e aulas.
 */
const PORT = 3000;
const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,
  reporter: isCI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    locale: "pt-BR",
    timezoneId: "America/Sao_Paulo",
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "celular",
      use: {
        ...devices["Pixel 7"],
        // permite usar um Chromium já instalado na máquina (ex.: ambiente sem download)
        launchOptions: process.env.PLAYWRIGHT_CHROMIUM_PATH
          ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH }
          : undefined,
      },
    },
  ],
  webServer: {
    // no CI testa o build de produção; local usa o servidor de desenvolvimento
    command: isCI ? `npm run start -- --port ${PORT}` : `npm run dev -- --port ${PORT}`,
    url: `http://localhost:${PORT}/entrar`,
    reuseExistingServer: !isCI,
    timeout: 120_000,
  },
});
