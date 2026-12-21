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
    search: "",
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
  find(e) {
    this.setData({ search: e.detail.value });
    this.list(false);
  },
  list(scroll = true) {
    const { profile, mode, term, subject, status } = this.data;
    this.setData({
      rows: C.list(profile, mode, term, subject, status === "已掌握")
        .map((r, i) => ({
          ...r,
          number: i + 1,
          progress: mode === "errors" ? C.progress(r, Daily.date()) : "",
        }))
        .filter(
          (r) =>
            mode === "errors" ||
            (r.topic + r.guide + r.example)
              .toLowerCase()
              .includes(this.data.search.trim().toLowerCase()),
        ),
      q: null,
      pick: -1,
    });
    if (scroll) wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  filter(e) {
    const { field, id } = e.currentTarget.dataset;
    if (field === "subject" && id === "英语")
      return wx.navigateTo({
        url: "/pages/english/english?mode=lesson&profile=" + this.data.profile,
      });
    this.setData({ [field]: id, search: "" });
    this.list();
  },
  wordReplay() {
    if (!/^w-[A-Za-z]+$/.test(this.data.q.sound)) return;
    this.onHide();
    this.voice = wx.createInnerAudioContext();
    this.voice.onError(() =>
      wx.showToast({ title: "请检查网络后重试", icon: "none" }),
    );
    this.voice.src =
      "https://happpyx.github.io/kids-learning/speech/" +
      this.data.q.sound +
      ".mp3";
    this.voice.play();
  },
  onHide() {
    this.voice?.destroy();
    this.voice = null;
  },
  onUnload() {
    this.onHide();
  },
  videoError() {
    this.setData({ failed: true });
  },
  copyClip() {
    wx.setClipboardData({
      data:
        "https://happpyx.github.io/kids-learning/clips/" +
        this.data.q.clip +
        ".mp4",
    });
  },
  open(e) {
    this.setData({
      failed: false,
      q: this.data.rows[e.currentTarget.dataset.id],
      pick: -1,
    });
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  attempt(e) {
    const { q, pick, profile, errors } = this.data;
    if (pick !== -1) return;
    const i = Number(e.currentTarget.dataset.id);
    if (!errors) wx.createVideoContext("micro", this).pause();
    if (errors)
      this.setData({ feedback: C.retry(profile, q, i, Daily.date()) || "" });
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
