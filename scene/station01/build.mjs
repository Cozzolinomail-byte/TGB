import { build } from "esbuild";
import { mkdirSync, copyFileSync } from "node:fs";
mkdirSync("dist", { recursive: true });
await build({
  entryPoints: ["main.js"],
  bundle: true,
  minify: true,
  outfile: "dist/game.js",
});
copyFileSync("page.html", "dist/index.html");
