// 手机界面的公共部件：屏幕外框、状态栏、头像、插画
import { ic } from './icons.js';

// 九大模块（顺序即全景矩阵的行顺序）
export const MODS = [
  { id: 'call', name: '工作电话', icon: 'phone', desc: '企业号码 · 录音转写 · 实时提示' },
  { id: 'im', name: '工作 IM', icon: 'message', desc: '企业账号 · 会话存档' },
  { id: 'sms', name: '短信', icon: 'sms', desc: '模板发送 · 送达回执' },
  { id: 'ekyc', name: 'eKYC 认证', icon: 'scanface', desc: '证件 · 活体 · 人脸 · 电子签' },
  { id: 'agent', name: 'AI 外呼 / 消息智能体', short: 'AI 外呼 / 消息', icon: 'bot', desc: '批量触达 · 高意向转人工' },
  { id: 'flow', name: '文档与流程智能体', short: '文档与流程', icon: 'doc', desc: '小结 · 计划书 · 单据 · 流程' },
  { id: 'guard', name: '合规守护', icon: 'shieldck', desc: '话术提醒 · 风险预警' },
  { id: 'asset', name: '客户资产', icon: 'users', desc: '客户归企业 · 离职交接' },
  { id: 'device', name: '设备管控', icon: 'smartphone', desc: '空间隔离 · 不可卸载' },
];
export const MOD = Object.fromEntries(MODS.map(m => [m.id, m]));
export const modIcon = (id, cls = '') => `<i class="c-${id} ${cls}">${ic(MOD[id].icon)}</i>`;

const AVC = { 王: 1, 李: 1, 林: 3, 张: 2, 周: 2, 黄: 5, 冯: 6, 钱: 3, 赵: 4, 孙: 5, 陈: 4, 刘: 1, 吴: 3, 何: 4, 郑: 2, 蒋: 5 };
export const av = (name, n) => `<span class="av a${n || AVC[name[0]] || 1}">${name[0]}</span>`;
export const avAI = (size = 34) => `<span class="av ai" style="width:${size}px;height:${size}px;font-size:${Math.round(size * .45)}px">${ic('sparkles')}</span>`;

const SIGNAL = '<svg viewBox="0 0 18 12" aria-hidden="true"><rect x="0" y="8" width="3" height="4" rx="1" fill="currentColor"/><rect x="5" y="5.5" width="3" height="6.5" rx="1" fill="currentColor"/><rect x="10" y="3" width="3" height="9" rx="1" fill="currentColor"/><rect x="15" y="0" width="3" height="12" rx="1" fill="currentColor"/></svg>';
const WIFI = '<svg viewBox="0 0 16 12" aria-hidden="true"><path d="M8 11.2 5.6 8.8a3.4 3.4 0 0 1 4.8 0z" fill="currentColor"/><path d="M3.4 6.6a6.5 6.5 0 0 1 9.2 0M1.2 4.4a9.6 9.6 0 0 1 13.6 0" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>';
const BATT = '<svg viewBox="0 0 27 12" style="width:24px" aria-hidden="true"><rect x=".5" y=".5" width="22" height="11" rx="3" fill="none" stroke="currentColor" opacity=".45"/><rect x="2" y="2" width="16" height="8" rx="1.6" fill="currentColor"/><rect x="23.6" y="4" width="2" height="4" rx="1" fill="currentColor" opacity=".45"/></svg>';

/** 一整屏手机界面。body/foot 为 HTML；head:false 时不显示应用标题栏（首页、通话屏）。 */
export function screen({ time = '09:41', title = '', sub = '', back = true, act = '', body = '', foot = '', dark = false, head = true }) {
  return `<div class="scr${dark ? ' dark' : ''}">
    <div class="cam-hole"></div>
    <div class="sbar"><span class="l">${time}<span class="ws">${ic('briefcase')}工作</span></span><span class="r">${SIGNAL}${WIFI}${BATT}</span></div>
    ${head ? `<div class="ah">${back ? `<span class="bk">${ic('chevl')}</span>` : ''}<div class="tt"><b>${title}</b>${sub ? `<small>${sub}</small>` : ''}</div>${act ? `<span class="act">${act}</span>` : ''}</div>` : ''}
    <div class="pb">${body}</div>
    ${foot ? `<div class="pf">${foot}</div>` : ''}
    <div class="homebar"></div>
  </div>`;
}

// 清单行：state = done | todo | now | miss | fail
export const ck = (state, text, right = '', mark) => {
  const m = mark ?? { done: ic('check'), miss: '!', fail: ic('x'), now: '', todo: '' }[state];
  return `<div class="ck ${state}"><span class="ico">${m}</span><span>${text}</span>${right ? `<span class="t">${right}</span>` : ''}</div>`;
};
export const tx = (who, text, cls = '', r) => `<div class="tx"${r != null ? ` data-r="${r}"` : ''}><span class="who ${cls}">${who}</span><div>${text}</div></div>`;
export const kv = rows => `<dl class="kv">${rows.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl>`;
export const thumb = label => `<div class="thumb"><i></i><i></i><i></i><i></i><i></i><small>${label}</small></div>`;

export const FACE = '<svg viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="24" r="11" fill="currentColor" opacity=".55"/><path d="M8 58c2-12 11-18 22-18s20 6 22 18" fill="currentColor" opacity=".55"/><path d="M4 14V8a4 4 0 0 1 4-4h6M46 4h6a4 4 0 0 1 4 4v6M56 46v6a4 4 0 0 1-4 4h-6M14 56H8a4 4 0 0 1-4-4v-6" fill="none" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/></svg>';

// 双录画面中的两个人（代理人 + 客户）
export const PEOPLE = '<svg class="ppl" viewBox="0 0 320 170" preserveAspectRatio="xMidYMax meet" aria-hidden="true"><defs><linearGradient id="pg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#8ea3cc"/><stop offset="1" stop-color="#5d6f96"/></linearGradient></defs><rect x="0" y="128" width="320" height="42" fill="#2a3550"/><circle cx="100" cy="62" r="25" fill="url(#pg)"/><path d="M52 170c3-40 24-60 48-60s45 20 48 60z" fill="url(#pg)"/><circle cx="222" cy="58" r="27" fill="url(#pg)" opacity=".9"/><path d="M170 170c3-44 26-64 52-64s49 20 52 64z" fill="url(#pg)" opacity=".9"/><rect x="128" y="132" width="64" height="8" rx="3" fill="#cfd8ea" opacity=".6"/></svg>';

export const SIG = '<svg viewBox="0 0 200 60" aria-hidden="true"><path d="M8 40c10-22 18-30 22-24s-8 30-2 30 14-30 22-30-4 26 4 26 10-20 18-22 2 18 10 18 12-26 22-26-6 24 2 26 16-16 26-18 8 10 16 8 14-8 22-6" fill="none" stroke="#1e293b" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
