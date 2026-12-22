const Daily = require("../../utils/daily");
const { S, SUBJECTS, LETTERS, handle } = require("../../utils/learning");
Page({
  onLoad(options) {
    this.profile = options.profile || "preschool";
    const spirit = require("../../utils/companion").look(this.profile);
    this.setData({ skin: spirit.style });
    wx.setNavigationBarColor?.({
      frontColor: "#ffffff",
      backgroundColor: spirit.tone,
    });
    wx.setBackgroundColor?.({ backgroundColor: spirit.sky });

    if (Daily.course(this.profile, options.course)) {
      Daily.start(this.profile, options.course, S, handle);
      require("../../utils/companion").restoreActivity(
        this.profile,
        Daily.level(this.profile),
        options.course,
        S,
        handle,
      );
    }
  },
  listen(e) {
    if (!this.voice) {
      this.voice = wx.createInnerAudioContext();
      this.voice.onError(() =>
        wx.showToast({ title: "请重试播放", icon: "none" }),
      );
    }
    this.voice.stop();
    this.voice.src = "/audio/" + e.currentTarget.dataset.id + ".mp3";
    this.voice.play();
  },
  onUnload() {
    if (this.voice) this.voice.destroy();
  },
  finishStudy() {
    if (!S.gameReady) return;
    getApp().finishStudy = { id: S.currentGame, course: S.gameTitle };
    handle("close-game");
    wx.navigateBack();
  },
  data: { S, SUBJECTS, LETTERS },
  onShow() {
    this.setData({ S });
  },
  onAction(event) {
    const { act, v } = event.currentTarget.dataset;
    require("../../utils/companion").capture(
      this.profile || "preschool",
      S,
      act,
      v,
      Daily.date(),
    );
    handle(act, v);
    const C = require("../../utils/companion");
    if (act === "switch-mode")
      C.restoreActivity(this.profile, Daily.level(this.profile), v, S, handle);
    else if (!Daily.completion(this.profile, S, act))
      C.saveActivity(this.profile, Daily.level(this.profile), S);
    this.setData({ S });
  },
});
