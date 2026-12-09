// 管理台（营业部经理刘洋的视角）。数据为虚构的演示数据，截至 2026-12-30 17:00。
import { ic } from './icons.js';
import { av, PEOPLE } from './ui.js';

export const VIEWS = [
  { id: 'dashboard', name: '经营总览', icon: 'chart' },
  { id: 'renewal', name: '续期管理', icon: 'calendar' },
  { id: 'compliance', name: '合规预警', icon: 'alert' },
  { id: 'dualrec', name: '双录质检', icon: 'video' },
  { id: 'claims', name: '理赔跟踪', icon: 'heart' },
  { id: 'asset', name: '客户资产', icon: 'users' },
  { id: 'device', name: '设备管理', icon: 'smartphone' },
];

const fmt = n => n.toLocaleString('zh-CN');

// ---------------------------------------------------------------- 演示数据
const WEEKS = ['10/06', '10/13', '10/20', '10/27', '11/03', '11/10', '11/17', '11/24', '12/01', '12/08', '12/15', '12/22'];
const PREM = [36.2, 38.5, 35.1, 40.8, 41.6, 39.9, 43.2, 42.5, 44.8, 45.9, 47.1, 48.6];
const FUNNEL = [['AI 外呼触达', 4820], ['有意向', 612], ['发送计划书', 388], ['提交投保', 336], ['承保', 312]];
const TEAM = [
  ['李明', 32.6, 54, 96, 0], ['陈静', 28.4, 47, 95, 0], ['周婷', 24.9, 41, 91, 1], ['吴昊', 22.7, 38, 88, 1],
  ['张伟', 21.3, 35, 90, 1], ['孙浩', 19.8, 33, 89, 1], ['林芳', 18.2, 31, 94, 0],
];
const RENEW = [
  { c: '钱志强', p: '百万医疗', due: '12/16', amt: 1860, st: 'fail', note: '余额不足，12/23 再扣仍失败', t: [1, 1, 1], a: '张伟' },
  { c: '冯涛', p: '定期寿险', due: '12/19', amt: 2400, st: 'fail', note: '卡已过期，外呼 2 次未接通', t: [1, 1, 1], a: '林芳' },
  { c: '吴晓燕', p: '少儿医疗', due: '11/20', amt: 980, st: 'grace', note: '宽限期剩 20 天，客户已读未回', t: [1, 1, 1], a: '周婷' },
  { c: '何杰', p: '终身重疾', due: '01/08', amt: 7800, st: 'pending', note: '原服务人王磊离职，待交接', t: [1, 0, 0], a: '王磊', orphan: true },
  { c: '何美玲', p: '年金', due: '01/05', amt: 20000, st: 'pending', note: 'IM 提醒已读', t: [1, 1, 0], a: '孙浩' },
  { c: '郑凯', p: '终身重疾', due: '01/12', amt: 6350, st: 'pending', note: '提前 30 天短信已送达', t: [1, 0, 0], a: '陈静' },
  { c: '周建华', p: '终身重疾', due: '12/18', amt: 5200, st: 'paid', note: '扣款失败后 AI 外呼，客户换卡后扣款成功', t: [1, 1, 1], a: '李明' },
  { c: '黄秀兰', p: '终身重疾', due: '10/28', amt: 8600, st: 'paid', note: '宽限期内缴费（12/25）', t: [1, 1, 0], a: '李明' },
  { c: '林小红', p: '年金', due: '12/28', amt: 12000, st: 'paid', note: '自动扣款成功', t: [1, 1, 0], a: '李明' },
  { c: '蒋丽', p: '年金', due: '12/11', amt: 30000, st: 'paid', note: '自动扣款成功', t: [1, 1, 0], a: '吴昊' },
];
const RST = { fail: ['r', '扣款失败'], grace: ['a', '宽限期'], pending: ['b', '待扣款'], paid: ['g', '已缴费'] };
const ALERTS = [
  { id: 'A1', lv: 'h', type: '疑似私下收取保费', agent: '孙浩', ch: '工作 IM', cust: '何美玲', tm: '12/30 15:42',
    lines: [['孙浩', '何姐，这次年金的保费您直接转我微信就行，我帮您交，省得您跑一趟。', 'r'], ['客户', '转你个人账户可以吗？', 'c'], ['孙浩', '没事，大家都这么弄。', '']],
    hit: '转我微信就行，我帮您交', rule: 'R-07 引导客户将保费转入个人账户', conf: 94, adv: '暂停该代理人的外联权限，联系客户确认缴费渠道' },
  { id: 'A2', lv: 'h', type: '疑似飞单', agent: '张伟', ch: '工作电话', cust: '钱志强', tm: '12/30 14:20',
    lines: [['张伟', '我朋友在另一家公司，同样的保障便宜两成。你别走我们系统了，我私下帮你在那边买。', 'r'], ['客户', '那合同找谁签？', 'c']],
    hit: '你别走我们系统了，我私下帮你在那边买', rule: 'R-03 推荐他司产品并绕开公司流程', conf: 91, adv: '回放录音，指派合规复核，必要时暂停外联' },
  { id: 'A3', lv: 'm', type: '销售误导', agent: '吴昊', ch: '工作电话', cust: '蒋丽', tm: '12/30 11:05',
    lines: [['客户', '这个年金和定期存款比怎么样？', 'c'], ['吴昊', '这款年金就跟存款一样，保本，收益还比银行高多了。', 'r']],
    hit: '就跟存款一样，保本，收益还比银行高多了', rule: 'R-01 与存款类比、承诺收益', conf: 97, adv: '指派复核，安排话术培训，回访客户澄清' },
  { id: 'A4', lv: 'm', type: '双录缺失节点', agent: '周婷', ch: '双录', cust: '吴女士', tm: '12/29 16:30',
    lines: [['AI', '提醒：尚未讲解「责任免除」。', 'ai'], ['周婷', '好，那我们直接签字吧。', 'r']],
    hit: '直接签字', rule: 'R-12 双录必讲节点缺失：责任免除', conf: 99, adv: '退回重录，补讲责任免除后再提交' },
  { id: 'A5', lv: 'm', type: '回访异常', agent: '李明', ch: 'AI 回访', cust: '孙丽', tm: '12/16 10:30', done: '12/16 李明人工回访，已向客户讲清 10 年交，客户确认无误',
    lines: [['AI', '请问您知道这份保单需要交几年吗？', 'ai'], ['客户', '不太清楚要交几年。', 'c']],
    hit: '不太清楚要交几年', rule: 'R-21 回访关键问题回答异常', conf: 88, adv: '转人工回访，确认客户理解缴费期限' },
  { id: 'A6', lv: 'l', type: '引导私人联系', agent: '王磊', ch: '工作 IM', cust: '何杰', tm: '12/29 18:02',
    lines: [['王磊', '以后加我私人微信联系吧，公司这个号我不用了。', 'r']],
    hit: '加我私人微信', rule: 'R-05 引导客户转到私人渠道（离职办理中）', conf: 86, adv: '纳入离职交接复核，由新服务人联系客户' },
];
const RULES = [['销售误导', 9], ['双录缺失节点', 5], ['疑似飞单', 4], ['回访异常', 3], ['私下收取保费', 2]];
const NODES = ['出示证件，确认身份', '说明保险公司和产品名称', '讲解保险责任', '讲解责任免除', '说明犹豫期', '缴费期限和宽限期', '投保人确认并签字'];
const DUAL = [
  { no: 'TB2026121200386', c: '王建国', a: '李明', p: '少儿重疾', dur: '14:12', score: 96, res: '通过', ts: ['00:32', '01:10', '02:45', '04:20', '06:05', '08:42', '13:50'], note: '「缴费期限和宽限期」AI 当场提醒后已补讲（08:42）' },
  { no: 'TB2026122900215', c: '吴女士', a: '周婷', p: '终身重疾', dur: '11:05', score: 72, res: '待复核', ts: ['00:28', '01:02', '03:10', null, '05:40', '06:55', '10:41'], note: '未讲解「责任免除」，AI 提醒后仍未补讲' },
  { no: 'TB2026123000117', c: '何美玲', a: '孙浩', p: '年金', dur: '16:40', score: 93, res: '通过', ts: ['00:35', '01:20', '03:30', '06:12', '08:05', '09:40', '16:02'], note: '各节点完整' },
  { no: 'TB2026122800342', c: '郑先生', a: '陈静', p: '百万医疗', dur: '09:58', score: 98, res: '通过', ts: ['00:30', '00:58', '02:20', '03:41', '05:02', '06:10', '09:30'], note: '各节点完整，表述规范' },
  { no: 'TB2026122700288', c: '蒋丽', a: '吴昊', p: '年金', dur: '15:21', score: 81, res: '待复核', ts: ['00:40', '01:15', '03:22', '05:58', '07:30', '09:12', '14:55'], note: '讲解收益时使用「稳赚」，表述不规范' },
  { no: 'TB2026122600151', c: '林先生', a: '林芳', p: '定期寿险', dur: '10:33', score: 95, res: '通过', ts: ['00:25', '00:51', '02:40', '04:02', '05:35', '06:48', '10:10'], note: '各节点完整' },
];
const CSTAGES = ['报案', '材料齐全', '受理', '审核', '结案', '到账'];
const CLAIMS = [
  { no: 'LP2026122800117', c: '赵敏', r: '住院医疗', amt: '12,860', s: 6, d: '2.3 天', a: '李明', st: ['g', '已到账'] },
  { no: 'LP2026122300109', c: '郑凯', r: '重大疾病', amt: '300,000', s: 4, d: '7.2 天', a: '陈静', st: ['a', '调查超 7 天'] },
  { no: 'LP2026122900121', c: '钱志强', r: '意外医疗', amt: '3,240', s: 4, d: '1.1 天', a: '张伟', st: ['b', '审核中'] },
  { no: 'LP2026123000126', c: '何美玲', r: '住院医疗', amt: '6,410', s: 1, d: '0.3 天', a: '孙浩', st: ['a', '缺费用明细'] },
  { no: 'LP2026122600098', c: '吴晓燕', r: '少儿医疗', amt: '2,180', s: 6, d: '1.8 天', a: '周婷', st: ['g', '已到账'] },
  { no: 'LP2026123000130', c: '冯涛', r: '意外医疗', amt: '—', s: 1, d: '0.1 天', a: '林芳', st: ['b', '已报案'] },
];
const AGENTS = [
  ['李明', 326, 412, 46], ['陈静', 298, 371, 39], ['周婷', 241, 302, 31], ['吴昊', 233, 289, 28],
  ['张伟', 219, 270, 27], ['孙浩', 205, 251, 25], ['林芳', 188, 229, 22],
];
const DEVICES = [
  ['YF-D-0386', '李明', '在线', 'v2.6.1', '示例市 · 南山'], ['YF-D-0412', '孙浩', '在线', 'v2.6.1', '示例市 · 福田'],
  ['YF-D-0377', '王磊', '离职回收中', 'v2.6.0', '示例市 · 南山'], ['YF-D-0298', '陈静', '在线', 'v2.6.1', '示例市 · 宝安'],
  ['YF-D-0301', '张伟', '离线 2 小时', 'v2.6.1', '示例市 · 罗湖'], ['YF-D-0355', '周婷', '在线', 'v2.6.1', '示例市 · 南山'],
  ['YF-D-0430', '林芳', '在线', 'v2.6.1', '示例市 · 龙华'],
];

