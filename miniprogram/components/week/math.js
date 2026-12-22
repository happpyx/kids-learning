const Printed = require("../../utils/arithmetic"),
  C = require("../../utils/companion");
Component({
  properties: { photos: Array, child: String, day: String },
  data: { active: false, lines: "", message: "" },
  observers: {
    photos() {
      this.ticket = (this.ticket || 0) + 1;
      this.setData({ active: false });
    },
  },
  methods: {
    read(e) {
      const ticket = (this.ticket = (this.ticket || 0) + 1);
      this.setData({ active: true, lines: "", message: "正在识别…" });
      const fail = () => {
        if (this.ticket === ticket)
          this.setData({ message: "未识别到完整算式，可以手动输入。" });
      };
      try {
        const canvas = wx.createOffscreenCanvas({
            type: "2d",
            width: 1,
            height: 1,
          }),
          img = canvas.createImage();
        img.onerror = fail;
        img.onload = () => {
          if (ticket !== this.ticket) return;
          try {
            const k = Math.min(1, 1800 / Math.max(img.width, img.height));
            canvas.width = Math.round(img.width * k);
            canvas.height = Math.round(img.height * k);
            const ctx = canvas.getContext("2d");
            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
            const lines = Printed.read(
              ctx.getImageData(0, 0, canvas.width, canvas.height),
            );
            if (!lines.length) return fail();
            this.setData({
              lines: lines.join("\n"),
              message: "请先对照照片核实算式，确认后错题将收入错题本。",
            });
          } catch {
            fail();
          }
        };
        img.src = this.data.photos[e.currentTarget.dataset.index];
      } catch {
        fail();
      }
    },
    type(e) {
      this.setData({ lines: e.detail.value });
    },
    check() {
      const { lines, child, day } = this.data;
      try {
        this.setData({ message: Printed.collect(C, child, day, lines) });
      } catch (e) {
        this.setData({ message: e.message });
      }
    },
  },
});
