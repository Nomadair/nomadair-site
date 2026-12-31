// Après le build : les pages de out/en se déclarent en anglais dès la balise <html>.
// Next n'a qu'un gabarit racine (<html lang="fr">) pour tout le site, et l'export statique ne sait pas en changer.
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

export function passerEnAnglais(html) {
  if (!/<html[^>]* lang="(fr|en)"/.test(html)) throw new Error("balise <html lang> introuvable");
  return html.replace(/(<html[^>]* lang=")fr"/, '$1en"');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dossier = fileURLToPath(new URL("../out/en/", import.meta.url));
  const pages = readdirSync(dossier, { recursive: true }).map(String).filter((f) => f.endsWith(".html"));
  if (pages.length === 0) throw new Error("aucune page anglaise dans out/en");
  for (const f of pages) writeFileSync(join(dossier, f), passerEnAnglais(readFileSync(join(dossier, f), "utf8")));
  console.log(`${pages.length} pages déclarées en anglais`);
}
