async function familyRows() {
  const database = await db;
  return new Promise((resolve, reject) => {
    const q = database.transaction("entries").objectStore("entries").getAll();
    q.onsuccess = () => resolve(q.result);
    q.onerror = () => reject(q.error);
  });
}
const getPreference = (k) => localStorage.getItem(k);
async function restoreArchive(a) {
  const database = await db;
  return new Promise((resolve, reject) => {
    const tx = database.transaction("entries", "readwrite");
    const entries = tx.objectStore("entries");
    const count = entries.count();
    let undo, reason;
    count.onsuccess = () => {
      try {
        if (count.result) throw Error("本机已有记录，换机恢复仅限空白档案");
        undo = Archive.install(
          a,
          getPreference,
          (k, v) => localStorage.setItem(k, v),
          (k) => localStorage.removeItem(k),
        );
        for (const r of a.rows) entries.add(r);
      } catch (err) {
        reason = err;
        tx.abort();
      }
    };
    tx.onabort = () => {
      undo?.();
      reject(reason || Error("恢复失败，请检查可用空间"));
    };
    tx.oncomplete = () => resolve();
  });
}
function backupPage() {
  openPage(
    "家庭备份与换机",
    `<p>包含三个孩子的任务、错题、打卡照片、积分和灵宠。文件只保存在你选择的位置，不包含家长码和临时录音。</p>
 <form id="export-data"><label>设置备份密码<input name="password" autocomplete="new-password" type="password" required minlength="10" placeholder="至少 10 位，遗忘后无法找回"></label>
 <input type="password" name="repeat" autocomplete="new-password" required placeholder="再次输入备份密码">
 <button class="primary">下载加密备份</button></form>
 <hr><h3>在新设备恢复</h3><p>先设置本机家长码。只允许恢复到没有计划、学习记录和宠物的空白档案。</p>
 <form id="import-data"><input name="archive" type="file" required accept=".shb"><input name="password" autocomplete="off" type="password" placeholder="原备份密码" required>
 <button class="primary">检查备份并恢复</button></form><p role="status" aria-live="polite"></p>`,
  );
  const message = sheet.querySelector("[role=status]");
  sheet.scrollTop = 0;
  for (const form of sheet.querySelectorAll("form"))
    form.onsubmit = async (e) => {
      e.preventDefault();
      if (busy) return;
      busy = true;
      const pass = form.elements.password.value;
      const button = form.querySelector("button");
      button.disabled = true;
      message.textContent = "正在本机处理，请稍候…";
      try {
        if (form.id === "export-data") {
          if (pass !== form.elements.repeat.value)
            throw Error("两次密码不一致");
          const bytes = await Archive.seal(
            Archive.snapshot(await familyRows(), getPreference),
            pass,
          );
          const a = document.createElement("a");
          a.href = URL.createObjectURL(
            new Blob([bytes], { type: "application/octet-stream" }),
          );
          a.download = "shanhai-" + Daily.date() + ".shb";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 30000);
          message.textContent = "已生成加密文件，请妥善保管备份和密码。";
        } else {
          const file = form.elements.archive.files[0];
          if (file.size > Archive.limit) throw Error("文件超过 100 MB");
          const a = await Archive.open(await file.arrayBuffer(), pass);
          if (
            !(await confirmPage(
              "已验证备份，含 " + a.rows.length + " 条记录。确认恢复到本机？",
            ))
          ) {
            message.textContent = "已取消";
            return;
          }
          await restoreArchive(a);
          await home();
          message.textContent =
            "已恢复 " + a.rows.length + " 条记录，保留本机家长码。";
        }
        form.reset();
      } catch (err) {
        message.textContent =
          err.message || "操作失败，请检查浏览器支持和可用空间";
      } finally {
        busy = false;
        button.disabled = false;
        message.scrollIntoView({ block: "nearest" });
      }
    };
}
