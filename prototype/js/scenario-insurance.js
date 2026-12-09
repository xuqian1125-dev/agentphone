// 保险场景：寿险 / 健康险个险渠道。代理人李明（云帆人寿，演示）+ 主管刘洋。
// 公司、人物、产品、金额均为虚构的演示数据。
// 每个环节 = 若干步骤；每一步 = 手机画面 + 讲解 + 「AI 做了什么」+「同步到管理台」+「业务价值」。
import { ic } from './icons.js';
import { screen, ck, tx, kv, thumb, av, avAI, FACE, PEOPLE, SIG } from './ui.js';

const cbtn = (icon, label, cls = '', hot = false) =>
  `<div class="cb ${cls}"><i${hot ? ' class="hot" style="border-radius:50%"' : ''}>${ic(icon)}</i>${label}</div>`;

export const SCENARIO = {
  id: 'insurance',
  name: '保险',
  title: '保险业务场景原型',
  company: '云帆人寿（演示）',
  agent: '李明',
  manager: '刘洋',
  stages: [
    // ------------------------------------------------------------ 1 营销获客
    {
      id: 'mkt', no: 1, name: '营销获客', icon: 'target', date: '12 月 10 日',
      goal: '从存量客户里找到加保机会，把有意向的客户约成面谈。',
      who: '只跟有意向的客户深入沟通', ai: '找机会、外呼初筛、写小结和计划书',
      past: ['名单靠手工筛，电话一个个打，谁有意向全凭记忆', '计划书要回到电脑上做，第二天才能发', '话术是否合规，只能事后抽查录音'],
      steps: [
        {
          id: 'm1', title: '今日工作台：AI 找到 18 个加保机会', time: '09:30',
          caption: '李明打开工作手机。AI 助理已经读完他名下 326 位客户的保单、家庭情况和沟通记录，列出 18 个加保机会，并说明理由。',
          modules: ['asset', 'agent'],
          ai: ['分析存量客户的保单结构和家庭变化，找出保障缺口', '按成交可能性排序，给出推荐方向和理由'],
          sync: ['线索记在李明名下，归属公司，其他代理人不会重复联系'],
          value: '代理人不用自己翻名单，每天一开工就知道该联系谁、聊什么。',
          phone: () => screen({ time: '09:30', head: false, body: `
            <div class="hello"><small>12 月 10 日 周四 · 云帆人寿</small><b>早上好，李明</b></div>
            <div class="apps">
              <div class="app"><i class="c-call">${ic('phone')}</i>工作电话</div><div class="app"><i class="c-im">${ic('message')}</i>工作 IM</div>
              <div class="app"><i class="c-sms">${ic('sms')}</i>短信</div><div class="app"><i class="c-ekyc">${ic('scanface')}</i>eKYC</div>
              <div class="app"><i class="c-agent">${ic('bot')}</i>智能体</div><div class="app"><i class="c-flow">${ic('doc')}</i>文档流程</div>
              <div class="app"><i class="c-asset">${ic('users')}</i>我的客户</div><div class="app"><i class="c-device">${ic('lock')}</i>工作空间</div>
            </div>
            <div class="pc">
              <div class="pc-h">${ic('sparkles')} AI 找到 18 个加保机会<span class="r">来自 326 位客户</span></div>
              <div class="li">${av('王建国')}<div class="m"><div class="n">王建国 <span class="tg v">少儿重疾</span></div><div class="s">本人有百万医疗；儿子 3 岁，还没有重疾险</div></div></div>
              <div class="li">${av('林小红')}<div class="m"><div class="n">林小红 <span class="tg v">满期金规划</span></div><div class="s">年金 1 月满期，满期金约 8 万元</div></div></div>
              <div class="li">${av('张海涛')}<div class="m"><div class="n">张海涛 <span class="tg v">保障检视</span></div><div class="s">保单 5 周年，二胎出生后保额偏低</div></div></div>
              <button class="pbtn hot" style="margin-top:8px">${ic('bot')} 交给外呼智能体联系这 18 位</button>
            </div>
            <div class="pc">
              <div class="pc-h">${ic('calendar')} 今日待办<span class="r">3 项</span></div>
              ${ck('todo', '14:00 回电 陈晓雨（问医疗险）', '工作电话')}
              ${ck('todo', '本周 3 件保单待续期', '续期')}
              ${ck('done', '昨天 6 通电话的小结已自动生成', 'AI')}
            </div>` }),
        },
        {
          id: 'm2', title: '把初次联系交给外呼智能体', time: '09:36',
          caption: '李明把 18 位客户交给外呼智能体：选好名单、公司审核过的话术和拨打时段，并设定什么情况转给他本人接听。',
          modules: ['agent', 'guard'],
          ai: ['自动排除近 7 天联系过、明确拒绝营销的客户', '按每位客户过去的接听习惯安排拨打时间'],
          sync: ['任务、名单和话术版本记录在案，主管可以看到进度'],
          value: '重复的初次触达交给 AI，代理人只接有意向的电话。',
          phone: () => screen({ time: '09:36', title: '新建智能体任务', sub: '外呼智能体 · 加保', body: `
            <div class="seg"><span class="on">AI 外呼</span><span>AI 消息</span><span>外呼 + 消息</span></div>
            <div class="pc">
              <div class="fld"><span>名单</span><span>加保机会客户 18 位</span></div>
              <div class="fld"><span>自动排除</span><span>近 7 天已联系、拒绝营销 2 位</span></div>
              <div class="fld"><span>话术</span><span>家庭保障检视 v3 <span class="tg g">合规已审</span></span></div>
              <div class="fld"><span>时段</span><span>10:00–12:00 · 14:00–17:00</span></div>
            </div>
            <div class="pc">
              <div class="pc-h">${ic('transfer')} 什么时候转给我</div>
              ${ck('done', '客户问到具体产品或价格')}
              ${ck('done', '客户明确表示有兴趣')}
              ${ck('done', '我正在忙：帮客户预约回电时间')}
            </div>
            <div class="pc">
              <div class="pc-h">${ic('shieldck')} 合规设置<span class="r">公司统一锁定</span></div>
              ${ck('done', '开场说明是 AI 助理，并告知录音')}
              ${ck('done', '每位客户每天最多拨打 1 次')}
              ${ck('done', '不承诺收益，不与存款类比')}
              ${ck('done', '21:00 以后不外呼')}
            </div>`,
            foot: `<button class="pbtn hot">${ic('play')} 启动任务</button>` }),
        },
        {
          id: 'm3', title: 'AI 外呼，高意向客户转给李明', time: '10:12',
          caption: 'AI 逐一联系客户。王建国说想给 3 岁的儿子买重疾险，AI 判断这是高意向，把电话连同刚才的对话内容转给李明。',
          modules: ['agent', 'call'],
          ai: ['开场说明自己是 AI，并告知录音', '识别出高意向信号，按规则转人工，附上对话要点'],
          sync: ['每通 AI 通话的录音、转写和意向标签实时入库'],
          value: '李明接起电话就知道客户要什么，不用从头问起。',
          phone: () => screen({ time: '10:12', title: '加保外呼 · 进行中', sub: '外呼智能体 · 已运行 32 分钟', body: `
            <div class="stats"><div class="stat"><b>14</b><span>已拨打</span></div><div class="stat"><b>11</b><span>已接通</span></div><div class="stat hl"><b>4</b><span>有意向</span></div><div class="stat ok"><b>1</b><span>转给你</span></div></div>
            <div class="bar"><i style="width:78%"></i></div>
            <div class="pc">
              <div class="pc-h">${avAI(22)} AI 正在通话 · 王建国<span class="r">01:42</span></div>
              ${tx('AI', '王先生您好，我是云帆人寿李明的 AI 助理，本次通话会录音。想帮您做个家庭保障检视，耽误您两分钟可以吗？', 'ai', 1)}
              ${tx('客户', '可以。我儿子三岁了，一直想给他买份重疾险，不太懂怎么选。', 'c', 3)}
              ${tx('AI', '明白。这个李明更专业，我现在帮您转给他，刚才聊的内容他都能看到。', 'ai', 5)}
            </div>
            <div class="ai">
              <div class="lb">${ic('phonefwd')} 转接给你 · 高意向</div>
              想给 3 岁儿子买重疾险；本人已有百万医疗；已告知录音。
              <div class="row2" style="margin-top:8px"><button class="pbtn sm gr hot">${ic('phone')} 接听</button><button class="pbtn sm gh">稍后回电</button></div>
            </div>
            <div class="pc">
              <div class="li">${av('林小红')}<div class="m"><div class="n">林小红 <span class="tg">约下周二回电</span></div><div class="s">关注满期金怎么安排</div></div></div>
              <div class="li">${av('周建华')}<div class="m"><div class="n">周建华 <span class="tg x">未接通</span></div><div class="s">下午 15:00 自动重拨</div></div></div>
            </div>` }),
        },
        {
          id: 'm4', title: '通话中：实时提示 + 合规提醒', time: '10:16',
          caption: '通话中系统实时转写。客户问「能不能保本」，AI 给出合规的回答思路，同时提醒李明不能承诺收益、不能拿存款作比较。',
          modules: ['call', 'guard'],
          ai: ['实时转写，识别客户的问题', '推荐回答思路', '在销售禁语说出口之前提醒'],
          sync: ['通话录音与转写归档', '合规检测：未发现违规表述'],
          console: 'compliance',
          value: '合规从「事后抽查」变成「说之前就提醒」，减少销售误导和投诉。',
          phone: () => screen({ time: '10:16', dark: true, head: false, body: `
            <div class="callhd">${av('王建国')}<div class="nm">王建国</div><div class="st">老客户 · 已有百万医疗</div><div class="st"><span class="recdot">录音中 · 已告知</span> 03:26</div></div>
            <div class="dk"><div class="lb">${ic('mic')} 实时转写</div>${tx('客户', '少儿重疾到期能返钱吗？能不能保本？', 'c')}</div>
            <div class="dk ai"><div class="lb">${ic('sparkles')} AI 提示</div>客户关心「返还」。可以说明：消费型保费低、保额高；返还型保费明显更高。建议先把保额做足，两种方案都给客户对比。</div>
            <div class="dk warn"><div class="lb">${ic('shieldck')} 合规提醒</div>不要使用「保本」「稳赚」「和存款一样」等说法，不承诺收益。</div>
            <div class="dk">${tx('李明', '这是保障型产品，不承诺收益。我建议先把保额做足，两种方案我都做出来给您对比。')}</div>
            <div class="cbtns" style="margin-top:auto">${cbtn('micoff', '静音')}${cbtn('volume', '免提')}${cbtn('grid', '键盘')}${cbtn('phonedown', '挂断', 'end', true)}</div>` }),
        },
        {
          id: 'm5', title: '挂断即生成小结和计划书', time: '10:23',
          caption: '挂断后，AI 自动写好通话小结、待办和客户标签，并按客户的需求和预算生成两套计划书。李明确认后发送。',
          modules: ['flow', 'asset'],
          ai: ['生成通话小结、待办和标签', '根据需求和预算生成两套计划书，方便对比'],
          sync: ['客户档案更新：需求、预算、意向等级', '计划书版本存档'],
          value: '通话后不用再手写记录；计划书当场就能发，不用等回到电脑前。',
          phone: () => screen({ time: '10:23', title: '通话小结', sub: '王建国 · 6 分 12 秒 · AI 自动生成', body: `
            <div class="ai"><div class="lb">${ic('sparkles')} AI 小结</div>${kv([['需求', '给儿子（3 岁）配重疾险'], ['预算', '每年 5,000 元以内'], ['关注点', '保额、等待期、能否返还'], ['家庭', '妻子刘芳；本人有百万医疗']])}</div>
            <div class="pc">
              <div class="pc-h">${ic('checksq')} 待办<span class="r">已加入日程</span></div>
              ${ck('done', '今晚 20:00 前发计划书')}
              ${ck('todo', '约周末上门面谈')}
              <div class="chips" style="margin-top:6px"><span class="tg">高意向</span><span class="tg">少儿重疾</span><span class="tg">预算 5 千</span></div>
            </div>
            <div class="pc">
              <div class="pc-h">${ic('doc')} 计划书 · AI 已生成 2 套</div>
              <div class="li"><div class="m"><div class="n">方案 A · 消费型 <span class="tg g">推荐</span></div><div class="s">云帆小卫士少儿重疾 · 保额 50 万 · 保至 70 岁</div></div><div class="rt"><b style="color:#0f172a;font-size:15px">3,860</b><br>元/年</div></div>
              <div class="li"><div class="m"><div class="n">方案 B · 返还型</div><div class="s">同款含满期返还 · 保额 30 万</div></div><div class="rt"><b style="color:#0f172a;font-size:15px">6,920</b><br>元/年</div></div>
            </div>`,
            foot: `<button class="pbtn gh">编辑</button><button class="pbtn hot">${ic('send')} 发给王建国</button>` }),
        },
        {
          id: 'm6', title: '工作 IM：客户看了什么一目了然', time: '20:05',
          caption: '计划书通过工作 IM 发出。李明能看到客户看了多久、关注哪里。客户约了周六上门细聊。',
          modules: ['im', 'flow'],
          ai: ['分析阅读行为，提示客户关注点', '推荐回复，并自动创建上门日程'],
          sync: ['IM 会话存档；账号属于公司，不是员工个人'],
          value: '客户聊天记录留在公司账号里，代理人离职也带不走。',
          phone: () => screen({ time: '20:05', title: '王建国', sub: '工作 IM · 企业账号', act: ic('phone'), body: `
            <div class="chat">
              <div class="sys">12 月 10 日 20:05</div>
              <div class="msg out">王先生，这是给小宇做的两套保障方案，您先看看，有问题随时问我。</div>
              <div class="msg card" style="align-self:flex-end"><div class="ch">${ic('doc')} 少儿重疾保障计划</div><div class="cb">方案 A 消费型 · 保额 50 万 · 3,860 元/年<br>方案 B 返还型 · 保额 30 万 · 6,920 元/年</div></div>
              <div class="sys">${ic('eye')} 已查看 · 停留 3 分 12 秒 · 反复看了「等待期」</div>
              <div class="msg in">方案 A 不错。等待期 90 天是什么意思？周六上午有空，你来家里细聊吧。</div>
            </div>
            <div class="ai"><div class="lb">${ic('sparkles')} 建议回复</div>
              <div class="sugg"><span class="hot">好的，周六 10:00 到您家，等待期我当面给您讲清楚。</span><span>需要我先发一份投保资料清单吗？</span></div>
            </div>
            <div class="info"><div class="lb">${ic('calendar')} 发送后自动创建日程</div>周六 10:00 上门面谈 · 王建国 · 附投保资料清单</div>`,
            foot: `<div style="flex:1;height:38px;border-radius:10px;background:#f1f4f9;display:flex;align-items:center;padding:0 12px;color:#94a3b8;font-size:13px">输入消息…</div><button class="pbtn sm">发送</button>` }),
        },
      ],
    },
    // ------------------------------------------------------------ 2 投保收单
    {
      id: 'apply', no: 2, name: '投保收单', icon: 'pen', date: '12 月 12 日（周六）',
      goal: '在客户家里一次完成投保：身份认证、健康告知、双录、签名和缴费。',
      who: '上门讲解，陪客户完成投保', ai: '预填信息、讲解告知、实时检查双录',
      past: ['纸质单据加好几个 App 来回切换，容易漏项返工', '双录要专门设备，关键节点讲漏了就得重录', '健康告知讲不清楚，给以后的理赔埋下纠纷'],
      steps: [
        {
          id: 'a1', title: '发起投保：AI 预填 23 项信息', time: '10:05',
          caption: '周六上门。李明在手机上发起投保，AI 已经把客户档案和通话里的 23 项信息预填好，只需要和客户核对。',
          modules: ['flow', 'asset'],
          ai: ['从客户档案和通话记录中预填投保信息'],
          sync: ['投保单创建，进度主管可见'],
          value: '不带纸质单据，不切换 App，漏填的项目由系统检查。',
          phone: () => screen({ time: '10:05', title: '新建投保', sub: '云帆小卫士少儿重疾（演示）', body: `
            <div class="pc">${kv([['投保人', '王建国'], ['被保人', '王小宇 · 3 岁'], ['方案', '保额 50 万 · 20 年交'], ['年交保费', '3,860 元']])}</div>
            <div class="ai"><div class="lb">${ic('sparkles')} 已预填 23 项</div>地址、职业、联系方式、受益人等已从客户档案和通话中带出，请和客户逐项核对。</div>
            <div class="pc">
              <div class="pc-h">${ic('route')} 投保步骤<span class="r">预计 40 分钟</span></div>
              ${ck('now', '身份认证（投保人、被保人）', '', '1')}
              ${ck('todo', '健康告知', '', '2')}
              ${ck('todo', '双录（录音录像）', '', '3')}
              ${ck('todo', '电子签名', '', '4')}
              ${ck('todo', '首期缴费、绑定续期扣款', '', '5')}
            </div>`,
            foot: `<button class="pbtn hot">${ic('scanface')} 开始身份认证</button>` }),
        },
        {
          id: 'a2', title: 'eKYC：证件识别、活体检测、人脸比对', time: '10:08',
          caption: '现场完成投保人的证件识别、活体检测和人脸比对；被保人的出生医学证明也一并识别，全程大约 1 分钟。',
          modules: ['ekyc'],
          ai: ['证件 OCR，自动核对与投保单是否一致', '活体检测，防止用照片或视频冒充'],
          sync: ['认证报告存证，管理台可以调阅'],
          value: '确认是本人投保，从源头减少冒名投保和后续纠纷。',
          phone: () => screen({ time: '10:08', title: '身份认证', sub: '投保人 · 王建国', body: `
            <div class="idc"><div class="scan"></div><div class="ph"></div>
              <div class="f"><span>姓名</span>王建国</div><div class="f"><span>性别</span>男</div><div class="f"><span>出生</span>1980 年 12 月 23 日</div><div class="f"><span>住址</span>示例省示例市示例路 88 号</div>
              <div class="f" style="margin-top:10px"><span>号码</span>4403 **** **** **** 1234</div>
              <div class="wm">示例证件 SAMPLE</div></div>
            <div class="pc">${ck('done', '证件识别 · 与投保单一致', 'OCR')}${ck('done', '证件在有效期内', '至 2035 年')}</div>
            <div class="pc"><div class="face"><div class="ring"><div>${FACE}</div></div><div><b>活体检测通过</b><div class="muted" style="font-size:12px">眨眼、转头动作已完成</div><div style="margin-top:4px"><span class="tg g">人脸比对 98.6% · 本人</span></div></div></div></div>
            <div class="pc">
              <div class="pc-h">${ic('user')} 被保人 · 王小宇<span class="r">未成年</span></div>
              ${ck('done', '出生医学证明识别 · 2023-03-18', 'OCR')}
              ${ck('done', '与投保人关系：父子')}
            </div>`,
            foot: `<button class="pbtn hot">下一步：健康告知</button>` }),
        },
        {
          id: 'a3', title: '健康告知：AI 用大白话逐条讲解', time: '10:14',
          caption: 'AI 把每条健康告知讲成大白话。客户提到孩子去年因肺炎住过院，AI 提示要如实告知，并生成补充说明。',
          modules: ['flow', 'guard'],
          ai: ['逐条讲解健康告知', '识别需要补充说明的情况，列出要上传的材料'],
          sync: ['告知内容和客户逐条确认的记录存档'],
          value: '告知讲清楚、留有证据，日后理赔少争议。',
          phone: () => screen({ time: '10:14', title: '健康告知', sub: '被保人 王小宇 · 共 8 题', body: `
            <div class="ai"><div class="lb">${ic('volume')} AI 讲解 · 第 2 题</div>「住院」是指因为生病或意外在医院住满 24 小时，不包括门诊和急诊留观。如果有，请如实选择「是」。</div>
            <div class="pc">
              ${ck('done', '1. 是否有先天性疾病或发育异常', '否')}
              ${ck('miss', '2. 过去 2 年是否住过院', '是')}
              <div class="warn" style="margin:4px 0 6px"><div class="lb">${ic('doc')} 已生成补充说明</div>2025 年 5 月因肺炎住院 3 天，已治愈。需上传出院小结。如实告知，以后理赔才不会有争议。</div>
              ${ck('done', '3. 过去 1 年检查结果是否有异常', '否')}
              ${ck('done', '4. 目前是否在服药或治疗', '否')}
              ${ck('todo', '5. 父母是否患有遗传性疾病')}
            </div>
            <div class="muted" style="font-size:12px;text-align:center">客户逐题点选确认，最后统一签字</div>`,
            foot: `<button class="pbtn hot">确认告知内容</button>` }),
        },
        {
          id: 'a4', title: '双录：AI 边录边检查关键节点', time: '10:31',
          caption: '双录直接用工作手机完成。AI 边录边检查必须讲到的节点，发现「缴费期限和宽限期」还没讲，当场提醒李明补上。',
          modules: ['call', 'guard'],
          ai: ['实时识别已经讲到的关键节点', '发现遗漏当场提醒，避免事后重录'],
          sync: ['双录视频加密存档，AI 质检报告同步管理台'],
          console: 'dualrec',
          value: '不用专门设备，节点不漏讲，质检不用等人工抽查。',
          phone: () => screen({ time: '10:31', title: '双录 · 录音录像', sub: '投保人 王建国 · 代理人 李明', body: `
            <div class="cam">${PEOPLE}<span class="rec">REC 08:42</span><span class="lbl">工作手机直录 · 加密存储</span><div class="cc">李明：本产品等待期为 90 天，等待期内确诊的……</div></div>
            <div class="pc">
              <div class="pc-h">${ic('shieldck')} 关键节点 · AI 实时检测<span class="r">5 / 7</span></div>
              ${ck('done', '出示证件，确认身份', '00:32')}
              ${ck('done', '说明保险公司和产品名称', '01:10')}
              ${ck('done', '讲解保险责任', '02:45')}
              ${ck('done', '讲解责任免除', '04:20')}
              ${ck('done', '说明犹豫期 15 天', '06:05')}
              ${ck('miss', '缴费期限和宽限期', '未讲到')}
              ${ck('todo', '投保人确认并签字')}
            </div>
            <div class="warn"><div class="lb">${ic('alert')} AI 提醒</div>还没讲「缴费期限和宽限期」：本产品 20 年交，每年 12 月 15 日扣款，宽限期 60 天。
              <div class="row2" style="margin-top:8px"><button class="pbtn sm hot">已补充讲解</button></div></div>` }),
        },
        {
          id: 'a5', title: '电子签名、短信缴费、绑定续期扣款', time: '10:44',
          caption: '客户在手机上签名；缴费链接通过短信发到客户手机，同时绑定以后每年的续期扣款账户。',
          modules: ['ekyc', 'sms', 'flow'],
          ai: ['提交前检查签名、必填项和材料是否齐全'],
          sync: ['电子签名存证', '首期保费到账'],
          value: '一次上门完成投保，不用再约第二次补材料。',
          phone: () => screen({ time: '10:44', title: '签名与缴费', sub: '投保单 · 王建国', body: `
            <div class="pc">
              <div class="pc-h">${ic('pen')} 投保人签名</div>
              <div class="sig">${SIG}<small>王建国 · 2026-12-12 10:43 · 已人脸确认</small></div>
              ${ck('done', '本人已阅读条款、责任免除和犹豫期说明')}
              ${ck('done', '被保人监护人已签名')}
            </div>
            <div class="pc">
              <div class="pc-h">${ic('wallet')} 首期保费<span class="r">3,860 元</span></div>
              ${ck('done', '缴费链接已通过短信发送', '10:44')}
              ${ck('done', '客户已支付', '10:46')}
              ${ck('done', '续期扣款：银行卡尾号 2817', '每年 12/15')}
            </div>
            <div class="ai"><div class="lb">${ic('sparkles')} 提交前检查</div>签名、必填项、双录、告知材料都已齐全。出院小结可以在核保时补传。</div>`,
            foot: `<button class="pbtn hot">${ic('send')} 提交投保</button>` }),
        },
        {
          id: 'a6', title: '提交：资料完整，只存在工作空间', time: '10:47',
          caption: '投保提交，资料完整，双录已通过 AI 质检。所有资料只保存在工作空间，不会进入个人相册或私人聊天。',
          modules: ['asset', 'device'],
          ai: ['提交前自动检查资料完整性'],
          sync: ['新单进入管理台业务漏斗'],
          console: 'dashboard',
          value: '一次提交通过，减少退件；客户资料不出工作空间。',
          phone: () => screen({ time: '10:47', title: '投保已提交', back: false, body: `
            <div class="bigok"><i>${ic('check')}</i><b>投保已提交</b><small>投保单号 TB2026121200386</small></div>
            <div class="pc">${kv([['资料完整性', '<span style="color:#15803d">100%</span>'], ['双录 AI 质检', '96 分 · 通过'], ['健康告知', '1 项补充说明'], ['预计核保', '1 个工作日']])}</div>
            <div class="info"><div class="lb">${ic('lock')} 资料只在工作空间</div>证件照、签名和双录视频只存在工作空间和公司云端，不进个人相册；截屏自动加水印。</div>
            <div class="ok"><div class="lb">${ic('sms')} 已短信通知客户</div>「王先生，您的投保申请已受理，核保结果会第一时间通知您。」</div>`,
            foot: `<button class="pbtn hot">下一环节：核保出单 ${ic('arrowr')}</button>` }),
        },
      ],
    },
    // ------------------------------------------------------------ 3 核保出单
    {
      id: 'issue', no: 3, name: '核保出单', icon: 'filecheck', date: '12 月 14–16 日',
      goal: '核保问题件当天补齐；出单后让客户真正看懂保单；按时完成犹豫期回访。',
      who: '补件、送达保单', ai: '识别补件材料、解读保单、犹豫期回访',
      past: ['问题件靠电话、邮件来回传，几天才补齐', '保单发过去，客户看不懂保什么', '犹豫期回访靠人工打，接通率低，要反复打'],
      steps: [
        {
          id: 'u1', title: '核保问题件：客户拍照，AI 识别后直接提交', time: '15:20',
          caption: '核保部要求补充孩子的出院小结。客户在工作 IM 里拍照发来，AI 识别内容后关联到问题件，李明一键提交。',
          modules: ['flow', 'im'],
          ai: ['识别单据类型和关键信息', '自动关联到对应的问题件'],
          sync: ['问题件处理时长计入管理台'],
          value: '问题件可以当天补齐，不用客户跑腿、代理人来回传。',
          phone: () => screen({ time: '15:20', title: '核保问题件', sub: '王小宇 · 少儿重疾', body: `
            <div class="warn"><div class="lb">${ic('alert')} 核保部要求补充</div>2025 年 5 月住院的出院小结，请在 3 个工作日内上传。</div>
            <div class="pc"><div class="pc-h">${ic('message')} 客户在工作 IM 发来<span class="r">15:18</span></div><div class="thumbs">${thumb('出院小结')}</div></div>
            <div class="ai"><div class="lb">${ic('sparkles')} AI 识别结果</div>${kv([['单据类型', '出院小结'], ['医院', '示例市儿童医院'], ['住院时间', '2025-05-06 至 05-09'], ['诊断', '支气管肺炎'], ['出院情况', '治愈']])}<div style="margin-top:6px">与健康告知里的补充说明一致，已关联到问题件。</div></div>`,
            foot: `<button class="pbtn hot">${ic('upload')} 提交补件</button>` }),
        },
        {
          id: 'u2', title: '承保出单：电子保单 + AI 保单解读卡', time: '11:02',
          caption: '保单承保后，AI 生成一张「保单解读卡」，几行话讲清楚保什么、不保什么、哪天扣款，和电子保单一起发给客户。',
          modules: ['im', 'sms', 'flow', 'ekyc'],
          ai: ['把条款要点写成客户看得懂的解读卡'],
          sync: ['保单绑定服务人：李明', '客户电子签收记录存证'],
          value: '客户看懂保单，后续的投诉和退保会更少。',
          phone: () => screen({ time: '11:02', title: '已承保', sub: '保单号 P2026121500386', body: `
            <div class="bigok"><i>${ic('filecheck')}</i><b>保单已生效</b><small>12 月 15 日 · 电子保单已发送</small></div>
            <div class="pc">
              <div class="pc-h">${ic('sparkles')} AI 保单解读卡<span class="r">客户看到的样子</span></div>
              <div class="fld"><span>保什么</span><span>确诊合同约定的重疾，赔 50 万</span></div>
              <div class="fld"><span>不保什么</span><span>等待期 90 天内确诊；投保前未告知的疾病</span></div>
              <div class="fld"><span>犹豫期</span><span>至 12 月 30 日，可全额退保</span></div>
              <div class="fld"><span>每年扣款</span><span>12 月 15 日 · 3,860 元</span></div>
            </div>
            <div class="pc">${ck('done', '工作 IM：电子保单 + 解读卡', '已读')}${ck('done', '短信：出单通知', '已送达')}${ck('done', '客户电子签收 · 人脸确认', '11:20')}</div>`,
            foot: `<button class="pbtn hot">查看犹豫期回访</button>` }),
        },
        {
          id: 'u3', title: '犹豫期回访：智能体打，异常转人工', time: '10:30',
          caption: '犹豫期内，回访智能体给新客户打回访电话，逐项确认。客户孙丽说不清楚要交几年，系统转给李明人工回访，并同步给主管。',
          modules: ['agent', 'guard', 'call'],
          ai: ['按回访问卷逐项确认，判断回访是否成功', '识别异常回答，转人工并预警'],
          sync: ['回访录音与结果存档', '回访成功率进入管理台'],
          console: 'compliance',
          value: '回访不再占用代理人时间；可能存在误导的保单在犹豫期内就能发现。',
          phone: () => screen({ time: '10:30', title: '犹豫期回访', sub: '回访智能体 · 今天 12 位', body: `
            <div class="stats s3"><div class="stat ok"><b>11</b><span>回访成功</span></div><div class="stat wa"><b>1</b><span>需人工回访</span></div><div class="stat"><b>0</b><span>未接通</span></div></div>
            <div class="pc">
              <div class="pc-h">${avAI(22)} 王建国 · 回访成功<span class="r">通话 02:18</span></div>
              ${ck('done', '本人投保、本人签名')}
              ${ck('done', '了解保险责任和责任免除')}
              ${ck('done', '知道 20 年交、每年 3,860 元')}
              ${ck('done', '知道 15 天犹豫期内可以全额退保')}
              <button class="pbtn sm gh hot" style="margin-top:6px">${ic('user')} 查看客户档案</button>
            </div>
            <div class="bad"><div class="lb">${ic('alert')} 孙丽 · 回访异常</div>客户说「不太清楚要交几年」。已转给你人工回访，并同步主管刘洋。
              <div class="row2" style="margin-top:8px"><button class="pbtn sm">${ic('phone')} 立即回访</button><button class="pbtn sm gh">听录音</button></div></div>` }),
        },
        {
          id: 'u4', title: '客户档案：每一次接触都在时间线上', time: '18:00',
          caption: '从第一通电话到回访，每一次接触都按时间线归到同一份客户档案。客户属于公司，不属于某个人的手机。',
          modules: ['asset'],
          ai: ['把电话、IM、认证、双录、保单自动归档到客户名下'],
          sync: ['完整记录可用于质检、审计和交接'],
          console: 'asset',
          value: '服务全程可追溯；代理人离职时，客户可以完整交接给新的服务人。',
          phone: () => screen({ time: '18:00', title: '客户档案', sub: '王建国 · 服务人 李明', body: `
            <div class="pc">
              <div class="li" style="padding-top:0">${av('王建国')}<div class="m"><div class="n">王建国 <span class="tg g">已成交</span></div><div class="s">45 岁 · 已婚 · 1 子 · 客户归属：云帆人寿</div></div></div>
              <div class="chips"><span class="tg x">百万医疗 · 2023</span><span class="tg x">少儿重疾 · 2026</span></div>
            </div>
            <div class="pc">
              <div class="pc-h">${ic('clock')} 服务时间线<span class="r">全部可回溯</span></div>
              <div class="tl">
                <div class="ti" data-r="1"><b>AI 外呼 → 转人工</b><div class="tm">12/10 10:12 · 录音 + 转写</div></div>
                <div class="ti" data-r="2"><b>通话 6 分钟 · 自动小结</b><div class="tm">12/10 10:16 · 合规检测通过</div></div>
                <div class="ti" data-r="3"><b>发送计划书 · 客户阅读 3 分钟</b><div class="tm">12/10 20:05 · 工作 IM</div></div>
                <div class="ti" data-r="4"><b>上门投保：eKYC、双录 96 分、签名缴费</b><div class="tm">12/12 10:05–10:47</div></div>
                <div class="ti" data-r="5"><b>核保补件 · 出院小结</b><div class="tm">12/14 15:20</div></div>
                <div class="ti g" data-r="6"><b>承保出单 · 客户签收</b><div class="tm">12/15 11:02</div></div>
                <div class="ti g" data-r="7"><b>犹豫期 AI 回访成功</b><div class="tm">12/16 10:30</div></div>
              </div>
            </div>`,
            foot: `<button class="pbtn hot">下一环节：续期与关怀 ${ic('arrowr')}</button>` }),
        },
      ],
    },
    // ------------------------------------------------------------ 4 续期与关怀
    {
      id: 'renew', no: 4, name: '续期与关怀', icon: 'calendar', date: '12 月 21 日',
      goal: '保单按时续期不脱落；在生日、节日让客户感受到服务。',
      who: '亲自处理最可能脱落的保单', ai: '分层提醒、扣款失败外呼、起草祝福',
      past: ['续期清单在 Excel 里，扣款失败往往几天后才知道', '宽限期一过保单就中止，客户和代理人两头损失', '节日祝福群发同一段模板，没有温度'],
      steps: [
        {
          id: 'r1', title: '续期工作台：只把要紧的 2 件交给李明', time: '09:00',
          caption: '续期工作台每天自动更新。大部分提醒已经由智能体发出，只把真正需要李明出面的 2 件交给他。',
          modules: ['flow', 'agent'],
          ai: ['每天汇总应缴、扣款失败和宽限期保单', '按脱落风险排序，决定哪些交给人处理'],
          sync: ['续期数据同步管理台续期看板'],
          console: 'renewal',
          value: '代理人把精力放在高风险保单上，续期率更有保障。',
          phone: () => screen({ time: '09:00', title: '续期工作台', sub: '12 月 21 日 · 未来 30 天', body: `
            <div class="stats"><div class="stat"><b>46</b><span>应缴</span></div><div class="stat ok"><b>21</b><span>已缴</span></div><div class="stat bd"><b>3</b><span>扣款失败</span></div><div class="stat wa"><b>2</b><span>宽限期</span></div></div>
            <div class="ai"><div class="lb">${ic('bot')} 智能体本周已完成</div>发送缴费提醒 19 条（短信 12 条、IM 7 条）；扣款失败外呼 3 通，1 位已换卡并扣款成功。<b>需要你亲自处理 2 件。</b></div>
            <div class="pc">
              <div class="pc-h">${ic('alert')} 需要你处理<span class="r">按脱落风险排序</span></div>
              <div class="li">${av('黄秀兰')}<div class="m"><div class="n">黄秀兰 <span class="tg r">宽限期剩 6 天</span></div><div class="s">终身重疾 · 年交 8,600 元 · 近期提到「生意不好」</div></div></div>
              <div class="li">${av('冯涛')}<div class="m"><div class="n">冯涛 <span class="tg a">扣款失败 2 次</span></div><div class="s">定期寿险 · 2,400 元 · AI 外呼 2 次未接通</div></div></div>
            </div>
            <div class="pc">
              <div class="pc-h">${ic('bot')} 智能体已处理<span class="r">点开看过程</span></div>
              <div class="li hot" style="border-radius:10px">${av('周建华')}<div class="m"><div class="n">周建华 <span class="tg g">已换卡 · 扣款成功</span></div><div class="s">卡过期扣款失败 → AI 外呼 → 客户换卡</div></div><span class="rt">${ic('chevr')}</span></div>
              <div class="li">${av('钱志强')}<div class="m"><div class="n">钱志强 <span class="tg a">余额不足</span></div><div class="s">AI 已与客户约定 12/23 再次扣款</div></div></div>
            </div>` }),
        },
        {
          id: 'r2', title: '分层提醒：短信 → IM → 扣款失败当天外呼', time: '09:05',
          caption: '以周建华为例：提前 30 天发短信、提前 7 天发 IM；扣款失败当天 AI 外呼，客户通过链接换卡，完成身份核验后扣款成功。',
          modules: ['sms', 'im', 'agent', 'ekyc'],
          ai: ['按到期时间和客户习惯选择提醒渠道', '扣款失败后当天外呼，发送换卡链接'],
          sync: ['每次提醒都有送达和阅读记录'],
          value: '扣款失败当天就有人跟进，不用等到宽限期快结束才发现。',
          phone: () => screen({ time: '09:05', title: '续期提醒 · 周建华', sub: '终身重疾 · 年交 5,200 元', body: `
            <div class="pc">
              <div class="pc-h">${ic('route')} 智能体触达记录<span class="r">应缴日 12/18</span></div>
              <div class="tl">
                <div class="ti g" data-r="1"><b>提前 30 天 · 短信提醒</b><div class="tm">11/18 · 已送达</div></div>
                <div class="ti g" data-r="2"><b>提前 7 天 · 工作 IM 提醒</b><div class="tm">12/11 · 已读 · 附「更换扣款卡」入口</div></div>
                <div class="ti r" data-r="3"><b>扣款失败：银行卡已过期</b><div class="tm">12/18 08:00</div></div>
                <div class="ti g" data-r="4"><b>AI 外呼：客户同意换卡</b><div class="tm">12/18 10:20 · 通话 1 分 40 秒</div></div>
                <div class="ti g" data-r="5"><b>客户换卡 · 身份核验通过</b><div class="tm">12/18 12:06 · 人脸比对 + 银行卡实名</div></div>
                <div class="ti g" data-r="6"><b>扣款成功 5,200 元</b><div class="tm">12/19 08:00</div></div>
              </div>
            </div>
            <div class="ai"><div class="lb">${ic('sparkles')} 为什么这样安排</div>周先生习惯看短信、晚上回 IM；扣款失败当天就外呼，不等宽限期。</div>`,
            foot: `<button class="pbtn hot">处理下一件：黄秀兰</button>` }),
        },
        {
          id: 'r3', title: '宽限期客户：李明亲自打，AI 控制分寸', time: '10:40',
          caption: '黄秀兰的保单只剩 6 天宽限期。李明亲自打电话，AI 提示客户近况和条款允许的办法，同时控制联系频次，避免过度打扰。',
          modules: ['call', 'guard'],
          ai: ['汇总客户近况，提示条款允许的办法', '按规则限制催缴的频次和时段'],
          sync: ['沟通结果：客户承诺周五前缴费，系统自动设置提醒'],
          value: '人工精力集中在最可能脱落的保单上；催缴有分寸，不引发投诉。',
          phone: () => screen({ time: '10:40', dark: true, head: false, body: `
            <div class="callhd">${av('黄秀兰')}<div class="nm">黄秀兰</div><div class="st">终身重疾 · 年交 8,600 元</div><div class="st"><span class="recdot">录音中</span> 01:58</div></div>
            <div class="dk info"><div class="lb">${ic('clock')} 保单状态</div>应缴日 10 月 28 日，宽限期到 12 月 27 日，还剩 6 天。宽限期内保障仍然有效。</div>
            <div class="dk ai"><div class="lb">${ic('sparkles')} AI 提示</div>客户 11 月提到「最近生意不好」。如果确有困难，可以介绍条款允许的办法，如保费自动垫交。先问清客户意愿，不施压。</div>
            <div class="dk">${tx('客户', '这个月手头紧，能不能晚几天交？', 'c')}${tx('李明', '可以的，宽限期到 27 号，这几天交上就不影响保障。我周五再提醒您一次？')}</div>
            <div class="dk warn"><div class="lb">${ic('shieldck')} 合规守护</div>本周已联系 2 次。之后 3 天不再安排催缴；21:00 以后不外呼。</div>
            <div class="cbtns" style="margin-top:auto">${cbtn('micoff', '静音')}${cbtn('volume', '免提')}${cbtn('phonedown', '挂断', 'end', true)}</div>` }),
        },
        {
          id: 'r4', title: '生日与节日：每条祝福都不一样', time: '17:30',
          caption: '王建国的生日和元旦快到了。AI 结合每位客户的情况写好祝福，李明过目后一键发送；关怀中还发现了新的业务机会，回到营销环节。',
          modules: ['agent', 'im', 'sms', 'asset'],
          ai: ['根据客户档案起草个性化祝福', '在关怀中发现新需求，生成营销线索'],
          sync: ['关怀触达记录计入客户档案'],
          value: '关怀有温度、不费时间，还能带来新的业务机会。',
          phone: () => screen({ time: '17:30', title: '客户关怀', sub: 'AI 已起草，等你确认', body: `
            <div class="pc">
              <div class="pc-h">${ic('gift')} 王建国 · 12 月 23 日 46 岁生日</div>
              <div class="msg out" style="max-width:100%">王先生，提前祝您生日快乐！小宇的保障已经安排妥当，祝您新的一岁身体健康、万事顺意。——李明</div>
              <div class="muted" style="font-size:11.5px;margin-top:6px">AI 参考了：本月刚为孩子投保；客户偏好简短的文字消息</div>
            </div>
            <div class="pc">
              <div class="pc-h">${ic('calendar')} 元旦祝福 · 326 位客户</div>
              AI 按客户情况写好 326 条，其中 41 条提到了客户近期的家庭大事（新生儿、升学、乔迁）。
              <div class="row2" style="margin-top:8px"><button class="pbtn sm gh">抽查 10 条</button><button class="pbtn sm hot">确认，12/31 20:00 发送</button></div>
            </div>
            <div class="ai"><div class="lb">${ic('target')} 关怀中发现的新机会</div>林小红的年金 1 月满期，满期金约 8 万元。建议元旦后约见，聊聊满期金怎么安排。<div style="margin-top:4px"><span class="tg v">已加入营销线索</span></div></div>` }),
        },
      ],
    },
    // ------------------------------------------------------------ 5 理赔服务
    {
      id: 'claim', no: 5, name: '理赔服务', icon: 'heart', date: '12 月 28–30 日',
      goal: '客户出险时第一时间响应，材料一次收齐，进度随时可查。',
      who: '第一时间响应客户', ai: '判断理赔责任、识别材料、推送进度、满意度回访',
      past: ['客户不知道能不能赔、要准备什么材料', '材料反复补，客户来回跑', '进度不透明，客户只能一遍遍问代理人'],
      steps: [
        {
          id: 'c1', title: '客户来电报案：接通前就看到保单和理赔责任', time: '09:38',
          caption: '客户赵敏来电。电话还没接通，李明就已经看到她的保单和可能涉及的理赔责任；AI 同时提醒他不要承诺一定能赔。',
          modules: ['call', 'guard', 'asset'],
          ai: ['识别来电客户，调出保单和近期沟通', '判断可能涉及的理赔责任'],
          sync: ['报案登记，理赔时效开始计时'],
          value: '第一时间给出专业回应，客户不用自己翻条款。',
          phone: () => screen({ time: '09:38', dark: true, head: false, body: `
            <div class="callhd">${av('赵敏')}<div class="nm">赵敏</div><div class="st">来电 · 呼入你的工作号码</div></div>
            <div class="dk"><div class="lb">${ic('user')} 来电画像</div>38 岁 · 客户 3 年<br>保单：百万医疗（2024）、意外险（2025）<br>最近：12/26 在工作 IM 里提到「住院做手术」</div>
            <div class="dk ai"><div class="lb">${ic('sparkles')} 可能涉及的理赔</div>住院医疗保险金：免赔额 1 万元，社保报销后的自付部分按合同赔付。</div>
            <div class="dk warn"><div class="lb">${ic('shieldck')} 合规提醒</div>不要承诺「一定能赔」或具体金额，以理赔审核结果为准。</div>
            <div class="cbtns" style="margin-top:auto">${cbtn('phonedown', '拒接', 'end')}${cbtn('message', '回消息')}${cbtn('phone', '接听', 'ans', true)}</div>` }),
        },
        {
          id: 'c2', title: '材料一次收齐：AI 逐张识别、检查缺件', time: '10:25',
          caption: 'AI 生成材料清单发给客户。客户拍照上传后，AI 逐张识别，发现缺少费用明细清单，立刻提醒客户补拍，一次收齐。',
          modules: ['im', 'flow'],
          ai: ['按理赔责任生成材料清单', '识别发票、诊断和金额', '检查缺件并提醒客户'],
          sync: ['材料一次齐全率计入管理台'],
          value: '材料一次收齐，客户不用来回跑。',
          phone: () => screen({ time: '10:25', title: '赵敏', sub: '工作 IM · 理赔协助', act: ic('phone'), body: `
            <div class="chat">
              <div class="msg card" style="align-self:flex-end"><div class="ch">${ic('filecheck')} 理赔材料清单（住院医疗）</div><div class="cb">身份证 · 出院小结 · 医疗发票 · 费用明细清单 · 银行卡</div></div>
              <div class="msg in"><div class="thumbs">${thumb('身份证')}${thumb('出院小结')}${thumb('发票 ×3')}</div></div>
            </div>
            <div class="ai"><div class="lb">${ic('sparkles')} AI 识别与缺件检查</div>
              ${ck('done', '身份证 · 赵敏')}
              ${ck('done', '出院小结 · 急性阑尾炎，住院 5 天')}
              ${ck('done', '医疗发票 3 张 · 合计 38,600 元')}
              ${ck('fail', '缺少费用明细清单', '已提醒客户')}
            </div>
            <div class="chat"><div class="msg in"><div class="thumbs">${thumb('费用明细')}</div></div><div class="sys">${ic('check')} 材料已齐全 · 10:31</div></div>`,
            foot: `<button class="pbtn hot">${ic('send')} 生成理赔申请</button>` }),
        },
        {
          id: 'c3', title: '领款人核验后提交，不用重复录入', time: '11:00',
          caption: '提交前，领款人完成人脸核验和银行卡实名校验，确保钱打到本人账户。申请直接进入理赔系统，不用再录入一遍。',
          modules: ['ekyc', 'flow'],
          ai: ['把识别出的材料信息自动填进理赔申请', '按合同测算赔付金额，仅供参考'],
          sync: ['理赔案件 LP2026122800117 已受理'],
          console: 'claims',
          value: '防止冒领；案件信息不用重复录入。',
          phone: () => screen({ time: '11:00', title: '提交理赔', sub: '住院医疗 · 赵敏', body: `
            <div class="pc">${kv([['出险人', '赵敏'], ['诊断', '急性阑尾炎'], ['住院', '12/20–12/25 · 5 天'], ['医疗费用', '38,600 元'], ['社保已报销', '15,740 元'], ['自付部分', '22,860 元']])}</div>
            <div class="pc">
              <div class="pc-h">${ic('scanface')} 领款人核验</div>
              ${ck('done', '人脸比对 · 本人', '99.1%')}
              ${ck('done', '银行卡实名一致 · 尾号 6603')}
            </div>
            <div class="info"><div class="lb">${ic('info')} 测算赔付 12,860 元</div>自付部分扣除 1 万元免赔额后测算，仅供参考，以审核结果为准，不向客户承诺金额。</div>`,
            foot: `<button class="pbtn hot">提交理赔申请</button>` }),
        },
        {
          id: 'c4', title: '进度自动推送：2.3 天到账', time: '16:20',
          caption: '理赔每推进一步，系统都自动通过短信和 IM 告诉客户。从报案到到账用了 2.3 天，客户不用一遍遍打电话问。',
          modules: ['sms', 'im', 'flow'],
          ai: ['跟踪案件节点，自动通知客户'],
          sync: ['理赔时效进入管理台理赔看板'],
          console: 'claims',
          value: '进度透明，代理人不用当「传话筒」。',
          phone: () => screen({ time: '16:20', title: '理赔进度', sub: '案件 LP2026122800117', body: `
            <div class="bigok"><i>${ic('check')}</i><b>已赔付 12,860 元</b><small>从报案到到账 2.3 天</small></div>
            <div class="pc"><div class="tl">
              <div class="ti g" data-r="1"><b>报案</b><div class="tm">12/28 09:38</div></div>
              <div class="ti g" data-r="2"><b>材料齐全</b><div class="tm">12/28 10:31</div></div>
              <div class="ti g" data-r="3"><b>理赔受理</b><div class="tm">12/28 11:05</div></div>
              <div class="ti g" data-r="4"><b>审核通过</b><div class="tm">12/29 15:40</div></div>
              <div class="ti g" data-r="5"><b>结案</b><div class="tm">12/30 10:12</div></div>
              <div class="ti g" data-r="6"><b>到账</b><div class="tm">12/30 16:18</div></div>
            </div></div>
            <div class="ok"><div class="lb">${ic('bell')} 每一步都自动通知客户</div>短信 + 工作 IM 共 6 条，客户没有再来电问进度。</div>`,
            foot: `<button class="pbtn hot">查看结案回访</button>` }),
        },
        {
          id: 'c5', title: '结案回访，带来转介绍', time: '17:10',
          caption: '结案后回访智能体询问满意度。客户主动介绍了妹妹，新线索回到营销环节，业务形成闭环。',
          modules: ['agent', 'asset'],
          ai: ['完成满意度回访', '识别转介绍意向，生成营销线索'],
          sync: ['满意度和转介绍线索入库'],
          console: 'dashboard',
          value: '好的理赔服务带来口碑和新客户，保险业务的五个环节形成闭环。',
          phone: () => screen({ time: '17:10', title: '结案回访', sub: '回访智能体 · 赵敏', body: `
            <div class="pc">
              <div class="pc-h">${avAI(22)} AI 回访 · 1 分 52 秒</div>
              ${tx('AI', '赵女士您好，理赔款已经到账了，您对这次服务满意吗？', 'ai', 1)}
              ${tx('客户', '很满意，比我想的快多了。我妹妹也想了解一下医疗险。', 'c', 3)}
              ${tx('AI', '好的，我请李明联系您妹妹。方便的话，请她通过您转发的链接留下联系方式。', 'ai', 5)}
            </div>
            <div class="stats s3"><div class="stat ok"><b>5 / 5</b><span>满意度</span></div><div class="stat"><b>0</b><span>投诉</span></div><div class="stat hl"><b>1</b><span>转介绍</span></div></div>
            <div class="ai"><div class="lb">${ic('loop')} 新线索 · 回到营销环节</div>赵蕾（赵敏的妹妹）· 关注医疗险 · 等本人授权留下联系方式<div style="margin-top:4px"><span class="tg v">已加入李明的营销线索</span></div></div>`,
            foot: `<button class="pbtn hot">${ic('monitor')} 看看管理者视角</button>` }),
        },
      ],
    },
  ],

  // 九大模块 × 五个环节：单元格 [文字, 跳转的步骤 id]
  matrix: {
    call: [['来电画像、实时话术提示', 'm4'], ['双录全程录音录像', 'a4'], ['异常件人工回访', 'u3'], ['宽限期客户亲自沟通', 'r3'], ['报案来电识别保单', 'c1']],
    im: [['发计划书，看阅读回执', 'm6'], null, ['电子保单 + 解读卡', 'u2'], ['缴费提醒、换卡入口', 'r2'], ['收材料、推进度', 'c2']],
    sms: [null, ['短信发送缴费链接', 'a5'], ['出单通知', 'u2'], ['提前 30 天缴费提醒', 'r2'], ['理赔节点通知', 'c4']],
    ekyc: [null, ['证件 OCR、活体、人脸比对', 'a2'], ['保单签收人脸确认', 'u2'], ['换卡身份核验', 'r2'], ['领款人身份与银行卡核验', 'c3']],
    agent: [['存量客户外呼，高意向转人工', 'm3'], null, ['犹豫期 AI 回访', 'u3'], ['扣款失败当天外呼', 'r2'], ['结案满意度回访', 'c5']],
    flow: [['通话小结、生成计划书', 'm5'], ['预填投保单、讲解健康告知', 'a3'], ['问题件识别补件', 'u1'], ['每日续期清单', 'r1'], ['材料识别、缺件检查', 'c2']],
    guard: [['销售禁语实时提醒', 'm4'], ['双录关键节点 AI 质检', 'a4'], ['回访异常预警', 'u3'], ['催缴频次与时段控制', 'r3'], ['不承诺理赔金额', 'c1']],
    asset: [['线索归属公司，防撞单', 'm1'], ['投保资料只存工作空间', 'a6'], ['完整服务时间线', 'u4'], ['关怀中发现新线索', 'r4'], ['转介绍线索入库', 'c5']],
    device: '贯穿全流程：工作与个人空间隔离 · 工作应用不可卸载 · 截屏加水印 · 丢失远程擦除 · 离职一键回收',
  },
};

// 步骤 id → [环节序号, 步骤序号]（均从 1 开始）
export const STEP_INDEX = {};
SCENARIO.stages.forEach((s, i) => s.steps.forEach((st, j) => { STEP_INDEX[st.id] = [i + 1, j + 1]; }));
