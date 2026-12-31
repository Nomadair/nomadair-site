// Après la mise en ligne : signale les pages du plan du site à IndexNow (Bing et les moteurs partenaires).
// La clé est publique par principe : elle prouve seulement que l'on contrôle nomadair.co.
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export const CLE = "4551110e0f1ff205dd04e0159ce3a06f";
const HOTE = "nomadair.co";

export function corpsIndexNow(sitemap, cle = CLE) {
  return {
    host: HOTE,
    key: cle,
    keyLocation: `https://${HOTE}/${cle}.txt`,
    urlList: [...sitemap.matchAll(/<loc>([^<]*)<\/loc>/g)].map((m) => m[1]),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sitemap = readFileSync(new URL("../out/sitemap.xml", import.meta.url), "utf8");
  const corps = corpsIndexNow(sitemap);
  const r = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify(corps),
  });
  console.log(`IndexNow : ${corps.urlList.length} adresses, réponse ${r.status}`);
  if (!r.ok) process.exit(1);
}
