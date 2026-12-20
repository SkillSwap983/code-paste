import { expect, test } from "@playwright/test";
import { uniqueEmail } from "./helpers/env";
import { waitForLoginLink } from "./helpers/mailpit";

test.describe("Login", () => {
  test("quem não está logado vai para /entrar e volta para a página pedida", async ({ page }) => {
    await page.goto("/perfil");
    await expect(page).toHaveURL(/\/entrar\?next=%2Fperfil$/);
    await expect(page.getByRole("heading", { name: "SkillSwap" })).toBeVisible();
  });

  test("link mágico por e-mail: cadastra, passa pelo primeiro acesso e entra nas telas logadas", async ({ page }) => {
    const email = uniqueEmail("aprendiz");

    await page.goto("/entrar?next=/perfil");
    await page.getByLabel("E-mail").fill(email);
    await page.getByRole("button", { name: "Receber link de acesso" }).click();
    await expect(page.getByText(`Enviamos um link de acesso para ${email}`)).toBeVisible();

    // usuário novo cai no primeiro acesso antes de qualquer tela logada
    await page.goto(await waitForLoginLink(email));
    await expect(page).toHaveURL(/\/boas-vindas$/);

    // passo 1: sobre você
    await page.getByLabel("Seu nome").fill("Ana Teste");
    await page.getByLabel("Curso").fill("ADS");
    await page.getByRole("button", { name: "Continuar" }).click();

    // passo 2: o que ensina (pode pular)
    await expect(page.getByRole("heading", { name: "O que você ensina" })).toBeVisible();
    await page.getByRole("button", { name: "Pular por agora" }).click();

    // passo 3: o que quer aprender
    await expect(page.getByRole("heading", { name: "O que quer aprender" })).toBeVisible();
    await page.getByLabel("Habilidade", { exact: true }).fill("Violão");
    await page.getByRole("button", { name: "Adicionar habilidade" }).click();
    await expect(page.getByRole("list", { name: "Habilidades adicionadas" })).toContainText("Violão");
    await page.getByRole("button", { name: "Começar a usar" }).click();

    // cadastro completo: vai para o início e as telas logadas abrem sem voltar ao primeiro acesso
    await expect(page).toHaveURL(/\/inicio$/);
    await page.goto("/perfil");
    await expect(page).toHaveURL(/\/perfil$/);
    await expect(page.getByText("Ana Teste").first()).toBeVisible();

    // logado e com cadastro completo: /entrar e /boas-vindas mandam para o início
    await page.goto("/entrar");
    await expect(page).toHaveURL(/\/inicio$/);
    await page.goto("/boas-vindas");
    await expect(page).toHaveURL(/\/inicio$/);
  });

  test("link inválido mostra aviso em português", async ({ page }) => {
    await page.goto("/auth/callback?code=codigo-que-nao-existe");
    await expect(page).toHaveURL(/\/entrar\?erro=link-invalido/);
    // o build de produção do Next também tem um role="alert" (anunciador de rotas), por isso o filtro
    await expect(page.getByRole("alert").filter({ hasText: "O link expirou ou é inválido. Peça um novo." })).toBeVisible();
  });
});
