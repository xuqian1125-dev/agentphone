/* 时间轴动画引擎：画面完全由 window.__render(t) 决定（t 为秒），逐帧截图时结果确定。
 * 声明式属性（时间写成 "第几句+偏移"，如 "2+0.4"；s = 场景开始，e = 场景结束）：
 *   data-in / data-out   出现 / 消失；data-a 动画（up fade left right scale pop slide rise none），data-d 时长
 *   data-on="a,b"        要点高亮区间（设置 CSS 变量 --on）
 *   data-type            打字机；data-cps 每秒字数
 *   data-count + data-to 数字滚动；data-fmt int|f1；data-cd 时长
 *   data-bar + data-to   进度条宽度；data-draw 描线（SVG path）
 *   data-sfx             音效（在 data-in 或 data-sfx-at 的时刻）
 *   data-float="振幅,速度,相位"  轻微漂浮
 * 预览：index.html?play 实时播放（带声音）；index.html?t=63.5 定格到某一秒。
 */
(() => {
  const TL = window.__TL;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const eo = (x) => 1 - Math.pow(1 - clamp(x), 3);
  const eio = (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const back = (x) => { x = clamp(x); const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

  // ---------------- 图标（24×24 线性图标） ----------------
  const IC = {
    phone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    phonedown: '<path d="M10.7 13.3a16 16 0 0 0 3.4 2.6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L9 10.9"/><path d="M22 2 2 22"/>',
    phonefwd: '<path d="M19 1l4 4-4 4"/><path d="M15 5h8"/><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    message: '<path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8z"/>',
    sms: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
    idcard: '<rect x="2" y="5" width="20" height="14" rx="2"/><circle cx="8" cy="11" r="2"/><path d="M5 16c.6-1.4 1.7-2 3-2s2.4.6 3 2M14 10h5M14 14h4"/>',
    scanface: '<path d="M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    sparkles: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z"/>',
    users: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    checksq: '<path d="M9 11l3 3L22 4"/><path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>',
    checkcircle: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="M22 4 12 14l-3-3"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',
    shieldck: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
    chart: '<path d="M12 20V10M18 20V4M6 20v-4"/>',
    lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    eyeoff: '<path d="M17.9 17.9A10 10 0 0 1 12 20c-7 0-11-8-11-8a18.5 18.5 0 0 1 5.1-5.9M9.9 4.2A9 9 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.2 3.2M14.1 14.1a3 3 0 1 1-4.2-4.2M1 1l22 22"/>',
    userminus: '<path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><path d="M23 11h-6"/>',
    wallet: '<path d="M20 12V8H6a2 2 0 0 1 0-4h12v4"/><path d="M4 6v12a2 2 0 0 0 2 2h14v-4"/><path d="M18 12a2 2 0 0 0 0 4h4v-4z"/>',
    mic: '<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v3"/>',
    micoff: '<path d="M1 1l22 22M9 9v3a3 3 0 0 0 5.1 2.1M15 9.3V5a3 3 0 0 0-5.9-.6"/><path d="M17 16.9A7 7 0 0 1 5 12v-2m14 0v2c0 .8-.1 1.5-.4 2.2M12 19v3"/>',
    bot: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4H8M2 14h2M20 14h2M15 13v2M9 13v2"/>',
    alert: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>',
    search: '<circle cx="11" cy="11" r="8"/><path d="M21 21l-4.4-4.4"/>',
    monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
    smartphone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    layers: '<path d="M12 2 2 7l10 5 10-5z"/><path d="M2 17l10 5 10-5M2 12l10 5 10-5"/>',
    receipt: '<path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1z"/><path d="M16 8H8M16 12H8M13 16H8"/>',
    headset: '<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>',
    trend: '<path d="M23 6l-9.5 9.5-5-5L1 18"/><path d="M17 6h6v6"/>',
    pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    mappin: '<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
    grid: '<circle cx="5" cy="5" r="1.4"/><circle cx="12" cy="5" r="1.4"/><circle cx="19" cy="5" r="1.4"/><circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/><circle cx="5" cy="19" r="1.4"/><circle cx="12" cy="19" r="1.4"/><circle cx="19" cy="19" r="1.4"/>',
    volume: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
    camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    play: '<path d="M6 4l14 8-14 8z"/>',
    transfer: '<path d="M17 1l4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14M7 23l-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
    trash: '<path d="M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M10 11v6M14 11v6M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
    server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    phonespark: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M12 7.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1z" fill="currentColor" stroke="none"/><path d="M10.5 18.5h3"/>',
  };
  $$("i[data-ic]").forEach((el) => { el.innerHTML = `<svg class="ic" viewBox="0 0 24 24">${IC[el.dataset.ic] || ""}</svg>`; });

  // ---------------- 插画：人像（虚构）、证件（示例） ----------------
  const face = (bg, eyeCls = "") => `<svg viewBox="0 0 120 140" width="100%" height="100%" preserveAspectRatio="xMidYMid slice">
    <rect width="120" height="140" fill="${bg}"/>
    <path d="M14 140c4-30 22-42 46-42s42 12 46 42z" fill="#4c7dff"/>
    <rect x="51" y="82" width="18" height="22" rx="7" fill="#e7b48f"/>
    <path d="M29 64c0-27 14-42 31-42s31 15 31 42c0 12-2 26-6 34H35c-4-8-6-22-6-34z" fill="#2b2733"/>
    <ellipse cx="60" cy="62" rx="22" ry="27" fill="#f3c9a6"/>
    <path d="M37 60c3-19 13-28 25-28 12 0 22 10 23 26-11-3-21-9-26-18-5 10-13 17-22 20z" fill="#2b2733"/>
    <g class="${eyeCls}"><ellipse cx="51" cy="64" rx="2.6" ry="2.8" fill="#2b2733"/><ellipse cx="69" cy="64" rx="2.6" ry="2.8" fill="#2b2733"/></g>
    <path d="M54 78c3 2.6 9 2.6 12 0" stroke="#c46f5c" stroke-width="2.2" fill="none" stroke-linecap="round"/></svg>`;
  $$("[data-av]").forEach((el) => {
    const k = el.dataset.av;
    el.innerHTML = face(k === "id" ? "#dfe8f5" : k === "cam" ? "#e9eef7" : "#e8eefb", k === "live" ? "eyes" : "");
  });
  $$(".idc").forEach((el) => {
    el.style.cssText += ";width:330px;height:208px;border-radius:14px;background:linear-gradient(135deg,#f4f7fc,#dde7f6);color:#1e293b;padding:16px 18px;font-size:12px;line-height:1.75;overflow:hidden";
    el.innerHTML = `<div style="position:absolute;right:14px;top:30px;width:84px;height:104px;border-radius:6px;overflow:hidden">${face("#cfdcf0")}</div>
      <div style="font-weight:700;font-size:13px;color:#3366ff;letter-spacing:1px">示例证件 · SAMPLE</div>
      <div><span style="color:#64748b">姓名</span>&nbsp; <b style="font-size:15px">陈晓雨</b></div>
      <div><span style="color:#64748b">性别</span>&nbsp; 女 &nbsp;&nbsp;<span style="color:#64748b">民族</span>&nbsp; 汉</div>
      <div><span style="color:#64748b">出生</span>&nbsp; 1994 年 5 月 12 日</div>
      <div style="width:200px"><span style="color:#64748b">住址</span>&nbsp; 浙江省杭州市西湖区示例路 1 号</div>
      <div style="margin-top:6px;letter-spacing:1.5px"><span style="color:#64748b;letter-spacing:0">号码</span>&nbsp; 3301 06** **** **2468</div>
      <div style="position:absolute;left:40px;top:70px;font-size:46px;font-weight:700;color:rgba(51,102,255,.08);transform:rotate(-18deg)">SAMPLE</div>`;
  });

  // ---------------- 状态栏、灵动岛 ----------------
  $$(".screen").forEach((s) => s.insertAdjacentHTML("afterbegin", '<div class="island"></div>'));
  $$(".scr").forEach((s) => {
    const dark = s.classList.contains("home") || s.classList.contains("callbg") || s.classList.contains("dark");
    s.insertAdjacentHTML("afterbegin", `<div class="sbar${dark ? " lt" : ""}" style="position:absolute;top:0"><span>14:32</span><span class="si"><span class="sig"><b style="height:4px"></b><b style="height:6px"></b><b style="height:9px"></b><b style="height:12px"></b></span>5G<span class="bat"></span></span></div>`);
  });

  // ---------------- 波形 ----------------
  const mkBars = (el, n, color) => { if (!el) return []; el.innerHTML = Array.from({ length: n }, () => `<b style="background:${color}"></b>`).join(""); return [...el.children]; };
  const commBars = mkBars($("#comm-wave"), 26, "#7aa2ff");
  const agentBars = mkBars($("#agent-wave"), 40, "#b9a6ff");
  const flowBars = mkBars($("#flow-wave"), 16, "rgba(255,255,255,.9)");
  const waveH = (t, i, amp, base) => base + amp * Math.abs(Math.sin(t * 7.1 + i * 0.9) * Math.sin(t * 3.3 + i * 0.37 + 1.3));
  flowBars.forEach((b, i) => { b.style.height = waveH(0.7, i, 16, 4) + "px"; b.style.width = "3px"; });

  // 管理台：通话趋势图
  const chart = $("#chart");
  if (chart) {
    const W = 890, H = 290, L = 44, B = 30, T = 10;
    const hrs = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18];
    const ai = [180, 420, 560, 600, 330, 470, 640, 690, 0, 0, 0].slice(0, 8);
    const hu = [40, 120, 160, 150, 80, 110, 180, 190, 0, 0, 0].slice(0, 8);
    const x = (i) => L + (i * (W - L - 10)) / (hrs.length - 1), y = (v) => T + (H - B - T) * (1 - v / 800);
    const path = (a) => a.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
    let g = "";
    [0, 200, 400, 600, 800].forEach((v) => { g += `<line x1="${L}" x2="${W - 10}" y1="${y(v)}" y2="${y(v)}" stroke="#eef1f6"/><text x="${L - 10}" y="${y(v) + 4}" font-size="12" fill="#94a3b8" text-anchor="end">${v}</text>`; });
    hrs.forEach((h, i) => { g += `<text x="${x(i)}" y="${H - 8}" font-size="12" fill="#94a3b8" text-anchor="middle">${h}:00</text>`; });
    chart.innerHTML = `<defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#2bd4c5" stop-opacity=".35"/><stop offset="1" stop-color="#2bd4c5" stop-opacity="0"/></linearGradient>
      <linearGradient id="gh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3366ff" stop-opacity=".3"/><stop offset="1" stop-color="#3366ff" stop-opacity="0"/></linearGradient>
      <clipPath id="chclip"><rect id="chclip-r" x="0" y="0" width="0" height="${H}"/></clipPath></defs>${g}
      <g clip-path="url(#chclip)">
        <path d="${path(ai)} L${x(ai.length - 1)} ${y(0)} L${x(0)} ${y(0)}Z" fill="url(#ga)"/><path d="${path(ai)}" stroke="#2bd4c5" stroke-width="3" fill="none"/>
        <path d="${path(hu)} L${x(hu.length - 1)} ${y(0)} L${x(0)} ${y(0)}Z" fill="url(#gh)"/><path d="${path(hu)}" stroke="#3366ff" stroke-width="3" fill="none"/>
        <circle cx="${x(7)}" cy="${y(690)}" r="5" fill="#2bd4c5"/><circle cx="${x(7)}" cy="${y(190)}" r="5" fill="#3366ff"/>
      </g>`;
  }
  const sesWave = $("#ses-wave");
  if (sesWave) {
    let s = "";
    for (let i = 0; i < 98; i++) { const h = 8 + 50 * Math.abs(Math.sin(i * 0.61) * Math.sin(i * 0.23 + 1)); s += `<rect class="sw" x="${i * 5}" y="${35 - h / 2}" width="3" height="${h}" rx="1.5" fill="#cbd5e1"/>`; }
    sesWave.innerHTML = s;
  }
  const riskBars = $("#risk-bars");
  if (riskBars) {
    const hi = [3, 2, 4, 1, 2, 1, 1], md = [5, 6, 4, 5, 3, 4, 3], days = ["12/02", "12/03", "12/04", "12/05", "12/06", "12/07", "今天"];
    let s = "";
    days.forEach((d, i) => {
      const x0 = 30 + i * 108, h1 = hi[i] * 14, h2 = md[i] * 14;
      s += `<rect class="rb" data-h="${h2}" x="${x0}" y="${130 - h2}" width="30" height="${h2}" rx="4" fill="#fcd34d"/><rect class="rb" data-h="${h1}" x="${x0 + 34}" y="${130 - h1}" width="30" height="${h1}" rx="4" fill="#f87171"/><text x="${x0 + 32}" y="152" font-size="12" fill="#94a3b8" text-anchor="middle">${d}</text>`;
    });
    riskBars.innerHTML = s;
  }

  // ---------------- 场景与声明式动画 ----------------
  const scenes = TL.scenes.map((s) => ({ ...s, el: document.getElementById("s-" + s.id), cues: s.lines.map((l) => l.start - s.start), items: [] }));
  const byId = Object.fromEntries(scenes.map((s) => [s.id, s]));
  function cue(str, sc) {
    if (str == null || str === "") return null;
    const m = /^\s*([es]|\d+)\s*([+-]\s*[\d.]+)?\s*$/.exec(str);
    if (!m) throw new Error("bad cue " + str);
    const base = m[1] === "s" ? 0 : m[1] === "e" ? sc.dur : sc.cues[+m[1]];
    if (base === undefined) throw new Error(`no cue ${str} in ${sc.id}`);
    return base + (m[2] ? parseFloat(m[2].replace(/\s/g, "")) : 0);
  }
  const SFX = [];
  for (const sc of scenes) {
    if (!sc.el) { console.warn("missing scene", sc.id); continue; }
    for (const el of $$("[data-in],[data-out],[data-on],[data-type],[data-count],[data-bar],[data-draw],[data-float],[data-sfx]", sc.el)) {
      const d = el.dataset;
      const it = { el, tin: cue(d.in, sc), tout: cue(d.out, sc), a: d.a || "up", d: +(d.d || 0.6), base: el.style.transform || "" };
      if (el.tagName === "TR") it.a = "fade";
      if (d.on) it.on = d.on.split(",").map((s) => cue(s, sc));
      if (d.type) { it.ty = cue(d.type, sc); it.full = el.textContent; it.cps = +(d.cps || 16); }
      if (d.count) { it.cn = cue(d.count, sc); it.to = +d.to; it.cd = +(d.cd || 1.4); it.fmt = d.fmt || "int"; }
      if (d.bar) { it.br = cue(d.bar, sc); it.to = +d.to; it.bd = +(d.bd || 1.2); }
      if (d.draw) { it.dr = cue(d.draw, sc); it.dd = +(d.dd || 1.2); it.len = el.getTotalLength(); el.style.strokeDasharray = it.len; }
      if (d.float) { const [amp, sp, ph] = d.float.split(",").map(Number); it.fl = { amp, sp, ph }; }
      if (d.sfx) SFX.push({ t: +(sc.start + (d.sfxAt ? cue(d.sfxAt, sc) : it.tin)).toFixed(3), type: d.sfx });
      sc.items.push(it);
    }
  }
  window.__sfx = () => SFX.sort((a, b) => a.t - b.t);

  const fmt = (v, f) => (f === "f1" ? v.toFixed(1) : Math.round(v).toLocaleString("en-US"));
  function applyItem(it, lt, t) {
    const el = it.el;
    if (it.tin != null || it.tout != null) {
      let op = 1, tx = 0, ty = 0, s = 1;
      if (it.tin != null) {
        const p = (lt - it.tin) / it.d;
        if (p <= 0) op = 0;
        else if (p < 1) {
          const e = eo(p);
          switch (it.a) {
            case "up": op = e; ty = (1 - e) * 26; break;
            case "fade": op = e; break;
            case "left": op = e; tx = -(1 - e) * 50; break;
            case "right": op = e; tx = (1 - e) * 50; break;
            case "scale": op = e; s = 0.94 + 0.06 * e; break;
            case "pop": op = clamp(p * 2.5); s = 0.6 + 0.4 * back(p); break;
            case "slide": op = e; tx = (1 - e) * 70; break;
            case "rise": op = e; ty = (1 - e) * 140; s = 0.94 + 0.06 * e; break;
            default: op = 1;
          }
        }
      }
      if (it.tout != null && lt > it.tout) {
        const q = eio((lt - it.tout) / 0.45);
        op *= 1 - q;
        if (it.a === "slide") tx -= q * 70;
      }
      el.style.opacity = op;
      el.style.visibility = op <= 0.002 ? "hidden" : "visible";
      if (it.a !== "fade" && it.a !== "none") el.style.transform = `${it.base} translate(${tx.toFixed(2)}px,${ty.toFixed(2)}px) scale(${s.toFixed(4)})`;
    }
    if (it.fl) el.style.transform = `translateY(${(Math.sin(t * it.fl.sp + it.fl.ph) * it.fl.amp).toFixed(2)}px)`;
    if (it.on) {
      const [a, b] = it.on;
      const v = clamp((lt - a) / 0.35) * (b == null ? 1 : 1 - clamp((lt - b) / 0.35));
      el.style.setProperty("--on", v.toFixed(3));
    }
    if (it.ty != null) el.textContent = it.full.slice(0, Math.max(0, Math.floor((lt - it.ty) * it.cps)));
    if (it.cn != null) el.textContent = fmt(it.to * eo((lt - it.cn) / it.cd), it.fmt);
    if (it.br != null) el.style.width = (eio((lt - it.br) / it.bd) * it.to * 100).toFixed(2) + "%";
    if (it.dr != null) el.style.strokeDashoffset = (it.len * (1 - eio((lt - it.dr) / it.dd))).toFixed(2);
  }

  // ---------------- 各场景的定制动画 ----------------
  const mmss = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
  const UPD = {
    comm(lt, sc) {
      const c = sc.cues;
      const acc = $("#comm-accept");
      if (acc) acc.style.transform = `scale(${1 + 0.07 * Math.max(0, Math.sin((lt - c[1]) * 6))})`;
      const tm = $("#comm-timer");
      if (tm) tm.textContent = mmss(8 + Math.max(0, lt - c[2]));
      commBars.forEach((b, i) => { b.style.height = waveH(lt, i, 34, 6).toFixed(1) + "px"; });
    },
    agent(lt, sc) {
      const c = sc.cues;
      const btn = $("#agent-start");
      if (btn) { const k = lt - (c[1] + 2.2); btn.style.transform = `scale(${k > 0 && k < 0.25 ? 0.95 : 1})`; btn.style.filter = k > 0 && k < 0.25 ? "brightness(.85)" : ""; }
      const p = 0.64 * eio((lt - (c[1] + 3.2)) / (c[3] + 2.0 - (c[1] + 3.2)));
      const ring = $("#agent-ring");
      if (ring) ring.style.strokeDashoffset = (339.3 * (1 - p)).toFixed(1);
      const pct = $("#agent-pct");
      if (pct) pct.textContent = Math.round(p * 100) + "%";
      const k = p / 0.64;
      [[1, 82], [2, 61], [3, 14], [4, 5]].forEach(([i, v]) => { const e = $("#ag-n" + i); if (e) e.textContent = Math.round(v * k); });
      agentBars.forEach((b, i) => { b.style.height = waveH(lt * 0.9, i, 26, 4).toFixed(1) + "px"; b.style.width = "4px"; });
      const ct = $("#ag-ctimer");
      if (ct) ct.textContent = "黄** · " + mmss(12 + Math.max(0, lt - (c[1] + 3.2)));
    },
    ekyc(lt, sc) {
      const c = sc.cues;
      const scan = $("#ek-scan");
      if (scan) {
        const a = 0.5, b = c[1] + 1.4;
        const ph = ((Math.max(0, lt - a) / 1.6) % 1);
        scan.style.top = (8 + 214 * (ph < 0.5 ? ph * 2 : 2 - ph * 2)).toFixed(1) + "px";
        scan.style.opacity = lt > a && lt < b ? 1 : 0;
      }
      const ring = $("#ek-ring");
      if (ring) ring.style.strokeDashoffset = (804.2 * (1 - eio((lt - c[2] - 0.2) / 2.1))).toFixed(1);
      const eyes = $("#ek-live .eyes");
      if (eyes) { const k = lt - (c[2] + 0.5); const blink = (k > 0 && k < 0.18) || (k > 0.45 && k < 0.6) ? 0.15 : 1; eyes.setAttribute("transform", `translate(0 ${64 * (1 - blink)}) scale(1 ${blink})`); }
      const live = $("#ek-live [data-av]");
      if (live) { const k = clamp((lt - (c[2] + 1.3)) / 0.5) * (1 - clamp((lt - (c[2] + 2.1)) / 0.4)); live.style.transform = `translateX(${(-18 * k).toFixed(1)}px) rotateY(${(-14 * k).toFixed(1)}deg)`; }
      const sg = $("#ek-sign");
      if (sg) { const k = lt - (c[3] + 2.4); sg.style.transform = `scale(${k > 0 && k < 0.25 ? 0.95 : 1})`; }
    },
    flow(lt, sc) {
      $$("#flow-dots b").forEach((b, i) => { b.style.opacity = 0.35 + 0.65 * Math.max(0, Math.sin(lt * 7 - i * 0.9)); });
    },
    console(lt, sc) {
      const c = sc.cues;
      const marks = [0, c[1], c[2], c[3], c[4]];
      $$("#s-console .nav[data-nav]").forEach((n) => {
        const i = +n.dataset.nav;
        const a = i === 0 ? -1 : marks[i], b = i === 4 ? 1e9 : marks[i + 1];
        const v = clamp((lt - a) / 0.25) * (1 - clamp((lt - b) / 0.25));
        n.querySelector(".hl").style.opacity = v.toFixed(3);
        n.style.color = v > 0.5 ? "#fff" : "";
      });
      const r = $("#chclip-r");
      if (r) r.setAttribute("width", (890 * eio((lt - 0.8) / 2.2)).toFixed(1));
      const pos = $("#ses-pos"), k = Math.max(0, lt - (c[1] + 1.6));
      if (pos) pos.textContent = mmss(41 + k);
      $$("#ses-wave .sw").forEach((b, i) => b.setAttribute("fill", i < 21 + k * 0.5 * 5 ? "#3366ff" : "#cbd5e1"));
      const rb = clamp((lt - (c[2] + 3.4)) / 0.9);
      $$("#risk-bars .rb").forEach((b, i) => { const h = +b.dataset.h * eo(rb * 1.4 - i * 0.04); b.setAttribute("height", h.toFixed(1)); b.setAttribute("y", (130 - h).toFixed(1)); });
      const moved = lt > c[3] + 4.9;
      [1, 2, 3, 4, 5].forEach((i) => { const o = $("#cus-o" + i); if (o) { o.textContent = moved ? "李明" : "王磊"; o.style.color = moved ? "#16a34a" : ""; o.style.fontWeight = moved ? 700 : 400; } });
      const lk = lt > c[4] + 2.6, lb = $("#dev-lock"), st = $("#dev-st"), ds = $("#dev-state");
      if (lb) { const k2 = lt - (c[4] + 2.2); lb.style.background = k2 > 0 && k2 < 0.3 ? "#3366ff" : ""; lb.style.color = k2 > 0 && k2 < 0.3 ? "#fff" : ""; }
      if (st) { st.textContent = lk ? "已锁定" : "报失"; st.style.color = lk ? "#dc2626" : "#d97706"; }
      if (ds) ds.textContent = lk ? "已锁定 · 数据加密" : "待处理";
    },
    arch(lt, sc) {
      $$("#s-arch .flow").forEach((f) => { [...f.children].forEach((b, i) => { const ph = ((lt * 0.55 + i * 0.5) % 1); b.style.left = (ph * 72 - 6).toFixed(1) + "px"; b.style.opacity = Math.sin(ph * Math.PI).toFixed(2); }); });
    },
  };

  // ---------------- 主渲染 ----------------
  const subEl = $("#sub span"), brand = $("#brand-mark"), black = $("#black");
  const lines = TL.scenes.flatMap((s) => s.lines);
  const clean = (s) => s.replace(/[，。；：、]+$/u, "");
  const g1 = $(".g1"), g2 = $(".g2"), g3 = $(".g3");
  function render(t) {
    for (const sc of scenes) {
      if (!sc.el) continue;
      const lt = t - sc.start;
      const isFirst = sc === scenes[0];
      const fin = isFirst ? clamp(lt / 0.8) : clamp((lt + 0.25) / 0.5);
      const fout = clamp((sc.dur + 0.25 - lt) / 0.5);
      const op = Math.min(fin, fout);
      if (op <= 0) { if (sc.el.style.display !== "none") sc.el.style.display = "none"; continue; }
      sc.el.style.display = "block";
      sc.el.style.opacity = op.toFixed(3);
      for (const it of sc.items) applyItem(it, lt, t);
      if (UPD[sc.id]) UPD[sc.id](lt, sc);
    }
    // 字幕
    let txt = "";
    for (let i = 0; i < lines.length; i++) {
      const l = lines[i], nx = lines[i + 1];
      const end = Math.min(l.start + l.dur + 0.3, nx ? nx.start : 1e9);
      if (t >= l.start - 0.05 && t < end) { txt = clean(l.text); break; }
    }
    if (subEl.textContent !== txt) subEl.textContent = txt;
    // 角标、背景、结尾淡出
    const intro = byId.intro, outro = byId.outro;
    const cs = byId.console;
    const inCon = clamp((t - (cs.start - 0.4)) / 0.5) * (1 - clamp((t - (cs.start + cs.dur - 0.2)) / 0.5));
    const bm = clamp((t - (intro.start + intro.dur - 0.3)) / 0.6) * (1 - clamp((t - (outro.start - 0.3)) / 0.6)) * (1 - inCon);
    brand.style.opacity = bm.toFixed(3);
    g1.style.transform = `translate(${(Math.sin(t * 0.13) * 60).toFixed(1)}px, ${(Math.cos(t * 0.11) * 40).toFixed(1)}px)`;
    g2.style.transform = `translate(${(Math.cos(t * 0.09) * 70).toFixed(1)}px, ${(Math.sin(t * 0.12) * 50).toFixed(1)}px)`;
    g3.style.transform = `translate(${(Math.sin(t * 0.07 + 1) * 120).toFixed(1)}px, ${(Math.cos(t * 0.08) * 60).toFixed(1)}px)`;
    black.style.opacity = clamp((t - (TL.total - 1.4)) / 1.3).toFixed(3);
  }
  window.__render = render;
  window.__total = TL.total;

  // ---------------- 预览 ----------------
  const q = new URLSearchParams(location.search);
  const fit = () => { const k = Math.min(innerWidth / 1920, innerHeight / 1080); $("#stage").style.transform = `scale(${k})`; };
  if (q.has("play") || q.has("t")) { fit(); addEventListener("resize", fit); }
  if (q.has("t")) render(+q.get("t"));
  else if (q.has("play")) {
    const audio = new Audio("out/final_audio.m4a");
    let t0 = null;
    const go = () => { audio.currentTime = 0; audio.play().catch(() => {}); t0 = performance.now(); };
    document.addEventListener("click", go);
    go();
    const loop = () => { const t = t0 == null ? 0 : Math.min((performance.now() - t0) / 1000, TL.total); render(t); requestAnimationFrame(loop); };
    loop();
  } else render(0);
})();
