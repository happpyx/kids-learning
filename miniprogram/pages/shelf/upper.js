const C = require("../../utils/companion"),
  D = require("../../utils/daily"),
  R = require("./revision");
Page({
  onLoad({ profile }) {
    this.profile = profile;
    this.run = R.session(C, D, profile);
    this.setData({
      skin: C.look(profile).style,
      icons: ["learn-writing", "learn-oral", "dictation"],
    });
    this.draw();
  },
  draw() {
    this.setData({ v: this.run.state(), number: "" });
  },
  onShow() {
    if (this.data.v && !this.data.v.round && this.data.v.today !== D.date()) {
      this.run = R.session(C, D, this.profile);
      this.draw();
    } else if (this.run && !this.data.v?.round) this.draw();
  },
  onHide() {
    this.audio?.destroy();
    this.audio = null;
  },
  onUnload() {
    this.onHide();
  },
  input(e) {
    this.data.number = e.detail.value;
  },
  tap(e) {
    const { act, id } = e.currentTarget.dataset,
      { v } = this.data;
    this.onHide();
    try {
      if (act === "day") this.run.choose(id);
      if (act === "map")
        return this.setData({ expanded: this.data.expanded === id ? "" : id });
      if (act === "spell")
        return wx.navigateTo({
          url:
            id === "hanzi"
              ? "/pages/shelf/dictate?profile=" + this.profile
              : "/pages/english/english?mode=course&profile=" + this.profile,
        });
      if (act === "start" || act === "due") this.run.start(id, act === "due");
      if (act === "sound") {
        if (!/^[a-z0-9-]+$/i.test(v.q.sound)) throw Error("音频不可用");
        this.audio = wx.createInnerAudioContext();
        this.audio.onError(() =>
          wx.showToast({ title: "请检查网络后重试", icon: "none" }),
        );
        this.audio.src =
          "https://happpyx.github.io/kids-learning/speech/" +
          v.q.sound +
          ".mp3";
        this.audio.play();
        return;
      }
      if (act === "number") this.run.answer(this.data.number);
      if (act === "pick") this.run.answer(+id);
      if (act === "next") this.run.next();
      if (act === "finish") {
        const key = "daily-records-v1";
        wx.setStorageSync(key, [
          this.run.result().record,
          ...(wx.getStorageSync(key) || []),
        ]);
        this.run.finish();
      }
      this.draw();
      wx.pageScrollTo({ scrollTop: 0, duration: 0 });
    } catch (err) {
      wx.showToast({ title: err.message, icon: "none" });
    }
  },
});
