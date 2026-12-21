const { S, SUBJECTS, LETTERS, handle } = require("../../utils/learning");
Page({
  data: { S, SUBJECTS, LETTERS },
  onShow() {
    this.setData({ S });
  },
  onAction(event) {
    const { act, v } = event.currentTarget.dataset;
    if (["preschool", "grade3", "grade5"].includes(v))
      wx.navigateTo({ url: "/pages/" + v + "/" + v });
  },
});
