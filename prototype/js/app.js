// 路由与页面：#/（业务全景）· #/journey/环节/步骤（场景演示）· #/console/视图（管理台）· #/video（概念视频）
import { ic } from './icons.js';
import { MODS, MOD, modIcon } from './ui.js';
import { SCENARIO as S, STEP_INDEX } from './scenario-insurance.js';
import { renderConsole, consoleAction } from './console.js';

const main = document.getElementById('main');
let page = '';
let jr = { stage: 1, step: 1 };
let autoTimer = null;
let autoNav = false;
const AUTO_MS = 7000;

document.querySelectorAll('#nav a[data-ic]').forEach(a => a.insertAdjacentHTML('afterbegin', ic(a.dataset.ic)));
document.querySelector('.brand .mk').innerHTML = ic('phonespark');

// ---------------------------------------------------------------- 路由
function route() {
  const parts = location.hash.replace(/^#\/?/, '').split('/');
  const p = parts[0] || 'overview';
  if (!autoNav) stopAuto();
  autoNav = false;
  document.querySelectorAll('#nav a').forEach(a => a.classList.toggle('on', a.dataset.p === p));
  if (p === 'journey') return showJourney(+parts[1] || 1, +parts[2] || 1);
  const same = page === p;
  page = p;
  main.dataset.page = p;
  delete main.dataset.stage;
  if (p === 'console') renderConsole(main, parts[1] || 'dashboard');
  else if (p === 'video') renderVideo();
  else renderOverview();
  if (!same) window.scrollTo(0, 0);
  document.title = `AgentPhone · ${{ console: '管理台', video: '概念视频' }[p] || '保险业务场景原型'}`;
}
window.addEventListener('hashchange', route);

// ---------------------------------------------------------------- 业务全景
function renderOverview() {
  main.innerHTML = `<div class="ov">
    <section class="hero">
      <div>
        <span class="kick">${ic('phonespark')} AgentPhone · 保险业务场景</span>
        <h1>一部工作手机，<br>跑通保险客户的<em>全生命周期</em></h1>
        <p class="lead">以寿险、健康险代理人为例：从营销获客到理赔服务，代理人用一部 AgentPhone 完成所有客户工作，AI 智能体分担重复劳动，每一次沟通都实时进入管理台。</p>
        <div class="cta"><a class="btn pri" href="#/journey/1/1">${ic('play')} 从营销开始演示</a><a class="btn" href="#/console/dashboard">${ic('monitor')} 看管理台</a></div>
      </div>
      <div class="mods9">${MODS.map(m => `<div class="m">${modIcon(m.id)}${m.short || m.name}</div>`).join('')}<div class="cap">九大模块预装在工作手机上，员工不能卸载</div></div>
    </section>

    <section class="sec">
      <div class="sec-h"><div><h2>五个业务环节</h2><p>点任意环节，看代理人在手机上怎么做</p></div></div>
      <div class="stages">${S.stages.map(st => `<a class="stage" href="#/journey/${st.no}/1">
        <div class="no"><i>${ic(st.icon)}</i><div><small>环节 ${st.no}</small><b>${st.name}</b></div></div>
        <div class="who"><b>代理人</b>${st.who}</div>
        <div class="who ai"><b>AI 智能体</b>${st.ai}</div>
        <span class="go">${st.steps.length} 步演示 ${ic('arrowr')}</span></a>`).join('')}</div>
    </section>

    <section class="sec">
      <div class="sec-h"><div><h2>九大模块 × 五个环节</h2><p>每一格是模块在这个环节里的具体用法；点击直接跳到对应的演示步骤</p></div></div>
      <div class="mxwrap"><table class="mx">
        <thead><tr><th>模块</th>${S.stages.map(st => `<th><small>环节 ${st.no}</small>${st.name}</th>`).join('')}</tr></thead>
        <tbody>${MODS.map(m => {
          const row = S.matrix[m.id];
          const head = `<th><div class="mh">${modIcon(m.id)}<div><b>${m.name}</b><small>${m.desc}</small></div></div></th>`;
          if (typeof row === 'string') return `<tr>${head}<td colspan="5" class="span"><a href="#/console/device">${row}</a></td></tr>`;
          return `<tr>${head}${row.map(c => c ? `<td><a href="#/journey/${STEP_INDEX[c[1]].join('/')}">${c[0]}</a></td>` : '<td><span class="empty">—</span></td>').join('')}</tr>`;
        }).join('')}</tbody>
      </table></div>
      <p class="mx-note">「—」表示该模块在这个环节里不是主角。</p>
    </section>

    <section class="sec">
      <div class="sec-h"><div><h2>管理者在管理台看到什么</h2><p>代理人手机上的每一步，都实时汇总到营业部经理的管理台</p></div><a class="btn r" href="#/console/dashboard">打开管理台 ${ic('arrowr')}</a></div>
      <div class="mgr">
        <a href="#/console/dashboard">${ic('chart')}<b>经营总览</b><span>新单、业务漏斗、团队排行，以及 AI 替团队完成了多少工作</span></a>
        <a href="#/console/compliance">${ic('alert')}<b>合规预警</b><span>销售误导、飞单、私下收取保费，实时发现、当场处置</span></a>
        <a href="#/console/renewal">${ic('calendar')}<b>续期管理</b><span>应缴、扣款失败、宽限期一目了然，智能体分层提醒</span></a>
        <a href="#/console/asset">${ic('users')}<b>客户资产</b><span>客户归公司；代理人离职，一键交接客户和全部记录</span></a>
      </div>
    </section>
    <p class="foot-note">本原型是可点击的界面演示：公司、人物、产品、金额均为虚构，AgentPhone 为暂定名。</p>
  </div>`;
}

// ---------------------------------------------------------------- 场景演示
function showJourney(stage, step) {
  const st = S.stages[stage - 1] || S.stages[0];
  step = Math.min(Math.max(1, step), st.steps.length);
  if (page !== 'journey' || main.dataset.stage !== String(st.no)) buildJourney(st);
  page = 'journey';
  main.dataset.page = 'journey';
  main.dataset.stage = st.no;
  jr = { stage: st.no, step };
  updateStep(st, step);
  document.title = `AgentPhone · ${st.name} · 第 ${step} 步`;
}

function buildJourney(st) {
  const mods = MODS.filter(m => st.steps.some(s => s.modules.includes(m.id))).map(m => m.id);
  main.innerHTML = `<div class="jr">
    <nav class="stagebar">${S.stages.map(x => `<a href="#/journey/${x.no}/1" class="${x.no === st.no ? 'on' : x.no < st.no ? 'done' : ''}"><span class="n">${x.no < st.no ? ic('check') : x.no}</span><span><b>${x.name}</b><small>${x.steps.length} 步</small></span></a>`).join('')}</nav>
    <div class="jr-body">
      <aside class="story">
        <div class="pnl st-head"><div class="k">环节 ${st.no} / ${S.stages.length} · ${st.date}</div><h2>${st.name}</h2><p>${st.goal}</p></div>
        <div class="pnl"><h4>${ic('clock')} 过去的做法</h4><ul class="clean past">${st.past.map(x => `<li>${ic('x')}<span>${x}</span></li>`).join('')}</ul></div>
        <div class="pnl"><h4>${ic('route')} 演示步骤</h4><ol class="clean steps">${st.steps.map((s, i) => `<li data-i="${i + 1}"><a href="#/journey/${st.no}/${i + 1}"><span class="n">${i + 1}</span><span>${s.title}</span></a></li>`).join('')}</ol></div>
        <div class="pnl"><h4>${ic('layers')} 本环节用到的模块</h4><div class="chips">${mods.map(id => `<span class="chip" data-m="${id}">${modIcon(id)}${MOD[id].short || MOD[id].name}</span>`).join('')}</div><p class="muted" style="font-size:12px;margin-top:8px">高亮的是当前这一步用到的模块</p></div>
      </aside>
      <div class="phcol">
        <div class="phwrap"><div class="phone"></div></div>
        <div class="ctrlbox">
          <div class="ctrl">
            <button class="btn sm" data-j="prev">${ic('chevl')} 上一步</button>
            <span class="dots">${st.steps.map((_, i) => `<a href="#/journey/${st.no}/${i + 1}" aria-label="第 ${i + 1} 步"></a>`).join('')}</span>
            <button class="btn sm pri" data-j="next">下一步 ${ic('chevr')}</button>
            <button class="btn sm auto" data-j="auto">${ic('play')} 自动演示</button>
          </div>
          <div class="hint" style="text-align:center;margin-top:6px">点手机上闪烁的位置，或按键盘 ← → 翻页</div>
        </div>
      </div>
      <aside class="back"></aside>
    </div>
  </div>`;
  syncAutoBtn();
}

function updateStep(st, n) {
  const s = st.steps[n - 1];
  main.querySelectorAll('.steps li').forEach(li => {
    const i = +li.dataset.i;
    li.className = i === n ? 'on' : i < n ? 'done' : '';
    li.querySelector('.n').innerHTML = i < n ? ic('check') : i;
  });
  main.querySelectorAll('.chip[data-m]').forEach(c => c.classList.toggle('on', s.modules.includes(c.dataset.m)));
  main.querySelectorAll('.ctrl .dots a').forEach((a, i) => a.classList.toggle('on', i === n - 1));
  const last = st.no === S.stages.length && n === st.steps.length;
  const nextBtn = main.querySelector('[data-j="next"]');
  nextBtn.innerHTML = n === st.steps.length ? (last ? `管理台 ${ic('chevr')}` : `下一环节 ${ic('chevr')}`) : `下一步 ${ic('chevr')}`;
  main.querySelector('[data-j="prev"]').disabled = st.no === 1 && n === 1;

  const phone = main.querySelector('.phone');
  phone.innerHTML = s.phone();
  animate(phone.querySelector('.pb'));

  const nextStage = S.stages[st.no];
  main.querySelector('.back').innerHTML = `
    <div class="pnl bk-now"><div class="k">第 ${n} 步 / 共 ${st.steps.length} 步 · ${st.date} ${s.time}</div><h3>${s.title}</h3><p>${s.caption}</p></div>
    <div class="pnl bk-ai"><h4>${ic('sparkles')} AI 做了什么</h4><ul class="clean">${s.ai.map(x => `<li>${ic('check')}<span>${x}</span></li>`).join('')}</ul></div>
    <div class="pnl bk-sync"><h4>${ic('monitor')} 同步到管理台</h4>${s.sync.map(x => `<div class="ev"><span class="dot"></span><span>${x}</span></div>`).join('')}${s.console ? `<a class="more" href="#/console/${s.console}">在管理台查看 ${ic('arrowr')}</a>` : ''}</div>
    <div class="pnl bk-value"><h4>${ic('trend')} 业务价值</h4><p>${s.value}</p></div>
    ${n === st.steps.length ? `<div class="bk-next">${nextStage ? `<a class="btn pri" href="#/journey/${nextStage.no}/1">下一环节：${nextStage.name} ${ic('arrowr')}</a>` : `<a class="btn pri" href="#/console/dashboard">${ic('monitor')} 看管理者视角</a>`}</div>` : ''}`;
  main.querySelectorAll('.back > *').forEach((el, i) => { el.classList.remove('rise'); void el.offsetWidth; el.classList.add('rise'); el.style.setProperty('--d', i); });
  main.querySelector('.back').scrollTop = 0;
  const on = main.querySelector('.steps li.on');
  if (on && window.innerWidth > 1280) on.scrollIntoView({ block: 'nearest' });
  fitPhone();
}

// 手机内元素依次浮现；子元素的 data-r 是相对父元素的延迟
function animate(pb) {
  if (!pb) return;
  let d = 0;
  for (const el of pb.children) {
    el.classList.add('rise');
    el.style.setProperty('--d', d);
    let inner = d;
    el.querySelectorAll('[data-r]').forEach(x => {
      const v = d + +x.dataset.r;
      x.classList.add('rise');
      x.style.setProperty('--d', v);
      inner = Math.max(inner, v);
    });
    d = inner + 1;
  }
}

function fitPhone() {
  const wrap = main.querySelector('.phwrap');
  if (!wrap) return;
  const col = main.querySelector('.phcol');
  const ctrlH = main.querySelector('.ctrlbox').offsetHeight + 14;
  const W = window.innerWidth;
  let s;
  if (W <= 860) s = (col.clientWidth - 4) / 380;
  else if (W <= 1280) s = (window.innerHeight - 56 - 64 - 32 - ctrlH) / 780;
  else s = (col.clientHeight - ctrlH) / 780;
  s = Math.max(0.55, Math.min(1, s));
  wrap.style.width = `${380 * s}px`;
  wrap.style.height = `${780 * s}px`;
  wrap.firstElementChild.style.transform = `scale(${s})`;
}
window.addEventListener('resize', () => { if (page === 'journey') fitPhone(); });

function go(delta, fromAuto = false) {
  let { stage, step } = jr;
  step += delta;
  if (step > S.stages[stage - 1].steps.length) {
    if (stage < S.stages.length) { stage += 1; step = 1; }
    else { if (fromAuto) { stopAuto(); return; } location.hash = '#/console/dashboard'; return; }
  }
  if (step < 1) {
    if (stage > 1) { stage -= 1; step = S.stages[stage - 1].steps.length; } else step = 1;
  }
  autoNav = fromAuto;
  location.hash = `#/journey/${stage}/${step}`;
}

function toggleAuto() {
  if (autoTimer) stopAuto();
  else { autoTimer = setInterval(() => go(1, true), AUTO_MS); syncAutoBtn(); }
}
function stopAuto() {
  if (autoTimer) clearInterval(autoTimer);
  autoTimer = null;
  syncAutoBtn();
}
function syncAutoBtn() {
  const b = main.querySelector('[data-j="auto"]');
  if (!b) return;
  b.classList.toggle('on', !!autoTimer);
  b.innerHTML = autoTimer ? `${ic('pause')} 暂停` : `${ic('play')} 自动演示`;
}

// ---------------------------------------------------------------- 概念视频
function renderVideo() {
  main.innerHTML = `<div class="vd">
    <span class="kick">${ic('video')} 概念视频</span>
    <h1 style="font-size:28px;margin-top:12px">AgentPhone 产品概念介绍（通用版）</h1>
    <p>3 分 31 秒，中文配音和字幕。这是较早制作的通用概念视频，以金融客户经理的一天介绍产品的三层构成；保险业务请看「场景演示」。</p>
    <video controls preload="metadata" playsinline poster="assets/video/poster.jpg" src="assets/video/agentphone-concept.mp4"></video>
    <p class="muted" style="font-size:12.5px">画面是动画概念稿，公司、人名和数据均为虚构；配音为 AI 合成。</p>
  </div>`;
}

// ---------------------------------------------------------------- 全局交互
document.addEventListener('click', e => {
  if (page === 'journey') {
    if (e.target.closest('.scr .hot')) { stopAuto(); go(1); return; }
    const j = e.target.closest('[data-j]');
    if (j) {
      if (j.dataset.j === 'auto') toggleAuto();
      else { stopAuto(); go(j.dataset.j === 'next' ? 1 : -1); }
      return;
    }
  }
  if (page === 'console') {
    const a = e.target.closest('[data-act]');
    if (a) consoleAction(a, e.target);
  }
});
document.addEventListener('keydown', e => {
  if (e.target.closest('input, textarea, video')) return;
  if (page === 'journey' && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { stopAuto(); go(e.key === 'ArrowRight' ? 1 : -1); }
  if (page === 'console' && e.key === 'Escape') { const bg = document.querySelector('.modal-bg'); if (bg) consoleAction(bg, bg); }
});

route();
