/* ============ 况一承的小书桌 · Phase 1 MVP 界面层 ============ */
'use strict';

const S = Store;
const $ = id => document.getElementById(id);

/* ---------- 导航 ---------- */
const NAV = [
  { id: 'home', ico: '🏠', label: '首页工作台' },
  { id: 'tasks', ico: '📋', label: '今日任务' },
  { id: 'timetable', ico: '🗓️', label: '课程表' },
  { id: 'homework', ico: '✏️', label: '作业本' },
  { id: 'wrongbook', ico: '🧩', label: '错题本' },
  { id: 'tools', ico: '🧰', label: '学习工具' },
  { id: 'reading', ico: '📖', label: '阅读星球' },
  { id: 'sport', ico: '🏀', label: '运动健康' },
  { id: 'reward', ico: '🏆', label: '奖励中心' },
  { id: 'report', ico: '📊', label: '学情报告' },
  { id: 'parent', ico: '👨‍👩‍👦', label: '家长中心' },
];

/* ---------- 讨论问题（三轮已确认 + 当前待定项） ---------- */
const QUESTIONS = [
  '✅ 设备：平板触屏优先',
  '✅ 教材：英语外研版，语文/数学/科学人教版',
  '✅ AI：第一版不做',
  '✅ MVP：首页工作台 + 今日任务 + 错题本',
  '✅ 资源：对接国家中小学智慧教育平台 + 自建出题规则',
  '✅ 激励：机甲太空风为基底 + 宠物养成 + 洪山成就地图（东湖/光谷）',
  '✅ 家长端：温和模式（单次30分钟/日上限90分钟/21点后阅读模式）',
  '✅ 排名：和自己比，不做同学排行榜',
  '✅ 使用范围：孩子 + 家长（不要老师端）',
  '✅ 项目性质：自家用（数据存本机）',
  '✅ 阅读：内置分级书库 + 听书功能',
  '✅ 运动：手动打卡 + 发积分；跳绳 800 个',
  '✅ 打卡：阅读 30 分钟 / 英语动画 15 分钟磨耳朵',
  '✅ 口算/听写：按教材单元同步',
  '❓ 跟读打分方案：讯飞语音评测 API 还是先做"录音跟读打卡"？（待定）',
  '❓ 学习工具先做哪几个？（讨论中）',
];

/* ---------- 阅读星球：分级书库（经典儿童文学 + 人教版推荐） ---------- */
const BOOKS = [
  { lvl: 1, t: '小猪唏哩呼噜', a: '孙幼军' },
  { lvl: 1, t: '了不起的狐狸爸爸', a: '罗尔德·达尔' },
  { lvl: 1, t: '一年级大个子二年级小个子', a: '古田足日' },
  { lvl: 2, t: '夏洛的网', a: 'E.B.怀特' },
  { lvl: 2, t: '窗边的小豆豆', a: '黑柳彻子' },
  { lvl: 2, t: '绿野仙踪', a: '莱曼·弗兰克·鲍姆' },
  { lvl: 2, t: '时代广场的蟋蟀', a: '乔治·塞尔登' },
  { lvl: 2, t: '查理和巧克力工厂', a: '罗尔德·达尔' },
  { lvl: 2, t: '长袜子皮皮', a: '林格伦' },
  { lvl: 2, t: '昆虫记（青少版）', a: '法布尔' },
  { lvl: 3, t: '小王子', a: '圣埃克苏佩里' },
  { lvl: 3, t: '西游记（青少版）', a: '吴承恩' },
  { lvl: 3, t: '哈利·波特与魔法石', a: 'J.K.罗琳' },
  { lvl: 3, t: '写给儿童的中国历史', a: '陈卫平' },
  { lvl: 3, t: '城南旧事', a: '林海音' },
  { lvl: 3, t: '爱的教育', a: '亚米契斯' },
];

/* 免费有声书来源（链接跳转，非内置音频） */
const AUDIOBOOKS = [
  { name: '云听（中央广播电视总台）', url: 'https://www.radio.cn/', note: '央广官方，少儿故事/经典名著有声书' },
  { name: '喜马拉雅 · 儿童频道', url: 'https://www.ximalaya.com/ertong/', note: '儿童故事、绘本有声、睡前故事（免费栏目）' },
  { name: '学习强国 · 听书', url: 'https://www.xuexi.cn/', note: '免费听书资源（App 内"听书"频道更全）' },
  { name: '国家中小学智慧教育平台', url: 'https://basic.smartedu.cn/', note: '教育部官方免费资源' },
];

/* 国家中小学智慧教育平台 · 课程资源入口 */
const NATIONAL_LINKS = [
  { name: '国家中小学智慧教育平台 · 首页', url: 'https://basic.smartedu.cn/', note: '课程教学（名师课堂）、电子教材、专题教育，全部免费' },
  { name: '电子教材', url: 'https://basic.smartedu.cn/tchMaterial', note: '各年级各学科电子课本（语文/数学/科学人教版、英语外研版）' },
];

/* ---------- 静态数据 ---------- */
const TIMETABLE = [
  { d: '周一', cells: ['语文', '数学', '英语', '科学', '音乐', '体育'], after: '作业辅导' },
  { d: '周二', cells: ['语文', '数学', '体育', '美术', '英语', '道德与法治'], after: '社团活动' },
  { d: '周三', cells: ['语文', '数学', '英语', '科学', '体育', '信息技术'], after: '作业辅导' },
  { d: '周四', cells: ['语文', '数学', '英语', '音乐', '体育', '美术'], after: '社团活动' },
  { d: '周五', cells: ['语文', '数学', '道德与法治', '科学', '英语', '班会'], after: '课外阅读' },
];

const HOMEWORK = {
  todo: [
    { subj: '数学', name: '练习册 P32', note: '拍照片上传' },
    { subj: '英语', name: '课文跟读录音', note: '录音上传' },
  ],
  done: [
    { subj: '语文', name: '《观潮》课后练习', result: '✅ 老师已批改 · 优' },
    { subj: '科学', name: '观察记录：种子的发芽', result: '✅ 已提交，待批改' },
  ],
  feedback: [
    { subj: '英语', name: '作业书写：注意字母大小写', result: '老师留言 3 条' },
  ],
};

const MASTERY = [
  { lab: '语文', pct: 85, color: '#ef4444' },
  { lab: '数学', pct: 92, color: '#2563eb' },
  { lab: '英语', pct: 78, color: '#10b981' },
  { lab: '科学', pct: 88, color: '#8b5cf6' },
];

const WEEK = [
  { d: '一', v: 72 }, { d: '二', v: 88 }, { d: '三', v: 65 },
  { d: '四', v: 94 }, { d: '五', v: 80 }, { d: '六', v: 58 }, { d: '日', v: 42 },
];

const SUBJ_CLS = { 语文: 'yw', 数学: 'sx', 英语: 'yy', 科学: 'kx', 阅读: 'dk', 体育: 'dk', 全部: 'dk' };

/* ---------- 页面状态 ---------- */
let currentPage = 'home';
let taskFilter = '全部';
let errFilter = '全部';
let hwTab = 'todo';
let pendingImg = null; /* 待提交的错题照片（dataURL） */

/* ---------- 工具 ---------- */
function card(title, inner) {
  return `<div class="card"><h3>${title}</h3>${inner}</div>`;
}
function tag(subject) {
  return `<span class="tag ${SUBJ_CLS[subject] || 'dk'}">${subject}</span>`;
}
function toast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(t._tm);
  t._tm = setTimeout(() => t.classList.remove('show'), 1800);
}

