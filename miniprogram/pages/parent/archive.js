// SHB1 | 16-byte salt | 12-byte nonce | AES-256-GCM ciphertext and tag.
// Only application-specific keys are portable. The destination retains its PIN.
const Archive = (() => {
  const ids = ["preschool", "grade3", "grade5"];
  const keys = ids.flatMap((p) =>
    ["pet-", "adopted-v1-", "errors-v1-"].map((k) => k + p),
  );
  const family = "family-plan-v1";
  const magic = [83, 72, 66, 49];
  const mini =
    typeof wx !== "undefined" && typeof module !== "undefined"
      ? require("./protect")
      : null;
  const limit = 100 * 1024 * 1024;
  function check(test) {
    if (!test) throw Error("备份格式不正确或数据不完整");
  }
  function validate(a) {
    check(
      a?.version === 1 && Array.isArray(a.rows) && a.plans && a.preferences,
    );
    const idset = new Set();
    for (const r of a.rows) {
      check(
        ids.includes(r.profile) &&
          typeof r.id === "string" &&
          !idset.has(r.id) &&
          /^\d{4}-\d\d-\d\d$/.test(r.day) &&
          typeof r.title === "string" &&
          typeof r.type === "string" &&
          /^[a-z0-9-]+$/.test(r.type),
      );
      idset.add(r.id);
      check(
        !r.photo ||
          /^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/]+=*$/.test(r.photo),
      );
      check(!r.time || /^\d\d:\d\d$/.test(r.time));
      check(!r.minutes || Number.isInteger(r.minutes));
      check(!r.score || /^\d+\/\d+$/.test(r.score));
      check(
        !r.status || ["pending", "returned", "approved"].includes(r.status),
      );
    }
    for (const [p, plans] of Object.entries(a.plans)) {
      check(ids.includes(p) && Array.isArray(plans));
      for (const x of plans) {
        check(
          /^\d{4}-\d\d-\d\d$/.test(x.start) &&
            typeof x.name === "string" &&
            Number.isInteger(x.goal) &&
            x.goal >= 1 &&
            x.goal <= 10 &&
            Array.isArray(x.review) &&
            Array.isArray(x.hidden) &&
            Array.isArray(x.extra),
        );
        check(
          x.extra.every(
            (t) =>
              /^extra-[\d-]+$/.test(t.id) &&
              typeof t.name === "string" &&
              Array.isArray(t.options) &&
              !t.options.length,
          ),
        );
        check(
          (x.grade === undefined ||
            (Number.isInteger(x.grade) && x.grade >= 0 && x.grade <= 6)) &&
            (!x.level || ids.includes(x.level)),
        );
        check(
          !x.homework ||
            (Array.isArray(x.homework) &&
              x.homework.every((t) =>
                ["语文", "数学", "英语", "其他作业"].includes(t),
              )),
        );
      }
    }
    for (const [k, v] of Object.entries(a.preferences)) {
      check(keys.includes(k) && typeof v === "string");
      const value = JSON.parse(v);
      if (k.startsWith("errors-"))
        check(
          Array.isArray(value) &&
            value.every(
              (q) =>
                typeof q.stem === "string" &&
                Array.isArray(q.options) &&
                Number.isInteger(q.answer) &&
                Number.isInteger(q.times) &&
                (!q.next || /^\d{4}-\d\d-\d\d$/.test(q.next)) &&
                /^\d{4}-\d\d-\d\d$/.test(q.day) &&
                (!q.stage || Number.isInteger(q.stage)),
            ),
        );
      else check(typeof value === "string");
    }
    return a;
  }
  function snapshot(rows, get) {
    const { plans } = JSON.parse(get(family) || '{"plans":{}}');
    const preferences = {};
    for (const k of keys) if (get(k)) preferences[k] = get(k);
    return validate({
      version: 1,
      created: new Date().toISOString(),
      rows,
      plans,
      preferences,
    });
  }
  function install(a, get, set, remove) {
    const current = JSON.parse(get(family) || '{"plans":{}}');
    if (keys.some((k) => get(k)) || Object.keys(current.plans).length)
      throw Error("这台设备已有家庭档案，请在空白设备上恢复");
    const undo = () => {
      for (const k of Object.keys(a.preferences)) remove(k);
      set(family, JSON.stringify(current));
    };
    try {
      set(family, JSON.stringify({ ...current, plans: a.plans }));
      for (const k of keys) if (a.preferences[k]) set(k, a.preferences[k]);
    } catch (err) {
      undo();
      throw err;
    }
    return undo;
  }
  async function protect(password, header, content, operation) {
    const salt = header.slice(4, 20),
      iv = header.slice(20),
      raw = new TextEncoder().encode(password);
    if (mini) return mini.protect(raw, salt, iv, content, operation);
    const api = globalThis.crypto.subtle;
    const material = await api.importKey("raw", raw, "PBKDF2", false, [
      "deriveKey",
    ]);
    const key = await api.deriveKey(
      { name: "PBKDF2", salt, iterations: 600000, hash: "SHA-256" },
      material,
      { name: "AES-GCM", length: 256 },
      false,
      [operation],
    );
    return new Uint8Array(
      await api[operation]({ name: "AES-GCM", iv }, key, content),
    );
  }
  async function seal(a, password) {
    if (password.length < 10) throw Error("请设置至少 10 位的独立备份密码");
    const bytes = new TextEncoder().encode(JSON.stringify(validate(a)));
    if (bytes.length + 48 > limit) throw Error("备份超过 100 MB，未生成文件");
    const header = new Uint8Array(32);
    header.set(magic);
    const random = mini
      ? await new Promise((resolve, reject) =>
          wx.getRandomValues({
            length: 28,
            success: (r) => resolve(new Uint8Array(r.randomValues)),
            fail: reject,
          }),
        )
      : globalThis.crypto.getRandomValues(new Uint8Array(28));
    check(random.length === 28);
    header.set(random, 4);
    const encrypted = await protect(password, header, bytes, "encrypt");
    const result = new Uint8Array(header.length + encrypted.length);
    result.set(header);
    result.set(encrypted, header.length);
    return result;
  }
  async function open(file, password) {
    const data = new Uint8Array(file);
    check(
      data.length > 48 &&
        data.length <= limit &&
        magic.every((v, i) => data[i] === v),
    );
    let plain;
    try {
      plain = await protect(
        password,
        data.subarray(0, 32),
        data.subarray(32),
        "decrypt",
      );
    } catch {
      throw Error("密码不正确或文件损坏，未恢复");
    }
    return validate(JSON.parse(new TextDecoder().decode(plain)));
  }
  return { snapshot, install, seal, open, limit };
})();
if (typeof module !== "undefined") module.exports = Archive;
