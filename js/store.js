/* ============ 况一承的小书桌 · 数据层（localStorage 持久化） ============ */
'use strict';

const Store = (() => {
  const KEY = 'hs-desk-v1';

  /* 等级体系（机甲太空风） */
  const LEVELS = [
    { lv: 1, name: '新兵', min: 0 },
    { lv: 2, name: '见习宇航员', min: 150 },
    { lv: 3, name: '星球驾驶员', min: 400 },
    { lv: 4, name: '银河领航员', min: 800 },
    { lv: 5, name: '星际探索者', min: 1400 },
    { lv: 6, name: '星舰舰长', min: 2200 },
    { lv: 7, name: '宇宙英雄', min: 3200 },
  ];

  /* 任务分类 → 积分 */
  const POINTS = { 作业: 15, 打卡: 10, 自主: 15 };

  /* 任务模板版本：升级后旧设备自动换新模板 */
  const TEMPLATE_VERSION = 3;

  /* 默认兑换商店（家长可随时让我调整商品与价格） */
  const DEFAULT_SHOP = [
    { ico: '🍿', name: '看动画 20 分钟', price: 200 },
    { ico: '🎁', name: '文具盲盒', price: 300 },
    { ico: '🎮', name: '周末游戏时间 30 分钟', price: 500 },
    { ico: '⚽', name: '亲子运动券（周末一起玩）', price: 800 },
    { ico: '🎫', name: '免自主练习券', price: 1500 },
  ];

  const todayStr = () => {
    const d = new Date();
    return d.getFullYear() + '-' +
      String(d.getMonth() + 1).padStart(2, '0') + '-' +
      String(d.getDate()).padStart(2, '0');
  };

  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  /* 每天默认任务模板（况一承 · 语数英作业 + 五项习惯打卡） */
  const defaultTasks = () => [
    { name: '语文作业', cat: '作业', subject: '语文' },
    { name: '数学作业', cat: '作业', subject: '数学' },
    { name: '英语作业', cat: '作业', subject: '英语' },
    { name: '阅读 30 分钟', cat: '打卡', subject: '阅读' },
    { name: '跳绳 800 个', cat: '打卡', subject: '体育' },
    { name: '书法训练 15 分钟', cat: '打卡', subject: '语文' },
    { name: '整理桌面和书包', cat: '打卡', subject: '全部' },
    { name: '英语动画 15 分钟（磨耳朵）', cat: '打卡', subject: '英语' },
  ].map(t => ({ id: uid(), date: todayStr(), done: false, ...t }));

  const seed = () => ({
    tasks: defaultTasks(),
    templateVersion: TEMPLATE_VERSION,
    points: 1280,
    log: [{ date: todayStr(), delta: 45, reason: '初始化演示积分' }],
    redemptions: [],
    wrong: [
      { id: uid(), date: todayStr(), subject: '数学', question: '把 128 × 36 算成了 448', cause: '进位遗漏', knowledge: '三位数乘两位数', mastered: false },
      { id: uid(), date: todayStr(), subject: '语文', question: '"杨"字的笔顺写错', cause: '笔顺错误', knowledge: '笔画与笔顺', mastered: false },
      { id: uid(), date: todayStr(), subject: '英语', question: 'He go to school. 少了 s', cause: '概念不清', knowledge: '一般现在时 · 动词三单', mastered: false },
      { id: uid(), date: todayStr(), subject: '科学', question: '并联电路判断错误', cause: '概念不清', knowledge: '简单电路', mastered: true },
    ],
    settings: { yw: '人教版', sx: '人教版', yy: '外研版', kx: '人教版', shop: DEFAULT_SHOP, eye: { ...DEFAULT_EYE } },
  });

  let state = null;

  function load() {
    if (state) return state;
    try {
      const raw = localStorage.getItem(KEY);
      state = raw ? JSON.parse(raw) : null;
    } catch (e) { state = null; }
    if (!state || !Array.isArray(state.tasks) || typeof state.points !== 'number') {
      state = seed();
    }
    state.points = Math.max(0, state.points || 0);
    if (!state.log) state.log = [];
    if (!state.wrong) state.wrong = [];
    if (!state.settings) state.settings = { yw: '人教版', sx: '人教版', yy: '外研版', kx: '人教版' };
    if (!state.settings.eye) state.settings.eye = { ...DEFAULT_EYE };
    /* 教材版本迁移：旧默认(统编/教科)自动归一到人教版（英语保持外研版） */
    if (state.settings.yw === '统编版') state.settings.yw = '人教版';
    if (state.settings.kx === '教科版') state.settings.kx = '人教版';
    if (!Array.isArray(state.settings.shop) || !state.settings.shop.length) state.settings.shop = DEFAULT_SHOP;
    if (!state.redemptions) state.redemptions = [];
    /* 任务模板迁移：模板升级时重置当天任务为新模板（积分/错题/兑换记录不动） */
    if ((state.templateVersion || 1) < TEMPLATE_VERSION) {
      state.tasks = defaultTasks();
      state.templateVersion = TEMPLATE_VERSION;
      save();
    }
    /* 每天第一次打开：生成当天任务 */
    if (!state.tasks.some(t => t.date === todayStr())) {
      state.tasks = state.tasks.filter(t => t.date !== todayStr());
      state.tasks.push(...defaultTasks());
      save();
    }
    /* 只保留最近 7 天任务，防止无限膨胀 */
    const cut = new Date(); cut.setDate(cut.getDate() - 7);
    const cutStr = cut.getFullYear() + '-' + String(cut.getMonth() + 1).padStart(2, '0') + '-' + String(cut.getDate()).padStart(2, '0');
    state.tasks = state.tasks.filter(t => t.date >= cutStr);
    return state;
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { return false; } /* 存储不可用/超配额 */
  }

  function addPoints(delta, reason) {
    const s = load();
    s.points = Math.max(0, s.points + delta);
    s.log.unshift({ date: todayStr(), delta, reason });
    if (s.log.length > 200) s.log.length = 200;
    save();
    return s.points;
  }

  function addTask(name, cat, subject) {
    const s = load();
    s.tasks.unshift({ id: uid(), date: todayStr(), done: false, name, cat, subject });
    save();
    return s.tasks[0];
  }

  function removeTask(id) {
    const s = load();
    s.tasks = s.tasks.filter(t => t.id !== id);
    save();
  }

  function toggleTask(id) {
    const s = load();
    const t = s.tasks.find(x => x.id === id);
    if (!t) return null;
    t.done = !t.done;
    const pts = POINTS[t.cat] || 10;
    addPoints(t.done ? pts : -pts, t.done ? `完成「${t.name}」` : `取消「${t.name}」`);
    return { task: t, pts: t.done ? pts : -pts };
  }

  function addWrong(item) {
    const s = load();
    s.wrong.unshift({ id: uid(), date: todayStr(), mastered: false, ...item });
    const ok = save();
    if (!ok) s.wrong.shift(); /* 保存失败（如照片太大超配额）则回滚 */
    return ok ? s.wrong[0] : null;
  }

  function removeWrong(id) {
    const s = load();
    s.wrong = s.wrong.filter(w => w.id !== id);
    save();
  }

  function toggleMastered(id) {
    const s = load();
    const w = s.wrong.find(x => x.id === id);
    if (w) { w.mastered = !w.mastered; save(); }
    return w;
  }

  function setSetting(key, value) {
    const s = load();
    s.settings[key] = value;
    save();
  }

  /* 工具模块的持久化状态（口算每日完成、换算记录等） */
  function getTools() {
    const s = load();
    if (!s.tools || typeof s.tools !== 'object') s.tools = {};
    return s.tools;
  }

  function setTools(patch) {
    const s = load();
    if (!s.tools || typeof s.tools !== 'object') s.tools = {};
    Object.assign(s.tools, patch);
    save();
  }

  /* 阅读星球状态（书目在读/读完标记） */
  function getReading() {
    const s = load();
    if (!s.reading || typeof s.reading !== 'object') s.reading = { books: {} };
    if (!s.reading.books) s.reading.books = {};
    return s.reading;
  }

  function setReading(patch) {
    const s = load();
    if (!s.reading || typeof s.reading !== 'object') s.reading = { books: {} };
    Object.assign(s.reading, patch);
    save();
  }

  const DEFAULT_EYE = { singleMin: 30, dailyMin: 90, nightOn: true, nightHour: 21 };

  /* 护眼状态：设置 + 今日用眼时长 */
  function getEye() {
    const s = load();
    if (!s.settings.eye) s.settings.eye = { ...DEFAULT_EYE };
    if (!s.eye || typeof s.eye !== 'object') s.eye = { date: '', minutes: 0 };
    return { setting: s.settings.eye, usage: s.eye };
  }

  function setEyeSetting(key, value) {
    const s = load();
    if (!s.settings.eye) s.settings.eye = { ...DEFAULT_EYE };
    s.settings.eye[key] = value;
    save();
  }

  function setEyeUsage(patch) {
    const s = load();
    if (!s.eye || typeof s.eye !== 'object') s.eye = { date: '', minutes: 0 };
    Object.assign(s.eye, patch);
    save();
  }

  /* ---- 兑换商店：申请（扣积分）→ 家长同意/拒绝（拒绝退回积分） ---- */
  function requestRedeem(shopIndex) {
    const s = load();
    const item = s.settings.shop[shopIndex];
    if (!item || s.points < item.price) return null;
    s.points -= item.price;
    s.redemptions.unshift({
      id: uid(), date: todayStr(), ico: item.ico, name: item.name,
      price: item.price, status: 'pending', note: '',
    });
    s.log.unshift({ date: todayStr(), delta: -item.price, reason: `兑换申请：${item.name}` });
    save();
    return s.redemptions[0];
  }

  function approveRedeem(id) {
    const s = load();
    const r = s.redemptions.find(x => x.id === id);
    if (!r || r.status !== 'pending') return false;
    r.status = 'approved';
    save();
    return true;
  }

  function rejectRedeem(id) {
    const s = load();
    const r = s.redemptions.find(x => x.id === id);
    if (!r || r.status !== 'pending') return false;
    r.status = 'rejected';
    s.points += r.price; /* 退回积分 */
    s.log.unshift({ date: todayStr(), delta: r.price, reason: `兑换退回：${r.name}` });
    save();
    return true;
  }

  function levelInfo(points) {
    let cur = LEVELS[0], next = null;
    for (let i = 0; i < LEVELS.length; i++) {
      if (points >= LEVELS[i].min) cur = LEVELS[i];
      else { next = LEVELS[i]; break; }
    }
    const pct = next ? Math.round((points - cur.min) / (next.min - cur.min) * 100) : 100;
    return { cur, next, pct };
  }

  return {
    load, save, todayStr, LEVELS, POINTS, DEFAULT_SHOP,
    addPoints, addTask, removeTask, toggleTask,
    addWrong, removeWrong, toggleMastered, setSetting, levelInfo,
    requestRedeem, approveRedeem, rejectRedeem,
    getTools, setTools, getReading, setReading,
    getEye, setEyeSetting, setEyeUsage,
  };
})();
