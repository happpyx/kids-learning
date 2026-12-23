const Trail = require("../../utils/trail");
const confirmPage = require("../../utils/confirm-page");
const Living = require("../../utils/living");
const F = require("../../utils/family");
const Companion = require("../../utils/companion");
const Daily = require("../../utils/daily");
const fs = wx.getFileSystemManager();
const key = "daily-records-v1";
const warn = (msg) => wx.showToast({ title: msg, icon: "none" });
Page({
  data: {
    ...Daily.summary(Daily.date(), "preschool", []),
    pets: Companion.pets,
  },
  onLoad() {
    const child = wx.getStorageSync("daily-child");
    F.initBooks(!!child || !!wx.getStorageSync(key)?.length);
    if (Object.keys(Daily.profiles).includes(child))
      this.setData({ profile: child });
    this.last = Daily.date();
  },
  onShow() {
    this.focusStudy = true;
    const app = getApp();
    if (this.data.buddy?.id !== Companion.look(this.data.profile).id)
      this.setData({ notice: "" });
    this.refresh();
    if (app.finishStudy) {
      const title = app.finishStudy;
      app.finishStudy = false;
      try {
        const r = Daily.courseRecord(
          this.data.profile,
          Daily.date(),
          title.id,
          title.course,
          title.score,
        );
        wx.setStorageSync(key, [r, ...(wx.getStorageSync(key) || [])]);
        Companion.clearActivity(
          this.data.profile,
          Daily.level(this.data.profile),
          title.id,
        );
        if (title.round)
          Companion.saveRound(this.data.profile, {
            activeSubject: title.id,
            taskFinished: true,
          });
        if (title.clip)
          Companion.markClip(
            this.data.profile,
            Daily.level(this.data.profile),
            title.clip,
            title.watch,
            true,
          );
        this.focusStudy = true;
        this.refresh();
        wx.showToast({ title: "学习已记录" });
      } catch (err) {
        warn("本机存储失败，请检查空间");
      }
    }
    this.timer = setInterval(() => {
      if (this.last !== Daily.date()) this.refresh();
    }, 10000);
  },
  onHide() {
    this.stopScene();
    clearInterval(this.timer);
  },
  onUnload() {
    this.stopScene();
    clearInterval(this.timer);
  },
  stopScene() {
    clearTimeout(this.bubble);
    this.renderTicket = (this.renderTicket || 0) + 1;
    this.traveller?.stop();
    this.player?.stop();
    this.player = null;
  },
  mountScene() {
    this.stopScene();
    if (!wx.createSelectorQuery) return;
    const ticket = this.renderTicket;
    wx.nextTick(() =>
      wx
        .createSelectorQuery()
        .in(this)
        .select("#living")
        .fields({ node: true })
        .select("#portrait")
        .fields({ node: true })
        .select("#traveller")
        .fields({ node: true })
        .exec((res) => {
          const canvas = res?.[0]?.node;
          if (!canvas || ticket !== this.renderTicket) return;
          const map = res?.[2]?.node;
          if (map && this.data.quest) {
            const { buddy, quest, profile } = this.data;
            this.traveller = Trail.mount(map, buddy, quest, profile, {
              image: () => map.createImage(),
              path: "/art/",
              request: (f) => map.requestAnimationFrame(f),
              cancel: (n) => map.cancelAnimationFrame(n),
              arrive: (i) => {
                if (ticket === this.renderTicket)
                  this.setData({
                    arrived: i,
                    story:
                      "已抵达" +
                      quest.nodes[i].name +
                      "，点亮地名，听听这里的故事吧！",
                  });
              },
            });
          }
          const surface = res?.[1]?.node;
          if (surface) {
            surface.width = 900;
            surface.height = 450;
          }
          canvas.width = 900;
          canvas.height = 450;
          this.player = Living.mount(canvas, {
            surface,
            image: () => surface?.createImage?.() || canvas.createImage(),
            path: "/art/",
            gone: () => false,
            hidden: () => false,
            reduced: () => false,
            request: (fn) => canvas.requestAnimationFrame(fn),
            cancel: (n) => canvas.cancelAnimationFrame(n),
          });
          this.player.update(
            this.data.buddy,
            this.data.reaction.action === "talk"
              ? ""
              : this.data.reaction.action,
            undefined,
            this.data.reaction.before,
          );
        }),
    );
  },
  replay(e) {
    const target = Number(e.currentTarget.dataset.stage);
    if (target > 1 && this.data.buddy.forms[target - 1]?.unlocked) {
      this.setData({ showForms: false });
      this.react("evolve", target);
    }
  },
  refresh() {
    const { profile, day } = this.data;
    const today = Daily.date();
    const selected = day === this.last ? today : day;
    this.last = today;
    try {
      const records = wx.getStorageSync(key) || [];
      const m = Daily.summary(selected, profile, records, this.data.tab);
      if (m.tab === "study" && this.focusStudy) {
        Companion.focusPlan(m);
        this.focusStudy = false;
      }
      const quest = m.tab === "daily" ? Daily.quest(m, records) : null;
      const buddy = Companion.evolve(Companion.look(profile), m.pet);
      if (m.tab === "pet")
        for (const f of buddy.forms) {
          const [x, y, , h] = require("../../utils/portrait").poses[buddy.id][
            f.rig - 1
          ][0];
          f.pin =
            "left:" +
            x / 4 +
            "%;top:" +
            Math.max(10, (y - h * 0.74) / 2) +
            "%;";
        }
      const icon = (id) =>
        ({
          hanzi: "learn-writing",
          diary: "leaf",
          quote: "books",
          extra: "orb",
        })[F.kind(id)] || id;
      this.setData({
        ...m,
        upper:
          m.today && m.level !== "preschool" && m.tab === "study"
            ? require("../../utils/fortnight").plan(Companion, Daily, profile)
                .label
            : "",
        quest,
        arrived: -1,
        story: "",
        giftText: "",
        opening: false,
        book: Daily.taskBook(m, this.data.book, 8),
        school: m.tab === "study" ? Companion.desk(m) : null,
        rows: m.rows.map((t) => ({ ...t, icon: icon(t.id) })),
        records: m.records.map((r) => ({
          ...r,
          icon: icon(r.type),
          label: F.label(r),
        })),
        buddy,
        showForms: false,
        reaction: Companion.response(buddy, ""),
        adopted: !!Companion.bound(profile),
        pets: Companion.roster(profile),
        packCount: Companion.pack(profile).length,
        maxDay: today,
      });
      this.mountScene();
      const speech = quest?.speech || this.data.school?.speech;
      const token = profile + selected + speech + quest?.steps;
      if (speech && token !== this.lastSpeech) {
        this.setData({ "reaction.text": speech, "reaction.action": "talk" });
        this.bubble = setTimeout(
          () =>
            this.setData({ "reaction.text": "摸摸我", "reaction.action": "" }),
          3600,
        );
      }
      this.lastSpeech = token;
    } catch {
      warn("本机记录读取失败");
    }
  },
  weekday(e) {
    const day = e.currentTarget.dataset.day;
    if (day <= Daily.date()) {
      this.setData({ day });
      this.refresh();
    }
  },
  node(e) {
    this.traveller?.tap(e.currentTarget.dataset.index);
    const n = this.data.quest.nodes[e.currentTarget.dataset.index];
    const story = n.name + " · " + n.story;
    this.setData({
      arrived: -1,
      story: this.data.story === story ? "" : story,
    });
    if (this.data.story) wx.pageScrollTo({ selector: ".atlas", duration: 200 });
  },
  gift() {
    const { profile, day, quest, giftText } = this.data;
    if (!quest.box.prize) {
      this.setData({
        giftText: giftText
          ? ""
          : quest.box.tiers
              .map(
                (t) =>
                  t.need +
                  " 项 " +
                  (t.claimed ? "已领" : "+" + t.value + " 分"),
              )
              .join("　"),
      });
      return;
    }
    try {
      const all = wx.getStorageSync(key) || [];
      const prizes = Daily.claim(all, profile, day);
      if (prizes.length) wx.setStorageSync(key, [...prizes, ...all]);
      this.refresh();
      if (prizes.length)
        this.setData({
          opening: true,
          giftText:
            "✦ 已领取 " + Daily.reward(prizes) + " 积分，去给灵宠换颗灵果吧！",
        });
    } catch {
      warn("领取失败，请重新进入");
    }
  },
  parent() {
    wx.navigateTo({ url: "/pages/parent/parent?profile=" + this.data.profile });
  },
  revise(e) {
    const item = this.data.records[e.currentTarget.dataset.index];
    this.edit(item.type, null, item);
  },
  child(e) {
    this.focusStudy = true;
    const profile = e.currentTarget.dataset.id;
    this.setData({ profile, notice: "" });
    this.refresh();
    wx.setStorage({ key: "daily-child", data: profile });
  },
  date(e) {
    this.setData({ day: e.detail.value || Daily.date() });
    this.refresh();
  },
  revisit() {
    this.setData({ day: this.data.revisit });
    this.refresh();
  },
  today() {
    this.setData({ day: Daily.date() });
    this.refresh();
  },
  english(e) {
    if (!this.data.today) return;
    const mode =
      e.currentTarget.dataset.id === "ear"
        ? "ear"
        : e.currentTarget.dataset.id === "dictation"
          ? "course"
          : "read";
    wx.navigateTo({
      url:
        "/pages/english/english?profile=" + this.data.profile + "&mode=" + mode,
    });
  },
  upper() {
    wx.navigateTo({ url: "/pages/shelf/upper?profile=" + this.data.profile });
  },
  bookEntry(e) {
    if (e.currentTarget.dataset.index >= 0) return this.revise(e);
    return this.open(e);
  },
  open(e) {
    if (e.currentTarget.dataset.id === "hanzi") {
      if (this.data.day !== Daily.date())
        return this.edit("hanzi", null, null, true);
      return wx.navigateTo({
        url: "/pages/shelf/dictate?profile=" + this.data.profile,
      });
    }
    if (
      this.data.day === Daily.date() &&
      e.currentTarget.dataset.id === "dictation"
    )
      return this.english(e);
    this.edit(e.currentTarget.dataset.id);
  },
  edit(id, preset, previous = null, historyOnly = false) {
    const { profile, day } = this.data;
    wx.navigateTo({
      url: "/pages/entry/entry",
      success: ({ eventChannel }) =>
        eventChannel.emit("start", {
          profile,
          day,
          id,
          preset,
          previous,
          historyOnly,
        }),
    });
  },
  bookPage(e) {
    const { book } = this.data;
    const page = book.page + Number(e.currentTarget.dataset.step);
    if (page < 0 || page >= book.pageCount) return;
    this.setData({ book: Daily.taskBook(this.data, { ...book, page }, 8) });
  },
  menu(e) {
    this.focusStudy = true;
    this.setData({ tab: e.currentTarget.dataset.id, notice: "" });
    this.today();
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  chooseBuddy(e) {
    return this.data.adopted ? this.adopt(e) : this.tryPet(e);
  },
  tryPet(e) {
    Companion.preview(this.data.profile, e.currentTarget.dataset.id);
    this.refresh();
    wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  scrollPack() {
    wx.pageScrollTo({
      selector: ".pack-title",
      offsetTop: -100,
      duration: 200,
    });
  },
  forms() {
    this.setData({ showForms: !this.data.showForms });
  },
  greet(e) {
    if (
      e.currentTarget.dataset.scene &&
      this.data.reaction.stars >= 0 &&
      this.data.reaction.stars < 3
    )
      return;
    this.react(e.currentTarget.dataset.id);
  },
  react(action, target, before = "") {
    this.player?.update(this.data.buddy, action, target, before);
    clearTimeout(this.bubble);
    this.bubble = setTimeout(
      () => this.setData({ "reaction.text": "摸摸我", "reaction.action": "" }),
      action === "evolve" ? (before === "feed" ? 7300 : 4100) : 2300,
    );
    this.setData({
      reaction: {
        ...Companion.response(this.data.buddy, action, this.data.reaction),
        before,
      },
    });
    if (["start", "feed", "play", "evolve"].includes(action))
      wx.pageScrollTo({ scrollTop: 0, duration: 0 });
  },
  adopt(e) {
    const profile = this.data.profile,
      id = e.currentTarget.dataset.id;
    const b = Companion.roster(profile).find((t) => t.id === id),
      current = Companion.bound(profile)?.id;
    if (!b || b.active) return;
    const select = () => {
      if (
        profile === this.data.profile &&
        Companion.accompany(profile, current, id, !b.owned)
      ) {
        this.setData({ notice: b.name + "来陪你啦！" });
        this.refresh();
        wx.pageScrollTo({ scrollTop: 0, duration: 0 });
      }
    };
    if (b.owned) return select();
    confirmPage({
      title: "领养" + b.name + "（" + b.kind + "）？",
      content:
        Daily.label(profile) +
        " · 让它陪伴你，已有伙伴都会留下，等级和积分不变。",
      confirmText: "确认领养",
      success: (r) => {
        if (r.confirm) select();
      },
    });
  },
  studyLog() {
    this.edit("study", null, null, true);
  },
  studyGo(e) {
    if (!this.data.today) return this.studyLog();
    const { action, id } = e.currentTarget.dataset;
    if (action === "lesson") return this.practice(e);
    if (action === "shelf") return this.shelf(e);
    if (action === "resume")
      return wx.navigateTo({
        url:
          "/pages/shelf/shelf?mode=books&profile=" +
          this.data.profile +
          "&clip=" +
          id,
      });
    this.english(e);
  },
  selectUnit(e) {
    const { profile, level, day } = this.data;
    Companion.chooseUnit(profile, level, day, Number(e.detail.value));
    this.refresh();
  },
  field(e) {
    Companion.selectField(this.data.profile, e.currentTarget.dataset.id);
    this.refresh();
  },
  shelf(e) {
    wx.navigateTo({
      url:
        "/pages/shelf/shelf?profile=" +
        this.data.profile +
        "&mode=" +
        e.currentTarget.dataset.id,
    });
  },
  care(e) {
    if (!Companion.bound(this.data.profile)) return;
    const id = e.currentTarget.dataset.id;
    try {
      const all = wx.getStorageSync(key) || [];
      const entry = Daily.spend(all, this.data.profile, id);
      wx.setStorageSync(key, [entry, ...all]);
      this.setData({ notice: "" });
      const before = this.data.buddy.form.stage;
      this.refresh();
      this.react(
        this.data.buddy.form.stage > before ? "evolve" : id,
        undefined,
        id,
      );
    } catch (err) {
      warn(err.message || "保存失败");
    }
  },
  practice(e) {
    if (!this.data.today) return;
    const profile = this.data.profile,
      course = e.currentTarget.dataset.id;
    const id = Daily.isSubject(profile, course)
      ? "grade3"
      : Daily.level(profile);
    Companion.selectField(profile, Companion.field(course));
    this.setData({ tab: "study" });
    this.refresh();
    wx.navigateTo({
      url:
        "/pages/" + id + "/" + id + "?profile=" + profile + "&course=" + course,
    });
  },
  preview(e) {
    wx.previewImage({ urls: [e.currentTarget.dataset.path] });
  },
  remove(e) {
    const item = this.data.records[e.currentTarget.dataset.index];
    confirmPage({
      title:
        item.status === "approved"
          ? "输入家长码确认删除"
          : item.status === "pending"
            ? "撤回提交和照片？"
            : "删除这条记录及所附照片？",
      editable: item.status === "approved",
      success: (res) => {
        if (!res.confirm) return;
        try {
          const all = wx.getStorageSync(key) || [];
          const current = all.find((r) => r.id === item.id);
          if (!current || current.status !== item.status)
            return warn("请刷新后重试");
          if (current.status === "approved") F.verify(res.content);
          wx.setStorageSync(
            key,
            all.filter((r) => r.id !== item.id),
          );
          if (item.photo)
            fs.unlink({
              filePath: item.photo,
              fail: () => warn("记录已删除，照片清理失败"),
            });
          this.refresh();
        } catch (err) {
          warn(err.message || "删除失败");
        }
      },
    });
  },
});
