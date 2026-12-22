const C = require("../../utils/companion");
const Daily = require("../../utils/daily");
Page({
  data: {
    theme: "全部",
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
    const spirit = require("../../utils/companion").look(profile);
    this.setData({ skin: spirit.style });
    wx.setNavigationBarColor?.({
      frontColor: "#ffffff",
      backgroundColor: spirit.tone,
    });
    wx.setBackgroundColor?.({ backgroundColor: spirit.sky });

    this.setData({
      profile,
      mode: mode === "tutorial" ? "books" : mode,
      subject: mode === "tutorial" ? "英语" : C.activeField(profile),
      errors: mode === "errors",
    });
    wx.setNavigationBarTitle({
      title:
        Daily.label(profile) +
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
    this.onHide();
    const { profile, mode, term, subject, status } = this.data;
    const books = C.list(profile, mode, term, subject, status === "已掌握");
    this.setData({
      edition: books[0]?.edition || "",
      themes:
        mode === "errors"
          ? []
          : ["全部", ...new Set(books.map(C.theme).filter(Boolean))],
      rows: books
        .map((r, i) => ({
          ...r,
          number: i + 1,
          theme: mode === "errors" ? "" : C.theme(r),
          progress: mode === "errors" ? C.progress(r, Daily.date()) : "",
        }))
        .filter(
          (r) =>
            mode === "errors" ||
            ((this.data.theme === "全部" || r.theme === this.data.theme) &&
              (r.theme + r.topic + r.guide + r.example)
                .toLowerCase()
                .includes(this.data.search.trim().toLowerCase())),
        ),
      q: null,
      pick: -1,
    });
    if (scroll) wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  filter(e) {
    const { field, id } = e.currentTarget.dataset;
    if (field === "subject") C.selectField(this.data.profile, id);
    this.setData({ theme: "全部", [field]: id, search: "" });
    this.list();
  },
  wordReplay(e) {
    const rate = e.currentTarget.dataset.rate;
    const sound = rate ? "lesson-" + this.data.q.clip : this.data.q.sound;
    if (!/^(w-[a-zA-Z]+|lesson-[a-z0-9]+)$/.test(sound)) return;
    if (rate) wx.createVideoContext("micro", this).pause();
    this.onHide();
    this.voice = wx.createInnerAudioContext();
    this.voice.onError(() =>
      wx.showToast({ title: "请检查网络后重试", icon: "none" }),
    );
    this.voice.playbackRate = Number(rate || 1);
    this.voice.src =
      "https://happpyx.github.io/kids-learning/speech/" + sound + ".mp3";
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
  time(e) {
    if (
      !this.data.watched &&
      this.watch &&
      C.watch(this.watch, e.detail.currentTime, e.detail.duration)
    )
      this.setData({ watched: true });
  },
  open(e) {
    this.watch = {};
    this.setData({
      failed: false,
      related: require("../../utils/english").related(
        this.data.rows[e.currentTarget.dataset.id],
      ),
      watched: false,
      q: C.shuffle(this.data.rows[e.currentTarget.dataset.id]),
      pick: -1,
    });
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  follow() {
    wx.createVideoContext("micro", this).pause();
    wx.navigateTo({
      url:
        "/pages/english/english?mode=read&profile=" +
        this.data.profile +
        "&initial=" +
        this.data.related.index,
    });
  },
  attempt(e) {
    this.onHide();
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
    if (!this.data.watched || this.data.pick < 0) return;
    getApp().finishStudy = {
      id: "clip-" + q.clip,
      course: q.subject + " · " + q.topic,
    };
    wx.navigateBack();
  },
  copy() {
    wx.setClipboardData({ data: C.platform });
  },
});
