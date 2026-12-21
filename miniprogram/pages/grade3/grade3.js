const Daily = require("../../utils/daily");
const { S, SUBJECTS, LETTERS, handle } = require("../../utils/learning");
Page({
  onLoad(options) {
    this.profile = options.profile === "grade5" ? "grade5" : "grade3";
    const name = Daily.profiles[this.profile];
    wx.setNavigationBarTitle({ title: name + "练习" });
    this.setData({
      name,
      SUBJECTS: SUBJECTS.map((s) => ({
        ...s,
        key: s.key + (this.profile === "grade5" ? "5" : ""),
      })),
    });
    if (
      Daily.course(this.profile, options.course) &&
      Daily.isSubject(this.profile, options.course)
    )
      Daily.start(this.profile, options.course, S, handle);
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
    if (["switch-sub", "open-game"].includes(act) && /^english5?$/.test(v))
      return wx.navigateTo({
        url:
          "/pages/english/english?mode=lesson&profile=" +
          (this.profile || "preschool"),
      });
    require("../../utils/companion").capture(
      this.profile || "grade3",
      S,
      act,
      v,
      Daily.date(),
    );
    handle(act, v);
    if (act === "next-q" || act === "next-formula")
      wx.pageScrollTo({ scrollTop: 0, duration: 0 });
    if (
      act === "answer" ||
      act === "pick-formula" ||
      act === "final" ||
      act === "step2" ||
      act === "next-step"
    )
      wx.nextTick(() => wx.pageScrollTo({ scrollTop: 9999, duration: 150 }));
    const done = Daily.completion(this.profile, S, act);
    if (done) {
      getApp().finishStudy = { course: Daily.course(this.profile, done)[1] };

      wx.navigateBack();
      return;
    }
    this.setData({ S });
  },
});
