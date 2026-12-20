import { expect, test } from "@playwright/test";

test("manifesto do PWA permite instalar o app", async ({ request }) => {
  const res = await request.get("/manifest.webmanifest");
  expect(res.ok()).toBeTruthy();
  const manifest = await res.json();
  expect(manifest).toMatchObject({ name: "SkillSwap", lang: "pt-BR", display: "standalone", start_url: "/inicio" });
  for (const icon of manifest.icons as { src: string }[]) {
    expect((await request.get(icon.src)).ok(), icon.src).toBeTruthy();
  }
});