/* 图片压缩：拍照原图太大，压到最长边 480px 的 JPEG 再存本地 */
function downscaleImage(file, cb) {
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, 480 / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const cv = document.createElement('canvas');
      cv.width = w; cv.height = h;
      cv.getContext('2d').drawImage(img, 0, 0, w, h);
      cb(cv.toDataURL('image/jpeg', 0.65));
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}
const todayTasks = () => S.load().tasks.filter(t => t.date === S.todayStr());

/* ---------- 导航 ---------- */
function buildNav() {
  NAV.forEach(n => {
    const item = document.createElement('div');
    item.className = 'nav-item' + (n.id === 'home' ? ' active' : '');
    item.dataset.page = n.id;
    item.innerHTML = `<span class="ico">${n.ico}</span><span>${n.label}</span>`;
    item.addEventListener('click', () => switchPage(n.id));
    $('nav').appendChild(item);
  });
}
function switchPage(id) {
  currentPage = id;
  document.querySelectorAll('.nav-item').forEach(el =>
    el.classList.toggle('active', el.dataset.page === id));
  document.querySelectorAll('.page').forEach(el =>
    el.classList.toggle('active', el.id === 'page-' + id));
  $('pageTitle').textContent = NAV.find(n => n.id === id).label;
  document.querySelector('.main').scrollTo({ top: 0 });
}

/* ---------- 侧边栏（实时积分/等级） ---------- */
function renderSidebar() {
  const s = S.load();
  const li = S.levelInfo(s.points);
  $('xpTotal').textContent = s.points;
  $('levelName').textContent = 'Lv.' + li.cur.lv + ' ' + li.cur.name;
  $('xpFill').style.width = li.pct + '%';
  $('xpHint').textContent = li.next
    ? `再得 ${li.next.min - s.points} 分升级 🆙`
    : '已满级，宇宙英雄 🏆';
}

/* ================= 首页 ================= */
function renderHome() {
  const now = new Date();
  const week = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];
  const readingDoneCount = Object.values(S.getReading().books || {}).filter(v => v === 'done').length;
  $('page-home').innerHTML = `
    <div class="hero">
      <div>
        <h2>你好呀，一承 👋</h2>
        <p>今天是 ${now.getMonth() + 1} 月 ${now.getDate()} 日 周${week} · 完成今日任务，积分马上到账！</p>
      </div>
      <div class="hero-emoji">🚀</div>
    </div>

    <div class="grid-3" style="margin-bottom:16px">
      <div class="stat blue"><div class="s-ico">📋</div><div>
        <div class="s-num" id="statTasks">0/0</div><div class="s-lab">今日任务完成</div></div></div>
      <div class="stat orange"><div class="s-ico">🔥</div><div>
        <div class="s-num" id="statStreak">0 天</div><div class="s-lab">连续完成任务</div></div></div>
      <div class="stat green"><div class="s-ico">⭐</div><div>
        <div class="s-num" id="statPoints">+0</div><div class="s-lab">今日获得积分</div></div></div>
    </div>

    <div class="grid-2">
      <div>
        ${card('📌 今日任务（先做作业，再打卡）', `
          <div id="homeTaskList"></div>
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:6px">
            <span style="font-size:12.5px;color:var(--ink2)">完成度</span>
            <strong id="taskPct" style="font-size:13px">0%</strong>
          </div>
          <div class="progress"><i id="taskBar" style="width:0%"></i></div>`)}
        ${card('⏰ 番茄钟（专注 25 分钟）', `
          <div style="text-align:center;padding:8px 0">
            <div style="font-size:42px;font-weight:800;letter-spacing:2px" id="timerText">25:00</div>
            <div style="font-size:12.5px;color:var(--ink2);margin:6px 0 12px">写作业时开一个，中途不碰平板</div>
            <button class="btn primary" id="timerBtn">▶ 开始</button>
            <button class="btn" id="timerReset">重置</button>
            <div style="font-size:11px;color:var(--orange);margin-top:8px">Phase 2：专注统计待实现</div>
          </div>`)}
      </div>
      <div>
        ${card('⚡ 快捷入口', `
          <div class="grid-4" style="gap:10px">
            <div class="quick" data-subj="语文"><div class="q-ico">📕</div><div class="q-name">语文</div></div>
            <div class="quick" data-subj="数学"><div class="q-ico">📘</div><div class="q-name">数学</div></div>
            <div class="quick" data-subj="英语"><div class="q-ico">📗</div><div class="q-name">英语</div></div>
            <div class="quick" data-subj="科学"><div class="q-ico">🔬</div><div class="q-name">科学</div></div>
            <div class="quick" data-tool="口算"><div class="q-ico">🧮</div><div class="q-name">口算</div></div>
            <div class="quick" data-tool="听写"><div class="q-ico">✍️</div><div class="q-name">听写</div></div>
            <div class="quick" data-tool="跟读"><div class="q-ico">🗣️</div><div class="q-name">跟读</div></div>
            <div class="quick" data-tool="AI答疑"><div class="q-ico">🔍</div><div class="q-name">AI 答疑</div></div>
          </div>
          <div style="font-size:11px;color:var(--ink2);margin-top:10px">⚙️ 语数英科 → 直达错题本筛选；其余为 Phase 2 工具</div>`)}
        ${card('📖 阅读星球', `
          <div style="display:flex;align-items:center;gap:14px">
            <div style="font-size:40px">${readingDoneCount >= 3 ? '🌟' : '📖'}</div>
            <div style="flex:1">
              <div style="font-size:13.5px;font-weight:700">连续阅读 ${streakDays(n => /阅读/.test(n))} 天 🔥</div>
              <div style="font-size:12px;color:var(--ink2);margin-top:3px">已读完 ${readingDoneCount} 本书 · 分级书库/听书点这里</div>
            </div>
            <button class="btn primary" onclick="switchPage('reading')">去看看</button>
          </div>`)}
        ${card('🧩 错题提醒', `
          <div style="display:flex;gap:10px;align-items:center;font-size:13px">
            <span style="font-size:24px">🧩</span>
            <span style="flex:1" id="wrongCount">0 道</span>
            <button class="btn warn" onclick="switchPage('wrongbook')">去重做</button>
          </div>`)}
        ${card('📚 国家平台 · 免费课程资源', `
          ${NATIONAL_LINKS.map(x => `
            <a class="audio-link" href="${x.url}" target="_blank" rel="noopener">
              <div style="font-size:22px">🏫</div>
              <div style="flex:1"><div style="font-weight:700;font-size:13.5px">${x.name}</div>
              <div style="font-size:11.5px;color:var(--ink2)">${x.note}</div></div>
              <span style="font-size:12px;color:var(--blue)">打开 →</span>
            </a>`).join('')}
          <div style="font-size:11px;color:var(--ink2);margin-top:8px">教育部官方平台：名师课堂视频、电子教材、作业练习。打开后选 <b>课程教学 → 四年级</b>，按学科（语文/数学人教版、英语外研版、科学人教版）学习。</div>`)}
      </div>
    </div>`;

  $('page-home').querySelectorAll('.quick').forEach(q => {
    q.addEventListener('click', () => {
      const subj = q.dataset.subj;
      if (subj) { errFilter = subj; switchPage('wrongbook'); renderWrongList(); return; }
      const toolMap = { '口算': 'kousuan', '听写': 'tingxie', '跟读': 'gendu' };
      const tid = toolMap[q.dataset.tool];
      if (tid && window.Tools) { switchPage('tools'); Tools.open(tid); }
      else toast(`${q.dataset.tool}：暂未开放 🧰`);
    });
  });

  renderTaskItems($('homeTaskList'), todayTasks(), false);
  bindTimer();
  updateHomeStats();
}

