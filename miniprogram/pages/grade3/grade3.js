const Daily = require("../../utils/daily");
const { S, SUBJECTS, LETTERS, handle } = require("../../utils/learning");
Page({
  onLoad(options) {
    this.profile = options.profile || "grade3";
    const spirit = require("../../utils/companion").look(this.profile);
    this.setData({ skin: spirit.style });
    wx.setNavigationBarColor?.({
      frontColor: "#ffffff",
      backgroundColor: spirit.tone,
    });
    wx.setBackgroundColor?.({ backgroundColor: spirit.sky });

    const name = Daily.label(this.profile);
    wx.setNavigationBarTitle({ title: name + "练习" });
    this.setData({
      name,
      SUBJECTS: SUBJECTS.map((s) => ({
        ...s,
        key: s.key + (Daily.level(this.profile) === "grade5" ? "5" : ""),
      })),
    });
    if (
      Daily.course(this.profile, options.course) &&
      Daily.isSubject(this.profile, options.course)
    )
      Daily.start(this.profile, options.course, S, handle);
  },
  data: { S, SUBJECTS, LETTERS },
  onShow() {
    this.setData({ S });
  },
  onAction(event) {
    const { act, v } = event.currentTarget.dataset;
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
      getApp().finishStudy = {
        id: done,
        score:
          act === "next-q" ? S.correctCount + "/" + S.questions.length : "",
        course: Daily.course(this.profile, done)[1],
      };

      wx.navigateBack();
      return;
    }
    this.setData({ S });
  },
});
