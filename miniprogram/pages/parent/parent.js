const F = require("../../utils/family");
const D = require("../../utils/daily");
const C = require("../../utils/companion");
const key = "daily-records-v1";
const warn = (e) =>
  wx.showToast({ title: e.message || "操作失败", icon: "none" });
Page({
  data: { locked: true },
  onLoad({ profile }) {
    this.setData({ profile, setup: !F.read().pin });
    wx.setNavigationBarTitle({ title: "家长中心" });
  },
  unlock(e) {
    try {
      const v = e.detail.value;
      F.unlock(v.pin, v.repeat);
      this.refresh(this.data.profile);
    } catch (err) {
      warn(err);
    }
  },
  refresh(p) {
    const data = F.dashboard(D, C, p, wx.getStorageSync(key) || []);
    this.setData({
      ...data,
      locked: false,
      profile: p,
      grade: D.profiles[p],
      reports: data.reports.map((r) => ({ ...r, grade: D.profiles[r.id] })),
    });
  },
  select(e) {
    this.refresh(e.currentTarget.dataset.id);
    wx.pageScrollTo({ selector: ".plan" });
  },
  schedule(e) {
    this.setData({ "plan.schedule": Number(e.detail.value) });
  },
  save(e) {
    const v = e.detail.value;
    try {
      F.configure(this.data.profile, D.date(), {
        ...v,
        eba: v,
        schedule: this.data.plan.schedule,
        hidden: this.data.tasks
          .filter((t) => !v.visible.includes(t.id))
          .map((t) => t.id),
      });
      this.refresh(this.data.profile);
      wx.showToast({ title: "计划已保存" });
    } catch (err) {
      warn(err);
    }
  },
  photo(e) {
    wx.previewImage({ urls: [e.currentTarget.dataset.path] });
  },
  decide(e) {
    const id = e.currentTarget.dataset.id;
    const rows = wx.getStorageSync(key) || [];
    try {
      const i = rows.findIndex((r) => r.id === id);
      rows[i] = F.decide(
        rows[i],
        e.detail.target.dataset.ok === "yes",
        e.detail.value.note,
      );
      wx.setStorageSync(key, rows);
      this.refresh(this.data.profile);
    } catch (err) {
      warn(err);
    }
  },
});