function renderTaskItems(container, list, withDelete) {
  if (!container) return;
  if (!list.length) {
    container.innerHTML = `<div class="empty">今天任务已清空，去"今日任务"添加 ➕</div>`;
    return;
  }
  container.innerHTML = list.map(t => `
    <div class="task ${t.done ? 'done' : ''}" data-id="${t.id}">
      <div class="t-check">${t.done ? '✓' : ''}</div>
      <div class="t-body">
        <div class="t-name">${t.name}</div>
        <div class="t-sub">${t.subject} · ${t.cat} · 完成 +${S.POINTS[t.cat] || 10} ⭐</div>
      </div>
      ${tag(t.subject)}
      ${withDelete ? `<button class="t-x" data-del="${t.id}">✕</button>` : ''}
    </div>`).join('');
  container.querySelectorAll('.task').forEach(row => {
    row.addEventListener('click', e => {
      if (e.target.classList.contains('t-x')) return;
      const res = S.toggleTask(row.dataset.id);
      if (res) toast(res.pts > 0 ? `+${res.pts} ⭐ 干得漂亮！` : `-${-res.pts} ⭐ 已取消`);
      afterTaskChange();
    });
    const del = row.querySelector('.t-x');
    if (del) del.addEventListener('click', e => {
      e.stopPropagation();
      S.removeTask(del.dataset.del);
      toast('任务已删除');
      afterTaskChange();
    });
  });
}

function afterTaskChange() {
  renderSidebar();
  const list = todayTasks();
  renderTaskItems($('homeTaskList'), list, false);
  if (currentPage === 'tasks') renderTaskList();
  updateHomeStats();
}

function updateHomeStats() {
  const list = todayTasks();
  const done = list.filter(t => t.done).length;
  const pct = list.length ? Math.round(done / list.length * 100) : 0;
  if ($('statTasks')) $('statTasks').textContent = done + '/' + list.length;
  if ($('taskPct')) $('taskPct').textContent = pct + '%';
  if ($('taskBar')) $('taskBar').style.width = pct + '%';
  const s = S.load();
  const gain = s.log.filter(l => l.date === S.todayStr() && l.delta > 0)
    .reduce((a, b) => a + b.delta, 0);
  if ($('statPoints')) $('statPoints').textContent = '+' + gain;
  if ($('statStreak')) $('statStreak').textContent = streakDays(() => true) + ' 天';
  if ($('wrongCount')) $('wrongCount').textContent = s.wrong.filter(w => !w.mastered).length + ' 道';
}

/* ---------- 番茄钟 ---------- */
let timerInterval = null, timerSec = 25 * 60, timerRunning = false;
function bindTimer() {
  const btn = $('timerBtn'), reset = $('timerReset'), text = $('timerText');
  if (!btn) return;
  const fmt = s => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
  btn.addEventListener('click', () => {
    if (timerRunning) { clearInterval(timerInterval); timerRunning = false; btn.textContent = '▶ 继续'; }
    else {
      timerRunning = true; btn.textContent = '⏸ 暂停';
      timerInterval = setInterval(() => {
        timerSec--; text.textContent = fmt(timerSec);
        if (timerSec <= 0) {
          clearInterval(timerInterval); timerRunning = false;
          btn.textContent = '🎉 完成！休息 5 分钟'; toast('🎉 专注 25 分钟达成！');
        }
      }, 1000);
    }
  });
  reset.addEventListener('click', () => {
    clearInterval(timerInterval); timerRunning = false;
    timerSec = 25 * 60; text.textContent = '25:00'; btn.textContent = '▶ 开始';
  });
}

/* ================= 今日任务页 ================= */
function renderTasks() {
  $('page-tasks').innerHTML = `
    <div class="tabs" id="taskTabs">
      <div class="tab active" data-f="全部">全部</div>
      <div class="tab" data-f="作业">📝 作业</div>
      <div class="tab" data-f="打卡">🔁 打卡</div>
      <div class="tab" data-f="自主">🌟 自主</div>
    </div>
    <div id="fullTaskList"></div>
    ${card('➕ 添加任务（家长/孩子都可加）', `
      <form id="addTaskForm" class="form-row">
        <input type="text" id="taskName" placeholder="任务内容，如：完成数学练习册 P33" required>
        <select id="taskCat"><option>作业</option><option>打卡</option><option>自主</option></select>
        <select id="taskSubj">
          <option>语文</option><option>数学</option><option>英语</option>
          <option>科学</option><option>阅读</option><option>体育</option><option>全部</option>
        </select>
        <button class="btn primary" type="submit">添加</button>
      </form>
      <div style="font-size:11px;color:var(--ink2);margin-top:8px">💡 说明：任务按"天"生成，每天自动带出默认模板；打勾即得积分（作业+15 / 打卡+10 / 自主+15）。</div>`)}
    ${card('💡 小贴士', `<div style="font-size:13px;line-height:1.9;color:var(--ink2)">
      顺序建议：<b style="color:var(--blue)">作业 → 打卡 → 自主练习</b>。完成一项点一下打勾，积分即时到账 ⭐。</div>`)}`;

  $('taskTabs').querySelectorAll('.tab').forEach(tab =>
    tab.addEventListener('click', () => {
      taskFilter = tab.dataset.f;
      $('taskTabs').querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
      renderTaskList();
    }));
  $('addTaskForm').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('taskName').value.trim();
    if (!name) return;
    S.addTask(name, $('taskCat').value, $('taskSubj').value);
    $('taskName').value = '';
    toast('✅ 任务已添加，完成后 +积分');
    taskFilter = '全部';
    $('taskTabs').querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.f === '全部'));
    renderTaskList();
  });
  renderTaskList();
}

function renderTaskList() {
  const list = todayTasks().filter(t => taskFilter === '全部' || t.cat === taskFilter);
  renderTaskItems($('fullTaskList'), list, true);
}

/* ================= 课程表页 ================= */
function renderTimetable() {
  $('page-timetable').innerHTML = `
    ${card('🗓️ 本周课表（示例 · 按学校实际调整）', `
      <table class="timetable">
        <tr><th style="width:52px">节次</th>${TIMETABLE.map(t => `<th>${t.d}</th>`).join('')}</tr>
        ${[1, 2, 3, 4, 5, 6].map(p => `
          <tr><td class="period">第${p}节</td>
          ${TIMETABLE.map(t => `<td>${t.cells[p - 1] || ''}</td>`).join('')}</tr>`).join('')}
        <tr>
          <td class="period" style="background:#fef3c7;color:#92400e">课后</td>
          ${TIMETABLE.map(t => `<td class="after">${t.after}</td>`).join('')}
        </tr>
      </table>
      <span class="note">⚠️ 占位数据：按"上午 4 节 + 下午 2 节 + 课后服务"的武汉小学常规作息模拟，确认学校课表后替换。</span>`)}
    ${card('🎒 明日备忘（家长可添加）', `
      <div class="task"><div class="t-check">✓</div><div class="t-body"><div class="t-name">明天有体育课，带跳绳</div><div class="t-sub">家长已添加</div></div></div>
      <div class="task"><div class="t-check"></div><div class="t-body"><div class="t-name">英语课要交跟读录音</div><div class="t-sub">老师提醒 · 今晚完成</div></div></div>`)}`;
}

