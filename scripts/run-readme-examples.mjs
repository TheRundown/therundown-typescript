// Type-checks and runs every code example in README.md against the live API.
//
//   THERUNDOWN_API_KEY=... node scripts/run-readme-examples.mjs [--only N]
//
// Each `ts` block is compiled as its own strict TypeScript module against the packed SDK, then
// run with Node.js. Each `js` block runs as CommonJS. The key is read from the environment,
// passed to the examples through their environment and removed from anything printed.
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const key = process.env.THERUNDOWN_API_KEY;
if (!key) {
  console.error("Set THERUNDOWN_API_KEY to run the README examples.");
  process.exit(2);
}
const onlyIndex = process.argv.indexOf("--only");
const only = onlyIndex === -1 ? null : Number(process.argv[onlyIndex + 1]);
const scrub = (text) => String(text).split(key).join("[redacted]");

const readme = readFileSync(join(root, "README.md"), "utf8");
const blocks = [...readme.matchAll(/```(ts|js)\n([\s\S]*?)```/g)].map((match, index) => ({
  number: index + 1,
  language: match[1],
  code: match[2],
}));

const work = mkdtempSync(join(tmpdir(), "therundown-readme-"));
let failed = 0;
try {
  // Install the package the way a user gets it: from the packed tarball.
  const tarball = execFileSync("npm", ["pack", "--silent", "--pack-destination", work], {
    cwd: root,
    encoding: "utf8",
  }).trim();
  writeFileSync(
    join(work, "package.json"),
    JSON.stringify({ name: "readme-examples", private: true, type: "module" }),
  );
  writeFileSync(
    join(work, "tsconfig.json"),
    JSON.stringify({
      compilerOptions: {
        strict: true,
        target: "ES2022",
        module: "NodeNext",
        moduleResolution: "NodeNext",
        types: ["node"],
        skipLibCheck: false,
        outDir: "out",
      },
      include: ["examples"],
    }),
  );
  execFileSync(
    "npm",
    [
      "install",
      "--silent",
      "--no-audit",
      "--no-fund",
      join(work, tarball),
      "ws",
      "typescript@5.9.3",
      "@types/node@18",
    ],
    { cwd: work, stdio: "inherit" },
  );
  mkdirSync(join(work, "examples"));
  for (const block of blocks) {
    const extension = block.language === "ts" ? "ts" : "cjs";
    writeFileSync(join(work, "examples", `example-${block.number}.${extension}`), block.code);
  }
  const compile = spawnSync(join(work, "node_modules/.bin/tsc"), ["-p", "."], {
    cwd: work,
    encoding: "utf8",
  });
  if (compile.status !== 0) {
    console.error(scrub(compile.stdout + compile.stderr));
    console.error("The README examples do not type-check.");
    process.exit(1);
  }
  console.log(`${blocks.length} examples type-check under strict TypeScript.`);

  for (const block of blocks) {
    if (only !== null && block.number !== only) {
      continue;
    }
    const file =
      block.language === "ts"
        ? join(work, "out", `example-${block.number}.js`)
        : join(work, "examples", `example-${block.number}.cjs`);
    const run = spawnSync(process.execPath, [file], {
      cwd: work,
      encoding: "utf8",
      timeout: 120_000,
      env: { ...process.env, THERUNDOWN_API_KEY: key, MY_RUNDOWN_KEY: key },
    });
    const ok = run.status === 0;
    failed += ok ? 0 : 1;
    const output = scrub((run.stdout ?? "") + (run.stderr ?? "")).trimEnd();
    const lines = output === "" ? [] : output.split("\n");
    console.log(
      `\n--- example ${block.number} (${block.language}): ${ok ? "ok" : `FAILED (${run.status ?? run.signal})`}, ${lines.length} lines of output`,
    );
    for (const line of lines.slice(0, 12)) {
      console.log(`    ${line.slice(0, 160)}`);
    }
    if (lines.length > 12) {
      console.log(`    ... ${lines.length - 12} more lines`);
    }
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(failed === 0 ? "\nEvery README example ran." : `\n${failed} README examples failed.`);
process.exit(failed === 0 ? 0 : 1);
