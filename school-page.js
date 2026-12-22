const importsInProgress = new Map();
async function schoolPage(previous) {
  const child = profile,
    date = previous?.day || day;
  const work = Daily.schoolwork(child, date, records, previous);
  const review =
    !!previous || Family.plan(child, date).review.includes("homework");
  const key = Daily.draftKey(child, date, previous);
  await importsInProgress.get(key);
  const database = await db;
  const saved = await new Promise((ok, fail) => {
    const req = database.transaction("drafts").objectStore("drafts").get(key);
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fail(req.error);
  });
  if (child !== profile) return;
  const initial = Daily.restoreWork(work, saved);
  let selected = work.subjects.find((s) => s.name === initial),
    stream,
    pending = false,
    cameraTarget,
    fileTarget,
    singleCamera = false;
  openPage(
    "学校作业",
    `<form class="assignment check-form">
 ${previous ? `<p class="work-hint">修改建议 · ${escapeHTML(previous.note || "请重新上传")}</p>` : ""}
 <div class="draft-status" role="status">该设备自动保存草稿</div>
 <section class="work-block">
 <div class="work-heading"><b>选择科目</b><span>已提交 ${work.count} 页</span></div>
 <p class="work-hint">${work.required ? "必交科目 · " + escapeHTML(work.required) : "先选科目，再拍照或从相册多选"}</p>
 <div class="work-subjects">${work.subjects.map((s, i) => `<button type="button" data-subject="${s.name}">${s.name}<span></span></button>`).join("")}</div>
 <label class="work-title">作业名称（选填）<input name="title" maxlength="40" placeholder="例如：练习册第 12 页"></label>
 <div class="work-actions">
 <button type="button" class="snap"><img src="art/homework.svg" alt="">连续拍照</button>
 <label class="album">相册多选<input class="photo-input" type="file" accept="image/*" multiple aria-label="相册多选"></label>
 </div>
 <input type="file" hidden accept="image/*" capture="environment" class="fallback">
 <div class="camera-tools" hidden><video autoplay muted playsinline></video><div class="work-actions"><button type="button" class="snap shutter">拍一页</button><button type="button" class="album finish-camera">拍好了</button></div></div>
 </section>
 <section class="work-block">
 <div class="work-heading"><b>待提交作业</b><span class="photo-state" aria-live="polite"></span></div>
 <div class="work-gallery"></div>
 <p class="work-privacy">请拍全纸张四角，避开姓名和人脸</p>
 </section>
 <p role="alert"></p><button class="primary" type="submit"></button></form>`,
  );
  const form = sheet.querySelector("form"),
    q = (s) => form.querySelector(s),
    gallery = q(".work-gallery"),
    error = q("[role=alert]"),
    title = form.elements.title,
    submit = q(".primary"),
    camera = q(".camera-tools"),
    video = q("video"),
    fallback = q(".fallback");
  const signal = q(".draft-status");
  if (saved) signal.textContent = "已恢复本机草稿";
  let saveTicket = 0;
  function persist() {
    const ticket = ++saveTicket;
    signal.textContent = "正在保存草稿…";
    try {
      const tx = database.transaction("drafts", "readwrite");
      tx.objectStore("drafts").put(Daily.draftData(work, selected.name), key);
      tx.oncomplete = () => {
        if (ticket === saveTicket) signal.textContent = "草稿已自动保存到本机";
      };
      tx.onabort = () => {
        if (ticket === saveTicket)
          signal.textContent = "草稿未保存，请检查本机空间";
      };
    } catch {
      signal.textContent = "草稿未保存，请检查本机空间";
    }
  }
  const buttons = [...form.querySelectorAll("[data-subject]")];
  function update() {
    const active = work.subjects.filter((s) => s.photos.length);
    const n = active.reduce((sum, s) => sum + s.photos.length, 0);
    buttons.forEach((button, i) => {
      const s = work.subjects[i];
      button.setAttribute("aria-pressed", s === selected);
      button.querySelector("span").textContent = s.photos.length
        ? s.photos.length + " 页待交"
        : s.status;
    });
    title.value = selected.suffix;
    q(".photo-state").textContent = active.length + " 科 · " + n + " 页";
    submit.textContent =
      (review ? "统一提交家长审核" : "统一提交作业") +
      (n ? " · " + n + " 页" : "");
    submit.disabled = !n || pending || !!stream;
    gallery.innerHTML =
      active
        .map(
          (s) =>
            `<div class="work-group" data-group="${s.name}"><div class="group-title">${s.name} · ${s.photos.length} 页${s.suffix ? "　" + escapeHTML(s.suffix) : ""}</div><div class="work-pages">${s.photos.map((_, i) => `<div class="paper" data-page="${i}"><button type="button" class="paper-preview" aria-expanded="false"><img alt="${s.name}第 ${i + 1} 页，点击放大"><span>${i + 1}</span></button><div class="paper-actions"><button type="button" data-action="retake">重拍</button><button type="button" data-action="remove">删除</button></div>${s.name === "数学" ? '<button type="button" class="check-paper" data-action="math">检查算式</button>' : ""}</div>`).join("")}</div><div class="math-host"></div></div>`,
        )
        .join("") ||
      '<div class="empty-work">还没有照片，添加后可在这里检查每一页</div>';
    const photos = active.flatMap((s) => s.photos);
    gallery.querySelectorAll("img").forEach((img, i) => (img.src = photos[i]));
  }
  function lock(value) {
    pending = value;
    form
      .querySelectorAll("button,input")
      .forEach((el) => (el.disabled = value));
    if (!value) update();
  }
  function stop() {
    stream?.getTracks().forEach((track) => track.stop());
    video.srcObject = null;
    stream = null;
    camera.hidden = true;
    cameraTarget = null;
  }
  function pause() {
    if (document.hidden && stream) {
      stop();
      update();
    }
  }
  document.addEventListener("visibilitychange", pause);
  window.addEventListener("pagehide", stop);
  sheet.cleanup = () => {
    stop();
    document.removeEventListener("visibilitychange", pause);
    window.removeEventListener("pagehide", stop);
  };
  function put(target, photo) {
    if (target.index == null) target.group.photos.push(photo);
    else target.group.photos[target.index] = photo;
    persist();
  }
  function importFiles(input, target) {
    if (pending) return;
    const job = processFiles(input, target);
    importsInProgress.set(key, job);
    job.finally(() => importsInProgress.delete(key));
  }
  async function processFiles(input, target) {
    const files = Array.from(input.files);
    input.value = "";
    if (!files.length || pending) return;
    lock(true);
    let failed = 0;
    for (const [i, file] of files.entries()) {
      error.textContent = "正在处理 " + (i + 1) + " / " + files.length + " 页…";
      try {
        put(target, await compress(file));
      } catch {
        failed++;
      }
    }
    error.textContent = failed ? failed + " 张照片读取失败，请重新选择" : "";
    lock(false);
  }
  q(".album input").onchange = (e) => {
    stop();
    importFiles(e.target, { group: selected });
  };
  fallback.onchange = () => importFiles(fallback, fileTarget);
  async function start(target) {
    stop();
    error.textContent = "";
    fileTarget = target;
    if (singleCamera || !navigator.mediaDevices?.getUserMedia)
      return fallback.click();
    lock(true);
    try {
      const media = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 2048 },
          height: { ideal: 1536 },
        },
        audio: false,
      });
      if (!form.isConnected || document.hidden) {
        media.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = media;
      cameraTarget = target;
      camera.hidden = false;
      video.srcObject = stream;
      await video.play();
      q(".shutter").textContent = target.index == null ? "拍一页" : "替换本页";
      camera.scrollIntoView({ block: "center" });
    } catch {
      stop();
      if (form.isConnected) {
        error.textContent = "连续拍照不可用，可单张拍摄或从相册多选。";
        singleCamera = true;
        q(".work-actions .snap").lastChild.textContent = "拍照";
        fallback.disabled = false;
        fallback.click();
      }
    } finally {
      lock(false);
    }
  }
  q(".work-actions .snap").onclick = () => start({ group: selected });
  q(".finish-camera").onclick = () => {
    stop();
    update();
  };
  q(".shutter").onclick = () => {
    if (!stream || !video.videoWidth) return;
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 1800 / Math.max(video.videoWidth, video.videoHeight));
    canvas.width = video.videoWidth * scale;
    canvas.height = video.videoHeight * scale;
    canvas.getContext("2d").drawImage(video, 0, 0, canvas.width, canvas.height);
    put(cameraTarget, canvas.toDataURL("image/jpeg", 0.86));
    if (cameraTarget.index != null) stop();
    else
      q(".shutter").textContent = "再拍一页 · 已拍 " + selected.photos.length;
    update();
  };
  title.oninput = () => {
    selected.suffix = title.value;
    persist();
  };
  title.onchange = () => {
    const label = gallery.querySelector(
      '[data-group="' + selected.name + '"] .group-title',
    );
    if (label)
      label.textContent =
        selected.name +
        " · " +
        selected.photos.length +
        " 页 " +
        selected.suffix;
  };
  buttons.forEach(
    (button, i) =>
      (button.onclick = () => {
        stop();
        selected = work.subjects[i];
        persist();
        update();
      }),
  );
  gallery.onclick = (e) => {
    const tile = e.target.closest(".paper"),
      button = e.target.closest("button");
    if (!tile || !button || pending) return;
    const group = work.subjects.find(
        (s) => s.name === tile.closest(".work-group").dataset.group,
      ),
      index = Number(tile.dataset.page);
    if (button.dataset.action === "math") {
      const host = tile.closest(".work-group").querySelector(".math-host");
      mathPanel(host, group.photos[index], child, date);
      host.scrollIntoView({ block: "nearest" });
      return;
    }
    if (button.dataset.action === "remove") {
      stop();
      group.photos.splice(index, 1);
      persist();
      update();
    } else if (button.dataset.action === "retake") {
      selected = group;
      update();
      start({ group, index });
    } else {
      const large = tile.classList.toggle("large");
      button.setAttribute("aria-expanded", large);
      tile.scrollIntoView({ block: "nearest" });
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy || pending || stream || submit.disabled) return;
    busy = true;
    lock(true);
    try {
      const batch = Daily.schoolBatch(child, date, work, previous);
      await storage({ batch, draft: key, revision: previous?.id });
      if (form.isConnected) sheet.close();
      await home();
    } catch (err) {
      error.textContent = err.message;
      lock(false);
    } finally {
      busy = false;
    }
  };
  update();
  mountWeek(sheet, "homework", date);
}