/* ================= 作业本页 ================= */
function renderHomework() {
  const el = $('page-homework');
  el.innerHTML = `
    <div style="font-size:11px;color:var(--ink2);margin-bottom:10px">⚠️ 以下为<b>示例数据</b>（Phase 2 接入拍照上传与真实批改流程；现阶段作业主要通过"今日任务"管理）</div>
    <div class="tabs">
      <div class="tab active" data-t="todo">待提交 (${HOMEWORK.todo.length})</div>
      <div class="tab" data-t="done">已提交</div>
      <div class="tab" data-t="fb">老师反馈</div>
    </div>
    <div id="hwBody"></div>`;
  el.querySelectorAll('.tab').forEach(tab =>
    tab.addEventListener('click', () => {
      hwTab = tab.dataset.t;
      el.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
      drawHw();
    }));
  drawHw();
}
function drawHw() {
  const map = {
    todo: HOMEWORK.todo.map(x => `
      <div class="err-card" style="border-left-color:var(--orange)">
        <div class="e-top"><span class="e-q">${tag(x.subj)}${x.name}</span></div>
        <div class="e-k" style="margin-top:8px">${x.note}</div>
        <div class="e-act"><button class="btn primary" onclick="toast('拍照上传：Phase 2 待实现 📷')">📷 拍照/上传</button></div>
      </div>`).join(''),
    done: HOMEWORK.done.map(x => `
      <div class="err-card" style="border-left-color:var(--green)">
        <div class="e-top"><span class="e-q">${tag(x.subj)}${x.name}</span></div>
        <div class="e-k" style="margin-top:8px">${x.result}</div>
      </div>`).join(''),
    fb: HOMEWORK.feedback.map(x => `
      <div class="err-card" style="border-left-color:var(--blue)">
        <div class="e-top"><span class="e-q">${tag(x.subj)}${x.name}</span></div>
        <div class="e-k" style="margin-top:8px">${x.result} · 点击查看留言</div>
      </div>`).join(''),
  };
  $('hwBody').innerHTML = map[hwTab] || '<div class="empty">这里还没有内容</div>';
}

/* ================= 错题本页（MVP 实做） ================= */
const CAUSES = ['计算失误', '审题不清', '概念不清', '笔顺错误', '书写规范', '其他'];

function renderWrongBook() {
  $('page-wrongbook').innerHTML = `
    <div class="tabs" id="errTabs">
      <div class="tab active" data-f="全部">全部</div>
      <div class="tab" data-f="语文">语文</div>
      <div class="tab" data-f="数学">数学</div>
      <div class="tab" data-f="英语">英语</div>
      <div class="tab" data-f="科学">科学</div>
    </div>
    <div id="errList"></div>
    ${card('📷 收录新错题（可拍照，可手打）', `
      <form id="addErrForm">
        <div class="form-row">
          <select id="errSubj"><option>数学</option><option>语文</option><option>英语</option><option>科学</option></select>
          <select id="errCause">${CAUSES.map(c => `<option>${c}</option>`).join('')}</select>
          <input type="text" id="errKnow" placeholder="知识点，如：三位数乘两位数">
        </div>
        <input type="text" id="errQ" placeholder="题目/问题描述，如：128 × 36 = ?" required style="margin-top:8px;width:100%">
        <div class="form-row" style="margin-top:8px;align-items:center">
          <label class="upload-btn">
            <input type="file" id="errImg" accept="image/*" capture="environment" style="display:none">
            📷 拍照/选题目照片（可选）
          </label>
          <span id="errImgName" style="font-size:12px;color:var(--ink2)"></span>
          <span id="errImgDel" style="display:none;font-size:12px;color:var(--red);cursor:pointer">✕ 移除照片</span>
        </div>
        <div id="errImgPrev" style="display:none;margin-top:8px">
          <img id="errImgData" alt="错题照片预览" style="max-width:100%;max-height:150px;border-radius:10px;border:2px solid var(--line)">
        </div>
        <div style="margin-top:10px"><button class="btn primary" type="submit">📥 收录错题</button></div>
      </form>`)}
    ${card('💡 使用提示', `<div style="font-size:12.5px;color:var(--ink2);line-height:1.9">
      错题按学科和知识点归类，标错因方便复习；<b style="color:var(--green)">重做掌握了就点"已掌握"</b>，它会变成绿色，从待办里消失。</div>`)}`;

  $('errTabs').querySelectorAll('.tab').forEach(tab =>
    tab.addEventListener('click', () => {
      errFilter = tab.dataset.f;
      $('errTabs').querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
      renderWrongList();
    }));
  /* 拍照/选图 → 压缩 → 预览 */
  $('errImg').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    downscaleImage(file, dataUrl => {
      pendingImg = dataUrl;
      $('errImgData').src = dataUrl;
      $('errImgPrev').style.display = 'block';
      $('errImgName').textContent = '已选：' + file.name;
      $('errImgDel').style.display = 'inline';
    });
  });
  $('errImgDel').addEventListener('click', () => {
    pendingImg = null;
    $('errImg').value = '';
    $('errImgPrev').style.display = 'none';
    $('errImgName').textContent = '';
    $('errImgDel').style.display = 'none';
  });

  $('addErrForm').addEventListener('submit', e => {
    e.preventDefault();
    const q = $('errQ').value.trim();
    if (!q) return;
    const added = S.addWrong({
      subject: $('errSubj').value,
      question: q,
      cause: $('errCause').value,
      knowledge: $('errKnow').value.trim() || '待补充',
      image: pendingImg || null,
    });
    if (!added) {
      toast('⚠️ 照片太大存不下啦，换小一点的试试');
      return;
    }
    $('errQ').value = ''; $('errKnow').value = '';
    pendingImg = null;
    $('errImg').value = '';
    $('errImgPrev').style.display = 'none';
    $('errImgName').textContent = '';
    $('errImgDel').style.display = 'none';
    toast('🧩 错题已收录' + (added.image ? '（含照片）' : ''));
    renderWrongList();
    updateHomeStats();
  });
  renderWrongList();
}

function renderWrongList() {
  const list = S.load().wrong.filter(w => errFilter === '全部' || w.subject === errFilter);
  const el = $('errList');
  if (!list.length) { el.innerHTML = '<div class="empty">这里还没有错题，收录一道吧 📷</div>'; return; }
  el.innerHTML = list.map(w => `
    <div class="err-card ${w.mastered ? 'mastered' : ''}">
      <div class="e-top">
        <span class="e-q">${tag(w.subject)} ${w.question}</span>
        <span class="e-p">${w.mastered ? '✅ 已掌握' : w.cause}</span>
      </div>
      <div class="e-k">知识点：<b>${w.knowledge}</b> · ${w.date}${w.image ? ' · 📷 有照片' : ''}</div>
      ${w.image ? `<img class="err-img" src="${w.image}" alt="错题照片" loading="lazy">` : ''}
      <div class="e-act">
        <button class="btn ${w.mastered ? '' : 'primary'}" data-redo="${w.id}">
          ${w.mastered ? '↩ 恢复未掌握' : '💪 重做 / 标记掌握'}
        </button>
        <button class="btn" data-jyfz="${w.id}">💡 举一反三</button>
        <button class="btn" data-delw="${w.id}">🗑 删除</button>
      </div>
    </div>`).join('');
  el.querySelectorAll('.err-img').forEach(img =>
    img.addEventListener('click', () => img.classList.toggle('big')));
  el.querySelectorAll('button[data-redo]').forEach(b =>
    b.addEventListener('click', () => {
      S.toggleMastered(b.dataset.redo);
      toast('状态已更新 ✅');
      renderWrongList(); updateHomeStats();
    }));
  el.querySelectorAll('button[jyfz]').forEach(b =>
    b.addEventListener('click', () => toast('举一反三出题：Phase 2 接入题库后启用 💡')));
  el.querySelectorAll('button[data-delw]').forEach(b =>
    b.addEventListener('click', () => {
      S.removeWrong(b.dataset.delw);
      toast('错题已删除');
      renderWrongList(); updateHomeStats();
    }));
}

