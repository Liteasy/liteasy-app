import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { test } from "node:test";
import { checkScriptEntrypoints, packageScriptTargetViolations } from "./check-script-entrypoints.mjs";

function makeTempDesktop(t) {
  const root = mkdtempSync(join(tmpdir(), "liteasy-script-entrypoints-"));
  const repoRoot = join(root, "repo");
  const desktopRoot = join(repoRoot, "apps", "desktop");
  mkdirSync(join(desktopRoot, "scripts"), { recursive: true });
  writeFileSync(join(desktopRoot, "package.json"), JSON.stringify({ scripts: {} }));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  return { desktopRoot };
}

test("desktop package script targets and script imports resolve in this repository", () => {
  const desktopRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  assert.deepEqual(checkScriptEntrypoints(desktopRoot), []);
});

test("CRLF files, comments, string literals, Unicode paths and dynamic imports do not cause false positives", (t) => {
  const { desktopRoot } = makeTempDesktop(t);
  const scriptsDir = join(desktopRoot, "scripts");
  writeFileSync(join(scriptsDir, "task.mjs"), "export const task = 1;\n");
  writeFileSync(join(scriptsDir, "util-extra.ts"), "export const extra = 2;\n");
  writeFileSync(join(scriptsDir, "モデル-settings.mjs"), 'export const label = "model";\n');
  const featureLines = [
    '// import { hidden } from "../../../services/api/src/comment-only.mjs";',
    'const sample = \'import fake from "../../../services/api/src/string-literal.mjs"\';',
    'import { extra } from "./util-extra";',
    'import "./task.mjs";',
    'export { label } from "./モデル-settings.mjs";',
    'export const load = () => import("./task.mjs");',
    'export const required = require("./util-extra.ts");'
  ];
  writeFileSync(join(scriptsDir, "feature.ts"), featureLines.join("\r\n") + "\r\n");
  writeFileSync(join(desktopRoot, "package.json"), JSON.stringify({
    scripts: {
      "feature": "vite-node scripts/feature.ts --flag",
      "compound": "npm run feature && node scripts/task.mjs",
      "flag-value": "vitest run --outputFile=scripts/not-written.mjs scripts/task.mjs"
    }
  }));

  assert.deepEqual(checkScriptEntrypoints(desktopRoot), []);
});

test("unresolved imports, repo escapes, and orphaned npm script entries are all reported", (t) => {
  const { desktopRoot } = makeTempDesktop(t);
  const scriptsDir = join(desktopRoot, "scripts");
  writeFileSync(join(scriptsDir, "broken.mjs"), [
    'import "../../../services/api/src/private-gateway.mjs";',
    'export { outside } from "../../../../outside-repo.mjs";'
  ].join("\n") + "\n");
  writeFileSync(join(desktopRoot, "package.json"), JSON.stringify({
    scripts: { "orphan": "vite-node scripts/deleted-by-editor.ts" }
  }));

  const violations = checkScriptEntrypoints(desktopRoot);
  assert.equal(violations.length, 3, violations.join("\n"));
  assert.ok(violations.some((line) => line.includes("unresolved relative import") && line.includes("private-gateway.mjs")));
  assert.ok(violations.some((line) => line.includes("escapes repository root") && line.includes("outside-repo.mjs")));
  assert.ok(violations.some((line) => line.includes('script "orphan" references missing file')));
});

test("packageScriptTargetViolations ignores non-script tokens and empty script maps", () => {
  assert.deepEqual(packageScriptTargetViolations(undefined, "/nonexistent"), []);
  assert.deepEqual(packageScriptTargetViolations({ "build": "tsc && vite build --mode production" }, "/nonexistent"), []);
});
