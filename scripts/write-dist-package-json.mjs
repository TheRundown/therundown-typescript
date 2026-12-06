// Marks each build output with its module format, so Node loads dist/esm as
// ES modules and dist/cjs as CommonJS regardless of the root package.json.
import { writeFileSync } from "node:fs";

const outputs = [
  ["dist/esm/package.json", { type: "module" }],
  ["dist/cjs/package.json", { type: "commonjs" }],
];

for (const [path, content] of outputs) {
  writeFileSync(new URL(`../${path}`, import.meta.url), `${JSON.stringify(content)}\n`);
}
