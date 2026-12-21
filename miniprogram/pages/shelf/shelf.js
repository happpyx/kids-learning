const C = require("../../utils/companion");
const Daily = require("../../utils/daily");
Page({
  data: {
    terms: ["上册", "下册"],
    subjects: C.subjects,
    statuses: ["待复习", "已掌握"],
    term: "上册",
    subject: "语文",
    status: "待复习",
    q: null,
    pick: -1,
    rows: [],
  },
  onLoad({ profile, mode }) {
    this.setData({ profile, mode, errors: mode === "errors" });
    wx.setNavigationBarTitle({
      title:
        Daily.profiles[profile] +
        " · " +
        (mode === "errors" ? "错题本" : "课本讲解"),
    });
    this.list();
  },
  list() {
    const { profile, mode, term, subject, status } = this.data;
    this.setData({
      rows: C.list(profile, mode, term, subject, status === "已掌握"),
      q: null,
      pick: -1,
    });
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  filter(e) {
    const { field, id } = e.currentTarget.dataset;
    this.setData({ [field]: id });
    this.list();
  },
  open(e) {
    this.setData({ q: this.data.rows[e.currentTarget.dataset.id], pick: -1 });
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  attempt(e) {
    const { q, pick, profile, errors } = this.data;
    if (pick !== -1) return;
    const i = Number(e.currentTarget.dataset.id);
    if (errors) C.retry(profile, q, i, Daily.date());
    else if (i !== q.answer) C.miss(profile, q, q.options[i], Daily.date());
    this.setData({ pick: i }, () =>
      wx.pageScrollTo({ scrollTop: 9999, duration: 150 }),
    );
  },
  save() {
    const q = this.data.q;
    getApp().finishStudy = q.subject + " · " + q.topic;
    wx.navigateBack();
  },
  copy() {
    wx.setClipboardData({ data: C.platform });
  },
});
