const A = require("./archive");
const key = "daily-records-v1";
const get = (k) => wx.getStorageSync(k);
const put = (k, v) => wx.setStorageSync(k, v);
function call(name, options) {
  return new Promise((resolve, reject) =>
    wx[name]({ ...options, success: resolve, fail: reject }),
  );
}
async function exportFile(pass, repeat) {
  if (!pass || pass !== repeat) throw Error("两次备份密码需相同");
  const fs = wx.getFileSystemManager();
  const rows = (get(key) || []).map((r) => {
    if (!r.photo) return r;
    const raw = fs.readFileSync(r.photo, "base64");
    const type = raw.startsWith("/9j/")
      ? "jpeg"
      : raw.startsWith("iVBOR")
        ? "png"
        : raw.startsWith("UklG")
          ? "webp"
          : "";
    if (!type) throw Error("包含不支持的图片格式，请保留原始照片");
    return { ...r, photo: "data:image/" + type + ";base64," + raw };
  });
  const bytes = await A.seal(A.snapshot(rows, get), pass);
  const fileName = "shanhai-" + Date.now() + ".shb";
  const filePath = wx.env.USER_DATA_PATH + "/" + fileName;
  fs.writeFileSync(filePath, bytes.buffer);
  return { fileName, filePath };
}
async function importFile(pass, selected) {
  const fs = wx.getFileSystemManager();
  if (!selected || selected.size > A.limit)
    throw Error("请选择 100 MB 以内的备份文件");
  const a = await A.open(fs.readFileSync(selected.path), pass);
  const answer = await call("showModal", {
    title: "确认恢复家庭档案？",
    content: "备份包含 " + a.rows.length + " 条记录，将保留本机家长码。",
  });
  if (!answer.confirm) return false;
  if ((get(key) || []).length) throw Error("已有记录，请在空白设备恢复");
  const saved = [];
  let undo;
  try {
    const rows = a.rows.map((r, i) => {
      if (!r.photo) return r;
      const [header, base64] = r.photo.split(",");
      const ext = header.split("/")[1].split(";")[0];
      const photo =
        wx.env.USER_DATA_PATH + "/restore-" + Date.now() + "-" + i + "." + ext;
      fs.writeFileSync(photo, base64, "base64");
      saved.push(photo);
      return { ...r, photo };
    });
    undo = A.install(a, get, put, (k) => wx.removeStorageSync(k));
    put(key, rows);
    return true;
  } catch (err) {
    saved.forEach((filePath) => fs.unlink({ filePath, fail() {} }));
    if (undo) undo();
    throw err;
  }
}
module.exports = { exportFile, importFile };
