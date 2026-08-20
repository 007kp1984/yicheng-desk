/* ============================================================
 * 况一承的小书桌 · 学习工具（Phase 2 首批实做）
 * 口算（每天 50 题游戏化）/ 生字听写（按课进度）/ 英语跟读（讯飞预留）
 * 单位换算 / 计时器·秒表
 * 依赖：store.js（Store）、wordbank.js（WordBank）
 * ============================================================ */
'use strict';

const Tools = (() => {
  let activeTab = 'kousuan';

  const TABS = [
    { id: 'kousuan', ico: '🧮', name: '口算' },
    { id: 'tingxie', ico: '✍️', name: '听写' },
    { id: 'gendu', ico: '🗣️', name: '跟读' },
    { id: 'dian24', ico: '🃏', name: '24 点' },
    { id: 'spell', ico: '🔤', name: '单词拼写' },
    { id: 'sudoku', ico: '🔢', name: '数独' },
    { id: 'quiz', ico: '💡', name: '成语百科' },
    { id: 'poems', ico: '📜', name: '古诗闯关' },
    { id: 'huansuan', ico: '📏', name: '单位换算' },
    { id: 'timer', ico: '⏱️', name: '计时器' },
  ];

  /* 各工具的定时器句柄，切页时统一清理 */
  const handles = { interval: null, timeout: null };
  function clearHandles() {
    if (handles.interval) { clearInterval(handles.interval); handles.interval = null; }
    if (handles.timeout) { clearTimeout(handles.timeout); handles.timeout = null; }
    if ('speechSynthesis' in window) speechSynthesis.cancel();
  }

  function render() {
    const el = document.getElementById('page-tools');
    el.innerHTML = `
      <div class="tabs" id="toolTabs">
        ${TABS.map(t => `<div class="tab ${t.id === activeTab ? 'active' : ''}" data-t="${t.id}">${t.ico} ${t.name}</div>`).join('')}
      </div>
      <div id="toolBody"></div>
      <div style="font-size:11px;color:var(--ink2);margin-top:12px">口算/听写按人教版教材单元；跟读打分接入讯飞语音评测（Phase 2）；所有数据都存在本地。</div>`;
    el.querySelectorAll('#toolTabs .tab').forEach(tab =>
      tab.addEventListener('click', () => { activeTab = tab.dataset.t; render(); }));
    drawTab();
  }

  function open(id) {
    if (TABS.some(t => t.id === id)) activeTab = id;
    render();
  }

  function drawTab() {
    const body = document.getElementById('toolBody');
    if (!body) return;
    clearHandles();
    const map = {
      kousuan: drawKousuan, tingxie: drawTingxie, gendu: drawGendu,
      dian24: drawDian24, spell: drawSpell,
      sudoku: drawSudoku, quiz: drawQuiz, poems: drawPoems,
      huansuan: drawHuansuan, timer: drawTimer,
    };
    map[activeTab](body);
  }

  /* ---------- 共用：数字键盘 ---------- */
  function makeKeypad(holder, onKey, onDel, onOk) {
    holder.innerHTML = `<div class="keypad">
      ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<button class="kp" data-k="${n}">${n}</button>`).join('')}
      <button class="kp" data-k="0">0</button>
      <button class="kp kp-del" data-k="del">⌫</button>
      <button class="kp kp-ok" data-k="ok">确定</button>
    </div>`;
    holder.querySelectorAll('.kp').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.k;
      if (k === 'del') onDel();
      else if (k === 'ok') onOk();
      else onKey(k);
    }));
  }

  function fmtTime(sec) {
    return String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0');
  }

  /* ================= 口算练习（每天 50 题 · 四年级 · 游戏化） ================= */

  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

  function makeQ(g) {
    const pick = arr => arr[rnd(0, arr.length - 1)];
    if (g === 1) {
      if (Math.random() < 0.5) { const b = rnd(1, 9); const a = rnd(0, 10 - b); return { t: `${a} + ${b}`, a: a + b }; }
      const a = rnd(2, 10); const b = rnd(1, a - 1); return { t: `${a} − ${b}`, a: a - b };
    }
    if (g === 2) {
      const type = rnd(1, 3);
      if (type === 1) { const b = rnd(1, 9); const a = rnd(2, 20 - b); return { t: `${a} + ${b}`, a: a + b }; }
      if (type === 2) { const a = rnd(11, 20); const b = rnd(1, a - 1); return { t: `${a} − ${b}`, a: a - b }; }
      const x = rnd(2, 9); const y = rnd(2, 9);
      return Math.random() < 0.5
        ? { t: `${x} × ${y}`, a: x * y }
        : { t: `${x * y} ÷ ${x}`, a: y };
    }
    if (g === 3) {
      const type = rnd(1, 3);
      if (type === 1) { const b = rnd(11, 89); const a = rnd(10, 99 - b); return { t: `${a} + ${b}`, a: a + b }; }
      if (type === 2) { const a = rnd(30, 99); const b = rnd(11, a - 10); return { t: `${a} − ${b}`, a: a - b }; }
      const x = rnd(2, 9); const y = rnd(11, 99);
      return Math.random() < 0.5
        ? { t: `${x} × ${y}`, a: x * y }
        : { t: `${x * y} ÷ ${x}`, a: y };
    }
    const type = rnd(1, 4);
    if (type === 1) { const a = rnd(11, 29); const b = rnd(11, 29); return { t: `${a} × ${b}`, a: a * b }; }
    if (type === 2) { const b = rnd(111, 399); const a = rnd(200, 799); return { t: `${a} + ${b}`, a: a + b }; }
    if (type === 3) { const a = rnd(300, 999); const b = rnd(111, a - 100); return { t: `${a} − ${b}`, a: a - b }; }
    const q = rnd(11, 45); const d = rnd(2, 9); return { t: `${q * d} ÷ ${d}`, a: q };
  }

  let ks = null; /* 口算局状态 */

  function drawKousuan(body) {
    const s = S.getTools();
    const today = S.todayStr();
    const m = (s.mental && s.mental.date === today) ? s.mental : null;
    body.innerHTML = `
      <div class="grid-2">
        ${S.card2 ? '' : ''}
      </div>
      <div id="ksBox"></div>`;
    /* 顶部：今日状态 */
    const info = m
      ? `今日已完成 <b style="color:var(--green)">${m.sets} 局</b>（上次正确率 ${m.pct}%）· 积分已发放`
      : '今天还没练，完成 50 题可得积分 ⭐';
    body.innerHTML = `
      <div class="card" style="margin-bottom:14px">
        <h3>🧮 口算训练（每天 50 题）</h3>
        <div style="font-size:13px;color:var(--ink2)">${info}</div>
      </div>
      <div id="ksBox"></div>`;
    if (!ks) drawKsConfig(body);
    else if (ks.phase === 'play') drawKsPlay(body);
    else drawKsResult(body);
  }

  function drawKsConfig(body) {
    const box = document.getElementById('ksBox');
    box.innerHTML = `
      <div class="card">
        <h3>🧮 口算训练（每天 50 题 · 四年级难度）</h3>
        <div style="font-size:13px;color:var(--ink2);margin-bottom:12px">两位数×两位数、三位数加减、两位数÷一位数</div>
        <button class="btn primary" id="ksStart" style="width:100%;min-height:52px">🚀 开始 50 题</button>
        <div style="font-size:11px;color:var(--ink2);margin-top:8px">游戏化规则：计时 + 连击 🔥（连续答对），完成一局（每天第一次）+15 分，全对 +20。</div>
      </div>`;
    box.querySelector('#ksStart').addEventListener('click', () => {
      ks = { phase: 'play', grade: 4, qs: genQs(4, 50), qi: 0, correct: 0, streak: 0, maxStreak: 0, wrong: [], start: Date.now(), input: '', t0: Date.now() };
      drawKousuan(box);
    });
  }

  function genQs(grade, n) {
    const qs = [];
    for (let i = 0; i < n; i++) qs.push(makeQ(grade));
    return qs;
  }

  function drawKsPlay(body) {
    const box = document.getElementById('ksBox');
    if (!ks) return;
    const q = ks.qs[ks.qi];
    box.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;font-size:13px">
          <span>第 <b style="color:var(--blue)">${ks.qi + 1}</b> / ${ks.qs.length} 题</span>
          <span id="ksTimer">00:00</span>
          <span id="ksStreak" style="font-weight:800">${ks.streak > 1 ? '🔥x' + ks.streak : ''}</span>
        </div>
        <div class="progress" style="margin:10px 0"><i id="ksBar" style="width:${ks.qi / ks.qs.length * 100}%"></i></div>
        <div class="quiz-q">${q.t} = ?</div>
        <div class="quiz-input" id="ksInput">${ks.input || '&nbsp;'}</div>
        <div id="ksFb" style="height:20px;text-align:center;font-size:13px;font-weight:700"></div>
        <div id="ksPad"></div>
        <button class="btn" id="ksQuit" style="margin-top:10px;width:100%">放弃本局</button>
      </div>`;
    makeKeypad(document.getElementById('ksPad'), k => {
      if (ks.input.length < 6) { ks.input += k; document.getElementById('ksInput').textContent = ks.input; }
    }, () => {
      ks.input = ks.input.slice(0, -1);
      const el = document.getElementById('ksInput');
      if (el) el.textContent = ks.input || '\u00A0';
    }, () => {
      const ans = parseInt(ks.input, 10);
      const fb = document.getElementById('ksFb');
      if (isNaN(ans)) { fb.textContent = '先输入答案'; return; }
      if (ans === q.a) {
        ks.correct++; ks.streak++; ks.maxStreak = Math.max(ks.maxStreak, ks.streak);
        fb.style.color = 'var(--green)';
        fb.textContent = '✅ 答对了！' + (ks.streak > 1 ? ' 连击 x' + ks.streak : '');
      } else {
        ks.streak = 0;
        ks.wrong.push({ t: q.t, a: q.a, you: ans });
        fb.style.color = 'var(--red)';
        fb.textContent = `❌ 正确答案是 ${q.a}`;
      }
      ks.qi++; ks.input = '';
      if (ks.qi >= ks.qs.length) {
        ks.phase = 'result';
        ks.elapsed = Math.round((Date.now() - ks.t0) / 1000);
        drawKousuan(box);
      } else {
        drawKsPlay(box);
        ks.timerOn = true;
      }
    });
    /* 计时 */
    clearHandles();
    const t0 = Date.now() - ((ks.qi) * 0); /* 从开局计时 */
    handles.interval = setInterval(() => {
      const el = document.getElementById('ksTimer');
      if (el) el.textContent = fmtTime(Math.round((Date.now() - ks.t0) / 1000));
    }, 500);
  }

  function drawKsResult(body) {
    const box = document.getElementById('ksBox');
    const total = ks.qs.length;
    const pct = Math.round(ks.correct / total * 100);
    const stars = pct >= 95 ? '⭐⭐⭐' : pct >= 85 ? '⭐⭐' : '⭐';
    const firstToday = (() => {
      const s = S.getTools(); const today = S.todayStr();
      return !s.mental || s.mental.date !== today;
    })();
    let gained = 0;
    if (firstToday) {
      gained = 15;
      if (pct === 100) gained = 20;
      S.addPoints(gained, pct === 100 ? '口算 50 题全对（含全对奖励）' : '口算完成 50 题');
      const s = S.getTools();
      s.mental = { date: S.todayStr(), sets: (s.mental && s.mental.date === S.todayStr() ? s.mental.sets : 0) + 1, pct };
      S.setTools({ mental: s.mental });
    } else {
      const s = S.getTools();
      s.mental = { date: s.mental.date, sets: (s.mental.sets || 1) + 1, pct };
      S.setTools({ mental: s.mental });
    }
    box.innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:40px">${pct >= 85 ? '🎉' : '💪'}</div>
        <div style="font-size:22px;font-weight:800;margin:6px 0">${stars} ${pct}%</div>
        <div style="font-size:13px;color:var(--ink2)">50 题 · 用时 ${fmtTime(ks.elapsed)} · 答对 ${ks.correct} 题 · 最高连击 x${ks.maxStreak}</div>
        <div style="margin-top:8px;font-size:13px;font-weight:700;color:${gained ? 'var(--green)' : 'var(--ink2)'}">
          ${gained ? `+${gained} 积分已到账 ⭐` : '今天已经领过积分了，练更多不重复加分哦'}
        </div>
        ${ks.wrong.length ? `
          <div style="text-align:left;margin-top:14px;font-size:12.5px;color:var(--ink2)">
            <b>错题回顾：</b>
            ${ks.wrong.slice(0, 8).map(w => `<div style="padding:3px 0">${w.t} = ${w.a}（你填了 ${w.you}）</div>`).join('')}
            ${ks.wrong.length > 8 ? `<div>……共 ${ks.wrong.length} 道</div>` : ''}
          </div>` : ''}
        <div style="display:flex;gap:10px;margin-top:16px">
          <button class="btn primary" id="ksAgain" style="flex:1;min-height:46px">再练一局</button>
          <button class="btn" id="ksBack" style="flex:1;min-height:46px">返回</button>
        </div>
      </div>`;
    box.querySelector('#ksAgain').addEventListener('click', () => {
      ks = { phase: 'play', grade: ks.grade, qs: genQs(ks.grade, 50), qi: 0, correct: 0, streak: 0, maxStreak: 0, wrong: [], start: Date.now(), input: '', t0: Date.now() };
      drawKousuan(box);
    });
    box.querySelector('#ksBack').addEventListener('click', () => { ks = null; drawKousuan(box); });
  }

  /* ================= 生字听写（按课进度） ================= */
  let tx = null; /* 听写状态 */

  function drawTingxie(body) {
    if (!tx) {
      body.innerHTML = `
        <div class="card">
          <h3>✍️ 生字听写（按课进度 · 每次一课）</h3>
          <div style="font-size:12px;color:var(--ink2);margin-bottom:10px">${WordBank.meta}。开始后语音报词（读两遍），孩子在纸上写，写完点"下一个"。</div>
          <div id="txChoose"></div>
          <div style="font-size:11px;color:var(--ink2);margin-top:8px">词表可扩充：把课文名和词发给我，我加进来。</div>
        </div>`;
      renderTxChoose();
      return;
    }
    if (tx.phase === 'play') renderTxPlay(body);
    else renderTxCheck(body);
  }

  function renderTxChoose() {
    const el = document.getElementById('txChoose');
    let html = '';
    WordBank.units.forEach((u, ui) => {
      html += `<div style="font-weight:800;font-size:14px;margin:12px 0 6px">${u.unit}</div>`;
      u.lessons.forEach((l, li) => {
        html += `<button class="lesson-chip" data-u="${ui}" data-l="${li}">${l.name}（${l.words.length} 词）</button>`;
      });
    });
    el.innerHTML = html;
    el.querySelectorAll('.lesson-chip').forEach(b => b.addEventListener('click', () => {
      const ui = +b.dataset.u, li = +b.dataset.l;
      const lesson = WordBank.units[ui].lessons[li];
      tx = { phase: 'play', lesson, i: 0, wrong: [] };
      drawTingxie(document.getElementById('toolBody'));
    }));
  }

  function speakTwice(word) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const say = () => {
      const u = new SpeechSynthesisUtterance(word);
      u.lang = 'zh-CN'; u.rate = 0.85;
      speechSynthesis.speak(u);
    };
    say();
    handles.timeout = setTimeout(say, 1400);
  }

  function renderTxPlay(body) {
    const w = tx.lesson.words[tx.i];
    body.innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:13px;color:var(--ink2)">${tx.lesson.name} · 第 ${tx.i + 1} / ${tx.lesson.words.length} 个</div>
        <div class="progress" style="margin:12px 0"><i style="width:${tx.i / tx.lesson.words.length * 100}%"></i></div>
        <div style="font-size:34px;font-weight:800;color:var(--blue);margin:8px 0">听写中…</div>
        <div style="font-size:13px;color:var(--ink2);margin-bottom:14px">在纸上写好这个词，再点"下一个"</div>
        <div style="display:flex;gap:10px;justify-content:center">
          <button class="btn primary" id="txReplay" style="min-height:48px">🔊 再读一遍</button>
          <button class="btn" id="txNext" style="min-height:48px">${tx.i === tx.lesson.words.length - 1 ? '📝 写完了，核对答案' : '下一个 →'}</button>
        </div>
        <div><button class="btn" id="txQuit" style="margin-top:12px">退出听写</button></div>
      </div>`;
    speakTwice(w);
    body.querySelector('#txReplay').addEventListener('click', () => speakTwice(w));
    body.querySelector('#txNext').addEventListener('click', () => {
      if (tx.i < tx.lesson.words.length - 1) { tx.i++; renderTxPlay(body); }
      else { tx.phase = 'check'; renderTxCheck(body); }
    });
    body.querySelector('#txQuit').addEventListener('click', () => { tx = null; drawTingxie(body); });
  }

  function renderTxCheck(body) {
    body.innerHTML = `
      <div class="card">
        <h3>📝 核对答案（点一下＝写错了）</h3>
        <div style="font-size:12px;color:var(--ink2);margin-bottom:10px">对照你纸上的听写，<b>点写错的词</b>（会变红），最后把错词加入错题本。</div>
        <div class="chips" id="txWords">
          ${tx.lesson.words.map((w, i) => `<span class="chip-pl word-check" data-i="${i}">${w}</span>`).join('')}
        </div>
        <div style="display:flex;gap:10px;margin-top:14px">
          <button class="btn primary" id="txSave" style="flex:1;min-height:46px">📥 把选中的错词加入错题本</button>
          <button class="btn" id="txRedo" style="flex:1;min-height:46px">重听一遍</button>
        </div>
      </div>`;
    body.querySelectorAll('.word-check').forEach(c => c.addEventListener('click', () => {
      const i = +c.dataset.i;
      const wi = tx.wrong.indexOf(i);
      if (wi >= 0) tx.wrong.splice(wi, 1); else tx.wrong.push(i);
      c.classList.toggle('bad', wi < 0);
    }));
    body.querySelector('#txSave').addEventListener('click', () => {
      if (!tx.wrong.length) { toast('没有选错词，很棒！全部写对了 🎉'); tx = null; drawTingxie(body); return; }
      tx.wrong.forEach(i => {
        S.addWrong({
          subject: '语文',
          question: `听写：${tx.lesson.words[i]}`,
          cause: '书写错误',
          knowledge: `生字听写 · ${tx.lesson.name}`,
        });
      });
      toast(`已把 ${tx.wrong.length} 个错词加入错题本 📥`);
      tx = null;
      drawTingxie(body);
    });
    body.querySelector('#txRedo').addEventListener('click', () => {
      tx = { phase: 'play', lesson: tx.lesson, i: 0, wrong: [] };
      renderTxPlay(body);
    });
  }

  /* ================= 英语跟读（讯飞评测 Phase 2） ================= */
  const SENTENCES = [
    { en: 'Go straight on.', zh: '直着走。' },
    { en: 'Turn left.', zh: '向左转。' },
    { en: 'Turn right.', zh: '向右转。' },
    { en: 'Excuse me.', zh: '打扰一下。' },
    { en: 'Where is the school?', zh: '学校在哪里？' },
    { en: 'I like noodles.', zh: '我喜欢面条。' },
    { en: 'Do you want some rice?', zh: '你想来点米饭吗？' },
    { en: 'She is reading a book.', zh: '她正在读书。' },
    { en: 'What are you doing?', zh: '你在做什么？' },
    { en: 'It is going to rain.', zh: '要下雨了。' },
  ];
  let gd = { i: 0, rec: null, chunks: [], url: null, blob: null, playing: false };

  function drawGendu(body) {
    const s = SENTENCES[gd.i];
    body.innerHTML = `
      <div class="card">
        <h3>🗣️ 英语跟读（外研版风格示例句）</h3>
        <div style="font-size:12px;color:var(--ink2);margin-bottom:10px">第 ${gd.i + 1} / ${SENTENCES.length} 句 · 先听示范，再跟读录音，回放对比。打分接入讯飞评测（Phase 2）。</div>
        <div style="text-align:center;background:#eef2f7;border-radius:12px;padding:18px;font-size:20px;font-weight:800">${s.en}</div>
        <div style="text-align:center;font-size:13px;color:var(--ink2);margin-top:6px">${s.zh}</div>
        <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap">
          <button class="btn primary" id="gdDemo" style="flex:1;min-height:46px">🔊 听示范</button>
          <button class="btn" id="gdRec" style="flex:1;min-height:46px">🎤 跟读录音</button>
          <button class="btn" id="gdPlay" style="flex:1;min-height:46px" ${gd.url ? '' : 'disabled'}>▶ 听我的</button>
        </div>
        <div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">
          <button class="btn" id="gdScore" style="flex:1;min-height:46px">🤖 讯飞打分</button>
          <button class="btn" id="gdNext" style="flex:1;min-height:46px">下一句 →</button>
        </div>
        <div id="gdState" style="margin-top:10px;text-align:center;font-size:13px;color:var(--ink2)"></div>
      </div>`;
    body.querySelector('#gdDemo').addEventListener('click', () => {
      if (!('speechSynthesis' in window)) { toast('当前浏览器不支持语音'); return; }
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(s.en);
      u.lang = 'en-US'; u.rate = 0.9;
      speechSynthesis.speak(u);
    });
    body.querySelector('#gdRec').addEventListener('click', async () => {
      const st = document.getElementById('gdState');
      if (gd.rec && gd.rec.state === 'recording') {
        gd.rec.stop();
        st.textContent = '⏹ 已停止，可以听回放了';
        return;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        gd.rec = new MediaRecorder(stream);
        gd.chunks = [];
        gd.rec.ondataavailable = e => gd.chunks.push(e.data);
        gd.rec.onstop = () => {
          const blob = new Blob(gd.chunks, { type: gd.rec.mimeType || 'audio/webm' });
          if (gd.url) URL.revokeObjectURL(gd.url);
          gd.url = URL.createObjectURL(blob);
          gd.blob = blob;
          document.getElementById('gdPlay').disabled = false;
          stream.getTracks().forEach(t => t.stop());
        };
        gd.rec.start();
        st.textContent = '🔴 正在录音…再点一次停止';
      } catch (e) {
        st.textContent = '无法使用麦克风，请检查权限';
      }
    });
    body.querySelector('#gdPlay').addEventListener('click', () => {
      const audio = document.getElementById('gdAudio');
      if (audio) { audio.play(); return; }
      if (!gd.url) return;
      const a = document.createElement('audio');
      a.id = 'gdAudio'; a.src = gd.url; a.controls = true; a.style.width = '100%'; a.style.marginTop = '10px';
      document.getElementById('gdState').appendChild(a);
      a.play();
    });
    body.querySelector('#gdScore').addEventListener('click', async () => {
      const st = document.getElementById('gdState');
      if (typeof XFYUN === 'undefined' || !XFYUN.configured()) {
        st.textContent = '⚠ 讯飞打分未配置：注册 xfyun.cn 开通"语音评测"，把密钥填入 js/xfyun-config.js（详见 README）';
        return;
      }
      if (!gd.blob) { st.textContent = '先录一段音再打分 🎤'; return; }
      st.textContent = '🤖 讯飞评测中，请稍候…';
      try {
        const r = await XFYUN.score(SENTENCES[gd.i].en, gd.blob);
        if (r.total != null) {
          if (r.isRejected) {
            st.textContent = '⚠ 没有检测到清晰的朗读，请靠近麦克风再读一遍';
          } else {
            st.textContent = '🎉 总分 ' + r.total + ' 分｜准确 ' + r.accuracy + ' · 流利 ' + r.fluency + ' · 完整 ' + r.integrity;
          }
        } else {
          st.textContent = '⚠ 未解析到分数，试试重新录一次：' + (r.raw || '');
        }
      } catch (e) {
        st.textContent = '❌ ' + e.message;
      }
    });
    body.querySelector('#gdNext').addEventListener('click', () => {
      gd.i = (gd.i + 1) % SENTENCES.length;
      drawGendu(body);
    });
  }

  /* ================= 单位换算 ================= */
  const CONV = {
    '长度': [
      ['千米', '米', 1000], ['米', '分米', 10], ['分米', '厘米', 10], ['厘米', '毫米', 10], ['米', '厘米', 100],
    ],
    '面积': [
      ['平方千米', '公顷', 100], ['公顷', '平方米', 10000], ['平方米', '平方分米', 100], ['平方分米', '平方厘米', 100],
    ],
    '时间': [
      ['时', '分', 60], ['分', '秒', 60], ['天', '时', 24], ['周', '天', 7], ['年', '月', 12],
    ],
  };
  let hs = null;

  function drawHuansuan(body) {
    if (!hs) {
      body.innerHTML = `
        <div class="card">
          <h3>📏 单位换算（长度 / 面积 / 时间）</h3>
          <div style="font-size:12px;color:var(--ink2);margin-bottom:12px">选一个类型，做 10 道换算题。</div>
          <div class="grid-3" style="gap:10px">
            ${Object.keys(CONV).map(c => `<div class="grade-opt" data-c="${c}">${c}</div>`).join('')}
          </div>
          <button class="btn primary" id="hsStart" style="margin-top:14px;width:100%;min-height:48px">开始 10 题</button>
        </div>`;
      let cat = '长度';
      body.querySelectorAll('.grade-opt').forEach(o => o.addEventListener('click', () => {
        cat = o.dataset.c;
        body.querySelectorAll('.grade-opt').forEach(x => x.classList.toggle('active', x === o));
      }));
      body.querySelector('.grade-opt').classList.add('active');
      body.querySelector('#hsStart').addEventListener('click', () => {
        hs = { cat, qs: genHsQs(cat, 10), qi: 0, correct: 0, wrong: [], input: '', t0: Date.now() };
        drawHuansuan(body);
      });
      return;
    }
    if (hs.qi < hs.qs.length) renderHsPlay(body);
    else renderHsResult(body);
  }

  function genHsQs(cat, n) {
    const pairs = CONV[cat];
    const qs = [];
    for (let i = 0; i < n; i++) {
      const [f, t, mul] = pairs[rnd(0, pairs.length - 1)];
      const reverse = Math.random() < 0.5;
      if (reverse) {
        const v = rnd(1, Math.min(99, 9000 / mul));
        qs.push({ t: `${v * mul} ${t} = ? ${f}`, a: v }); /* 反向：大单位 → 小单位 → ? 大单位 */
      } else {
        const v = rnd(1, Math.min(99, 9000 / mul));
        qs.push({ t: `${v} ${f} = ? ${t}`, a: v * mul });
      }
    }
    return qs;
  }

  function renderHsPlay(body) {
    const q = hs.qs[hs.qi];
    body.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;font-size:13px">
          <span>${hs.cat} · 第 <b style="color:var(--blue)">${hs.qi + 1}</b> / ${hs.qs.length} 题</span>
          <span id="hsStreak" style="font-weight:800">${hs.streak > 1 ? '🔥x' + hs.streak : ''}</span>
        </div>
        <div class="quiz-q" style="font-size:26px">${q.t}</div>
        <div class="quiz-input" id="hsInput">${hs.input || '&nbsp;'}</div>
        <div id="hsFb" style="height:20px;text-align:center;font-size:13px;font-weight:700"></div>
        <div id="hsPad"></div>
        <div style="font-size:11px;color:var(--ink2);text-align:center;margin-top:8px">
          换算关系：千米↔米 1000 · 米↔分米 10 · 分米↔厘米 10 · 时↔分 60 · 天↔时 24 · 周↔天 7 · 公顷↔平方米 10000
        </div>
        <button class="btn" id="hsQuit" style="margin-top:10px;width:100%">放弃</button>
      </div>`;
    makeKeypad(document.getElementById('hsPad'), k => {
      if (hs.input.length < 7) { hs.input += k; document.getElementById('hsInput').textContent = hs.input; }
    }, () => {
      hs.input = hs.input.slice(0, -1);
      const el = document.getElementById('hsInput');
      if (el) el.textContent = hs.input || '\u00A0';
    }, () => {
      const ans = parseInt(hs.input, 10);
      const fb = document.getElementById('hsFb');
      if (isNaN(ans)) { fb.textContent = '先输入答案'; return; }
      if (ans === q.a) {
        hs.correct++; hs.streak = (hs.streak || 0) + 1;
        fb.style.color = 'var(--green)'; fb.textContent = '✅ 正确！';
      } else {
        hs.streak = 0;
        hs.wrong.push({ t: q.t, a: q.a, you: ans });
        fb.style.color = 'var(--red)'; fb.textContent = `❌ 正确答案：${q.a}`;
      }
      hs.qi++; hs.input = '';
      if (hs.qi >= hs.qs.length) renderHsResult(body);
      else renderHsPlay(body);
    });
  }

  function renderHsResult(body) {
    const pct = Math.round(hs.correct / hs.qs.length * 100);
    body.innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:38px">${pct >= 90 ? '🏆' : '💪'}</div>
        <div style="font-size:20px;font-weight:800;margin:6px 0">正确率 ${pct}%</div>
        <div style="font-size:13px;color:var(--ink2)">答对 ${hs.correct} / ${hs.qs.length} 题</div>
        ${hs.wrong.length ? `<div style="text-align:left;margin-top:12px;font-size:12.5px;color:var(--ink2)"><b>错题：</b>${hs.wrong.map(w => `<div style="padding:2px 0">${w.t} → ${w.a}（你填 ${w.you}）</div>`).join('')}</div>` : ''}
        <div style="display:flex;gap:10px;margin-top:16px">
          <button class="btn primary" id="hsAgain" style="flex:1;min-height:46px">再来一组</button>
          <button class="btn" id="hsBack" style="flex:1;min-height:46px">换类型</button>
        </div>
      </div>`;
    body.querySelector('#hsAgain').addEventListener('click', () => {
      hs = { cat: hs.cat, qs: genHsQs(hs.cat, 10), qi: 0, correct: 0, wrong: [], input: '', t0: Date.now() };
      renderHsPlay(body);
    });
    body.querySelector('#hsBack').addEventListener('click', () => { hs = null; drawHuansuan(body); });
  }

  /* ================= 24 点（四则运算凑 24） ================= */
  let d24 = null;

  function drawDian24(body) {
    if (!d24) {
      body.innerHTML = `
        <div class="card">
          <h3>🃏 24 点（四则运算）</h3>
          <div style="font-size:13px;color:var(--ink2);margin-bottom:12px">用给出的 4 个数字，通过 + − × ÷ 和括号凑出 24，每个数字必须且只能用一次。</div>
          <button class="btn primary" id="d24Start" style="width:100%;min-height:52px">🃏 开始（10 组）</button>
        </div>`;
      body.querySelector('#d24Start').addEventListener('click', () => {
        d24 = { group: 0, total: 10, solved: 0, skipped: 0, expr: '' };
        d24.nums = draw24();
        drawDian24(body);
      });
      return;
    }
    if (d24.group >= d24.total) { renderD24Result(body); return; }
    const n = d24.nums;
    body.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;font-size:13px">
          <span>第 <b style="color:var(--blue)">${d24.group + 1}</b> / ${d24.total} 组</span>
          <span>已解 ${d24.solved} · 跳过 ${d24.skipped}</span>
        </div>
        <div class="quiz-q" style="font-size:30px">${n.join('  ')}</div>
        <div class="quiz-input" id="d24Expr">${d24.expr || '&nbsp;'}</div>
        <div id="d24Fb" style="height:20px;text-align:center;font-size:13px;font-weight:700"></div>
        <div class="keypad" style="grid-template-columns:repeat(4,1fr);max-width:420px">
          ${n.map(v => `<button class="kp" data-num="${v}">${v}</button>`).join('')}
          <button class="kp" data-op="+">+</button><button class="kp" data-op="−">−</button>
          <button class="kp" data-op="×">×</button><button class="kp" data-op="÷">÷</button>
          <button class="kp" data-op="(">(</button><button class="kp" data-op=")">)</button>
          <button class="kp kp-del" data-op="del">⌫</button>
          <button class="kp kp-ok" data-op="ok">确定</button>
        </div>
        <div style="display:flex;gap:8px;margin-top:10px">
          <button class="btn" id="d24Solve" style="flex:1">💡 看解答</button>
          <button class="btn" id="d24Skip" style="flex:1">跳过</button>
          <button class="btn" id="d24Quit" style="flex:1">结束</button>
        </div>
      </div>`;
    const exprEl = document.getElementById('d24Expr');
    body.querySelectorAll('.kp').forEach(b => b.addEventListener('click', () => {
      const k = b.dataset.num !== undefined ? b.dataset.num : b.dataset.op;
      const fb = document.getElementById('d24Fb');
      fb.textContent = '';
      if (k === 'del') d24.expr = d24.expr.slice(0, -1);
      else if (k === 'ok') { submitD24(); return; }
      else d24.expr += k;
      exprEl.textContent = d24.expr || '\u00A0';
    }));
    body.querySelector('#d24Solve').addEventListener('click', () => {
      const sol = solve24(d24.nums);
      document.getElementById('d24Fb').innerHTML = sol ? '💡 ' + sol : '这组无解，跳过吧';
    });
    body.querySelector('#d24Skip').addEventListener('click', () => { d24.skipped++; nextD24(body); });
    body.querySelector('#d24Quit').addEventListener('click', () => { d24.group = d24.total; renderD24Result(body); });
  }

  function submitD24() {
    const fb = document.getElementById('d24Fb');
    const expr = d24.expr.replace(/−/g, '-').replace(/×/g, '*').replace(/÷/g, '/');
    if (!/^[\d\s+\-*/()]+$/.test(expr)) { fb.textContent = '表达式不完整'; return; }
    const nums = (expr.match(/\d+/g) || []).map(Number).sort((a, b) => a - b);
    const given = [...d24.nums].sort((a, b) => a - b);
    if (nums.length !== given.length || nums.some((v, i) => v !== given[i])) { fb.textContent = '每个数字必须且只能用一次'; return; }
    const r = eval24Expr(expr);
    if (!r.ok) { fb.textContent = r.msg; return; }
    if (r.val === 24) {
      d24.solved++;
      fb.style.color = 'var(--green)';
      fb.textContent = '🎉 24！太棒了';
      setTimeout(() => nextD24(document.getElementById('toolBody')), 900);
    } else {
      fb.style.color = 'var(--red)';
      fb.textContent = '结果 = ' + r.val + '，不是 24';
    }
  }

  function nextD24(body) {
    d24.group++;
    d24.expr = '';
    if (d24.group >= d24.total) { renderD24Result(body); return; }
    d24.nums = draw24();
    drawDian24(body);
  }

  function renderD24Result(body) {
    body.innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:38px">${d24.solved >= 7 ? '🏆' : '💪'}</div>
        <div style="font-size:20px;font-weight:800;margin:6px 0">解出 ${d24.solved} / ${d24.total} 组</div>
        <div style="font-size:13px;color:var(--ink2)">跳过 ${d24.skipped} 组</div>
        <div style="display:flex;gap:10px;margin-top:16px;justify-content:center">
          <button class="btn primary" id="d24Again" style="min-height:46px">再来一局</button>
          <button class="btn" id="d24Back" style="min-height:46px">返回</button>
        </div>
      </div>`;
    body.querySelector('#d24Again').addEventListener('click', () => { d24 = null; drawDian24(body); });
    body.querySelector('#d24Back').addEventListener('click', () => { d24 = null; drawDian24(body); });
  }

  function draw24() {
    /* 只出"有整数解"的牌组（重抽直到可解） */
    for (let i = 0; i < 300; i++) {
      const arr = [];
      for (let j = 0; j < 4; j++) arr.push(rnd(1, 13));
      if (solve24(arr)) return arr;
    }
    return [1, 2, 3, 4]; /* 兜底：1×2×3×4=24 */
  }

  /* 24 点表达式求值：每一步中间结果必须是非负整数（除法必须整除），适合小学生 */
  function eval24Expr(expr) {
    const toks = expr.match(/\d+|[+\-*/()]/g);
    if (!toks) return { ok: false, msg: '表达式格式不对' };
    const prec = { '+': 1, '-': 1, '*': 2, '/': 2 };
    const out = [], stk = [];
    for (const t of toks) {
      if (/\d+/.test(t)) out.push(+t);
      else if (t === '(') stk.push(t);
      else if (t === ')') {
        while (stk.length && stk[stk.length - 1] !== '(') out.push(stk.pop());
        if (!stk.length) return { ok: false, msg: '括号不匹配' };
        stk.pop();
      } else {
        while (stk.length && prec[stk[stk.length - 1]] >= prec[t]) out.push(stk.pop());
        stk.push(t);
      }
    }
    while (stk.length) {
      if (stk[stk.length - 1] === '(') return { ok: false, msg: '括号不匹配' };
      out.push(stk.pop());
    }
    const vals = [];
    for (const t of out) {
      if (typeof t === 'number') { vals.push(t); continue; }
      if (vals.length < 2) return { ok: false, msg: '表达式不完整' };
      const b = vals.pop(), a = vals.pop();
      let r;
      if (t === '+') r = a + b;
      else if (t === '-') r = a - b;
      else if (t === '*') r = a * b;
      else {
        if (b === 0 || a % b !== 0) return { ok: false, msg: '除法要能整除' };
        r = a / b;
      }
      if (!Number.isInteger(r) || r < 0) return { ok: false, msg: '中间结果必须是整数' };
      vals.push(r);
    }
    if (vals.length !== 1) return { ok: false, msg: '表达式不完整' };
    return { ok: true, val: vals[0] };
  }

  function permute(arr) {
    if (arr.length <= 1) return [arr];
    const out = [];
    for (let i = 0; i < arr.length; i++) {
      const rest = arr.slice(0, i).concat(arr.slice(i + 1));
      for (const p of permute(rest)) out.push([arr[i]].concat(p));
    }
    return out;
  }

  function solve24(nums) {
    const ops = ['+', '-', '*', '/'];
    for (const p of permute(nums)) {
      const [a, b, c, d] = p;
      for (const o1 of ops) for (const o2 of ops) for (const o3 of ops) {
        const cands = [
          `((${a}${o1}${b})${o2}${c})${o3}${d}`,
          `(${a}${o1}(${b}${o2}${c}))${o3}${d}`,
          `${a}${o1}((${b}${o2}${c})${o3}${d})`,
          `${a}${o1}(${b}${o2}(${c}${o3}${d}))`,
          `(${a}${o1}${b})${o2}(${c}${o3}${d})`,
        ];
        for (const c of cands) {
          const r = eval24Expr(c);
          if (r.ok && r.val === 24) return c.replace(/\*/g, '×').replace(/\//g, '÷');
        }
      }
    }
    return null;
  }

  function shuffleN(n) {
    const a = [];
    for (let i = 1; i <= n; i++) a.push(i);
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* 打乱任意数组（用于选择题选项等） */
  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = rnd(0, i);
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  /* ================= 英语单词拼写 ================= */
  let sp = null;

  function drawSpell(body) {
    if (!sp) {
      body.innerHTML = `
        <div class="card">
          <h3>🔤 英语单词拼写（外研版四上 · 起步词表）</h3>
          <div style="font-size:13px;color:var(--ink2);margin-bottom:12px">看中文意思，拼出英文单词。拼错的词会自动加入错题本。</div>
          <button class="btn primary" id="spStart" style="width:100%;min-height:52px">开始（10 词）</button>
        </div>`;
      body.querySelector('#spStart').addEventListener('click', () => {
        const qs = [...EnWords].sort(() => Math.random() - 0.5).slice(0, 10);
        sp = { qs, qi: 0, correct: 0, added: {} };
        drawSpell(body);
      });
      return;
    }
    if (sp.qi >= sp.qs.length) { renderSpellResult(body); return; }
    const w = sp.qs[sp.qi];
    body.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;font-size:13px">
          <span>第 <b style="color:var(--blue)">${sp.qi + 1}</b> / ${sp.qs.length} 词</span>
          <span>答对 ${sp.correct}</span>
        </div>
        <div class="quiz-q" style="font-size:26px">${w.zh}</div>
        <input type="text" id="spInput" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false"
          placeholder="输入英文单词" style="width:100%;min-height:52px;font-size:20px;text-align:center;border:2px solid var(--line);border-radius:12px;font-family:inherit">
        <div id="spFb" style="height:22px;text-align:center;font-size:13px;font-weight:700;margin-top:6px"></div>
        <button class="btn primary" id="spOk" style="width:100%;min-height:52px;margin-top:8px">确定</button>
      </div>`;
    const inp = document.getElementById('spInput');
    inp.focus();
    body.querySelector('#spOk').addEventListener('click', () => {
      const fb = document.getElementById('spFb');
      const ans = inp.value.trim().toLowerCase();
      if (!ans) { fb.textContent = '先输入单词'; return; }
      if (ans === w.en.toLowerCase()) {
        sp.correct++;
        fb.style.color = 'var(--green)';
        fb.textContent = '✅ 拼对了！';
        sp.qi++;
        setTimeout(() => drawSpell(document.getElementById('toolBody')), 700);
      } else {
        fb.style.color = 'var(--red)';
        fb.textContent = '❌ 正确拼写是 ' + w.en;
        if (!sp.added[w.en]) {
          sp.added[w.en] = true;
          S.addWrong({ subject: '英语', question: '单词拼写：' + w.zh, cause: '拼写错误', knowledge: '单词拼写（外研版四上）' });
        }
        sp.qi++;
        setTimeout(() => drawSpell(document.getElementById('toolBody')), 1200);
      }
    });
    inp.addEventListener('keydown', e => { if (e.key === 'Enter') body.querySelector('#spOk').click(); });
  }

  function renderSpellResult(body) {
    body.innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:38px">${sp.correct >= 8 ? '🏆' : '💪'}</div>
        <div style="font-size:20px;font-weight:800;margin:6px 0">拼对 ${sp.correct} / ${sp.qs.length}</div>
        <div style="font-size:12.5px;color:var(--ink2)">拼错的词已加入错题本</div>
        <div style="display:flex;gap:10px;margin-top:16px;justify-content:center">
          <button class="btn primary" id="spAgain" style="min-height:46px">再来一组</button>
          <button class="btn" id="spBack" style="min-height:46px">返回</button>
        </div>
      </div>`;
    body.querySelector('#spAgain').addEventListener('click', () => { sp = null; drawSpell(body); });
    body.querySelector('#spBack').addEventListener('click', () => { sp = null; drawSpell(body); });
  }

  /* ================= 儿童数独（4×4 / 6×6） ================= */
  let sd = null;

  function drawSudoku(body) {
    if (!sd) {
      body.innerHTML = `
        <div class="card">
          <h3>🔢 儿童数独（逻辑思维）</h3>
          <div style="font-size:13px;color:var(--ink2);margin-bottom:12px">每行、每列、每个粗框小宫格内，数字不能重复。4×4 用 1-4，6×6 用 1-6。</div>
          <div class="grid-2" style="gap:10px">
            <div class="grade-opt active" data-s="4">4×4（入门）</div>
            <div class="grade-opt" data-s="6">6×6（进阶）</div>
          </div>
          <button class="btn primary" id="sdStart" style="margin-top:14px;width:100%;min-height:52px">开始</button>
        </div>`;
      let size = 4;
      body.querySelectorAll('.grade-opt').forEach(o => o.addEventListener('click', () => {
        size = +o.dataset.s;
        body.querySelectorAll('.grade-opt').forEach(x => x.classList.toggle('active', x === o));
      }));
      body.querySelector('#sdStart').addEventListener('click', () => {
        const g = makeSudoku(size);
        sd = { n: size, puzzle: g.puzzle, solution: g.solution, sel: -1 };
        drawSudoku(body);
      });
      return;
    }
    const n = sd.n;
    body.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;font-size:13px">
          <span>${n}×${n} 数独</span>
          <span id="sdMsg" style="font-weight:800"></span>
        </div>
        <div class="sudoku-grid" data-n="${n}" id="sdGrid"></div>
        <div class="keypad" style="grid-template-columns:repeat(${n + 1},1fr);max-width:420px">
          ${Array.from({ length: n }, (_, i) => `<button class="kp" data-v="${i + 1}">${i + 1}</button>`).join('')}
          <button class="kp kp-del" data-v="0">✕</button>
        </div>
        <div style="font-size:11px;color:var(--ink2);margin-top:8px">先点一个空格，再点数字填入；点 ✕ 清除。填满且全对自动提示。</div>
        <button class="btn" id="sdQuit" style="width:100%;margin-top:8px">重新开始 / 返回</button>
      </div>`;
    const grid = document.getElementById('sdGrid');
    for (let i = 0; i < n * n; i++) {
      const c = document.createElement('div');
      const v = sd.puzzle[i];
      c.className = 's-cell' + (v ? ' fixed' : '') + (sd.sel === i ? ' sel' : '');
      c.textContent = v || '';
      c.dataset.i = i;
      if (!v) c.addEventListener('click', () => {
        sd.sel = i;
        grid.querySelectorAll('.s-cell').forEach(x => x.classList.toggle('sel', +x.dataset.i === i));
      });
      grid.appendChild(c);
    }
    body.querySelectorAll('.keypad .kp').forEach(b => b.addEventListener('click', () => {
      if (sd.sel < 0) { document.getElementById('sdMsg').textContent = '先点一个空格'; return; }
      const v = +b.dataset.v;
      sd.puzzle[sd.sel] = v;
      const cell = grid.querySelector('.s-cell[data-i="' + sd.sel + '"]');
      cell.textContent = v || '';
      if (sd.puzzle.every(x => x > 0)) {
        const ok = sd.puzzle.every((x, i) => x === sd.solution[i]);
        document.getElementById('sdMsg').textContent = ok ? '🎉 完成！全对' : '还有不对的地方，再检查检查';
      }
    }));
    body.querySelector('#sdQuit').addEventListener('click', () => { sd = null; drawSudoku(body); });
  }

  function makeSudoku(n) {
    const br = 2, bc = n === 4 ? 2 : 3;
    const solution = new Array(n * n).fill(0);
    fillSudoku(solution, n, br, bc);
    const puzzle = solution.slice();
    const order = shuffleN(n * n).map(x => x - 1);
    for (const i of order) {
      const backup = puzzle[i];
      puzzle[i] = 0;
      if (countSudoku(puzzle, n, br, bc, 2) !== 1) puzzle[i] = backup;
    }
    return { puzzle, solution };
  }

  function fillSudoku(g, n, br, bc) {
    const idx = g.findIndex(v => v === 0);
    if (idx < 0) return true;
    const nums = shuffleN(n);
    for (const v of nums) {
      if (sudokuOk(g, n, br, bc, idx, v)) {
        g[idx] = v;
        if (fillSudoku(g, n, br, bc)) return true;
        g[idx] = 0;
      }
    }
    return false;
  }

  function countSudoku(g, n, br, bc, limit) {
    const idx = g.findIndex(v => v === 0);
    if (idx < 0) return 1;
    let cnt = 0;
    for (let v = 1; v <= n; v++) {
      if (sudokuOk(g, n, br, bc, idx, v)) {
        g[idx] = v;
        cnt += countSudoku(g, n, br, bc, limit);
        g[idx] = 0;
        if (cnt >= limit) break;
      }
    }
    return cnt;
  }

  function sudokuOk(g, n, br, bc, idx, v) {
    const r = Math.floor(idx / n), c = idx % n;
    for (let i = 0; i < n; i++) {
      if (g[r * n + i] === v || g[i * n + c] === v) return false;
    }
    const rr = Math.floor(r / br) * br, cc = Math.floor(c / bc) * bc;
    for (let i = 0; i < br; i++) for (let j = 0; j < bc; j++) {
      if (g[(rr + i) * n + (cc + j)] === v) return false;
    }
    return true;
  }

  /* 打乱一道题的正确选项位置（避免答案总在 A） */
  function shuffleQuiz(q) {
    const opts = q.opts.slice();
    const correct = opts[q.ans];
    const rest = opts.filter((_, i) => i !== q.ans);
    rest.sort(() => Math.random() - 0.5);
    const pos = rnd(0, rest.length);
    rest.splice(pos, 0, correct);
    return { q: q.q, opts: rest, ans: pos };
  }

  /* ================= 成语/百科闯关 ================= */
  let qz = null;

  function drawQuiz(body) {
    if (!qz) {
      body.innerHTML = `
        <div class="card">
          <h3>💡 成语百科闯关</h3>
          <div style="font-size:13px;color:var(--ink2);margin-bottom:12px">成语释义 + 生活常识选择题，涨知识又好玩。每局答案位置随机。</div>
          <button class="btn primary" id="qzStart" style="width:100%;min-height:52px">开始（10 题）</button>
        </div>`;
      body.querySelector('#qzStart').addEventListener('click', () => {
        const qs = [...QuizBank].sort(() => Math.random() - 0.5).slice(0, 10).map(shuffleQuiz);
        qz = { qs, qi: 0, correct: 0, streak: 0, maxStreak: 0, locked: false };
        drawQuiz(body);
      });
      return;
    }
    if (qz.qi >= qz.qs.length) { renderQuizResult(body); return; }
    const q = qz.qs[qz.qi];
    body.innerHTML = `
      <div class="card">
        <div style="display:flex;justify-content:space-between;font-size:13px">
          <span>第 <b style="color:var(--blue)">${qz.qi + 1}</b> / ${qz.qs.length} 题</span>
          <span>🔥x${qz.streak} · 对 ${qz.correct}</span>
        </div>
        <div style="font-size:18px;font-weight:800;padding:14px 0;text-align:center">${q.q}</div>
        <div class="opt-list">
          ${q.opts.map((o, i) => `<button class="opt" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}
        </div>
        <div id="qzFb" style="height:22px;text-align:center;font-size:13px;font-weight:700;margin-top:8px"></div>
      </div>`;
    body.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      if (qz.locked) return;
      qz.locked = true;
      const fb = document.getElementById('qzFb');
      const i = +b.dataset.i;
      if (i === q.ans) {
        qz.correct++; qz.streak++; qz.maxStreak = Math.max(qz.maxStreak, qz.streak);
        b.classList.add('right');
        fb.style.color = 'var(--green)'; fb.textContent = '✅ 答对了！';
      } else {
        qz.streak = 0;
        b.classList.add('wrong');
        body.querySelectorAll('.opt')[q.ans].classList.add('right');
        fb.style.color = 'var(--red)'; fb.textContent = '❌ 正确答案是 ' + String.fromCharCode(65 + q.ans);
      }
      setTimeout(() => { qz.qi++; qz.locked = false; drawQuiz(document.getElementById('toolBody')); }, 1000);
    }));
  }

  function renderQuizResult(body) {
    body.innerHTML = `
      <div class="card" style="text-align:center">
        <div style="font-size:38px">${qz.correct >= 8 ? '🏆' : '💪'}</div>
        <div style="font-size:20px;font-weight:800;margin:6px 0">答对 ${qz.correct} / ${qz.qs.length}</div>
        <div style="font-size:13px;color:var(--ink2)">最高连击 x${qz.maxStreak}</div>
        <div style="display:flex;gap:10px;margin-top:16px;justify-content:center">
          <button class="btn primary" id="qzAgain" style="min-height:46px">再来一局</button>
          <button class="btn" id="qzBack" style="min-height:46px">返回</button>
        </div>
      </div>`;
    body.querySelector('#qzAgain').addEventListener('click', () => { qz = null; drawQuiz(body); });
    body.querySelector('#qzBack').addEventListener('click', () => { qz = null; drawQuiz(body); });
  }

  /* ================= 古诗闯关（1-6 年级 · 通关游戏） ================= */
  let pm = { grade: 4, playing: null, test: null, locked: false };

  function drawPoems(body) {
    const tools = S.getTools();
    if (!tools.poems) { tools.poems = {}; S.setTools({ poems: tools.poems }); }
    if (pm.playing) { renderPoemPlay(body); return; }
    const grade = pm.grade;
    const poems = PoemBank.filter(p => p.g === grade);
    const passed = tools.poems || {};
    const doneCount = poems.filter(p => passed[p.t]).length;
    body.innerHTML = `
      <div class="card">
        <h3>📜 古诗闯关（人教版 1-6 年级 · 通关游戏）</h3>
        <div style="font-size:12.5px;color:var(--ink2);margin-bottom:10px">选年级 → 从第一首开始，会背了就点"开始小测"，答对过关解锁下一首。</div>
        <div class="keypad" style="grid-template-columns:repeat(3,1fr);max-width:420px">
          ${[1, 2, 3, 4, 5, 6].map(g => `<button class="kp ${g === grade ? 'kp-ok' : ''}" data-g="${g}">${g} 年级</button>`).join('')}
        </div>
        <div style="margin-top:12px">${grade} 年级：已通关 <b style="color:var(--green)">${doneCount}</b> / ${poems.length} 首</div>
        <div class="progress" style="margin:8px 0"><i style="width:${poems.length ? Math.round(doneCount / poems.length * 100) : 0}%"></i></div>
        <div id="pmList"></div>
        <div style="font-size:11px;color:var(--ink2);margin-top:8px">诗句以课本为准，个别字词如有出入告诉我修正。</div>
      </div>`;
    body.querySelectorAll('.kp[data-g]').forEach(b => b.addEventListener('click', () => {
      pm.grade = +b.dataset.g;
      drawPoems(body);
    }));
    const list = document.getElementById('pmList');
    list.innerHTML = poems.map(p => `
      <div class="poem-item" data-t="${p.t}">
        <div style="flex:1">
          <div style="font-weight:700;font-size:13.5px">${p.t} <span style="font-size:11px;color:var(--ink2)">${p.d} · ${p.a}</span></div>
          <div style="font-size:11.5px;color:var(--ink2)">${passed[p.t] ? '✅ 已通关' : '🔒'}</div>
        </div>
      </div>`).join('');
    const arr = poems;
    list.querySelectorAll('.poem-item').forEach((el, i) => {
      if (i === 0 || passed[arr[i - 1].t]) {
        el.querySelector('div > div:last-child').textContent = passed[arr[i].t] ? '✅ 已通关' : '▶ 开始闯关';
        el.style.cursor = 'pointer';
        el.addEventListener('click', () => { pm.playing = arr[i]; pm.test = null; drawPoems(body); });
      } else {
        el.style.opacity = 0.5;
      }
    });
  }

  function renderPoemPlay(body) {
    const p = pm.playing;
    const passed = S.getTools().poems || {};
    if (passed[p.t]) { pm.playing = null; pm.test = null; drawPoems(body); return; }
    if (!pm.test) {
      body.innerHTML = `
        <div class="card" style="text-align:center">
          <div style="font-size:12.5px;color:var(--ink2)">${p.d} · ${p.a} 《${p.t}》</div>
          <div class="poem-text">${p.lines.map(l => `<div>${l}</div>`).join('')}</div>
          <div style="font-size:12px;color:var(--ink2);margin:8px 0">先在心里背熟，然后点"开始小测"</div>
          <div style="display:flex;gap:10px;justify-content:center">
            <button class="btn primary" id="pmTest" style="min-height:48px">✍️ 我会背了，开始小测</button>
            <button class="btn" id="pmBack" style="min-height:48px">返回</button>
          </div>
        </div>`;
      body.querySelector('#pmTest').addEventListener('click', () => {
        const li = rnd(0, p.lines.length - 1);
        const line = p.lines[li];
        const chars = line.split('');
        const cands = chars.filter(ch => ch.trim());
        const bi = rnd(0, cands.length - 1);
        const blank = cands[bi];
        const others = [];
        for (const other of p.lines.join('').split('')) {
          if (other !== blank && other.trim() && !others.includes(other)) others.push(other);
        }
        while (others.length > 3) others.splice(rnd(0, others.length - 1), 1);
        const opts = shuffleArr([blank, ...others]);
        pm.test = { line, blank, opts };
        renderPoemPlay(body);
      });
      body.querySelector('#pmBack').addEventListener('click', () => { pm.playing = null; pm.test = null; drawPoems(body); });
      return;
    }
    const t = pm.test;
    body.innerHTML = `
      <div class="card">
        <div style="font-size:12.5px;color:var(--ink2)">${p.d} · ${p.a} 《${p.t}》 · 小测</div>
        <div class="quiz-q" style="font-size:22px">${t.line.replace(t.blank, '＿')}</div>
        <div class="opt-list">
          ${t.opts.map((o, i) => `<button class="opt" data-i="${i}">${String.fromCharCode(65 + i)}. ${o}</button>`).join('')}
        </div>
        <div id="pmFb" style="height:24px;text-align:center;font-size:13px;font-weight:700;margin-top:8px"></div>
      </div>`;
    body.querySelectorAll('.opt').forEach(b => b.addEventListener('click', () => {
      if (pm.locked) return;
      pm.locked = true;
      const fb = document.getElementById('pmFb');
      if (t.opts[+b.dataset.i] === t.blank) {
        const tools2 = S.getTools();
        tools2.poems[p.t] = true;
        S.setTools({ poems: tools2.poems });
        fb.style.color = 'var(--green)';
        fb.textContent = '🎉 通关！《' + p.t + '》背下来了';
        setTimeout(() => { pm.playing = null; pm.test = null; pm.locked = false; drawPoems(document.getElementById('toolBody')); }, 1200);
      } else {
        fb.style.color = 'var(--red)';
        fb.textContent = '❌ 应该是"' + t.blank + '"，回去再看一遍';
        setTimeout(() => { pm.test = null; pm.locked = false; renderPoemPlay(document.getElementById('toolBody')); }, 1200);
      }
    }));
  }

  /* ================= 计时器 / 秒表 ================= */
  let tm = { stopwatch: 0, swOn: false, cd: 0, cdOn: false };

  function drawTimer(body) {
    body.innerHTML = `
      <div class="grid-2">
        <div class="card">
          <h3>⏱️ 秒表</h3>
          <div class="timer-big" id="swText">00:00.0</div>
          <div style="display:flex;gap:10px">
            <button class="btn primary" id="swStart" style="flex:1">${tm.swOn ? '⏸ 暂停' : '▶ 开始'}</button>
            <button class="btn" id="swReset" style="flex:1">重置</button>
          </div>
        </div>
        <div class="card">
          <h3>⏳ 倒计时</h3>
          <div class="timer-big" id="cdText">${fmtTime(tm.cd)}</div>
          <div class="form-row" style="justify-content:center">
            ${[1, 3, 5, 10].map(m => `<button class="btn cd-set" data-m="${m}">${m} 分钟</button>`).join('')}
          </div>
          <div style="display:flex;gap:10px;margin-top:8px">
            <button class="btn primary" id="cdStart" style="flex:1">${tm.cdOn ? '⏸ 暂停' : '▶ 开始'}</button>
            <button class="btn" id="cdReset" style="flex:1">重置</button>
          </div>
        </div>
      </div>
      <div style="font-size:11px;color:var(--ink2);margin-top:10px">倒计时结束后会响铃提醒；适合番茄钟、跳绳计时、阅读计时。</div>`;
    body.querySelectorAll('.cd-set').forEach(b => b.addEventListener('click', () => {
      tm.cd = (+b.dataset.m) * 60;
      document.getElementById('cdText').textContent = fmtTime(tm.cd);
    }));
    body.querySelector('#swStart').addEventListener('click', () => {
      tm.swOn = !tm.swOn;
      const btn = document.getElementById('swStart');
      btn.textContent = tm.swOn ? '⏸ 暂停' : '▶ 开始';
      if (tm.swOn) {
        clearHandles();
        handles.interval = setInterval(() => {
          tm.stopwatch += 100;
          document.getElementById('swText').textContent = fmtSw(tm.stopwatch);
        }, 100);
      } else clearHandles();
    });
    body.querySelector('#swReset').addEventListener('click', () => {
      tm.stopwatch = 0; tm.swOn = false;
      clearHandles();
      document.getElementById('swText').textContent = '00:00.0';
      document.getElementById('swStart').textContent = '▶ 开始';
    });
    body.querySelector('#cdStart').addEventListener('click', () => {
      if (tm.cd <= 0) { toast('先选分钟数'); return; }
      tm.cdOn = !tm.cdOn;
      const btn = document.getElementById('cdStart');
      btn.textContent = tm.cdOn ? '⏸ 暂停' : '▶ 继续';
      if (tm.cdOn) {
        clearHandles();
        handles.interval = setInterval(() => {
          tm.cd--;
          if (tm.cd <= 0) {
            tm.cd = 0; tm.cdOn = false;
            clearHandles();
            document.getElementById('cdStart').textContent = '▶ 开始';
            beep();
            toast('⏰ 时间到！');
          }
          document.getElementById('cdText').textContent = fmtTime(tm.cd);
        }, 1000);
      } else clearHandles();
    });
    body.querySelector('#cdReset').addEventListener('click', () => {
      tm.cd = 0; tm.cdOn = false;
      clearHandles();
      document.getElementById('cdText').textContent = '00:00';
      document.getElementById('cdStart').textContent = '▶ 开始';
    });
  }

  function fmtSw(ms) {
    const m = Math.floor(ms / 60000);
    const s = Math.floor(ms % 60000 / 1000);
    const d = Math.floor(ms % 1000 / 100);
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0') + '.' + d;
  }

  function beep() {
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      const ctx = new Ctx();
      [0, 0.3, 0.6].forEach(t => {
        const o = ctx.createOscillator();
        o.frequency.value = 880;
        o.connect(ctx.destination);
        o.start(ctx.currentTime + t);
        o.stop(ctx.currentTime + t + 0.18);
      });
    } catch (e) { /* 无音频环境忽略 */ }
  }

  return { render, open, _internal: { makeQ, genQs, genHsQs, makeSudoku, solve24, shuffleN, draw24, eval24Expr, shuffleQuiz } };
})();

/* 顶层 const 不会挂到 window 上，这里显式暴露给 app.js 使用 */
if (typeof window !== 'undefined') window.Tools = Tools;
