const E = require("../../utils/eba"),
  D = require("../../utils/daily"),
  F = require("../../utils/family");
const warn = (title) => wx.showToast({ title, icon: "none" });
Page({
  data: { modes: E.modes },
  onLoad({ profile, mode }) {
    wx.setNavigationBarTitle({ title: "E英语宝" });
    this.profile = profile;
    this.select(mode);
  },
  select(mode) {
    const day = D.date(),
      p = this.profile,
      plan = F.plan(p, day),
      c = E.course(p, plan, mode);
    const pending = E.pending(p, day),
      ready = pending?.mode === c.id;
    this.setData({
      c,
      day,
      ready,
      topic: ready ? pending.unit : c.unit,
      check: c.id === "words" && !plan.hidden.includes("dictation"),
    });
  },
  switchMode(e) {
    this.select(e.currentTarget.dataset.id);
  },
  start() {
    const { day, c, ready } = this.data;
    if (day !== D.date()) {
      this.select(c.id);
      return warn("日期已更新，请重新开始");
    }
    const start = () => {
      try {
        E.begin(this.profile, day, c);
        this.setData({ ready: true });
        if (c.url)
          wx.setClipboardData({
            data: c.url,
            success: () =>
              wx.showModal({
                title: "课程链接已复制",
                content: "请在浏览器打开链接，完成学习后回到这里确认。",
                showCancel: false,
              }),
            fail: () => warn("复制失败，请重新尝试"),
          });
      } catch (err) {
        warn(err.message);
      }
    };
    if (!ready && E.pending(this.profile, day))
      wx.showModal({
        title: "更换学习任务？",
        content: "上一项学习还没有记录。",
        success: (r) => {
          if (r.confirm) start();
        },
      });
    else start();
  },
  cancel() {
    E.pending(this.profile, this.data.day, null);
    wx.navigateBack();
  },
  submit(e) {
    if (this.done) return;
    const { day, c } = this.data;
    try {
      const r = E.complete(D, this.profile, day, c.id, e.detail.value.topic);
      const key = "daily-records-v1";
      wx.setStorageSync(key, [r, ...(wx.getStorageSync(key) || [])]);
      this.done = true;
      E.pending(this.profile, day, null);
      wx.navigateBack({ success: () => wx.showToast({ title: "已记录" }) });
    } catch (err) {
      warn(err.message || "保存失败");
    }
  },
});
