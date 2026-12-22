const F = require("../../utils/family");
const Companion = require("../../utils/companion");
const Daily = require("../../utils/daily");
const key = "daily-records-v1";
const fs = wx.getFileSystemManager();
const warn = (msg) => wx.showToast({ title: msg, icon: "none" });
Page({
  data: { busy: false, photo: "", task: null },
  onLoad() {
    this.getOpenerEventChannel().on(
      "start",
      ({ profile, day, id, preset, previous, historyOnly }) => {
        this.setData({
          profile,
          day,
          buddy: Companion.look(profile),
          onlyHistory:
            historyOnly ||
            (!previous && day !== Daily.date() && id !== "study"),
          rows: Daily.choices(profile, day),
        });
        this.edit(id, preset, previous);
        wx.setNavigationBarTitle({
          title: historyOnly ? "学习记录" : this.data.task.name,
        });
      },
    );
  },
  edit(id, preset, previous = null) {
    const task = Daily.tasks.find((t) => t.id === id) ||
      this.data.rows.find((t) => t.id === id) || {
        id,
        name: "家长任务",
        options: [],
      };
    const extra = F.kind(id) === "extra";
    this.previous = previous;
    const work =
      id === "homework"
        ? Daily.schoolwork(
            this.data.profile,
            previous?.day || this.data.day,
            wx.getStorageSync(key) || [],
            previous,
          )
        : null;
    let selected, draft;
    if (work) {
      this.draftKey = Daily.draftKey(
        this.data.profile,
        previous?.day || this.data.day,
        previous,
      );
      draft = wx.getStorageSync(this.draftKey);
      selected = Daily.restoreWork(work, draft);
    }
    this.setData({
      draftStatus: draft ? "已恢复本机草稿" : "该设备自动保存草稿",
      task: { ...task, extra },
      work,
      selected: work ? work.subjects.findIndex((s) => s.name === selected) : 0,
      photoCount: work
        ? work.subjects.reduce((n, s) => n + s.photos.length, 0)
        : 0,
      subjectCount: work
        ? work.subjects.filter((s) => s.photos.length).length
        : 0,
      camera: false,
      body: previous?.body || "",
      source: previous?.source || "",
      note: previous?.note || "",
      review:
        id === "study" ||
        !!previous ||
        F.plan(this.data.profile, Daily.date()).review.includes(F.kind(id)),
      title:
        previous?.title ||
        (extra
          ? task.name
          : id === "system"
            ? Daily.mission(this.data.day)
            : preset || task.options[0] || ""),
      photo: previous?.photo || "",
      minutes: previous?.minutes || "",
      finished: !!preset,
    });
  },
  editRecord(e) {
    const previous = (wx.getStorageSync(key) || []).find(
      (r) =>
        r.id === e.detail &&
        r.profile === this.data.profile &&
        r.status === "returned",
    );
    if (!previous) return;
    const { profile, day } = this.data;
    wx.navigateTo({
      url: "/pages/entry/entry",
      success: ({ eventChannel }) =>
        eventChannel.emit("start", {
          profile,
          day: previous.day,
          id: previous.type,
          previous,
        }),
    });
  },
  persistDraft() {
    if (!this.data.work) return;
    const { work, selected } = this.data;
    const before = wx.getStorageSync(this.draftKey);
    const copy = Daily.draftData(work, work.subjects[selected].name);
    const created = [];
    const prefix = wx.env?.USER_DATA_PATH + "/school-";
    try {
      for (const s of Object.values(copy.groups)) {
        s.photos = s.photos.map((path) => {
          if (
            !fs.copyFileSync ||
            path === this.previous?.photo ||
            path.startsWith(prefix)
          )
            return path;
          const dst =
            prefix +
            Date.now() +
            "-" +
            Math.random().toString(36).slice(2) +
            ".jpg";
          fs.copyFileSync(path, dst);
          created.push(dst);
          return dst;
        });
      }
      wx.setStorageSync(this.draftKey, copy);
    } catch {
      created.forEach((filePath) => fs.unlink({ filePath, fail() {} }));
      this.setData({ draftStatus: "草稿未保存，请检查本机空间" });
      return;
    }
    Daily.restoreWork(work, copy);
    this.setData({ work, draftStatus: "草稿已自动保存到本机" });
    const keep = new Set(work.subjects.flatMap((s) => s.photos));
    for (const s of Object.values(before?.groups || {}))
      for (const path of s.photos) {
        if (
          path.startsWith(prefix) &&
          path !== this.previous?.photo &&
          !keep.has(path)
        )
          fs.unlink({ filePath: path, fail() {} });
      }
  },
  close() {
    if (!this.data.busy) {
      wx.navigateBack();
    }
  },
  selectSubject(e) {
    if (this.data.busy || this.snapping) return;
    this.setData({ selected: e.currentTarget.dataset.index, camera: false });
    this.persistDraft();
  },
  nameWork(e) {
    const { work, selected } = this.data;
    work.subjects[selected].suffix = e.detail.value;
    this.setData({ work });
    this.persistDraft();
  },
  updatePhotos(index, photos) {
    const groups = this.data.work.subjects.map((s, i) =>
      i === index ? { ...s, photos } : s,
    );
    this.setData({
      work: { ...this.data.work, subjects: groups },
      photoCount: groups.reduce((n, s) => n + s.photos.length, 0),
      subjectCount: groups.filter((s) => s.photos.length).length,
    });
    this.persistDraft();
  },
  removePage(e) {
    if (this.data.busy || this.snapping) return;
    const { group, index } = e.currentTarget.dataset;
    this.stopCamera();
    this.updatePhotos(
      group,
      this.data.work.subjects[group].photos.filter((_, i) => i !== index),
    );
  },
  previewWork(e) {
    const { group, index } = e.currentTarget.dataset;
    const urls = this.data.work.subjects[group].photos;
    wx.previewImage({ urls, current: urls[index] });
  },
  openCamera(e) {
    if (this.data.singleCamera) return this.pick(e);
    if (this.data.busy || this.snapping) return;
    const { group, index } = e.currentTarget.dataset;
    this.replaceIndex = index;
    this.setData(
      {
        camera: true,
        selected: group ?? this.data.selected,
        retake: index != null,
      },
      () => wx.pageScrollTo({ selector: ".camera-tools", duration: 100 }),
    );
  },
  stopCamera() {
    this.replaceIndex = null;
    this.setData({ camera: false });
  },
  cameraError() {
    if (!this.data.camera) return;
    this.setData({ camera: false, singleCamera: true });
    warn("请使用单张拍照或从相册多选");
  },
  capture() {
    if (this.snapping || !this.data.camera) return;
    const group = this.data.selected,
      index = this.replaceIndex;
    this.snapping = true;
    wx.createCameraContext().takePhoto({
      quality: "high",
      success: (r) => {
        if (!this.data.camera) return;
        this.addPhotos(group, index, [r.tempImagePath]);
        if (index != null) this.stopCamera();
      },
      fail: () => warn("拍照失败，请重试"),
      complete: () => {
        this.snapping = false;
      },
    });
  },
  addPhotos(group, index, files) {
    const photos = this.data.work.subjects[group].photos.slice();
    if (index != null) photos[index] = files[0];
    else photos.push(...files);
    this.updatePhotos(group, photos);
  },
  type(e) {
    this.setData({ [e.currentTarget.dataset.field]: e.detail.value });
  },
  choose(e) {
    this.setData({
      title: e.currentTarget.dataset.value,
    });
  },
  pick(e) {
    if (this.data.busy || this.snapping) return;
    const {
      group = this.data.selected,
      index,
      source,
    } = e?.currentTarget.dataset || {};
    if (this.data.work) this.stopCamera();
    wx.chooseMedia({
      count: this.data.work && source === "album" ? 9 : 1,
      mediaType: ["image"],
      sourceType: e?.currentTarget.dataset.source
        ? [e.currentTarget.dataset.source]
        : ["camera", "album"],
      sizeType: ["compressed"],
      success: (res) =>
        this.data.work
          ? this.addPhotos(
              group,
              index,
              res.tempFiles.map((f) => f.tempFilePath),
            )
          : this.setData({ photo: res.tempFiles[0].tempFilePath }),
      fail: (err) => {
        if (!err.errMsg.includes("cancel"))
          warn("无法选择照片，请检查相机和相册权限");
      },
    });
  },
  saveWork() {
    const { profile, day, work } = this.data;
    let batch;
    try {
      batch = Daily.schoolBatch(
        profile,
        this.previous?.day || day,
        work,
        this.previous,
      );
    } catch (err) {
      return warn(err.message);
    }
    this.setData({ busy: true });
    const saved = [];
    const remove = (path) => fs.unlink({ filePath: path, fail() {} });
    const fail = () => {
      saved.forEach(remove);
      this.setData({ busy: false });
      warn("未提交，请检查存储空间后重试");
    };
    const next = (i) => {
      if (i < batch.length) {
        const row = batch[i];
        if (
          row.photo === this.previous?.photo ||
          row.photo.startsWith(wx.env?.USER_DATA_PATH + "/school-")
        )
          return next(i + 1);
        return fs.saveFile({
          tempFilePath: row.photo,
          success: (r) => {
            saved.push(r.savedFilePath);
            row.photo = r.savedFilePath;
            next(i + 1);
          },
          fail,
        });
      }
      try {
        const rows = wx.getStorageSync(key) || [];
        if (
          this.previous &&
          !rows.some(
            (r) =>
              r.id === this.previous.id &&
              r.profile === profile &&
              r.status === "returned",
          )
        )
          throw Error("记录已变更");
        wx.setStorageSync(key, [
          ...batch,
          ...rows.filter((r) => r.id !== this.previous?.id),
        ]);
      } catch {
        return fail();
      }
      wx.removeStorageSync?.(this.draftKey);
      if (
        this.previous?.photo &&
        !batch.some((r) => r.photo === this.previous.photo)
      )
        remove(this.previous.photo);
      this.setData({ busy: false });
      this.close();
      wx.showToast({
        title: batch.some((r) => r.status) ? "等待家长审核" : "作业已提交",
      });
    };
    next(0);
  },
  save() {
    const { profile, day, task, title, minutes, photo, busy } = this.data;
    if (busy) return;
    if (this.data.work) return this.saveWork();
    let entry;
    try {
      entry = Daily.record(
        profile,
        this.previous?.day || day,
        task.id,
        title,
        minutes,
        photo,
        this.data.body,
        this.data.source,
        this.previous,
      );
      if (task.id === "study") entry = Daily.manual(entry);
    } catch (e) {
      return warn(e.message);
    }
    this.setData({ busy: true });
    const commit = (path) => {
      try {
        const records = wx.getStorageSync(key) || [];
        if (
          this.previous &&
          !records.some((r) => r.id === entry.id && r.status === "returned")
        )
          throw Error("记录已变更");
        wx.setStorageSync(key, [
          { ...entry, photo: path },
          ...records.filter((r) => r.id !== entry.id),
        ]);
      } catch {
        if (path && path !== this.previous?.photo)
          fs.unlink({ filePath: path });
        this.setData({ busy: false });
        warn("保存失败，请检查本机空间");
        return;
      }
      this.setData({ busy: false });
      if (this.previous?.photo && path !== this.previous.photo)
        fs.unlink({ filePath: this.previous.photo });
      this.close();
      wx.showToast({ title: entry.status ? "等待家长审核" : "打卡成功" });
    };
    if (!photo || photo === this.previous?.photo) return commit(photo);
    fs.saveFile({
      tempFilePath: photo,
      success: (res) => commit(res.savedFilePath),
      fail: () => {
        this.setData({ busy: false });
        warn("照片保存失败，请检查本机空间");
      },
    });
  },
  preview(e) {
    wx.previewImage({ urls: [e.currentTarget.dataset.path] });
  },
  clearPhoto() {
    this.setData({ photo: "" });
  },
});