/* ================= 奖励中心（积分实时） ================= */
function computeBadges() {
  const s = S.load();
  const strk = streakDays(() => true);
  const wrongList = s.wrong || [];
  const wrongCleared = wrongList.length > 0 && wrongList.every(w => w.mastered);
  const booksDone = Object.values(S.getReading().books || {}).filter(v => v === 'done').length;
  const ropeStreak = streakDays(n => /跳绳/.test(n));
  const left = wrongList.filter(w => !w.mastered).length;
  return [
    { ico: '🐦', name: '早起鸟', got: false, hint: '连续 7 天完成任务' },
    { ico: '🔥', name: '打卡 7 天', got: strk >= 7, hint: `连续打卡 ${Math.min(strk, 7)}/7 天` },
    { ico: '🧹', name: '错题清零', got: wrongCleared, hint: wrongList.length ? `还有 ${left} 道未重做` : '先收录错题' },
    { ico: '📚', name: '阅读之星', got: booksDone >= 3, hint: `读完 ${Math.min(booksDone, 3)}/3 本书` },
    { ico: '🏃', name: '跳绳达人', got: ropeStreak >= 3, hint: `跳绳连打 ${Math.min(ropeStreak, 3)}/3 天` },
    { ico: '🚀', name: '连续 21 天', got: strk >= 21, hint: `连续打卡 ${Math.min(strk, 21)}/21 天` },
  ];
}

function renderReward() {
  const s = S.load();
  const li = S.levelInfo(s.points);
  $('page-reward').innerHTML = `
    <div class="grid-2">
      ${card('⭐ 我的积分', `
        <div style="display:flex;align-items:center;gap:16px">
          <div style="font-size:44px">🚀</div>
          <div>
            <div style="font-size:32px;font-weight:800;color:var(--blue)">${s.points}</div>
            <div style="font-size:13px;color:var(--ink2)">Lv.${li.cur.lv} ${li.cur.name} ${li.next ? `· 距升级还需 ${li.next.min - s.points} 分` : '· 已满级'}</div>
            <div class="progress" style="margin-top:8px"><i style="width:${li.pct}%;background:linear-gradient(90deg,#fbbf24,#f59e0b)"></i></div>
          </div>
        </div>
        <div style="font-size:11px;color:var(--ink2);margin-top:10px">积分只来自完成过程习惯（作业/打卡/自主练习），不按分数给。</div>`)}
      ${card('🧾 最近积分记录', `
        <div style="max-height:220px;overflow-y:auto">
        ${s.log.slice(0, 10).map(l => `
          <div class="log-row">
            <span style="flex:1;font-size:13px">${l.reason}</span>
            <span style="font-size:11px;color:var(--ink2)">${l.date.slice(5)}</span>
            <strong style="font-size:13px;color:${l.delta >= 0 ? 'var(--green)' : 'var(--red)'};width:52px;text-align:right">${l.delta >= 0 ? '+' : ''}${l.delta}</strong>
          </div>`).join('')}
        </div>`)}
    </div>
    ${card('🎖️ 徽章墙（按真实数据计算）', `<div class="grid-4" style="gap:12px">
      ${computeBadges().map(b => `
        <div class="badge ${b.got ? '' : 'locked'}">
          <div class="b-ico">${b.ico}</div>
          <div class="b-name">${b.name}</div>
          <div style="font-size:10px;color:var(--ink2)">${b.got ? '✅ 已获得' : b.hint}</div>
        </div>`).join('')}
      </div>`)}
    ${card('🛒 兑换商店（攒积分换奖励）', `
      <div class="grid-4" style="gap:12px">
        ${s.settings.shop.map((it, i) => `
          <div class="badge">
            <div class="b-ico">${it.ico}</div>
            <div class="b-name">${it.name}</div>
            <button class="btn ${s.points >= it.price ? 'primary' : ''}" data-shop="${i}" ${s.points >= it.price ? '' : 'disabled'}>
              ${it.price} 分${s.points >= it.price ? '' : ' · 不够'}
            </button>
          </div>`).join('')}
      </div>
      <div style="font-size:11px;color:var(--ink2);margin-top:10px">点"兑换"会扣掉积分并生成申请，家长在<b style="color:var(--blue)">家长中心 → 兑换审批</b>同意后发放；不同意会自动退回积分。一次兑换一份。</div>`)}
    ${card('🧾 我的兑换记录', '<div id="redeemList"></div>')}`;

  $('page-reward').querySelectorAll('button[data-shop]').forEach(b =>
    b.addEventListener('click', () => {
      const r = S.requestRedeem(+b.dataset.shop);
      if (!r) { toast('积分不够，先去做任务攒积分 💪'); return; }
      toast(`✅ 已申请「${r.name}」，等家长同意`);
      renderReward();
      renderSidebar();
    }));
  renderRedeemList();
}

function renderRedeemList() {
  const el = $('redeemList');
  if (!el) return;
  const s = S.load();
  if (!s.redemptions.length) {
    el.innerHTML = '<div class="empty">还没有兑换记录，完成任务攒积分去商店看看吧 🛒</div>';
    return;
  }
  el.innerHTML = s.redemptions.slice(0, 10).map(r => `
    <div class="log-row">
      <span style="font-size:18px">${r.ico}</span>
      <span style="flex:1;font-size:13px">${r.name}</span>
      <span style="font-size:11px;color:var(--ink2)">${r.date.slice(5)}</span>
      <strong style="font-size:12px;color:${r.status === 'approved' ? 'var(--green)' : r.status === 'rejected' ? 'var(--red)' : 'var(--orange)'}">
        ${r.status === 'pending' ? '⏳ 待家长同意' : r.status === 'approved' ? '✅ 已发放' : '↩️ 已退回'}
      </strong>
    </div>`).join('');
}

