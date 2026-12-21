const English = require("../../utils/english");
const Daily = require("../../utils/daily");
const C = require("../../utils/companion");
Page({
  data: { s: null },
  onLoad({ profile, mode }) {
    const day = Daily.date();
    wx.setNavigationBarTitle({
      title: mode === "ear" ? "英语磨耳朵" : "每日英语",
    });
    let voice;
    const audio = {
      stop() {
        if (voice) {
          voice.destroy();
          voice = null;
        }
      },
      play(sound, rate, end, fail) {
        voice = wx.createInnerAudioContext();
        voice.onEnded(end);
        voice.onError(fail);
        voice.playbackRate = rate;
        voice.src =
          "https://happpyx.github.io/kids-learning/speech/" + sound + ".mp3";
        voice.play();
      },
    };
    this.room = English.lesson(
      profile,
      day,
      mode,
      (s) => this.setData({ s }),
      audio,
      (q, choice) => C.miss(profile, q, choice, day),
    );
    this.room.update();
  },
  onHide() {
    this.room?.pause();
  },
  onUnload() {
    this.room?.destroy();
  },
  input(e) {
    this.room.s.typed = e.detail.value;
  },
  track(e) {
    this.room.act("track", Number(e.detail.value) - this.room.s.index);
  },
  run(e) {
    const { a, v } = e.currentTarget.dataset;
    this.room.act(
      a,
      a === "answer" && !this.room.s.young ? this.room.s.typed : v,
    );
  },
  save() {
    if (this.saving) return;
    const rec = this.room.record();
    if (!rec) return;
    const { profile, day } = this.room.s;
    try {
      const key = "daily-records-v1";
      const entry = Daily.record(profile, day, rec.type, rec.title, 0, "");
      wx.setStorageSync(key, [entry, ...(wx.getStorageSync(key) || [])]);
      this.saving = true;
      wx.navigateBack();
    } catch (e) {
      wx.showToast({ title: e.message || "保存失败", icon: "none" });
    }
  },
});