// ---------------------------------------------------------------- 状态（演示中的操作会改变它）
const S = {
  alert: 'A1', alertSt: { A5: 'done' }, suspended: new Set(),
  renewTab: 'all', renewSel: '钱志强', dual: 0, dualRes: {},
  handover: 'pending', pick: 0, wiped: false, modal: null,
};
const openAlerts = () => ALERTS.filter(a => !S.alertSt[a.id]).length;

// ---------------------------------------------------------------- 小部件
const kpi = (l, v, d = '', cls = '', dcls = '') => `<div class="kpi ${cls}"><div class="l">${l}</div><div class="v">${v}</div>${d ? `<div class="d ${dcls}">${d}</div>` : ''}</div>`;
const st = (c, t) => `<span class="st ${c}">${t}</span>`;
const who = n => `<span class="who">${av(n)}${n}</span>`;

function barChart() {
  const W = 640, H = 210, L = 34, B = 26, T = 18, max = 60;
  const bw = (W - L) / PREM.length;
  const y = v => T + (H - T - B) * (1 - v / max);
  let g = '';
  [0, 20, 40, 60].forEach(v => { g += `<line class="gl" x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`; });
  PREM.forEach((v, i) => {
    const x = L + i * bw + 5, w = bw - 10, top = y(v), base = y(0), r = 4;
    const recent = i >= PREM.length - 4;
    g += `<g class="hit" data-tip="${WEEKS[i]} 当周 · ${v} 万元"><rect x="${L + i * bw}" y="${T}" width="${bw}" height="${H - T - B}" fill="transparent"/>
      <path class="bar" d="M${x},${base} V${top + r} a${r},${r} 0 0 1 ${r},-${r} h${w - 2 * r} a${r},${r} 0 0 1 ${r},${r} V${base} Z" fill="${recent ? '#3366ff' : '#a9bdf7'}"/>
      <text class="ax" x="${x + w / 2}" y="${H - 8}" text-anchor="middle">${WEEKS[i]}</text></g>`;
  });
  const li = PREM.length - 1;
  g += `<text class="lbl" x="${L + li * bw + bw / 2}" y="${y(PREM[li]) - 7}" text-anchor="middle">${PREM[li]}</text>`;
  return `<div class="chart"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="近 12 周每周新单保费，单位万元">${g}</svg><div class="tip"></div></div>`;
}