/* ================= 家长中心（教材设置实做） ================= */
function renderParent() {
  const s = S.load();
  const opts = (arr, cur) => arr.map(o => `<option ${o === cur ? 'selected' : ''}>${o}</option>`).join('');
  $('page-parent').innerHTML = `
    ${card('📲 安装到主屏幕（像 App 一样用）', `
      <div style="font-size:13px;color:var(--ink2);line-height:1.9">
        <div style="background:#eef2f7;border-radius:10px;padding:10px 12px;font-size:13px;margin-bottom:8px">
          当前访问地址：<code id="curUrl" style="color:var(--blue);font-weight:700"></code>
        </div>
        在<b>平板</b>浏览器里打开上面这个地址 → 浏览器菜单 → <b style="color:var(--blue)">"添加到主屏幕"</b>（或"安装应用"）。<br>
        之后从桌面图标进入就是全屏 App 体验，还支持离线打开。📱
      </div>`)}
    ${card('🏫 国家中小学智慧教育平台（免费课程资料）', `
      ${NATIONAL_LINKS.map(x => `
        <a class="audio-link" href="${x.url}" target="_blank" rel="noopener">
          <div style="font-size:22px">🏫</div>
          <div style="flex:1"><div style="font-weight:700;font-size:13.5px">${x.name}</div>
          <div style="font-size:11.5px;color:var(--ink2)">${x.note}</div></div>
          <span style="font-size:12px;color:var(--blue)">打开 →</span>
        </a>`).join('')}
      <div style="font-size:11px;color:var(--ink2);margin-top:8px">配合教材版本设置使用：平台内"课程教学 → 四年级"可看对应学科（语文/数学/科学人教版、英语外研版）的名师课堂与电子课本。</div>`)}
    ${card('📚 教材版本设置（影响同步资源/口算/听写内容）', `
      <div class="form-row" style="flex-wrap:wrap">
        <label class="p-field">语文 <select id="setYw">${opts(['人教版', '统编版'], s.settings.yw)}</select></label>
        <label class="p-field">数学 <select id="setSx">${opts(['人教版'], s.settings.sx)}</select></label>
        <label class="p-field">英语 <select id="setYy">${opts(['外研版', 'PEP 人教版'], s.settings.yy)}</select></label>
        <label class="p-field">科学 <select id="setKx">${opts(['人教版', '教科版', '苏教版', '粤教版'], s.settings.kx)}</select></label>
      </div>
      <div style="font-size:11px;color:var(--ink2);margin-top:8px">✅ 已按确认结果预填：<b>英语=外研版</b>，语文/数学/科学=<b>人教版</b>（老数据会自动迁移）。</div>`)}
    ${card('🛒 兑换审批（孩子攒积分换奖励）', `
      <div id="approveList"></div>`)}
    ${card('🛡️ 护眼温和模式（已启用）', `
      <div style="font-size:13px;color:var(--ink2);margin-bottom:10px">
        今日已用眼 <b id="eyeUsed" style="color:var(--blue);font-size:16px">${eyeUsedNow()}</b> 分钟 / 上限 ${s.settings.eye.dailyMin} 分钟
      </div>
      <div class="form-row" style="flex-wrap:wrap">
        <label class="p-field">单次休息间隔
          <select id="eyeSingle">${opts(['20', '30', '40'], String(s.settings.eye.singleMin))}</select> 分钟
        </label>
        <label class="p-field">每日上限
          <select id="eyeDaily">${opts(['60', '90', '120'], String(s.settings.eye.dailyMin))}</select> 分钟
        </label>
        <label class="p-field">夜间模式
          <select id="eyeNight">${opts(['on', 'off'], s.settings.eye.nightOn ? 'on' : 'off')}</select>
        </label>
        <label class="p-field">夜间起始
          <select id="eyeHour">${opts(['20.5', '21', '21.5'], String(s.settings.eye.nightHour)).replace('20.5', '20:30').replace('21.5', '21:30')}</select>
        </label>
      </div>
      <div style="margin-top:10px;display:flex;gap:8px">
        <button class="btn primary" id="eyeReset" style="flex:1">🔄 重置今日时长</button>
        <button class="btn" id="eyeTest" style="flex:1">👀 预览休息弹窗</button>
      </div>
      <div style="font-size:11px;color:var(--ink2);margin-top:8px">温和模式：到时弹窗提醒，休息满 1 分钟可继续；21 点后建议只阅读。设置即时生效。</div>`)}
    ${card('📊 使用报告（Phase 2）', `
      <div class="chips">
        <span class="chip-pl">每日/每周学习时长</span>
        <span class="chip-pl">各模块使用分布</span>
        <span class="chip-pl">任务完成率</span>
        <span class="chip-pl">错题趋势</span>
      </div>`)}`;

  $('setYy').addEventListener('change', e => { S.setSetting('yy', e.target.value); toast('已保存 ✅'); });
  $('setKx').addEventListener('change', e => { S.setSetting('kx', e.target.value); toast('已保存 ✅'); });
  const cu = $('curUrl');
  if (cu) cu.textContent = location.href;

  /* 护眼设置 */
  $('eyeSingle').addEventListener('change', e => { S.setEyeSetting('singleMin', +e.target.value); toast('已保存：每 ' + e.target.value + ' 分钟休息 ✅'); });
  $('eyeDaily').addEventListener('change', e => { S.setEyeSetting('dailyMin', +e.target.value); toast('已保存：每日上限 ' + e.target.value + ' 分钟 ✅'); });
  $('eyeNight').addEventListener('change', e => { S.setEyeSetting('nightOn', e.target.value === 'on'); toast(e.target.value === 'on' ? '夜间模式已开启 🌙' : '夜间模式已关闭'); });
  $('eyeHour').addEventListener('change', e => { S.setEyeSetting('nightHour', +e.target.value); toast('夜间起始已保存 ✅'); });
  $('eyeReset').addEventListener('click', () => {
    S.setEyeUsage({ date: S.todayStr(), minutes: 0 });
    Eye.updateUsed();
    toast('今日用眼时长已重置 🔄');
  });
  $('eyeTest').addEventListener('click', () => Eye.show('rest'));

  renderApprovals();
}

function eyeUsedNow() {
  const e = S.getEye();
  return e.usage.date === S.todayStr() ? Math.round(e.usage.minutes) : 0;
}

/* 兑换审批列表：同意发放 / 拒绝退回积分 */
function renderApprovals() {
  const el = $('approveList');
  if (!el) return;
  const s = S.load();
  const pend = s.redemptions.filter(r => r.status === 'pending');
  if (!pend.length) {
    el.innerHTML = '<div style="font-size:13px;color:var(--ink2);padding:4px 0">暂无待审批的兑换申请。孩子兑换后这里会显示，同意或拒绝即可。</div>';
    return;
  }
  el.innerHTML = pend.map(r => `
    <div class="err-card" style="border-left-color:var(--orange);margin-bottom:10px">
      <div class="e-top"><span class="e-q">${r.ico} ${r.name}</span><span class="e-p">-${r.price} 分</span></div>
      <div class="e-k">${r.date} · 况一承申请兑换</div>
      <div class="e-act">
        <button class="btn primary" data-ap="${r.id}">✅ 同意发放</button>
        <button class="btn" data-rj="${r.id}">↩️ 拒绝并退回积分</button>
      </div>
    </div>`).join('');
  el.querySelectorAll('button[data-ap]').forEach(b =>
    b.addEventListener('click', () => {
      S.approveRedeem(b.dataset.ap);
      toast('✅ 已同意发放，记得兑现承诺哦');
      renderParent(); renderSidebar();
    }));
  el.querySelectorAll('button[data-rj]').forEach(b =>
    b.addEventListener('click', () => {
      S.rejectRedeem(b.dataset.rj);
      toast('↩️ 已拒绝，积分退回孩子账户');
      renderParent(); renderSidebar();
    }));
}

