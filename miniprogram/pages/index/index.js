const Daily = require("../../utils/daily");
const key = "daily-records-v1";
const fs = wx.getFileSystemManager();
const warn = (msg) => wx.showToast({ title: msg, icon: "none" });
Page({
  data: {
    ...Daily.summary(Daily.date(), "preschool", []),
    task: null,
    photo: "",
    title: "",
    minutes: "",
    busy: false,
  },
  onLoad() {
    const child = wx.getStorageSync("daily-child");
    if (Object.keys(Daily.profiles).includes(child))
      this.setData({ profile: child });
    this.last = Daily.date();
  },
  onShow() {
    const app = getApp();
    this.refresh();
    if (app.finishStudy) {
      app.finishStudy = false;
      this.edit("study", "分龄练习");
    }
    this.timer = setInterval(() => {
      if (this.last !== Daily.date()) this.refresh();
    }, 10000);
  },
  onHide() {
    clearInterval(this.timer);
  },
  onUnload() {
    clearInterval(this.timer);
  },
  refresh() {
    const { profile, day, task } = this.data;
    const today = Daily.date();
    const selected = !task && day === this.last ? today : day;
    this.last = today;
    try {
      const records = (wx.getStorageSync(key) || []).filter(
        (r) => r.profile === profile && r.day === selected,
      );
      this.setData({
        ...Daily.summary(selected, profile, records),
        maxDay: today,
      });
    } catch {
      warn("本机记录读取失败");
    }
  },
  child(e) {
    const profile = e.currentTarget.dataset.id;
    this.setData({ profile });
    this.refresh();
    wx.setStorage({ key: "daily-child", data: profile });
  },
  date(e) {
    this.setData({ day: e.detail.value || Daily.date() });
    this.refresh();
  },
  today() {
    this.setData({ day: Daily.date() });
    this.refresh();
  },
  open(e) {
    if (this.data.day !== Daily.date()) return;
    this.edit(e.currentTarget.dataset.id);
  },
  edit(id, preset) {
    const task = Daily.tasks.find((t) => t.id === id);
    this.setData({
      task,
      title: preset || task.options[0],
      photo: "",
      minutes: "",
      finished: !!preset,
    });
  },
  close() {
    if (!this.data.busy) {
      this.setData({ task: null, photo: "" });
      this.today();
    }
  },
  type(e) {
    this.setData({ [e.currentTarget.dataset.field]: e.detail.value });
  },
  choose(e) {
    this.setData({ title: e.currentTarget.dataset.value });
  },
  practice() {
    const id = this.data.profile;
    this.close();
    wx.navigateTo({ url: "/pages/" + id + "/" + id });
  },
  pick() {
    wx.chooseMedia({
      count: 1,
      mediaType: ["image"],
      sourceType: ["camera", "album"],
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
      entry = Daily.record(profile, day, task.id, title, minutes, photo);
    } catch (e) {
      return warn(e.message);
    }
    this.setData({ busy: true });
    const commit = (path) => {
      try {
        const records = wx.getStorageSync(key) || [];
        wx.setStorageSync(key, [{ ...entry, photo: path }, ...records]);
      } catch {
        if (path) fs.unlink({ filePath: path });
        this.setData({ busy: false });
        warn("保存失败，请检查本机空间");
        return;
      }
      this.setData({ busy: false });
      this.close();
      wx.showToast({ title: "打卡成功" });
    };
    if (!photo) return commit("");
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
  remove(e) {
    const item = this.data.records[e.currentTarget.dataset.index];
    wx.showModal({
      title: "删除这条记录及所附照片？",
      success: (res) => {
        if (!res.confirm) return;
        try {
          const all = wx.getStorageSync(key) || [];
          wx.setStorageSync(
            key,
            all.filter((r) => r.id !== item.id),
          );
          if (item.photo)
            fs.unlink({
              filePath: item.photo,
              fail: () => warn("记录已删除，照片清理失败"),
            });
          this.refresh();
        } catch {
          warn("删除失败");
        }
      },
    });
  },
});
