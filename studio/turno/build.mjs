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
writeFileSync("Turno08.html", html);
await import("./group.mjs");