/* ================= 学情报告（静态占位） ================= */
function renderReport() {
  $('page-report').innerHTML = `
    <div style="font-size:11px;color:var(--ink2);margin-bottom:10px">⚠️ 以下为<b>示例数据</b>（Phase 2 接入真实统计：任务完成率/错题清零率/练习成绩）</div>
    <div class="grid-2">
      ${card('🎯 学科掌握度（本周）', MASTERY.map(m => `
        <div class="mastery">
          <div class="m-lab">${m.lab}</div>
          <div class="m-bar"><i style="width:${m.pct}%;background:${m.color}"></i></div>
          <div class="m-num" style="color:${m.color}">${m.pct}</div>
        </div>`).join('') + `<div style="font-size:11px;color:var(--ink2)">来源：作业正确率+练习+错题重做（占位数据，Phase 2 统计）</div>`)}
      ${card('📈 本周完成率趋势', `
        <div style="display:flex;align-items:flex-end;gap:10px;height:150px;padding:6px 0">
          ${WEEK.map(w => `
            <div style="flex:1;display:flex;flex-direction:column;align-items:center;gap:6px">
              <span style="font-size:11px;color:var(--ink2)">${w.v}%</span>
              <div style="width:100%;background:linear-gradient(180deg,#3b82f6,#1d4ed8);border-radius:6px 6px 0 0;height:${w.v}%"></div>
              <span style="font-size:11px;color:var(--ink2)">周${w.d}</span>
            </div>`).join('')}
        </div>
        <div style="font-size:11px;color:var(--green);font-weight:600">🎉 周四完成率最高，继续保持！</div>`)}
    </div>
    ${card('🏅 本周进步记录', `
      <div class="qa"><b>✅</b> 数学错题从 5 道降到 2 道</div>
      <div class="qa"><b>✅</b> 连续 3 天完成阅读打卡</div>
      <div class="qa"><b>📝</b> 建议：英语朗读再多练 10 分钟/天</div>`)}`;
}

/* ================= 阅读星球 ================= */
function taskDoneOn(namePred, ds) {
  return S.load().tasks.some(t => t.date === ds && t.done && namePred(t.name));
}

