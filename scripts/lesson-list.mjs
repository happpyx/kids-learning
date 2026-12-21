// Output only curated lesson data. Used for video production and validation.
import { readFileSync } from "node:fs";
import vm from "node:vm";
const source = ["chapters", "catalog"]
  .map((n) =>
    readFileSync(new URL("../docs/" + n + ".js", import.meta.url), "utf8"),
  )
  .join("\n");
console.log(vm.runInNewContext(source + "\nJSON.stringify(Chapters)"));
