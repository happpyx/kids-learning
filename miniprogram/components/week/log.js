const Daily = require("../../utils/daily"),
  F = require("../../utils/family"),
  key = "daily-records-v1";
Component({
  properties: { child: String, kind: String, anchor: String },
  data: { rows: [], active: "", range: null },
  observers: {
    "child,kind,anchor"(child, kind, anchor) {
      if (child && kind && anchor) this.draw(Daily.week(anchor));
    },
  },
  pageLifetimes: {
    show() {
      if (this.data.range) this.draw(this.data.range);
    },
  },
  methods: {
    draw(range) {
      const { child, kind } = this.data;
      const rows = Daily.weekRows(
        wx.getStorageSync(key) || [],
        child,
        kind,
        range,
      ).map((r) => ({ ...r, photos: r.math ? [r.photo] : [] }));
      this.setData({
        practiceDays:
          kind === "study"
            ? require("../../utils/companion").weeklyPractice(child, range)
            : [],
        range,
        rows,
        active: "",
        message: "",
      });
    },
    move(e) {
      const step = e.currentTarget.dataset.step;
      if (step === 1 && this.data.range.last) return;
      this.draw(
        step
          ? Daily.week(this.data.range.start, step)
          : Daily.week(Daily.date()),
      );
    },
    preview(e) {
      wx.previewImage({ urls: [e.currentTarget.dataset.src] });
    },
    revise(e) {
      this.triggerEvent("edit", e.currentTarget.dataset.id);
    },
    prepare(e) {
      const { id, action } = e.currentTarget.dataset;
      const r = this.data.rows.find((r) => r.id === id);
      this.setData({
        active: id,
        comment: action === "comment",
        needsPin: action === "comment" || r.status === "approved",
        content: r.comment || "",
        pin: "",
        message: "",
      });
    },
    cancel() {
      this.setData({ active: "", pin: "" });
    },
    type(e) {
      this.setData({ [e.currentTarget.dataset.field]: e.detail.value });
    },
    save() {
      try {
        const { child, kind, active, range, comment, content, needsPin, pin } =
          this.data;
        const rows = wx.getStorageSync(key) || [],
          r = rows.find(
            (r) =>
              r.id === active &&
              r.profile === child &&
              (r.type === kind || (kind === "study" && (r.english || r.eba))),
          );
        if (
          !r ||
          r.status !== this.data.rows.find((x) => x.id === active).status
        )
          throw Error("记录已变化，请重新进入");
        if (needsPin) {
          if (!F.read().pin) throw Error("请先到家长中心设置家长码");
          F.verify(pin);
        }
        if (comment) {
          if (!content.trim()) throw Error("请输入点评");
          r.comment = content.trim().slice(0, 500);
          wx.setStorageSync(key, rows);
        } else {
          wx.setStorageSync(
            key,
            rows.filter((x) => x.id !== active),
          );
          if (r.photo)
            wx.getFileSystemManager().unlink({ filePath: r.photo, fail() {} });
        }
        this.draw(range);
      } catch (e) {
        this.setData({ message: e.message || "保存失败" });
      }
    },
  },
});
