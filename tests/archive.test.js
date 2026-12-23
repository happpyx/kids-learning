const test = require("node:test"),
  assert = require("node:assert/strict");
const A = require("../docs/archive");
const store = new Map();
global.wx = {
  getStorageSync: (k) => store.get(k),
  setStorageSync: (k, v) => store.set(k, v),
  getRandomValues: ({ length, success }) =>
    success({
      randomValues: crypto.getRandomValues(new Uint8Array(length)).buffer,
    }),
};
const M = require("../miniprogram/pages/parent/archive");
const D = require("../miniprogram/utils/daily"),
  F = require("../miniprogram/utils/family"),
  C = require("../miniprogram/utils/companion"),
  E = require("../miniprogram/utils/english");
const p = "grade3",
  day = D.date(),
  password = "only-test-密码-123",
  get = (k) => store.get(k);
F.unlock("654321", "654321");
test("切换年级保留本人灵宠、积分、历史年级，学习进度和同年级的另一人隔离", () => {
  const yesterday = D.shift(day, -1);
  const before = F.decide(D.record(p, day, "house", "打扫", 0, ""), true, "");
  C.choose(p, "dragon");
  F.configure(p, day, {
    grade: 5,
    goal: 2,
    schedule: 0,
    hidden: [],
    review: [],
    name: "晨晨",
    text: "",
  });
  assert.equal(D.label(p), "晨晨");
  assert.equal(D.level(p, yesterday), "grade3");
  assert.equal(D.level(p), "grade5");
  assert.ok(D.course(p, "math5"));
  assert.ok(!D.course(p, "math"));
  assert.equal(C.pet(p).id, "dragon");
  assert.ok(!C.bound("grade5"));
  assert.equal(D.wallet([before], p).balance, 10);
  assert.equal(D.wallet([before], "grade5").balance, 0);
  assert.equal(C.list(p, "books", "上册", "英语")[0].profile, "grade5");
  assert.equal(E.lesson(p, day, "read", () => {}, {}).s.topic.words.length, 6);
});
test("两端加密备份互通，密码错误或文件损坏不恢复，不包含原家长码，不允许覆盖", async () => {
  assert.ok(C.accompany(p, "dragon", "rabbit", true));
  assert.ok(C.accompany(p, "rabbit", "dragon", false));
  const photo = "data:image/jpeg;base64,/9j/AA==";
  const snapshot = A.snapshot(
    [D.record(p, day, "homework", "英语", 0, photo)],
    get,
  );
  assert.ok(!JSON.stringify(snapshot).includes(F.read().pin));
  const bytes = await A.seal(snapshot, password);
  assert.ok(!Buffer.from(bytes).includes(Buffer.from("晨晨")));
  assert.deepEqual(await M.open(bytes, password), snapshot);
  const mini = await M.seal(snapshot, password);
  assert.deepEqual(await A.open(mini, password), snapshot);
  await assert.rejects(A.open(bytes, "1234567890"));
  bytes[44] ^= 1;
  await assert.rejects(A.open(bytes, password));
  assert.throws(
    () => A.install(snapshot, get, wx.setStorageSync, () => {}),
    /已有/,
  );
  store.clear();
  F.unlock("123456", "123456");
  const undo = A.install(snapshot, get, wx.setStorageSync, (k) =>
    store.delete(k),
  );
  assert.equal(D.label(p), "晨晨");
  F.verify("123456");
  assert.equal(C.pet(p).id, "dragon");
  assert.deepEqual(
    C.pack(p).map((b) => b.id),
    ["dragon", "rabbit"],
  );
  undo();
  assert.equal(F.read().plans[p], undefined);
});
test("微信端文件转移模拟，打卡照片随备份恢复且不替换本机家长码", async () => {
  const files = new Map([["image.jpg", "/9j/AA=="]]);
  wx.env = { USER_DATA_PATH: "app" };
  wx.getFileSystemManager = () => ({
    readFileSync: (k) => files.get(k),
    writeFileSync: (k, v) => files.set(k, v),
    unlink: ({ filePath }) => files.delete(filePath),
  });
  wx.navigateTo = (opts) => opts.events.answer({ confirm: true });
  wx.removeStorageSync = (k) => store.delete(k);
  const T = require("../miniprogram/pages/parent/transfer");
  const key = "daily-records-v1";
  store.set(key, [D.record("grade5", day, "homework", "语文", 0, "image.jpg")]);
  const file = await T.exportFile(password, password);
  const binary = files.get(file.filePath);
  const a = await A.open(binary, password);
  assert.equal(a.rows[0].photo, "data:image/jpeg;base64,/9j/AA==");
  store.clear();
  F.unlock("987654", "987654");
  assert.ok(
    await T.importFile(password, {
      size: binary.byteLength,
      path: file.filePath,
    }),
  );
  F.verify("987654");
  assert.equal(files.get(get(key)[0].photo), "/9j/AA==");
});
