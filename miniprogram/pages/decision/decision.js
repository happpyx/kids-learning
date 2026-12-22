Page({
  data: { content: "", code: "", editable: false },
  onLoad() {
    this.channel = this.getOpenerEventChannel();
    this.channel.on("start", (options) => this.setData(options));
  },
  input(e) {
    this.setData({ code: e.detail.value });
  },
  confirm() {
    this.accept = true;
    wx.navigateBack();
  },
  cancel() {
    wx.navigateBack();
  },
  onUnload() {
    this.channel.emit("answer", {
      confirm: !!this.accept,
      content: this.data.code,
    });
  },
});
