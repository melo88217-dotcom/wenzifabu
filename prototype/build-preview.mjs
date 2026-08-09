import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const [html, css, app, pretext] = await Promise.all([
  readFile(join(root, "index.html"), "utf8"),
  readFile(join(root, "styles.css"), "utf8"),
  readFile(join(root, "app.js"), "utf8"),
  readFile(join(root, "vendor", "pretext.js"), "utf8")
]);

const pretextDataUrl = `data:text/javascript;base64,${Buffer.from(pretext).toString("base64")}`;
const bundledApp = app.replace("./vendor/pretext.js", pretextDataUrl);

const preview = html
  .replace('<link rel="stylesheet" href="./styles.css" />', `<style>\n${css}\n</style>`)
  .replace('<script type="module" src="./app.js"></script>', `<script type="module">\n${bundledApp}\n</script>`);

await writeFile(join(root, "preview.html"), preview, "utf8");
console.log(`Built ${join(root, "preview.html")}`);

