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
writeFileSync("Fossil.html", html.replace("Fossil.png", "data:image/png;base64,"+readFileSync("Fossil.png").toString("base64")));
