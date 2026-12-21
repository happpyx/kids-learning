const { S, SUBJECTS, LETTERS, handle } = require("../../utils/learning");
Page({
  finishStudy() {
    getApp().finishStudy = true;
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
