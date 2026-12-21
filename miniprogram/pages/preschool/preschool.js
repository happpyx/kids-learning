const Daily = require("../../utils/daily");
const { S, SUBJECTS, LETTERS, handle } = require("../../utils/learning");
Page({
  onLoad(options) {
    if (Daily.course("preschool", options.course))
      Daily.start("preschool", options.course, S, handle);
  },
  finishStudy() {
    getApp().finishStudy = S.gameTitle || "分龄练习";
    handle("close-game");
    wx.navigateBack();
  },
  data: { S, SUBJECTS, LETTERS },
  onShow() {
    this.setData({ S });
  },
  onAction(event) {
    const { act, v } = event.currentTarget.dataset;
    handle(act, v);
    this.setData({ S });
  },
});
