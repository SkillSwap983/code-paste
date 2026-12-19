import { expect, test } from "@playwright/test";
import { uniqueEmail } from "./helpers/env";
import { waitForLoginLink } from "./helpers/mailpit";

test.describe("Login", () => {
  test("quem não está logado vai para /entrar e volta para a página pedida", async ({ page }) => {
    await page.goto("/perfil");
    await expect(page).toHaveURL(/\/entrar\?next=%2Fperfil$/);
    await expect(page.getByRole("heading", { name: "SkillSwap" })).toBeVisible();
  });

  test("link mágico por e-mail: cadastra, entra e ganha acesso às telas logadas", async ({ page }) => {
    const email = uniqueEmail("aprendiz");

    await page.goto("/entrar?next=/perfil");
    await page.getByLabel("E-mail").fill(email);
    await page.getByRole("button", { name: "Receber link de acesso" }).click();
    await expect(page.getByText(`Enviamos um link de acesso para ${email}`)).toBeVisible();

    await page.goto(await waitForLoginLink(email));
    await expect(page).toHaveURL(/\/perfil$/);

    // logado, /entrar manda para o início
    await page.goto("/entrar");
    await expect(page).toHaveURL(/\/inicio$/);
  });

  test("link inválido mostra aviso em português", async ({ page }) => {
    await page.goto("/auth/callback?code=codigo-que-nao-existe");
    await expect(page).toHaveURL(/\/entrar\?erro=link-invalido/);
    // o build de produção do Next também tem um role="alert" (anunciador de rotas), por isso o filtro
    await expect(page.getByRole("alert").filter({ hasText: "O link expirou ou é inválido. Peça um novo." })).toBeVisible();
  });
});
