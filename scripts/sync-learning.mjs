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
save(
  "shuffle",
  read("data").split("function chapter(")[0] + "module.exports=mixOptions;\n",
);
save("fortnight", read("fortnight"));
save("daily", read("daily"));
save("portrait", read("portrait"));
save("living", read("living"));
save("family", read("family"));
writeFileSync(
  new URL("../miniprogram/pages/parent/archive.js", import.meta.url),
  read("archive"),
);
save("recall", read("recall"));
save("english", read("english"));
save(
  "companion",
  read("chapters") +
    "\n" +
    read("catalog") +
    "\n" +
    read("editions") +
    "\n" +
    read("companion"),
);

// The animated avatar uses the same keyframes in both clients.
writeFileSync(
  new URL("../miniprogram/spirits.wxss", import.meta.url),
  readFileSync(new URL("../docs/spirits.css", import.meta.url)),
);
save("arithmetic", read("arithmetic"));
save("print-model", read("print-model"));
save("trail", read("trail"));

for (const name of [
  "times",
  "workshop",
  "pathways",
  "guides",
  "han-data",
  "han",
  "foundation",
  "revision",
])
  writeFileSync(
    new URL("../miniprogram/pages/shelf/" + name + ".js", import.meta.url),
    read(name),
  );
writeFileSync(
  new URL("../miniprogram/pages/shelf/shelf.wxss", import.meta.url),
  readFileSync(new URL("../docs/reader.css", import.meta.url), "utf8")
    .replaceAll(".reader-head button", ".reader-head .r-link")
    .replaceAll(".cue span", ".cue text")
    .replaceAll(".today-review span", ".today-review text")
    .replaceAll(".explain b", ".explain .r-bold"),
);
