const Daily = require("../../utils/daily");
const key = "daily-records-v1";
const fs = wx.getFileSystemManager();
const warn = (msg) => wx.showToast({ title: msg, icon: "none" });
Page({
  data: {
    ...Daily.summary(Daily.date(), "preschool", [], "atlas"),
    names: Daily.profiles,
    tales: Daily.tales,
    hint: "点地标出发，找找发光的星星",
    found: {},
    near: false,
    showChoices: false,
    panLeft: 0,
    panTop: 0,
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
      const title = app.finishStudy;
      app.finishStudy = false;
      this.edit("study", title);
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
      const records = wx.getStorageSync(key) || [];
      this.setData({
        ...Daily.summary(selected, profile, records, this.data.tab),
        maxDay: today,
      });
    } catch {
      warn("本机记录读取失败");
    }
  },
  profilesMenu() {
    this.setData({ showChoices: !this.data.showChoices });
  },
  reveal(e) {
    const i = e.currentTarget.dataset.id;
    this.setData({
      hint: Daily.tales[i].story,
      ["found.star" + i]: true,
      showChoices: false,
    });
  },
  resetHint() {
    this.setData({ hint: "点地标出发，找找发光的星星", showChoices: false });
  },
  zoom() {
    const near = !this.data.near;
    this.setData(
      {
        near,
        showChoices: false,
        hint: near ? "拖动地图，探索山海" : "点地标出发，找找发光的星星",
      },
      () => {
        this.createSelectorQuery()
          .select(".pan")
          .boundingClientRect((rect) => {
            if (rect)
              this.setData({
                panLeft: near ? rect.width * 0.35 : 0,
                panTop: near ? rect.height * 0.35 : 0,
              });
          })
          .exec();
      },
    );
  },
  child(e) {
    const profile = e.currentTarget.dataset.id;
    this.setData({ profile, showChoices: false, found: {}, notice: "" });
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
      title:
        id === "system"
          ? Daily.mission(this.data.day)
          : preset || task.options[0],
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
  menu(e) {
    this.setData({
      tab: e.currentTarget.dataset.id,
      notice: "",
      near: false,
      showChoices: false,
      panLeft: 0,
      panTop: 0,
      hint: "点地标出发，找找发光的星星",
    });
    this.today();
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  care(e) {
    const id = e.currentTarget.dataset.id;
    try {
      const all = wx.getStorageSync(key) || [];
      const entry = Daily.spend(all, this.data.profile, id);
      wx.setStorageSync(key, [entry, ...all]);
      this.setData({
        notice: this.data.pet.care.find((a) => a.id === id).message,
      });
      this.refresh();
    } catch (err) {
      warn(err.message || "保存失败");
    }
  },
  practice(e) {
    if (!this.data.today) return;
    const id = this.data.profile;
    wx.navigateTo({
      url: "/pages/" + id + "/" + id + "?course=" + e.currentTarget.dataset.id,
    });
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
