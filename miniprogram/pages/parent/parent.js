const confirmPage = require("../../utils/confirm-page");
const F = require("../../utils/family");
const D = require("../../utils/daily");
const C = require("../../utils/companion");
const key = "daily-records-v1";
const warn = (e) =>
  wx.showToast({ title: e.message || "操作失败", icon: "none" });
Page({
  data: { locked: true },
  boost(e) {
    this.updateUpper({ boost: e.detail.value });
  },
  light(e) {
    this.updateUpper({ light: e.detail.value });
  },
  selectStart(e) {
    this.updateUpper({ scheduled: e.detail.value });
  },
  clearStart() {
    this.updateUpper({ scheduled: "" });
  },
  updateUpper(patch) {
    if (this.data.locked || !this.data.upper) return;
    try {
      const upper = require("../../utils/fortnight").update(
        C,
        D,
        this.data.profile,
        patch,
      );
      this.setData({ upper });
      wx.showToast({ title: "已保存" });
    } catch (e) {
      warn(e);
    }
  },
  onLoad({ profile }) {
    const spirit = require("../../utils/companion").look(profile);
    this.setData({ skin: spirit.style });
    wx.setNavigationBarColor?.({
      frontColor: "#ffffff",
      backgroundColor: spirit.tone,
    });
    wx.setBackgroundColor?.({ backgroundColor: spirit.sky });

    this.setData({ profile, setup: !F.read().pin });
    wx.setNavigationBarTitle({ title: "家长中心" });
  },
  unlock(e) {
    try {
      const v = e.detail.value;
      F.unlock(v.pin, v.repeat);
      this.refresh(this.data.profile);
    } catch (err) {
      warn(err);
    }
  },
  refresh(p) {
    const data = F.dashboard(D, C, p, wx.getStorageSync(key) || []);
    this.setData({
      ...data,
      paces: C.paces,
      versions: C.versions,
      upper:
        D.level(p) !== "preschool"
          ? require("../../utils/fortnight").plan(C, D, p)
          : null,
      bookLevel: D.level(p),
      syllabus: C.planEditor(
        D.level(p),
        data.plan.syllabus,
        F.read().defaultBooks,
      ),
      ...this.petInfo(p),
      locked: false,
      profile: p,
      grade: F.grades[F.grade(p, D.date())],
      grades: F.grades,
      gradeIndex: F.grade(p, D.date()),
      levels: ["三年级", "五年级"],
      levelIndex: D.level(p) === "grade5" ? 1 : 0,
      reports: data.reports.map((r) => ({ ...r, grade: r.grade })),
    });
  },
  petInfo(p) {
    const current = C.bound(p) || null;
    return {
      current,
      childLabel: D.label(p),
      alternatives: C.pets.filter((b) => b.id !== current?.id),
      showPets: false,
      skin: C.look(p).style,
    };
  },
  togglePets() {
    if (!this.data.locked && this.data.current)
      this.setData({ showPets: !this.data.showPets });
  },
  swapPet(e) {
    const { locked, profile, current, childLabel, alternatives, showPets } =
      this.data;
    if (locked || !current || !showPets) return;
    const next = alternatives.find((b) => b.id === e.currentTarget.dataset.id);
    if (!next) return;
    confirmPage({
      title: "确认更换灵宠",
      content: `把${childLabel}的灵宠从${current.name}换成${next.name}（${next.kind}）？原伙伴仍在，未领养的会加入，等级、成长值和积分不变。`,
      confirmText: "确认更换",
      success: (r) => {
        if (
          !r.confirm ||
          this.gone ||
          this.data.locked ||
          profile !== this.data.profile
        )
          return;
        const ok = C.replacePet(profile, current.id, next.id);
        this.setData(this.petInfo(profile));
        if (!ok) return warn("更换未完成，请重试");
        wx.setNavigationBarColor?.({
          frontColor: "#ffffff",
          backgroundColor: next.tone,
        });
        wx.showToast({ title: "已更换为" + next.name });
      },
    });
  },
  clearFile() {
    if (this.file)
      wx.getFileSystemManager().unlink({
        filePath: this.file.filePath,
        fail() {},
      });
    this.file = null;
  },
  onUnload() {
    this.gone = true;
    this.clearFile();
  },
  openBackup() {
    this.clearFile();
    this.selected = null;
    this.setData({
      backup: !this.data.backup,
      backupMsg: "",
      saved: false,
      fileName: "",
    });
  },
  chooseFile() {
    wx.chooseMessageFile({
      count: 1,
      type: "file",
      extension: ["shb"],
      success: (r) => {
        this.selected = r.tempFiles[0];
        this.setData({ fileName: this.selected.name });
      },
    });
  },
  share() {
    if (this.file)
      wx.shareFileMessage({
        ...this.file,
        fail: () => warn("未完成保存或转发"),
      });
  },
  async transfer(e) {
    if (this.data.working) return;
    const { pass, repeat } = e.detail.value;
    const T = require("./transfer");
    this.setData({ working: true, backupMsg: "正在本机处理…", saved: false });
    try {
      this.clearFile();
      if (e.currentTarget.dataset.mode === "export") {
        this.file = await T.exportFile(pass, repeat);
        if (this.gone) {
          this.clearFile();
          return;
        }
        this.setData({
          saved: true,
          backupMsg:
            "备份已生成，请保存到自己的文件传输助手，退出后临时文件会清除。",
        });
      } else {
        const ok = await T.importFile(pass, this.selected);
        if (ok) this.refresh(this.data.profile);
        this.setData({ backupMsg: ok ? "已恢复家庭档案" : "已取消" });
      }
    } catch (err) {
      this.setData({
        backupMsg: err.message || "操作失败，请检查本机空间和微信版本",
      });
    } finally {
      if (!this.gone) this.setData({ working: false });
    }
  },
  select(e) {
    this.refresh(e.currentTarget.dataset.id);
    wx.pageScrollTo({ selector: ".pet-manager" });
  },
  gotoBooks() {
    wx.pageScrollTo({ selector: ".book-head" });
  },
  setGrade(e) {
    this.setData({ [e.currentTarget.dataset.field]: Number(e.detail.value) });
    const level =
      { 0: "preschool", 3: "grade3", 5: "grade5" }[this.data.gradeIndex] ||
      (this.data.levelIndex ? "grade5" : "grade3");
    this.setData({
      bookLevel: level,
      syllabus: C.planEditor(
        level,
        this.data.plan.level === level ? this.data.plan.syllabus : [],
        F.read().defaultBooks,
      ),
    });
  },
  upgradeBooks() {
    const { bookLevel, syllabus } = this.data;
    this.setData({
      syllabus: syllabus.map((x, i) =>
        x.version ? x : C.switchBook(bookLevel, syllabus, i, 1),
      ),
    });
  },
  setEdition(e) {
    const i = Number(e.currentTarget.dataset.i),
      items = this.data.syllabus.slice();
    items[i] = C.switchBook(
      this.data.bookLevel,
      items,
      i,
      Number(e.detail.value),
    );
    this.setData({ syllabus: items });
  },
  jumpVolume(e) {
    const { i, jump } = e.currentTarget.dataset;
    this.setData({ ["syllabus[" + i + "].index"]: Number(jump) });
  },
  setStudy(e) {
    const { i, field } = e.currentTarget.dataset;
    this.setData({ ["syllabus[" + i + "]." + field]: Number(e.detail.value) });
  },
  schedule(e) {
    this.setData({ "plan.schedule": Number(e.detail.value) });
  },
  save(e) {
    const v = e.detail.value;
    try {
      F.configure(this.data.profile, D.date(), {
        ...v,
        grade: this.data.gradeIndex,
        syllabus: this.data.syllabus.map((x) => ({
          pace: x.pace,
          edition: x.edition,
          clip: x.clips[x.index],
        })),
        level: this.data.levelIndex ? "grade5" : "grade3",
        schedule: this.data.plan.schedule,
        hidden: this.data.tasks
          .filter((t) => !v.visible.includes(t.id))
          .map((t) => t.id),
      });
      this.refresh(this.data.profile);
      wx.showToast({ title: "计划已保存" });
    } catch (err) {
      warn(err);
    }
  },
  photo(e) {
    wx.previewImage({ urls: [e.currentTarget.dataset.path] });
  },
  decide(e) {
    const id = e.currentTarget.dataset.id;
    const rows = wx.getStorageSync(key) || [];
    try {
      const i = rows.findIndex((r) => r.id === id);
      rows[i] = F.decide(
        rows[i],
        e.detail.target.dataset.ok === "yes",
        e.detail.value.note,
      );
      wx.setStorageSync(key, rows);
      this.refresh(this.data.profile);
    } catch (err) {
      warn(err);
    }
  },
});
