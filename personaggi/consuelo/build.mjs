import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";
const js = (
  await build({
    entryPoints: ["main.js"],
    bundle: true,
    minify: true,
    write: false,
  })
).outputFiles[0].text;
const html = readFileSync("page.html", "utf8").replace("/*APP*/", () => js);
writeFileSync("Consuelo-Passerella04.html", html);
writeFileSync("Space.html", html.replace("height:100dvh", "height:490px"));
