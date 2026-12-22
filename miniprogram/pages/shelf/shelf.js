const Han = require("./han");
const W = require("./workshop");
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
  onLoad({ profile, mode = "books", clip }) {
    const planned = mode === "due";
    if (planned) mode = "errors";
    const spirit = C.look(profile);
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
      kids: mode === "buds" || mode.startsWith("lab-"),
      lab: mode.startsWith("lab-"),
    });
    wx.setNavigationBarTitle({
      title:
        Daily.label(profile) +
        " · " +
        (mode === "errors"
          ? "错题本"
          : this.data.kids
            ? C.labs[mode.slice(4)]?.[0] || W.kidsName(this.data.subject)
            : "课本讲解"),
    });
    if (this.data.kids) return this.start(null);
    this.setData({
      term: C.lessonTerm(
        profile,
        Daily.level(profile),
        this.data.subject,
        Daily.date(),
        clip,
      ),
    });
    this.list();
    if (planned) {
      this.reviewSubject = this.data.subject;
      return this.due();
    }
    if (clip && !this.data.errors) {
      const index = this.data.rows.findIndex((x) => x.clip === clip);
      if (index >= 0) this.open({ currentTarget: { dataset: { id: index } } });
    }
  },
  find(e) {
    this.setData({ search: e.detail.value });
    this.list(false);
  },
  list(scroll = true) {
    this.onHide();
    const { profile, mode, term, subject, status } = this.data;
    this.reviewSubject = "";
    this.run = null;
    const raw = C.list(profile, mode, term, subject, status === "已掌握");
    const books = this.data.errors
      ? raw
      : W.catalog(C, profile, Daily.level(profile), raw);
    this.setData({
      due: C.due(profile, Daily.date()),
      finished: books.filter((x) => x.status === "已学完").length,
      count: books.length,
      edition: books[0]?.edition || "",
      revised: !!books[0]?.revised,
      themes: this.data.errors
        ? []
        : ["全部", ...new Set(books.map((x) => x.theme).filter(Boolean))],
      rows: books
        .map((r, i) => ({
          ...r,
          number: i + 1,
          theme: mode === "errors" ? "" : r.theme,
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
    const sound = rate
      ? "lesson-" + (this.data.q.media || this.data.q.clip)
      : this.data.q.sound;
    const local = !rate && Number.isInteger(this.data.q.audio);
    if (
      !local &&
      !/^(w-[a-zA-Z]+|kid-[a-z0-9]+|s-[a-z0-9]+|han-[a-f0-9]{10}|lesson-[a-z0-9]+)$/.test(
        sound,
      )
    )
      return;
    if (rate) wx.createVideoContext("micro", this).pause();
    this.onHide();
    this.voice = wx.createInnerAudioContext();
    this.voice.onError(() =>
      wx.showToast({ title: "请检查网络后重试", icon: "none" }),
    );
    this.voice.playbackRate = Number(rate || 1);
    this.voice.src = local
      ? "/audio/" + this.data.q.audio + ".mp3"
      : "https://happpyx.github.io/kids-learning/speech/" + sound + ".mp3";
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
  video() {
    return wx.createVideoContext("micro", this);
  },
  reload() {
    this.setData({ failed: false, showFilm: false }, () =>
      this.setData({ showFilm: true }),
    );
  },
  seek(e) {
    const video = this.video();
    video.seek(this.data.steps[e.currentTarget.dataset.id || 0].at);
    video.play();
  },
  speed() {
    const n = this.data.rate;
    const rate = n === 1 ? 1.25 : n === 1.25 ? 1.5 : n === 1.5 ? 0.75 : 1;
    this.video().playbackRate(rate);
    this.setData({ rate });
  },
  resume() {
    wx.pageScrollTo({ scrollTop: 0 });
    this.video().play();
  },
  time(e) {
    const { profile, base } = this.data,
      w = this.run?.watch;
    if (!w || !base) return;
    const { currentTime, duration } = e.detail;
    C.tickClip(profile, Daily.level(profile), base, w, currentTime, duration);
    this.setData({
      seg: W.segment(base.media || base.clip, currentTime),
      seen: w.watched
        ? "已看完 ✓"
        : "已看 " + Math.floor((w.seen.size * 25) / (w.duration || 1)) + "%",
      ready: this.run.state().ready,
    });
  },
  open(e) {
    this.start(this.data.rows[e.currentTarget.dataset.id]);
  },
  due() {
    const q = W.dueList(
      C,
      this.data.profile,
      Daily.date(),
      this.reviewSubject,
    )[0];
    if (q) this.start(q);
    else this.list();
  },
  source() {
    const { q, profile } = this.data;
    const base = C.list(profile, "books", q.term, q.subject, false).find(
      (x) => x.clip === q.clip,
    );
    if (!base) return;
    C.selectField(profile, q.subject);
    this.setData({
      errors: false,
      mode: "books",
      subject: q.subject,
      term: q.term,
      search: "",
      theme: "全部",
    });
    wx.setNavigationBarTitle({ title: Daily.label(profile) + " · 课本讲解" });
    this.start(base);
  },
  changeHan(e) {
    this.setData({ hanTab: Number(e.currentTarget.dataset.id) });
  },
  readHan(e) {
    const hanWord = Number(e.currentTarget.dataset.id);
    this.setData({ hanWord });
    if (this.data.showFilm) wx.createVideoContext("micro", this).pause();
    this.onHide();
    this.voice = wx.createInnerAudioContext();
    this.voice.onError(() =>
      wx.showToast({ title: "请检查网络后重试", icon: "none" }),
    );
    this.voice.src =
      "https://happpyx.github.io/kids-learning/speech/" +
      this.data.han.words[hanWord].sound +
      ".mp3";
    this.voice.play();
  },
  writeHan(e) {
    this.data.hanNote = e.detail.value;
    C.save(this.noteKey, e.detail.value);
  },
  start(base) {
    this.onHide();
    const { mode, subject, profile, errors } = this.data;
    this.run = W.session(
      C,
      Daily,
      profile,
      mode,
      subject,
      base,
      this.reviewSubject,
    );
    const w = this.run.watch;
    const han = errors ? null : Han.lesson(base);
    this.noteKey = han ? Han.noteKey(profile, base) : "";
    this.setData({
      han,
      hanTab: 0,
      hanWord: 0,
      hanNote: han ? C.read(this.noteKey, "") : "",
      ...this.run.state(),
      base,
      showFilm: !!w && !base?.reading,
      rate: 1,
      failed: false,
      canReturn: !!(
        errors &&
        base.clip &&
        base.profile === Daily.level(profile) &&
        C.list(profile, "books", base.term, base.subject, false).some(
          (x) => x.clip === base.clip,
        )
      ),
      progress: errors ? C.progress(base, Daily.date()) : "",
      steps: w && !base.reading ? W.sections(base) : [],
      seg:
        w && !base.reading ? W.segment(base.media || base.clip, w.position) : 0,
      related: w ? require("../../utils/english").related(base) || null : null,
      position: w?.position || 0,
      seen: w?.watched
        ? "已看完 ✓"
        : "已看 " +
          Math.floor(((w?.seen.size || 0) * 25) / (w?.duration || 1)) +
          "%",
    });
    wx.pageScrollTo({ scrollTop: w?.watched ? 9999 : 0, duration: 0 });
  },
  follow() {
    if (!this.data.base?.reading) wx.createVideoContext("micro", this).pause();
    wx.navigateTo({
      url:
        "/pages/english/english?mode=read&profile=" +
        this.data.profile +
        "&initial=" +
        this.data.related.index,
    });
  },
  numberInput(e) {
    this.run.type(e.detail.value);
  },
  checkNumber() {
    const data = this.run.check();
    if (!data) return wx.showToast({ title: "请填写数字", icon: "none" });
    this.setData(data);
  },
  attempt(e) {
    this.onHide();
    if (this.run.watch && !this.data.base?.reading) this.video().pause();
    this.setData(this.run.answerAt(Number(e.currentTarget.dataset.id)), () =>
      wx.pageScrollTo({ scrollTop: 9999, duration: 150 }),
    );
  },
  advance() {
    this.onHide();
    if (this.data.errors && this.data.correct)
      return this.data.remaining ? this.due() : this.list();
    this.setData(this.run.advance(), () =>
      wx.pageScrollTo({ scrollTop: this.run.watch ? 9999 : 0, duration: 100 }),
    );
  },
  save() {
    const record = this.run.record();
    if (!record) return;
    getApp().finishStudy = record;
    wx.navigateBack();
  },
  copy() {
    wx.setClipboardData({ data: C.platform });
  },
});
