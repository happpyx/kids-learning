const Daily = require("../../utils/daily");
const { S, SUBJECTS, LETTERS, handle } = require("../../utils/learning");
Page({
  onLoad(options) {
    if (Daily.course("preschool", options.course))
      Daily.start("preschool", options.course, S, handle);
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
    this.setData({ S });
  },
});
