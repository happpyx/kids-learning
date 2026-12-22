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
save("daily", read("daily"));
save("portrait",read("portrait"));
save("living", read("living"));
save("family", read("family"));
save("archive", read("archive"));
save("english", read("english"));
save(
  "companion",
  read("chapters") + "\n" + read("catalog") + "\n" + read("companion"),
);

// The animated avatar uses the same keyframes in both clients.
writeFileSync(
  new URL("../miniprogram/spirits.wxss", import.meta.url),
  readFileSync(new URL("../docs/spirits.css", import.meta.url)),
);
save("arithmetic", read("arithmetic"));
save("print-model", read("print-model"));
save("trail",read("trail"));