/* 连续天数（允许今天未完成时从昨天起算，今天完成时从今天起算） */
function streakDays(namePred) {
  const s = S.load();
  let n = 0;
  const today = new Date();
  let d = new Date(today);
  if (!taskDoneOn(namePred, dsOf(d))) d.setDate(d.getDate() - 1); /* 今天还没打勾，从昨天算 */
  for (let i = 0; i < 30; i++) {
    if (taskDoneOn(namePred, dsOf(d))) { n++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return n;
}
function dsOf(d) {
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function last7(namePred) {
  const out = [];
  const today = new Date();
  for (let i = 6; i >= 0; i--) {
    const d = new Date(today); d.setDate(d.getDate() - i);
    out.push({ ds: dsOf(d), done: taskDoneOn(namePred, dsOf(d)) });
  }
  return out;
}

let readingTab = '全部';
function renderReading() {
  const r = S.getReading();
  const books = r.books || {};
  const done = BOOKS.filter(b => books[b.t] === 'done').length;
  const readingNow = BOOKS.filter(b => books[b.t] === 'reading').length;
  const todayReading = todayTasks().find(t => /阅读/.test(t.name));

  $('page-reading').innerHTML = `
    ${card('📖 今日阅读打卡（阅读 30 分钟）', `
      <div style="display:flex;align-items:center;gap:14px">
        <div style="font-size:38px">${todayReading && todayReading.done ? '✅' : '📖'}</div>
        <div style="flex:1">
          <div style="font-size:14px;font-weight:700">${todayReading && todayReading.done ? '今天的阅读已完成，很棒！' : '今天还没读，记得读 30 分钟'}</div>
          <div style="font-size:12px;color:var(--ink2);margin-top:3px">连续阅读 <b style="color:var(--orange)">${streakDays(n => /阅读/.test(n))} 天</b> 🔥 · 读完在"今日任务"打勾即得 10 分</div>
        </div>
        <button class="btn primary" onclick="switchPage('tasks')">去打卡</button>
      </div>`)}
    <div class="grid-2">
      ${card('📚 内置分级书库（经典儿童文学）', `
        <div class="tabs" id="bookTabs">
          <div class="tab active" data-f="全部">全部</div>
          <div class="tab" data-f="1">L1 入门</div>
          <div class="tab" data-f="2">L2 进阶</div>
          <div class="tab" data-f="3">L3 挑战</div>
        </div>
        <div id="bookList"></div>
        <div style="font-size:11px;color:var(--ink2);margin-top:8px">已读 <b style="color:var(--green)">${done}</b> 本 · 在读 ${readingNow} 本 · 共 ${BOOKS.length} 本。点书目切换：未读 → 在读 → 已读完。</div>`)}
      ${card('🎧 听书（免费有声书 · 跳转）', `
        ${AUDIOBOOKS.map(x => `
          <a class="audio-link" href="${x.url}" target="_blank" rel="noopener">
            <div style="font-size:22px">🔗</div>
            <div style="flex:1"><div style="font-weight:700;font-size:13.5px">${x.name}</div>
            <div style="font-size:11.5px;color:var(--ink2)">${x.note}</div></div>
            <span style="font-size:12px;color:var(--blue)">打开 →</span>
          </a>`).join('')}
        <div style="font-size:11px;color:var(--ink2);margin-top:8px">有声书在对应平台搜索书名即可，多为免费栏目；"读书笔记"功能后续再加。</div>`)}
    </div>`;

  $('bookTabs').querySelectorAll('.tab').forEach(tab =>
    tab.addEventListener('click', () => {
      readingTab = tab.dataset.f;
      $('bookTabs').querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
      drawBooks();
    }));
  drawBooks();
}

function drawBooks() {
  const el = $('bookList');
  if (!el) return;
  const r = S.getReading();
  const books = r.books || {};
  const list = BOOKS.filter(b => readingTab === '全部' || b.lvl === +readingTab);
  if (!list.length) { el.innerHTML = '<div class="empty">这个级别暂时没有书</div>'; return; }
  el.innerHTML = list.map(b => {
    const st = books[b.t] || 'todo';
    return `
      <div class="book ${st === 'done' ? 'done' : ''}" data-t="${b.t}">
        <div style="font-weight:700;font-size:13.5px">${b.t}</div>
        <div style="font-size:11.5px;color:var(--ink2)">${b.a} · L${b.lvl}</div>
        <div style="font-size:11.5px;font-weight:700;margin-top:6px;color:${st === 'done' ? 'var(--green)' : st === 'reading' ? 'var(--orange)' : 'var(--ink2)'}">
          ${st === 'done' ? '✅ 已读完' : st === 'reading' ? '📖 在读中' : '○ 未读'}
        </div>
      </div>`;
  }).join('');
  el.querySelectorAll('.book').forEach(c => c.addEventListener('click', () => {
    const r2 = S.getReading();
    const bks = r2.books || {};
    const cur = bks[c.dataset.t] || 'todo';
    bks[c.dataset.t] = cur === 'todo' ? 'reading' : cur === 'reading' ? 'done' : 'todo';
    S.setReading({ books: bks });
    toast(bks[c.dataset.t] === 'done' ? `🎉 读完《${c.dataset.t}》，太棒了！` : '已更新状态');
    renderReading();
  }));
}

/* ================= 运动健康（跳绳） ================= */
function renderSport() {
  const todayJ = todayTasks().find(t => /跳绳/.test(t.name));
  const days = last7(n => /跳绳/.test(n));
  $('page-sport').innerHTML = `
    ${card('🏀 跳绳（手动打卡 · 每天 800 个）', `
      <div style="display:flex;align-items:center;gap:14px">
        <div style="font-size:38px">${todayJ && todayJ.done ? '🎉' : '🪢'}</div>
        <div style="flex:1">
          <div style="font-size:14px;font-weight:700">${todayJ && todayJ.done ? '今天的 800 个跳完了！' : '今天还没跳，跳完 800 个来打勾'}</div>
          <div style="font-size:12px;color:var(--ink2);margin-top:3px">连续跳绳 <b style="color:var(--orange)">${streakDays(n => /跳绳/.test(n))} 天</b> 🔥 · 打勾即得 10 分</div>
        </div>
        <button class="btn primary" onclick="switchPage('tasks')">去打卡</button>
      </div>`)}
    ${card('📅 最近 7 天记录', `
      <div class="week-row">
        ${days.map(d => `
          <div class="week-cell">
            <div style="font-size:22px">${d.done ? '✅' : '⬜'}</div>
            <div style="font-size:11px;color:var(--ink2)">${d.ds.slice(5)}</div>
          </div>`).join('')}
      </div>`)}
    ${card('💡 说明', `<div style="font-size:12.5px;color:var(--ink2);line-height:1.9">
      运动采用<b>手动打卡</b>：跳完 800 个，到"今日任务"里给"跳绳 800 个"打勾，+10 积分即时到账。
      暂不接智能手环计数（后续可加）。</div>`)}`;
}

/* ================= 护眼温和模式（落地：计时统计 + 弹窗提醒） ================= */
const Eye = (() => {
  let sessionMin = 0;
  let overlayType = null;   /* rest | daily | night */
  let restTimer = null;
  let restElapsed = 0;
  let warned = false;
  let dailyShownDate = '';
  let nightShownDate = '';

  function tick() {
    if (document.hidden || overlayType) return;
    const e = S.getEye();
    const today = S.todayStr();
    if (e.usage.date !== today) {
      S.setEyeUsage({ date: today, minutes: 0 });
      e.usage.date = today; e.usage.minutes = 0;
      nightShownDate = ''; warned = false;
    }
    e.usage.minutes = Math.round((e.usage.minutes + 0.5) * 10) / 10;
    S.setEyeUsage({ date: e.usage.date, minutes: e.usage.minutes });
    sessionMin += 0.5;
    updateUsed();
    /* 夜间模式（温和提醒） */
    if (e.setting.nightOn && nightShownDate !== today) {
      const d = new Date();
      if (d.getHours() * 60 + d.getMinutes() >= e.setting.nightHour * 60) {
        nightShownDate = today;
        show('night');
        return;
      }
    }
    /* 单次时长：提前 5 分钟提醒 → 到时休息 */
    if (!warned && sessionMin >= e.setting.singleMin - 5 && sessionMin < e.setting.singleMin) {
      warned = true;
      toast('⏰ 还有 5 分钟该休息眼睛啦');
    }
    if (sessionMin >= e.setting.singleMin) { show('rest'); return; }
    /* 每日上限 */
    if (e.usage.minutes >= e.setting.dailyMin && dailyShownDate !== today) {
      dailyShownDate = today;
      show('daily');
    }
  }

  function show(type) {
    overlayType = type;
    const mask = document.getElementById('eyeOverlay');
    mask.classList.add('show');
    if (type === 'rest') {
      restElapsed = 0;
      renderRest();
      restTimer = setInterval(() => {
        restElapsed++;
        const t = document.getElementById('eyeCount');
        if (t) t.textContent = '休息倒计时 ' + Math.max(0, 300 - restElapsed) + ' 秒';
        const btn = document.getElementById('eyeGo');
        if (btn && restElapsed >= 60) btn.disabled = false;
        if (restElapsed >= 300) close();
      }, 1000);
    } else if (type === 'daily') {
      mask.innerHTML = `
        <div class="eye-card">
          <div style="font-size:56px">🌙</div>
          <h2>今天的用眼时间到啦</h2>
          <p>今天在"小书桌"已经用眼 ${Math.round(S.getEye().usage.minutes)} 分钟，超过每日上限，眼睛需要好好休息了。</p>
          <p style="font-size:12px;color:#c7d2fe">明天再来！家长可在"家长中心"调整上限或重置今日时长。</p>
          <button class="btn primary" id="eyeOk" style="min-height:48px">知道了</button>
        </div>`;
      mask.querySelector('#eyeOk').addEventListener('click', close);
    } else if (type === 'night') {
      const hh = String(Math.floor(S.getEye().setting.nightHour)).padStart(2, '0');
      mask.innerHTML = `
        <div class="eye-card">
          <div style="font-size:56px">🌛</div>
          <h2>${hh} 点啦，该睡觉了</h2>
          <p>小书桌进入夜间模式：建议只用"阅读星球"安静阅读或听书。</p>
          <div style="display:flex;gap:10px;justify-content:center">
            <button class="btn primary" id="eyeRead" style="min-height:48px">📖 去阅读</button>
            <button class="btn" id="eyeOk2" style="min-height:48px">知道了</button>
          </div>
        </div>`;
      mask.querySelector('#eyeRead').addEventListener('click', () => { switchPage('reading'); close(); });
      mask.querySelector('#eyeOk2').addEventListener('click', close);
    }
  }

  function renderRest() {
    const mask = document.getElementById('eyeOverlay');
    mask.innerHTML = `
      <div class="eye-card">
        <div style="font-size:56px">👀</div>
        <h2>眼睛休息一下</h2>
        <p>已经连续用眼 ${Math.round(S.getEye().setting.singleMin)} 分钟啦。看看远处、眨眨眼，休息满 1 分钟就能继续。</p>
        <div id="eyeCount" style="font-size:20px;font-weight:800;margin:10px 0">休息倒计时 300 秒</div>
        <button class="btn primary" id="eyeGo" disabled style="min-height:48px">😌 休息好了，继续（1 分钟后可点）</button>
      </div>`;
    mask.querySelector('#eyeGo').addEventListener('click', () => {
      close();
      toast('休息完毕，继续加油 💪');
    });
  }

  function close() {
    const wasRest = overlayType === 'rest';
    overlayType = null;
    clearInterval(restTimer);
    const mask = document.getElementById('eyeOverlay');
    mask.classList.remove('show');
    mask.innerHTML = '';
    if (wasRest) sessionMin = 0;
  }

  function updateUsed() {
    const el = document.getElementById('eyeUsed');
    if (el) el.textContent = Math.round(S.getEye().usage.minutes);
  }

  function start() {
    setInterval(tick, 30000);
    tick();
  }

  return { start, show, updateUsed };
})();

/* ================= 初始化 ================= */
function init() {
  buildNav();
  renderHome();
  renderTasks();
  renderTimetable();
  renderHomework();
  renderWrongBook();
  if (window.Tools) Tools.render();
  renderReading();
  renderSport();
  renderReward();
  renderParent();
  renderReport();
  renderSidebar();

  const now = new Date();
  const week = ['日', '一', '二', '三', '四', '五', '六'][now.getDay()];
  $('todayStr').textContent = `${now.getFullYear()} 年 ${now.getMonth() + 1} 月 ${now.getDate()} 日 · 周${week}`;

  /* 讨论弹窗 */
  const mask = $('discussMask');
  $('discussList').innerHTML = QUESTIONS.map(q => `<li>${q}</li>`).join('');
  $('btnDiscuss').addEventListener('click', () => mask.classList.add('show'));
  $('discussClose').addEventListener('click', () => mask.classList.remove('show'));
  mask.addEventListener('click', e => { if (e.target === mask) mask.classList.remove('show'); });

  $('page-home').classList.add('active');

  /* PWA：注册 Service Worker（本地/在线均可，失败静默） */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }

  /* 护眼温和模式：每 30 秒统计一次用眼时长 */
  Eye.start();
}

init();
