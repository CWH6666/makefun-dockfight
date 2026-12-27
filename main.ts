import { cpSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const source = dirname(fileURLToPath(import.meta.url));
const output = resolve(process.env.MAKEFUN_OUTPUT_DIR || "/output");
mkdirSync(output, { recursive: true });
for (const folder of ["game", "screenshots"]) {
  cpSync(join(source, folder), join(output, folder), { recursive: true });
}
const dossier = {
  title: "DOCKFIGHT",
  competition: "u-freigeist-build-botarena-a-replayable-duel-arena-99ce2e6b",
  description: "An offline BotArena at a midnight container terminal. Run seeded bidding duels, inspect every award, rank four bots and compare Taktik strategies across identical orders.",
  screenshots: readdirSync(join(source, "screenshots"))
    .filter(name => name.endsWith(".png")).sort().map(name => "screenshots/" + name),
  howToOpen: "Open game/index.html in a modern browser. Choose bots and a seed, start a New Duel, then press Play or select an order. No server or network required."
};
writeFileSync(join(output, "dossier.json"), JSON.stringify(dossier, null, 2) + "\n");
console.log("DOCKFIGHT packaged in", output);
