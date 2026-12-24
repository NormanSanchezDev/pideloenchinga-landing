import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

/**
 * Builds `public/cp/NN.json` from the GeoNames postal code dump for Mexico, one file per two-digit
 * prefix, shaped as `{ "56700": ["México", "Tlalmanalco", ["Centro"]] }`.
 *
 * Usage: `node scripts/build-postal-codes.mjs MX.txt`, with `MX.txt` taken from
 * https://download.geonames.org/export/zip/MX.zip (CC BY 4.0).
 */
const source = process.argv[2];
if (!source) throw new Error("Usage: node scripts/build-postal-codes.mjs MX.txt");

const renamed = { "Distrito Federal": "Ciudad de México" };
const prefixes = {};

for (const line of readFileSync(source, "utf8").split("\n")) {
  const [, code, neighborhood, state, , municipality] = line.split("\t");
  if (!/^\d{5}$/.test(code ?? "") || !neighborhood || !state) continue;
  const codes = (prefixes[code.slice(0, 2)] ??= {});
  const [, , neighborhoods] = (codes[code] ??= [renamed[state] ?? state, municipality, []]);
  if (!neighborhoods.includes(neighborhood)) neighborhoods.push(neighborhood);
}

const target = new URL("../public/cp/", import.meta.url);
mkdirSync(target, { recursive: true });
for (const [prefix, codes] of Object.entries(prefixes)) {
  for (const [, , neighborhoods] of Object.values(codes)) neighborhoods.sort((a, b) => a.localeCompare(b, "es"));
  writeFileSync(new URL(`${prefix}.json`, target), JSON.stringify(codes));
}
writeFileSync(new URL("ATTRIBUTION.txt", target), "Postal code data: GeoNames (https://www.geonames.org/), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Regrouped by postal code prefix.\n");
console.log(`${Object.keys(prefixes).length} files`);
