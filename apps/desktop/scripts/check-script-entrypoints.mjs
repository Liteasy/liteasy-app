import ts from "typescript";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_FILE = /\.(?:[cm]?[jt]sx?)$/;
const RESOLVE_EXTENSIONS = [".ts", ".tsx", ".mts", ".cts", ".mjs", ".cjs", ".js", ".jsx", ".json"];

function scriptKind(fileName) {
  if (fileName.endsWith(".tsx")) return ts.ScriptKind.TSX;
  if (/\.[cm]?ts$/.test(fileName)) return ts.ScriptKind.TS;
  if (fileName.endsWith(".jsx")) return ts.ScriptKind.JSX;
  return ts.ScriptKind.JS;
}

/** Collect module specifiers from syntax nodes so comments and string-literal sample code never match. */
export function scriptModuleSpecifiers(source, fileName) {
  const ast = ts.createSourceFile(fileName, source, ts.ScriptTarget.Latest, true, scriptKind(fileName));
  const specifiers = [];
  const visit = (node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      specifiers.push({ text: node.moduleSpecifier.text, line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1 });
    } else if (ts.isCallExpression(node) && node.arguments.length === 1 && ts.isStringLiteral(node.arguments[0])) {
      const callee = node.expression;
      if (callee.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(callee) && callee.text === "require")) {
        specifiers.push({ text: node.arguments[0].text, line: ast.getLineAndCharacterOfPosition(node.getStart(ast)).line + 1 });
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(ast);
  return specifiers;
}

function isFile(path) {
  return existsSync(path) && statSync(path).isFile();
}

export function resolveScriptFile(basePath) {
  const clean = basePath.split("?")[0];
  if (isFile(clean)) return clean;
  for (const extension of RESOLVE_EXTENSIONS) {
    if (isFile(clean + extension)) return clean + extension;
  }
  for (const extension of RESOLVE_EXTENSIONS) {
    const indexFile = join(clean, `index${extension}`);
    if (isFile(indexFile)) return indexFile;
  }
  return null;
}

export function packageScriptTargetViolations(scripts, desktopRoot) {
  const violations = [];
  for (const [name, command] of Object.entries(scripts ?? {})) {
    if (typeof command !== "string") continue;
    for (const token of command.split(/\s+/)) {
      if (!SCRIPT_FILE.test(token) || token.startsWith("-") || token.includes("=")) continue;
      if (!resolveScriptFile(resolve(desktopRoot, token))) {
        violations.push(`package.json script "${name}" references missing file: ${token}`);
      }
    }
  }
  return violations;
}

export function checkScriptEntrypoints(desktopRoot) {
  const repoRoot = resolve(desktopRoot, "../..");
  const scriptsDir = join(desktopRoot, "scripts");
  const violations = [];
  for (const entry of readdirSync(scriptsDir, { withFileTypes: true })) {
    if (!entry.isFile() || !SCRIPT_FILE.test(entry.name)) continue;
    const file = join(scriptsDir, entry.name);
    for (const spec of scriptModuleSpecifiers(readFileSync(file, "utf8"), file)) {
      if (!spec.text.startsWith("./") && !spec.text.startsWith("../")) continue;
      const target = resolve(dirname(file), spec.text);
      const fromRepo = relative(repoRoot, target);
      if (fromRepo.startsWith("..") || isAbsolute(fromRepo)) {
        violations.push(`${entry.name}:${spec.line} relative import escapes repository root: ${spec.text}`);
      } else if (!resolveScriptFile(target)) {
        violations.push(`${entry.name}:${spec.line} unresolved relative import: ${spec.text}`);
      }
    }
  }
  const pkg = JSON.parse(readFileSync(join(desktopRoot, "package.json"), "utf8"));
  violations.push(...packageScriptTargetViolations(pkg.scripts, desktopRoot));
  return violations;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const desktopRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
  const violations = checkScriptEntrypoints(desktopRoot);
  if (violations.length) {
    process.stderr.write(violations.join("\n") + "\n");
    process.exitCode = 1;
  } else {
    process.stdout.write("Desktop script entrypoints and relative imports: all targets resolve.\n");
  }
}
