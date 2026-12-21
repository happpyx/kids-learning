const viewport = document.getElementById("screen");
const banner = `<div class="demo-banner"><span class="demo-banner-text">界面演示版 · 所有交互为模拟，数据不会保存</span></div>`;

function render() {
  const map = {
    index: renderIndex,
    preschool: renderPreschool,
    grade3: renderGrade3,
    grade5: renderGrade5,
  };
  viewport.innerHTML = map[S.page]();
  document
    .querySelectorAll(".nav-tab")
    .forEach((t) => t.classList.toggle("on", t.dataset.page === S.page));
}

document.getElementById("navTabs").addEventListener("click", (e) => {
  const t = e.target.closest(".nav-tab");
  if (!t) return;
  window.scrollTo(0, 0);
  S.page = t.dataset.page;
  render();
});
viewport.addEventListener("click", (e) => {
  const el = e.target.closest("[data-act]");
  if (!el) return;
  handle(el.dataset.act, el.dataset.v);
  render();
  if (el.dataset.act === "open-child") window.scrollTo(0, 0);
});
render();
