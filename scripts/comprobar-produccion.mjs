import assert from "node:assert/strict";

async function consultar(url) {
  return fetch(url, { redirect: "manual", signal: AbortSignal.timeout(15000) });
}

for (const url of ["https://germanbartoli.pages.dev/", "https://germanbartoli.github.io/Portfolio/"]) {
  const respuesta = await consultar(url);
  assert.equal(respuesta.status, 200, url);
  const formulario = (await respuesta.text()).match(/<form\b[^>]*\bid=["']contact-form["'][\s\S]*?<\/form>/i)?.[0];
  assert.ok(formulario, `Falta el formulario en ${url}`);
  for (const campo of ["nombre", "email", "mensaje"]) {
    assert.ok(formulario.includes(`name="${campo}"`), `Falta ${campo} en ${url}`);
  }
}
