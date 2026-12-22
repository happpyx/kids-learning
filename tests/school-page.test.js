const test = require("node:test"),
  assert = require("node:assert/strict");
test("微信作业多选、连拍和重拍，保存中断清理文件，重试只写一次", () => {
  let page,
    fail = true,
    closed = false,
    seq = 0;
  const saved = new Set(),
    writes = [];
  global.Page = (p) =>
    (page = {
      ...p,
      setData(data) {
        Object.assign(this.data, data);
      },
    });
  global.wx = {
    getFileSystemManager: () => ({
      saveFile({ tempFilePath, success, fail: reject }) {
        if (fail && saved.size === 1) return reject();
        const savedFilePath = "stored/" + tempFilePath;
        saved.add(savedFilePath);
        success({ savedFilePath });
      },
      unlink: ({ filePath }) => saved.delete(filePath),
    }),
    showToast() {},
    navigateBack() {
      closed = true;
    },
    getStorageSync() {},
    setStorageSync(k, rows) {
      if (k === "daily-records-v1") writes.push(rows);
    },
    chooseMedia(o) {
      assert.ok(o.count > 1);
      o.success({
        tempFiles: ["A", "B", "C"].map((tempFilePath) => ({ tempFilePath })),
      });
    },
    createCameraContext: () => ({
      takePhoto(o) {
        o.success({ tempImagePath: "photo" + ++seq });
        o.complete();
      },
    }),
  };
  const D = require("../miniprogram/utils/daily");
  require("../miniprogram/pages/entry/entry");
  page.setData({ profile: "grade3", day: D.date() });
  page.edit("homework");
  const e = (dataset) => ({ currentTarget: { dataset } });
  page.pick(e({ source: "album" }));
  page.removePage(e({ group: 0, index: 1 }));
  page.openCamera(e({ group: 0, index: 0 }));
  page.capture();
  page.selectSubject(e({ index: 1 }));
  page.openCamera(e({}));
  page.capture();
  page.capture();
  page.stopCamera();
  assert.equal(page.data.photoCount, 4);
  page.save();
  assert.equal(writes.length, 0);
  assert.equal(saved.size, 0);
  assert.equal(closed, false);
  assert.equal(page.data.photoCount, 4);
  fail = false;
  page.save();
  assert.equal(closed, true);
  assert.equal(writes.length, 1);
  assert.deepEqual(
    writes[0].map((r) => r.photo),
    ["stored/photo1", "stored/C", "stored/photo2", "stored/photo3"],
  );
});
