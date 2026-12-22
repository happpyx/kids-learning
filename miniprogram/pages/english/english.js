const English = require("../../utils/english");
const Daily = require("../../utils/daily");
const C = require("../../utils/companion");
Page({
  data: { s: null },
  onLoad({ profile, mode, initial }) {
    const spirit = require("../../utils/companion").look(profile);
    this.setData({ skin: spirit.style });
    wx.setNavigationBarColor?.({
      frontColor: "#ffffff",
      backgroundColor: spirit.tone,
    });
    wx.setBackgroundColor?.({ backgroundColor: spirit.sky });

    const day = Daily.date();
    this.setData({ profile, day });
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
      initial === undefined ? undefined : Number(initial),
      C,
    );
    this.room.update();
  },
  onHide() {
    this.clearTake();
    this.room?.pause();
  },
  onUnload() {
    this.clearTake();
    this.room?.destroy();
    this.recorder?.offStop?.(this.handleStop);
    this.recorder?.offError?.(this.handleError);
  },
  input(e) {
    this.room.s.typed = e.detail.value;
    this.room.checkpoint();
  },
  clearTake() {
    this.pendingWord = null;
    this.playback?.destroy();
    this.playback = null;
    if (this.data.capturing) this.recorder?.stop();
    this.setData({ capturing: false, clip: "", micMsg: "" });
  },
  mic() {
    if (this.data.capturing) {
      this.recorder.stop();
      return;
    }
    if (!this.room.s.heard) return;
    this.clearTake();
    this.room.pause();
    if (!this.recorder) {
      const recorder = wx.getRecorderManager();
      this.recorder = recorder;
      this.handleError = () => {
        if (this.pendingWord)
          this.setData({
            capturing: false,
            micMsg: "麦克风不可用，可以直接大声跟读。",
          });
      };
      this.handleStop = (r) => {
        if (this.pendingWord === this.room.s.item && this.pendingWord)
          this.setData({
            capturing: false,
            clip: r.tempFilePath,
            micMsg: "对比一下你的发音和示范。",
          });
      };
      recorder.onError(this.handleError);
      recorder.onStop(this.handleStop);
    }
    this.pendingWord = this.room.s.item;
    this.setData({ capturing: true, micMsg: "正在录音 · 最长 8 秒" });
    this.recorder.start({ format: "mp3", duration: 8000 });
  },
  mine() {
    if (!this.data.clip) return;
    this.room.pause();
    this.playback?.destroy();
    this.playback = wx.createInnerAudioContext();
    this.playback.src = this.data.clip;
    this.playback.play();
  },
  track(e) {
    this.clearTake();
    this.room.act(
      "track",
      Number(e.detail.value) - (this.room.s.picker ?? this.room.s.index),
    );
  },
  run(e) {
    const { a, v } = e.currentTarget.dataset;
    if (a === "next") this.clearTake();
    else if (this.data.capturing) return;
    this.playback?.stop();
    this.room.act(
      a,
      a === "answer" && !this.room.s.young ? this.room.s.typed : v,
    );
  },
  save() {
    if (this.saving) return;
    try {
      const rec = this.room.record();
      if (!rec) return;
      const { profile, day } = this.room.s;
      const key = "daily-records-v1";
      const entry = Daily.englishRecord(profile, day, rec);
      wx.setStorageSync(key, [entry, ...(wx.getStorageSync(key) || [])]);
      this.room.commit();
      this.saving = true;
      wx.navigateBack();
    } catch (e) {
      wx.showToast({ title: e.message || "保存失败", icon: "none" });
    }
  },
});
