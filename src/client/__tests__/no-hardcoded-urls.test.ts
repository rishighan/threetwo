import * as fs from "fs";
import * as path from "path";

const root = path.resolve(__dirname, "..");
const skipDirs = new Set(["__tests__", "stories"]);

const walk = (dir: string): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    if (d.isDirectory()) return skipDirs.has(d.name) ? [] : walk(p);
    if (p === path.join(root, "constants", "endpoints.ts")) return [];
    return /\.(tsx?|jsx?)$/.test(d.name) ? [p] : [];
  });

it("has no hard-coded http://localhost:<port> URLs in src/client", () => {
  const offenders = walk(root).filter((f) =>
    /https?:\/\/localhost:\d+/.test(fs.readFileSync(f, "utf8")),
  );
  expect(offenders).toEqual([]);
});
