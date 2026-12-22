// Offsets after the first whole-lesson attempt. A late review starts its
// next interval on the day it actually happened.
const Recall = (() => {
  const offsets = [0, 1, 2, 4, 7, 15, 30];
  function create(C, D, p, subject, day) {
    const level = D.level(p, day);
    const key = [
      "recall-v1",
      p,
      level,
      subject,
      C.usesEdition(p, subject, day) ? "26" : "classic",
    ].join("-");
    const entries = () => C.read(key, {});
    const due = (x) => !!x?.next && x.next <= day;
    function mark(x) {
      if (!x) return "新课";
      if (x.last === day) return "今日已练";
      if (due(x)) return x.errors ? "错词复听" : "到期复听";
      return x.next ? "间隔复习" : "已巩固";
    }
    function summary(id) {
      const all = entries(),
        x = all[id];
      const waiting = Object.values(all).filter(due).length;
      const text = x?.last === day ? "今日已练" : mark(x);
      return {
        waiting,
        text:
          text +
          (x?.next ? " · " + (due(x) ? "应复听 " : "下次 ") + x.next : "") +
          (x?.errors ? " · 上次错 " + x.errors + " 词" : "") +
          "　待复听 " +
          waiting +
          " 课",
      };
    }
    function suggest(ids, preferred) {
      const all = entries();
      const waiting = ids
        .filter((i) => due(all[i]))
        .sort(
          (a, b) =>
            all[a].next.localeCompare(all[b].next) ||
            all[b].errors - all[a].errors,
        );
      if (waiting.length) return waiting[0];
      const start = Math.max(0, ids.indexOf(preferred));
      const ordered = ids.slice(start).concat(ids.slice(0, start));
      return ordered.find((i) => !all[i]) ?? ordered[0];
    }
    function complete(id, errors) {
      const all = entries(),
        prev = all[id];
      if (prev?.last === day) return;
      let stage = 0;
      if (prev && !errors) {
        if (!due(prev)) {
          all[id] = { ...prev, last: day };
          if (!C.save(key, all)) throw Error("复听安排保存失败，请检查空间");
          return;
        }
        stage = prev.stage + 1;
      }
      const next =
        stage + 1 < offsets.length
          ? D.shift(day, offsets[stage + 1] - offsets[stage])
          : "";
      all[id] = { last: day, stage, next, errors };
      if (!C.save(key, all)) throw Error("复听安排保存失败，请检查空间");
    }
    function labels(ids) {
      const all = entries();
      return ids.map((i) => mark(all[i]));
    }
    function status() {
      const list = Object.values(entries());
      const waiting = list.filter(due).length;
      return list.some((x) => x.last === day)
        ? waiting
          ? "已练 · 另有 " + waiting + " 课到期"
          : "今日已练"
        : waiting
          ? waiting + " 课到期"
          : "整课听写";
    }
    return { summary, suggest, complete, labels, status };
  }
  function active(C, D, p) {
    const v = (
      typeof module === "undefined" ? Fortnight : require("./fortnight")
    ).plan(C, D, p);
    return !v.upcoming && !v.ended ? v.day : 0;
  }
  return {
    create,
    active,
    rule: "复听日 · 学后 " + offsets.slice(1).join("、") + " 天，有错次日再听",
  };
})();
if (typeof module !== "undefined") module.exports = Recall;
