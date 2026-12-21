const Daily = require("../../utils/daily");
const { S, SUBJECTS, LETTERS, handle } = require("../../utils/learning");
Page({
  onLoad(options) {
    if (Daily.course("grade3", options.course))
      Daily.start("grade3", options.course, S, handle);
  },
  finishStudy() {
    getApp().finishStudy = "分龄练习";
    wx.navigateBack();
  },
  data: { S, SUBJECTS, LETTERS },
  onShow() {
    this.setData({ S });
  },
  onAction(event) {
    const { act, v } = event.currentTarget.dataset;
    handle(act, v);
    const done = Daily.completion("grade3", S, act);
    if (done) {
      getApp().finishStudy = Daily.course("grade3", done)[1];

      wx.navigateBack();
      return;
    }
    this.setData({ S });
  },
});
