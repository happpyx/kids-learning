module.exports = function confirmPage({ success, ...options }) {
  return new Promise((resolve) => {
    let finished = false;
    function finish(result) {
      if (finished) return;
      finished = true;
      resolve(result);
      success?.(result);
    }
    wx.navigateTo({
      url: "/pages/decision/decision",
      events: { answer: finish },
      success: ({ eventChannel }) => eventChannel.emit("start", options),
      fail: () => finish({ confirm: false }),
    });
  });
};
