const C = require("../../utils/companion");
const D = require("../../utils/daily");
const F = require("../../utils/family");
const Han = require("./han");
Page({
  data: { log: true },
  onLoad({ profile }) {
    this.run = Han.session(C, D, F, profile);
    this.setData({
      profile,
      day: D.date(),
      skin: C.look(profile).style,
      v: this.run.state(),
    });
  },
  onHide() {
    this.audio?.destroy();
    this.audio = null;
  },
  onUnload() {
    this.onHide();
  },
  error(err) {
    wx.showToast({ title: err.message || "请检查网络后重试", icon: "none" });
  },
  change(action, value) {
    try {
      this.run.act(action, value);
      if (action !== "input") this.setData({ v: this.run.state() });
    } catch (e) {
      this.error(e);
    }
  },
  choose(e) {
    this.onHide();
    this.change("select", e.detail.value);
  },
  type(e) {
    this.change("input", e.detail.value);
  },
  tap(e) {
    this.onHide();
    const { action, id } = e.currentTarget.dataset;
    if (action === "play" || action === "slow" || action === "say") {
      const v = this.data.v;
      const audio = (this.audio = wx.createInnerAudioContext());
      audio.onError(() => this.error({}));
      audio.onPlay(() => {
        if (this.audio === audio && !v.done) this.change("heard");
      });
      audio.playbackRate = action === "slow" ? 0.75 : 1;
      audio.src =
        "https://happpyx.github.io/kids-learning/speech/" +
        (v.done ? v.results[id] : v.focus).sound +
        ".mp3";
      audio.play();
    } else if (action === "submit") {
      try {
        const rec = this.run.record();
        const key = "daily-records-v1";
        wx.setStorageSync(key, [rec, ...(wx.getStorageSync(key) || [])]);
        this.change("submitted");
        this.setData({ log: false }, () => this.setData({ log: true }));
      } catch (err) {
        this.error(err);
      }
    } else if (action === "type" || action === "paper")
      this.change("mode", action === "type");
    else this.change(action);
  },
});