function funnel() {
  const max = FUNNEL[0][1];
  return `<div class="funnel">${FUNNEL.map(([l, v], i) => {
    const cv = i ? `${(v / FUNNEL[i - 1][1] * 100).toFixed(1)}%` : '';
    return `<div class="fr"><span class="lb">${l}</span><span class="tr"><i style="width:${Math.max(1.5, v / max * 100)}%"></i></span><span class="cv"><b class="num" style="color:#0f172a">${fmt(v)}</b>${cv ? ` · ${cv}` : ''}</span></div>`;
  }).join('')}</div>`;
}

// ---------------------------------------------------------------- 各视图
const V = {};

V.dashboard = () => {
  const open = openAlerts();
  return `
  <div class="cs-top"><h1>经营总览</h1><span class="sub">第三营业部 · 近 30 天 · 数据截至 12 月 30 日 17:00</span><div class="r"><span class="srch">${ic('search')} 搜索客户、保单、代理人</span></div></div>
  <div class="kpis">
    ${kpi('新单保费', '186.4<small>万元</small>', '比前 30 天 +11.5%', '', 'up')}
    ${kpi('新单件数', '312<small>件</small>', '比前 30 天 +8.7%', '', 'up')}
    ${kpi('双录 AI 质检通过率', '97.3<small>%</small>', '327 / 336 件')}
    ${kpi('犹豫期回访成功率', '98.6<small>%</small>', 'AI 回访 296 通')}
    ${kpi('13 个月保单继续率', '91.4<small>%</small>', '比去年同期 +2.1 个百分点', '', 'up')}
    ${kpi('待处理风险', `${open}<small>条</small>`, open ? '<a href="#/console/compliance" style="color:inherit">去处理 ›</a>' : '已全部处理', open ? 'alert' : '', open ? 'wa' : 'up')}
  </div>
  <div class="grid g-3-2">
    <div class="panel"><h3>${ic('trend')} 每周新单保费（万元）<span class="r"><span style="width:10px;height:10px;border-radius:3px;background:#3366ff;display:inline-block"></span>近 30 天</span></h3>${barChart()}</div>
    <div class="panel"><h3>${ic('target')} 业务漏斗<span class="r">近 30 天 · 百分比为上一步转化率</span></h3>${funnel()}</div>
  </div>
  <div class="panel" style="margin-top:14px"><h3>${ic('sparkles')} AI 替团队完成的工作<span class="r">近 30 天</span></h3>
    <div class="aiwork"><div><b>4,820</b><span>AI 外呼（通）</span></div><div><b>296</b><span>犹豫期 AI 回访（通）</span></div><div><b>2,146</b><span>自动通话小结（份）</span></div><div><b>1,190</b><span>续期提醒（条）</span></div><div><b>418</b><span>理赔材料识别（份）</span></div></div></div>
  <div class="grid g-3-2">
    <div class="panel"><h3>${ic('users')} 团队排行<span class="r">共 24 人 · 显示前 7 名</span></h3><div class="tblw"><table class="t">
      <thead><tr><th>代理人</th><th class="n">新单保费（万元）</th><th class="n">件数</th><th class="n">双录质检均分</th><th>风险预警</th></tr></thead>
      <tbody>${TEAM.map(([n, p, c, q, r]) => `<tr><td>${who(n)}</td><td class="n">${p}</td><td class="n">${c}</td><td class="n">${q}</td><td>${r ? st('a', `${ic('alert')} ${r} 条`) : st('g', '无')}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="panel"><h3>${ic('bell')} 实时动态</h3><div class="feed">
      ${[['16:18', 'checkcircle', '#15803d', '#ecfdf3', '赵敏理赔款 12,860 元已到账（李明）'],
        ['16:02', 'bot', '#6d4dff', '#f3f0ff', '犹豫期 AI 回访完成 12 通，异常 1 通'],
        ['15:42', 'alert', '#dc3545', '#fff1f1', '高风险：疑似私下收取保费（孙浩）'],
        ['15:10', 'shieldck', '#2952d9', '#eef3ff', '双录 AI 质检通过：何美玲 · 年金（孙浩）'],
        ['14:20', 'alert', '#dc3545', '#fff1f1', '高风险：疑似飞单（张伟）'],
        ['11:30', 'userminus', '#b45309', '#fff4dc', '王磊离职交接待确认：214 位客户'],
        ['11:05', 'alert', '#b45309', '#fff4dc', '中风险：销售误导表述（吴昊）']]
        .map(([t, i, c, b, x]) => `<div class="fe"><span class="tm">${t}</span><span class="ic2" style="color:${c};background:${b}">${ic(i)}</span><span>${x}</span></div>`).join('')}
    </div></div>
  </div>`;
};

V.renewal = () => {
  const tabs = [['all', '全部'], ['fail', '扣款失败'], ['grace', '宽限期'], ['pending', '待扣款'], ['paid', '已缴费']];
  const rows = RENEW.filter(r => S.renewTab === 'all' || r.st === S.renewTab);
  const sel = RENEW.find(r => r.c === S.renewSel) || rows[0];
  const ch = ['短信', 'IM', '外呼'];
  const steps = [];
  if (sel) {
    if (sel.t[0]) steps.push(['g', '短信提醒', '提前 30 天 · 已送达']);
    if (sel.t[1]) steps.push(['g', '工作 IM 提醒', '提前 7 天 · 已读']);
    if (sel.st === 'fail' || (sel.t[2] && sel.st === 'paid')) steps.push(['r', '扣款失败', `应缴日 ${sel.due}`]);
    if (sel.t[2]) steps.push(['g', 'AI 外呼', sel.st === 'paid' ? '客户同意换卡' : sel.st === 'grace' ? '已提醒宽限期截止日' : '已外呼提醒']);
    steps.push([{ paid: 'g', fail: 'r', grace: 'a', pending: 'x' }[sel.st], { paid: '已缴费', fail: '仍未扣款成功', grace: '宽限期中', pending: '待扣款' }[sel.st], sel.note]);
  }
  return `
  <div class="cs-top"><h1>续期管理</h1><span class="sub">未来 30 天应缴 · 智能体分层提醒，人工只处理高风险保单</span></div>
  <div class="kpis k5">
    ${kpi('应缴保单', '1,284<small>件</small>', '应收保费 612.8 万元')}
    ${kpi('已缴费', '742<small>件</small>', '占 57.8%', '', 'up')}
    ${kpi('扣款失败', '37<small>件</small>', 'AI 已外呼 35 件', '', 'wa')}
    ${kpi('宽限期内', '18<small>件</small>', '已分配给服务人', '', 'wa')}
    ${kpi('AI 提醒', '1,190<small>次</small>', '短信 · IM · 外呼')}
  </div>
  <div class="grid g-3-2">
    <div class="panel"><h3>${ic('calendar')} 续期清单<span class="r">示例 10 条</span></h3>
      <div class="tabs">${tabs.map(([k, n]) => `<a data-act="renewTab" data-v="${k}" class="${S.renewTab === k ? 'on' : ''}">${n}</a>`).join('')}</div>
      <div class="tblw"><table class="t"><thead><tr><th>客户</th><th>险种</th><th>应缴日</th><th class="n">金额（元）</th><th>状态</th><th>已触达</th><th>服务人</th></tr></thead>
      <tbody>${rows.map(r => `<tr class="click ${sel && sel.c === r.c ? 'sel' : ''}" data-act="renewSel" data-v="${r.c}"><td>${who(r.c)}</td><td>${r.p}</td><td class="num">${r.due}</td><td class="n">${fmt(r.amt)}</td><td>${st(...RST[r.st])}</td>
        <td><span class="touch">${r.t.map((y, i) => `<span class="${y ? 'y' : ''}" title="${ch[i]}">${ic(['sms', 'message', 'phone'][i])}</span>`).join('')}</span></td>
        <td>${r.orphan ? (S.handover === 'done' ? who(S.pick === 1 ? '陈静' : '李明') : st('a', '王磊 · 待交接')) : r.a}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="panel"><h3>${ic('route')} 触达过程 · ${sel ? sel.c : ''}</h3>${sel ? `
      <div class="tl" style="margin:6px 0 14px">${steps.map(([c, t, d]) => `<div class="ti ${c}"><b>${t}</b><div class="tm">${d}</div></div>`).join('')}</div>
      <div class="ai" style="font-size:13px"><div class="lb">${ic('sparkles')} AI 建议</div>${{ fail: '已外呼仍未缴费，建议服务人本人联系，并确认是否需要更换扣款卡。', grace: '宽限期剩余不多，建议服务人本周内电话沟通，了解客户是否有缴费困难。', pending: sel.orphan ? '原服务人离职，请先完成客户交接，再由新服务人提醒。' : '按计划提醒即可，无需人工介入。', paid: '已完成，无需处理。' }[sel.st]}</div>
      <div class="acts" style="margin-top:12px"><button class="btn sm" data-act="toast" data-v="已指派给服务人跟进">${ic('user')} 指派跟进</button><button class="btn sm" data-act="toast" data-v="已加入 AI 外呼队列">${ic('bot')} 加入 AI 外呼</button></div>` : ''}
    </div>
  </div>`;
};

V.compliance = () => {
  const a = ALERTS.find(x => x.id === S.alert);
  const stx = id => ({ done: st('g', '已处置'), suspend: st('g', '已暂停外联'), assign: st('b', '复核中'), dismiss: st('x', '已标记误报') }[S.alertSt[id]] || st('r', '待处理'));
  const maxR = Math.max(...RULES.map(r => r[1]));
  const mark = (text, hit) => text.includes(hit) ? text.replace(hit, `<mark class="hl r">${hit}</mark>`) : text;
  return `
  <div class="cs-top"><h1>合规预警</h1><span class="sub">关键词 + 语义 + 行为规则 · 覆盖电话、IM、短信、双录、回访</span></div>
  <div class="kpis k4">
    ${kpi('近 30 天预警', '23<small>条</small>', '高风险 5 条')}
    ${kpi('已处置', `${18 + ALERTS.filter(x => S.alertSt[x.id] && x.id !== 'A5').length}<small>条</small>`, '平均处置用时 26 分钟')}
    ${kpi('待处理', `${openAlerts()}<small>条</small>`, '', openAlerts() ? 'alert' : '')}
    ${kpi('已暂停外联', `${S.suspended.size}<small>人</small>`, S.suspended.size ? [...S.suspended].join('、') : '无')}
  </div>
  <div class="grid g-5-7">
    <div class="panel"><h3>${ic('alert')} 预警列表</h3><div class="alist">
      ${ALERTS.map(x => `<div class="aitem ${x.id === S.alert ? 'sel' : ''}" data-act="alert" data-v="${x.id}">
        <div class="top"><span class="lvl ${x.lv}">${{ h: '高', m: '中', l: '低' }[x.lv]}</span><b>${x.type}</b>${stx(x.id)}<span class="tm">${x.tm}</span></div>
        <div class="q">「${x.hit}」</div>
        <div class="meta">${x.agent} · ${x.ch} · 客户 ${x.cust}</div></div>`).join('')}
    </div>
    <h3 style="margin-top:18px">${ic('chart')} 规则命中<span class="r">近 30 天</span></h3>
    <div class="hbars">${RULES.map(([n, v]) => `<div class="hb"><span>${n}</span><span class="tr"><i style="width:${v / maxR * 100}%"></i></span><span class="v">${v}</span></div>`).join('')}</div></div>
    <div class="panel"><h3><span class="lvl ${a.lv}">${{ h: '高风险', m: '中风险', l: '低风险' }[a.lv]}</span> ${a.type}<span class="r">${stx(a.id)}</span></h3>
      <div class="muted" style="font-size:13px;margin:-4px 0 10px">${a.agent} · ${a.ch} · 客户 ${a.cust} · ${a.tm}</div>
      <div class="trans">${a.lines.map(([w, t, c]) => `<div class="tx"><span class="who ${c === 'c' ? 'c' : c === 'ai' ? 'ai' : ''}">${w}</span><div>${c === 'r' ? mark(t, a.hit) : t}</div></div>`).join('')}</div>
      <div class="judge"><div><span>命中规则</span>${a.rule}</div><div><span>AI 置信度</span>${a.conf}%</div><div style="grid-column:1/-1"><span>处置建议</span>${a.adv}</div></div>
      ${a.done ? `<div class="ok"><div class="lb">${ic('check')} 已处置</div>${a.done}</div>` : `
      <div class="acts">
        <button class="btn sm" data-act="toast" data-v="正在回放原始录音（演示）">${ic('play')} 回放原文</button>
        <button class="btn sm danger" data-act="suspend" data-v="${a.id}" ${S.alertSt[a.id] ? 'disabled' : ''}>${ic('ban')} 暂停外联权限</button>
        <button class="btn sm" data-act="assign" data-v="${a.id}" ${S.alertSt[a.id] ? 'disabled' : ''}>${ic('user')} 指派复核</button>
        <button class="btn sm" data-act="dismiss" data-v="${a.id}" ${S.alertSt[a.id] ? 'disabled' : ''}>标记误报</button>
      </div>`}
    </div>
  </div>`;
};

V.dualrec = () => {
  const d = DUAL[S.dual];
  const res = r => S.dualRes[r.no] || r.res;
  const rs = r => ({ 通过: st('g', '通过'), 待复核: st('a', '待复核'), 退回重录: st('r', '退回重录') }[res(r)]);
  const marks = d.ts.map((t, i) => {
    if (!t) return '';
    const [m, s] = t.split(':').map(Number), [M, Ss] = d.dur.split(':').map(Number);
    return `<i class="${i === 5 && S.dual === 0 ? 'm' : ''}" style="left:${((m * 60 + s) / (M * 60 + Ss) * 100).toFixed(1)}%"></i>`;
  }).join('');
  return `
  <div class="cs-top"><h1>双录质检</h1><span class="sub">工作手机直录，AI 检查必讲节点；有问题的才需要人工复核</span></div>
  <div class="kpis k4">
    ${kpi('近 30 天双录', '336<small>件</small>', '平均时长 13 分钟')}
    ${kpi('AI 质检通过', '327<small>件</small>', '通过率 97.3%', '', 'up')}
    ${kpi('待人工复核', `${DUAL.filter(r => res(r) === '待复核').length + 7}<small>件</small>`, '只看有问题的部分')}
    ${kpi('AI 当场提醒补讲', '41<small>次</small>', '避免事后重录')}
  </div>
  <div class="grid g-1-1">
    <div class="panel"><h3>${ic('video')} 双录记录</h3><div class="tblw"><table class="t"><thead><tr><th>投保单号</th><th>客户</th><th>代理人</th><th>产品</th><th class="n">AI 评分</th><th>结果</th></tr></thead>
      <tbody>${DUAL.map((r, i) => `<tr class="click ${i === S.dual ? 'sel' : ''}" data-act="dual" data-v="${i}"><td class="num">${r.no}</td><td>${r.c}</td><td>${r.a}</td><td>${r.p}</td><td class="n"><b style="color:${r.score >= 90 ? '#15803d' : '#b45309'}">${r.score}</b></td><td>${rs(r)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="panel"><h3>${d.c} · ${d.p}<span class="r">${d.a} · 时长 ${d.dur}</span></h3>
      <div class="player">${PEOPLE}<span class="pl">${ic('play')}</span><div class="pt">${marks}</div></div>
      <div style="margin-top:10px">${NODES.map((n, i) => {
        const t = d.ts[i];
        const fix = S.dual === 0 && i === 5;
        return `<div class="ck ${t ? (fix ? 'miss' : 'done') : 'fail'}"><span class="ico">${t ? (fix ? '!' : ic('check')) : ic('x')}</span><span>${n}${fix ? '（AI 提醒后补讲）' : ''}</span><span class="t">${t || '缺失'}</span></div>`;
      }).join('')}</div>
      <div class="info" style="margin-top:8px"><div class="lb">${ic('sparkles')} AI 质检意见 · ${d.score} 分</div>${d.note}</div>
      <div class="acts" style="margin-top:12px"><button class="btn sm ok" data-act="dualRes" data-v="通过">${ic('check')} 确认通过</button><button class="btn sm danger" data-act="dualRes" data-v="退回重录">${ic('loop')} 退回重录</button></div>
    </div>
  </div>`;
};

V.claims = () => `
  <div class="cs-top"><h1>理赔跟踪</h1><span class="sub">从报案到到账全程计时；每个节点自动通知客户</span></div>
  <div class="kpis k5">
    ${kpi('近 30 天报案', '64<small>件</small>')}
    ${kpi('已结案', '51<small>件</small>', '赔付 186.2 万元')}
    ${kpi('平均结案时效', '2.6<small>天</small>', '医疗类；重疾另计')}
    ${kpi('材料一次齐全率', '86<small>%</small>', 'AI 缺件检查', '', 'up')}
    ${kpi('客户满意度', '4.8<small>/ 5</small>', 'AI 结案回访')}
  </div>
  <div class="panel" style="margin-top:14px"><h3>${ic('heart')} 理赔案件<span class="r">${CSTAGES.join(' → ')}</span></h3><div class="tblw"><table class="t">
    <thead><tr><th>案件号</th><th>出险人</th><th>理赔责任</th><th class="n">金额（元）</th><th>进度</th><th class="n">已用时</th><th>服务人</th><th>状态</th></tr></thead>
    <tbody>${CLAIMS.map(c => `<tr><td class="num">${c.no}</td><td>${who(c.c)}</td><td>${c.r}</td><td class="n">${c.amt}</td>
      <td><span class="prog6">${CSTAGES.map((_, i) => `<span class="${i < c.s ? (c.s === 6 ? 'g' : c.st[0] === 'a' && i === c.s - 1 ? 'a' : 'y') : ''}"></span>`).join('')}<em>${CSTAGES[c.s - 1]}</em></span></td>
      <td class="n">${c.d}</td><td>${c.a}</td><td>${st(...c.st)}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="grid g-1-1">
    <div class="panel"><h3>${ic('sparkles')} AI 在理赔中做的事</h3>
      <div class="feed"><div class="fe"><span class="ic2" style="color:#6d4dff;background:#f3f0ff">${ic('filecheck')}</span><span>识别理赔材料 418 份，发现缺件 61 次，均当场提醒客户补拍</span></div>
      <div class="fe"><span class="ic2" style="color:#6d4dff;background:#f3f0ff">${ic('bell')}</span><span>自动推送理赔进度 312 条，进度类来电减少</span></div>
      <div class="fe"><span class="ic2" style="color:#6d4dff;background:#f3f0ff">${ic('bot')}</span><span>结案满意度回访 51 通，带来转介绍线索 6 条</span></div></div></div>
    <div class="panel"><h3>${ic('alert')} 需要关注</h3>
      <div class="warn" style="font-size:13px"><div class="lb">${ic('clock')} 郑凯 · 重大疾病 · 调查已 7.2 天</div>超过营业部设定的 7 天提醒线。已通知理赔部和服务人陈静，客户已收到进度说明。</div></div>
  </div>`;

V.asset = () => {
  const done = S.handover === 'done';
  const add = !done ? {} : S.pick === 2 ? { 李明: [120, 162, 21], 陈静: [58, 76, 10], 林芳: [36, 48, 6] } : { [S.pick ? '陈静' : '李明']: [214, 286, 37] };
  const rows = AGENTS.map(([n, c, p, r]) => add[n] ? [n, c + add[n][0], p + add[n][1], r + add[n][2]] : [n, c, p, r]);
  const to = S.pick === 2 ? '李明、陈静、林芳' : S.pick ? '陈静' : '李明';
  return `
  <div class="cs-top"><h1>客户资产</h1><span class="sub">客户、保单和沟通记录归公司所有；人员变动时一键交接</span></div>
  <div class="kpis k4">
    ${kpi('客户', '18,420<small>位</small>', '全部归属公司')}
    ${kpi('有效保单', '26,315<small>件</small>')}
    ${kpi('待交接保单', `${done ? 0 : 286}<small>件</small>`, done ? '本月交接已完成' : '王磊 12/31 离职', done ? '' : 'alert', done ? 'up' : 'wa')}
    ${kpi('沟通记录', '128 万<small>条</small>', '电话 · IM · 短信 · 双录')}
  </div>
  <div class="panel" style="margin-top:14px"><h3>${ic('users')} 代理人与客户</h3><div class="tblw"><table class="t">
    <thead><tr><th>代理人</th><th>状态</th><th class="n">客户</th><th class="n">有效保单</th><th class="n">30 天内续期</th><th></th></tr></thead>
    <tbody>
      <tr style="background:${done ? '#fff' : '#fffaf2'}"><td>${who('王磊')}</td><td>${done ? st('x', '已离职 · 已交接') : st('a', '离职办理中 · 12/31')}</td><td class="n">${done ? 0 : 214}</td><td class="n">${done ? 0 : 286}</td><td class="n">${done ? 0 : 37}</td>
        <td>${done ? `<span class="muted" style="font-size:12.5px">已交接给${to}</span>` : `<button class="btn sm pri" data-act="handover">${ic('transfer')} 一键交接</button>`}</td></tr>
      ${rows.map(([n, c, p, r]) => `<tr><td>${who(n)}</td><td>${st('g', '在职')}</td><td class="n">${c}</td><td class="n">${p}</td><td class="n">${r}</td><td></td></tr>`).join('')}
    </tbody></table></div></div>`;
};

V.device = () => `
  <div class="cs-top"><h1>设备管理</h1><span class="sub">工作空间策略 · 零接触注册 · 远程管控</span></div>
  <div class="kpis k4">
    ${kpi('设备', '128<small>台</small>', '全部为公司配发')}
    ${kpi('在线', '121<small>台</small>')}
    ${kpi('策略合规', '127<small>台</small>', '1 台离职回收中')}
    ${kpi('本月拦截操作', '9<small>次</small>', '卸载、截屏外发等')}
  </div>
  <div class="panel" style="margin-top:14px"><h3>${ic('shieldck')} 工作空间策略<span class="r">对全部设备生效</span></h3>
    <div class="policy">${['工作应用不可卸载', '恢复出厂后自动重新纳管', '工作与个人空间隔离，个人空间不采集', '客户号码脱敏显示', '截屏自动加水印', '禁止工作资料外发到个人应用', '丢失可远程锁定、擦除工作数据'].map(t => `<span>${ic('check')} ${t}</span>`).join('')}</div></div>
  <div class="grid g-3-2">
    <div class="panel"><h3>${ic('smartphone')} 设备列表</h3><div class="tblw"><table class="t">
      <thead><tr><th>设备</th><th>使用人</th><th>状态</th><th>工作空间</th><th>最近位置</th><th></th></tr></thead>
      <tbody>${DEVICES.map(([id, u, s, v, loc]) => {
        const leaving = u === '王磊';
        const sus = S.suspended.has(u);
        const stt = leaving ? (S.wiped ? st('x', '工作数据已擦除') : st('a', s)) : sus ? st('r', '外联已暂停') : s === '在线' ? st('g', '在线') : st('x', s);
        return `<tr><td class="num">${id}</td><td>${who(u)}</td><td>${stt}</td><td>${v}</td><td>${loc}</td>
          <td>${leaving && !S.wiped ? `<button class="btn sm danger" data-act="wipe">${ic('trash')} 擦除工作数据</button>` : `<button class="btn sm" data-act="toast" data-v="已向 ${id} 发送远程锁定指令（演示）">${ic('lock')} 锁定</button>`}</td></tr>`;
      }).join('')}</tbody></table></div></div>
    <div class="panel"><h3>${ic('clock')} 设备事件</h3><div class="feed">
      ${[['12/30 15:47', '孙浩的设备尝试把客户资料截屏发到个人应用，已拦截并记录'],
        ['12/30 09:12', '王磊的设备尝试卸载工作 IM，已拦截'],
        ['12/29 20:03', '张伟的设备恢复出厂设置后自动重新纳管，工作应用已重装'],
        ['12/28 11:20', '新设备 YF-D-0430 零接触注册完成，分配给林芳']].map(([t, x]) => `<div class="fe"><span class="tm" style="width:76px">${t}</span><span>${x}</span></div>`).join('')}
      ${S.wiped ? `<div class="fe"><span class="tm" style="width:76px">刚刚</span><span>YF-D-0377（王磊）工作数据已擦除，个人空间不受影响</span></div>` : ''}
    </div></div>
  </div>`;

function handoverModal() {
  const opts = [
    ['李明', '同组，客户所在区域重合 68% · 续期率 95.2% · 当前 326 位客户'],
    ['陈静', '续期率 94.1% · 当前 298 位客户'],
    ['按区域拆给 3 人', 'AI 方案：李明 120 位、陈静 58 位、林芳 36 位'],
  ];
  return `<div class="modal-bg" data-act="close"><div class="modal" data-stop>
    <button class="x" data-act="close">${ic('x')}</button>
    <h3>交接王磊的客户</h3><div class="muted" style="font-size:13px">214 位客户 · 286 件有效保单 · 30 天内续期 37 件 · 沟通记录 9,812 条</div>
    <div style="margin-top:14px;font-weight:700;font-size:14px">接收人 <span class="tg v">AI 推荐</span></div>
    ${opts.map(([n, d], i) => `<div class="opt ${S.pick === i ? 'on' : ''}" data-act="pick" data-v="${i}"><span class="rd"></span><div class="m"><b>${n}</b>${d}</div></div>`).join('')}
    <div class="ai" style="margin-top:14px"><div class="lb">${ic('sparkles')} AI 交接摘要（重点客户 12 位）</div>何杰：1/8 续期 7,800 元；12/29 曾被引导加私人微信，建议新服务人尽快联系。<br>何美玲：年金大客户，偏好 IM 沟通，1/5 续期 20,000 元。</div>
    <div style="margin-top:12px">${['自动给客户发送新服务人介绍（短信 + 工作 IM）', '回收王磊的工作 IM 账号、工作号码和设备权限', '王磊名下的全部沟通记录随客户一起转移'].map(t => `<div class="ck done"><span class="ico">${ic('check')}</span><span>${t}</span></div>`).join('')}</div>
    <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:16px"><button class="btn" data-act="close">取消</button><button class="btn pri" data-act="doHandover">${ic('transfer')} 确认交接</button></div>
  </div></div>`;
}

// ---------------------------------------------------------------- 渲染与交互
let root, cur;
export function renderConsole(el, view) {
  root = el; cur = VIEWS.some(v => v.id === view) ? view : 'dashboard';
  const prev = root.querySelector('.cs-main');
  const keep = prev && root.dataset.cv === cur ? prev.scrollTop : 0;
  root.dataset.cv = cur;
  const open = openAlerts();
  root.innerHTML = `<div class="cs">
    <aside class="cs-side">
      <div class="tenant"><b>云帆人寿（演示）</b><small>第三营业部 · 管理台</small></div>
      ${VIEWS.map(v => `<a href="#/console/${v.id}" class="${v.id === cur ? 'on' : ''}">${ic(v.icon)}${v.name}${v.id === 'compliance' && open ? `<span class="bd">${open}</span>` : ''}</a>`).join('')}
      <div class="me">${av('刘洋')}<div><b>刘洋</b><small>营业部经理</small></div></div>
    </aside>
    <section class="cs-main">${V[cur]()}</section>
  </div>${S.modal === 'handover' ? handoverModal() : ''}`;
  root.querySelector('.cs-main').scrollTop = keep;
  bindChart();
}
const rerender = () => renderConsole(root, cur);

export function toast(text) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `${ic('checkcircle')} ${text}`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2400);
}

function bindChart() {
  root.querySelectorAll('.chart').forEach(c => {
    const tip = c.querySelector('.tip');
    c.addEventListener('mousemove', e => {
      const g = e.target.closest('g.hit');
      if (!g) { tip.style.display = 'none'; return; }
      const r = c.getBoundingClientRect();
      tip.textContent = g.dataset.tip;
      tip.style.display = 'block';
      tip.style.left = `${e.clientX - r.left}px`;
      tip.style.top = `${e.clientY - r.top}px`;
    });
    c.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
  });
}

// 由 app.js 的全局点击委托调用；返回 true 表示已处理
export function consoleAction(el, target = el) {
  const act = el.dataset.act, v = el.dataset.v;
  switch (act) {
    case 'renewTab': S.renewTab = v; S.renewSel = (RENEW.find(r => v === 'all' || r.st === v) || {}).c; break;
    case 'renewSel': S.renewSel = v; break;
    case 'alert': S.alert = v; break;
    case 'suspend': {
      const a = ALERTS.find(x => x.id === v);
      S.alertSt[v] = 'suspend'; S.suspended.add(a.agent);
      toast(`已暂停 ${a.agent} 的外联权限，设备管理中可见`); break;
    }
    case 'assign': S.alertSt[v] = 'assign'; toast('已指派合规专员复核'); break;
    case 'dismiss': S.alertSt[v] = 'dismiss'; toast('已标记为误报，规则模型会参考这次反馈'); break;
    case 'dual': S.dual = +v; break;
    case 'dualRes': S.dualRes[DUAL[S.dual].no] = v; toast(v === '通过' ? '已确认通过' : '已退回，代理人会收到重录通知'); break;
    case 'handover': S.modal = 'handover'; break;
    case 'pick': S.pick = +v; break;
    case 'close': if (el.matches('.modal-bg') && target.closest('.modal')) return true; S.modal = null; break;
    case 'doHandover': S.modal = null; S.handover = 'done'; S.alertSt.A6 = S.alertSt.A6 || 'done';
      toast('交接完成：214 位客户已收到新服务人介绍'); break;
    case 'wipe': S.wiped = true; toast('已擦除 YF-D-0377 的工作数据，个人空间不受影响'); break;
    case 'toast': toast(v); return true;
    default: return false;
  }
  rerender();
  return true;
}
