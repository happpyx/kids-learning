const F = require("../../utils/family");
const Companion = require("../../utils/companion");
const Daily = require("../../utils/daily");
const key = "daily-records-v1";
const fs = wx.getFileSystemManager();
const warn = (msg) => wx.showToast({ title: msg, icon: "none" });
Page({
  data: { busy: false, photo: "", task: null },
  onLoad() {
    this.getOpenerEventChannel().on(
      "start",
      ({ profile, day, id, preset, previous }) => {
        this.setData({
          profile,
          day,
          buddy: Companion.look(profile),
          rows: Daily.choices(profile, day),
        });
        this.edit(id, preset, previous);
        wx.setNavigationBarTitle({ title: this.data.task.name });
      },
    );
  },
  edit(id, preset, previous = null) {
    const task = Daily.tasks.find((t) => t.id === id) ||
      this.data.rows.find((t) => t.id === id) || {
        id,
        name: "家长任务",
        options: [],
      };
    const extra = F.kind(id) === "extra";
    this.previous = previous;
    const work =
      id === "homework"
        ? Daily.schoolwork(
            this.data.profile,
            previous?.day || this.data.day,
            wx.getStorageSync(key) || [],
            previous,
          )
        : null;
    this.setData({
      task: { ...task, extra },
      work,
      subject: work?.subject || "",
      suffix: work?.suffix || "",
      body: previous?.body || "",
      source: previous?.source || "",
      note: previous?.note || "",
      review:
        id === "study" ||
        !!previous ||
        F.plan(this.data.profile, Daily.date()).review.includes(F.kind(id)),
      title:
        previous?.title ||
        (extra
          ? task.name
          : id === "system"
            ? Daily.mission(this.data.day)
            : preset || task.options[0] || ""),
      photo: previous?.photo || "",
      minutes: previous?.minutes || "",
      finished: !!preset,
    });
  },
  close() {
    if (!this.data.busy) {
      wx.navigateBack();
    }
  },
  type(e) {
    this.setData({ [e.currentTarget.dataset.field]: e.detail.value });
  },
  choose(e) {
    this.setData({
      [this.data.work ? "subject" : "title"]: e.currentTarget.dataset.value,
    });
  },
  pick(e) {
    wx.chooseMedia({
      count: 1,
      mediaType: ["image"],
      sourceType: e?.currentTarget.dataset.source
        ? [e.currentTarget.dataset.source]
        : ["camera", "album"],
      sizeType: ["compressed"],
      success: (res) => this.setData({ photo: res.tempFiles[0].tempFilePath }),
      fail: (err) => {
        if (!err.errMsg.includes("cancel"))
          warn("无法选择照片，请检查相机和相册权限");
      },
    });
  },
  save() {
    const { profile, day, task, title, minutes, photo, busy } = this.data;
    if (busy) return;
    let entry;
    try {
      entry = Daily.record(
        profile,
        this.previous?.day || day,
        task.id,
        this.data.work
          ? [this.data.subject, this.data.suffix.trim()]
              .filter(Boolean)
              .join(" ")
          : title,
        minutes,
        photo,
        this.data.body,
        this.data.source,
        this.previous,
      );
      if (task.id === "study") entry = Daily.manual(entry);
    } catch (e) {
      return warn(e.message);
    }
    this.setData({ busy: true });
    const commit = (path) => {
      try {
        const records = wx.getStorageSync(key) || [];
        if (
          this.previous &&
          !records.some((r) => r.id === entry.id && r.status === "returned")
        )
          throw Error("记录已变更");
        wx.setStorageSync(key, [
          { ...entry, photo: path },
          ...records.filter((r) => r.id !== entry.id),
        ]);
      } catch {
        if (path && path !== this.previous?.photo)
          fs.unlink({ filePath: path });
        this.setData({ busy: false });
        warn("保存失败，请检查本机空间");
        return;
      }
      this.setData({ busy: false });
      if (this.previous?.photo && path !== this.previous.photo)
        fs.unlink({ filePath: this.previous.photo });
      this.close();
      wx.showToast({ title: entry.status ? "等待家长审核" : "打卡成功" });
    };
    if (!photo || photo === this.previous?.photo) return commit(photo);
    fs.saveFile({
      tempFilePath: photo,
      success: (res) => commit(res.savedFilePath),
      fail: () => {
        this.setData({ busy: false });
        warn("照片保存失败，请检查本机空间");
      },
    });
  },
  preview(e) {
    wx.previewImage({ urls: [e.currentTarget.dataset.path] });
  },
  clearPhoto() {
    this.setData({ photo: "" });
  },
});
