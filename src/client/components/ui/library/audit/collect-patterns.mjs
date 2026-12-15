#!/usr/bin/env node
/**
 * UI pattern audit collector.
 *
 * Usage (from the repo root):
 *   node src/client/components/ui/library/audit/collect-patterns.mjs
 *
 * Scans every app .ts/.tsx file under src/client (tests, stories, generated code and the library
 * itself excluded), classifies every class string by role, and writes patterns.generated.json next
 * to this file. Deterministic: output depends only on the file contents and the git commit.
 * Needs Node >= 22.18 (runs the TypeScript logic file directly via type stripping); no extra deps.
 */
import { execFileSync } from "node:child_process";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { collectPatterns, shouldScan } from "./patterns-lib.ts";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = execFileSync("git", ["rev-parse", "--show-toplevel"], { cwd: here, encoding: "utf8" }).trim();
const srcRoot = join(repoRoot, "src", "client");

/** Recursively list files, sorted, as repo-relative POSIX paths. */
function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else out.push(relative(repoRoot, full).split(sep).join("/"));
  }
  return out;
}

const commit = execFileSync("git", ["rev-parse", "--short", "HEAD"], { cwd: repoRoot, encoding: "utf8" }).trim();
// Dirty = uncommitted changes in any file the audit scans (so the commit hash alone would not reproduce the JSON).
const status = execFileSync("git", ["status", "--porcelain", "--untracked-files=all", "--", "src/client"], {
  cwd: repoRoot,
  encoding: "utf8",
})
  .split("\n")
  .map((line) => line.slice(3).split(" -> ").pop())
  .filter((path) => path && shouldScan(path))
  .join("\n");

/**
 * Ask Tailwind (same entry stylesheet + config as the app: src/app.css) whether a class token produces CSS.
 * Uses @tailwindcss/node, already installed with @tailwindcss/vite. Plain classes defined in app.css count too.
 */
async function tailwindChecker() {
  const { __unstable__loadDesignSystem } = await import("@tailwindcss/node");
  const cssPath = join(repoRoot, "src", "app.css");
  const css = readFileSync(cssPath, "utf8");
  // Marker classes that never emit CSS on their own but are needed by peer-*/group-* variants.
  const appClasses = new Set(["peer", "group", ...[...css.matchAll(/^\s*\.([A-Za-z][\w-]*)/gm)].map((m) => m[1])]);
  // Silence the iconify plugin's "Cannot find … Bad icon name?" lines; they are reported via dead tokens instead.
  const log = console.log;
  console.log = () => {};
  const ds = await __unstable__loadDesignSystem(css, { base: dirname(cssPath) });
  const cache = new Map();
  const generates = (token) => {
    if (appClasses.has(token)) return true;
    if (!cache.has(token)) cache.set(token, ds.candidatesToCss([token])[0] != null);
    return cache.get(token);
  };
  return { generates, restore: () => (console.log = log) };
}

const files = walk(srcRoot).map((path) => ({ path, text: readFileSync(join(repoRoot, path), "utf8") }));
const checker = await tailwindChecker();
let result;
try {
  result = collectPatterns({ commit, dirty: status.length > 0, files, generates: checker.generates });
} finally {
  checker.restore();
}

const outPath = join(here, "patterns.generated.json");
writeFileSync(outPath, JSON.stringify(result, null, 1) + "\n");

const roleLine = Object.values(result.roles)
  .map((r) => `${r.role}=${r.total}/${r.distinct}`)
  .join(" ");
console.log(
  `scanned ${result.snapshot.filesScanned} files at ${commit}${status ? " (dirty)" : ""}: ` +
    `${result.snapshot.totalSites} sites\n${roleLine}\nwrote ${relative(repoRoot, outPath)}`,
);
