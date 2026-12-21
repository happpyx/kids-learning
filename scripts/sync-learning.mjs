import { readFileSync, writeFileSync } from "node:fs";
const read = (name) =>
  readFileSync(new URL("../docs/" + name + ".js", import.meta.url), "utf8");
const save = (name, body) =>
  writeFileSync(
    new URL("../miniprogram/utils/" + name + ".js", import.meta.url),
    body,
  );
save(
  "learning",
  read("data") +
    "\n" +
    read("actions") +
    "\nmodule.exports = { S, SUBJECTS, LETTERS, handle };\n",
);
save("daily", read("daily"));
save("family", read("family"));
save("eba", read("eba"));
save("english", read("english"));
save(
  "companion",
  read("chapters") + "\n" + read("catalog") + "\n" + read("companion"),
);
