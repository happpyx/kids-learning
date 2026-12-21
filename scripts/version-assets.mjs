// Run before publishing so a cached map script cannot start on a newer page.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
const base = new URL("../docs/", import.meta.url);
const file = new URL("index.html", base);
const html = readFileSync(file, "utf8");
const updated = html.replace(
  /((?:href|src)=")([\w./-]+\.(?:css|js))(?:\?v=[\w-]+)?"/g,
  (_, prefix, path) => {
    const hash = createHash("sha256")
      .update(readFileSync(new URL(path, base)))
      .digest("hex")
      .slice(0, 12);
    return prefix + path + "?v=" + hash + '"';
  },
);
if (updated !== html) writeFileSync(file, updated);
