import { build } from "esbuild";
import fs from "node:fs";
const code = (
  await build({
    entryPoints: ["main.js"],
    define: { CHECK: process.argv.includes("--check") ? "true" : "false" },
    bundle: true,
    minify: true,
    write: false,
  })
).outputFiles[0].text;
fs.writeFileSync(
  process.argv.includes("--check") ? "check.html" : "Parker-004-03.html",
  fs.readFileSync("page.html", "utf8").replace("APP", () => code),
);
if (!process.argv.includes("--check")) {
  const html = fs.readFileSync("Parker-004-03.html", "utf8");
  fs.writeFileSync(
    "Space.html",
    html.replace("height:100vh;height:100dvh;", "height:420px;"),
  );
}
