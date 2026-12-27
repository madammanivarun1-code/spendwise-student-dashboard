import { mkdir, copyFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
await mkdir(join(root, "www"), { recursive: true });
for (const file of ["index.html", "style.css", "app.js"]) {
  await copyFile(join(root, file), join(root, "www", file));
}
console.log("SpendWise web assets built in www/");
