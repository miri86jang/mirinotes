/* 미리노트 v3 — 화면·연습 (v2drill.js 뒤에 불러옴)
   흐름: 질문 듣기 → 20초에 시제·이야기 정하기 → 스크립트 없이 녹음 → 틀린 동사부터 고치기 → 재녹음 → 다음 날 한 번 더
   저장: store._v3 (진도·실수 문장, ☁️ 동기화됨) / IndexedDB "miri_v3" (녹음·피드백, 이 기기만) */
(function () {
  const D = window.V3D, S = V2.sail, E = S.E, $m = () => document.querySelector("#main"), $q = s => document.querySelector(s);
  const day = (t) => new Date(t || Date.now()).toLocaleDateString("sv-SE"), md = d => String(d || "").slice(5).replace("-", "/");
  const addDay = (d, n) => { const x = new Date(d + "T12:00:00"); x.setDate(x.getDate() + n); return day(x); };
  const gap = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
  const mmss = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  const bold = t => E(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"), plain = t => t.replace(/\*\*/g, "");
  const errs = p => (p && Array.isArray(p.errors) ? p.errors : []), cnt = (p, k) => errs(p).filter(x => S.erType(x) === k).length;
  const PREP = 20, GOOD = 60, LIMIT = 80, MAX = 120;

  /* ===== 진도 (동기화됨) ===== */
  const st = () => { const s = store._v3 || (store._v3 = {}); s.start = s.start || "2026-12-28"; s.per = s.per || 2; s.stage = s.stage || 0; ["core", "rec", "ten", "day", "hard", "memo", "lis"].forEach(k => { s[k] = s[k] || {}; }); s.err = s.err || []; s.say = s.say || []; return s; };
  const W = () => V2.v3w || null;   // 🎧 회사 모드 (listen.js)
  const isCore = x => { const v = st().core[x.k]; return v === undefined ? !!x.core : !!v; };
  const STAGE = { 1: ["1단계 · 동사", "내 이야기를 스크립트 없이 말하고, 틀린 동사만 고쳐요."], 2: ["2단계 · 낯선 질문", "처음 듣는 질문에 20초 안에 시제와 이야기를 정해요."], 3: ["3단계 · 실전", "일주일에 모의테스트 2번. 답변은 80초에서 끊어요."] };
  const autoStage = () => { const n = gap(st().start, day()); return n < 14 ? 1 : n < 28 ? 2 : 3; };
  const stage = () => st().stage || autoStage();
  const Q = id => { const it = D.ITEMS[id], c = CARDS[id]; return it && (it.q || (c && c.q)) ? Object.assign({}, it, { q: it.q || c.q, name: it.name || (c && String(c.tag || "").replace(/^.*?—\s*/, "").replace(/^(콤보\s*\d|Q\d+)\s*·\s*/, "")) || "" }) : null; };
  const kind = it => it.kind === "story" ? "내 이야기" : it.kind === "new" ? "낯선 질문" : "기존 주제";

  function orderOf(sg) {   // 단계별 새 문제 순서
    if (sg === 1) {
      const ss = D.STORY.filter(isCore), a = []; for (let i = 0; i < 4; i++) ss.forEach(s => { if (s.qs[i]) a.push(`v3-s-${s.k}-${i + 1}`); });
      const b = D.BASE.map(x => x.k), out = []; for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); } return out;
    }
    const g = { c: [], p: [], n: [] }; D.NEW.forEach(x => { if (x[1] === "cmp") g.c.push(["v3-" + x[0], "v3-" + x[4]]); else if (x[1] === "past") g.p.push("v3-" + x[0]); else if (x[1] === "now") g.n.push("v3-" + x[0]); });
    const out = []; for (let i = 0; i < 14; i++) { if (g.p[i]) out.push(g.p[i]); if (g.n[i]) out.push(g.n[i]); if (g.c[i]) out.push(...g.c[i]); } return out;
  }
  const nextNew = (n, skip) => { const s = st(), sg = stage(), seen = id => s.rec[id] || skip.includes(id); let l = orderOf(sg).filter(id => !seen(id) && Q(id)); if (l.length < n) l = l.concat(orderOf(sg === 1 ? 2 : 1).filter(id => !seen(id) && Q(id))); return l.slice(0, n); };
  function plan() {
    const s = st(), d = day(), sg = stage(), old = s.day[d], per = sg === 3 ? 1 : s.per;
    if (old && old.sg === sg && old.per === per) return old;
    const keep = old ? old.nw.filter(id => s.rec[id] && s.rec[id].last === d) : [];
    const redo = Object.keys(s.rec).filter(id => Q(id) && !s.rec[id].ok && (s.rec[id].last < d || (old && old.redo.includes(id)))).sort((a, b) => s.rec[a].last < s.rec[b].last ? 1 : -1).slice(0, 2);
    const p = { sg, per, redo, nw: keep.concat(nextNew(Math.max(0, per - keep.length), keep.concat(redo))) };
    s.day[d] = p; Object.keys(s.day).sort().slice(0, -45).forEach(k => delete s.day[k]); save(); return p;
  }
  const todayRec = id => { const r = st().rec[id]; return r && r.h.find(x => x.d === day()); };
  function mark(id, x) {   // 오늘 기록 고치기 → 완료 = 서로 다른 날 2번 이상 + 마지막 시제 실수 1개 이하
    const s = st(), d = day(), r = s.rec[id] || (s.rec[id] = { h: [] }); let h = r.h.find(y => y.d === d); if (!h) r.h.push(h = { d, k: 0 });
    Object.assign(h, x); r.last = d; r.h = r.h.slice(-6); r.ok = r.h.length >= 2 && h.fin && (h.t === undefined || h.t <= 1) ? 1 : 0; save(); return r;
  }

  /* ===== 녹음 보관 (이 기기) ===== */
  const DB = { db: null,
    open() { if (this.db) return Promise.resolve(this.db); return new Promise((ok, no) => { const r = indexedDB.open("miri_v3", 1); r.onupgradeneeded = () => { r.result.createObjectStore("sess"); r.result.createObjectStore("aud"); }; r.onsuccess = () => ok(this.db = r.result); r.onerror = () => no(r.error); }); },
    async run(o, mode, f) { const db = await this.open(); return new Promise((ok, no) => { const t = db.transaction(o, mode), q = f(t.objectStore(o)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error || new Error("저장하지 못했어요")); }); },
    get(o, k) { return this.run(o, "readonly", x => x.get(k)); }, put(o, k, v) { return this.run(o, "readwrite", x => x.put(v, k)); }, keys(o) { return this.run(o, "readonly", x => x.getAllKeys()); }, del(o, k) { return this.run(o, "readwrite", x => x.delete(k)); } };
  (async () => { try { const old = addDay(day(), -30); for (const k of await DB.keys("aud")) if (String(k).split("|")[1] < old) await DB.del("aud", k); } catch (e) {} })();   // 30일 지난 녹음은 지움 (피드백은 남김)

  /* ===== 화면 틀 ===== */
  const TABS = [["home", "오늘"], ["story", "이야기"], ["new", "낯선 질문"], ["tense", "시제"], ["mock", "모의테스트"], ["log", "기록"]];
  let VIEW = "home", P = null, TM = 0;   // P = 연습 중인 문항
  const _rail = window.renderRail;
  window.renderRail = renderRail = function (n) {
    _rail.apply(this, arguments); const el = $q("#rail"), mk = el.querySelector(".v2mkc") && el.querySelector(".v2sets"), row = mk ? mk.outerHTML : "";
    const on = mk ? "mock" : VIEW;
    el.innerHTML = `<div class="v2r v3tabs">${TABS.map(([k, t]) => `<button type="button" class="day v3tab${k === on ? " on" : ""}" data-v3="tab" data-k="${k}">${t}</button>`).join("")}</div>${row}`;
    requestAnimationFrame(() => el.querySelectorAll(".v2r").forEach(r => { const o = r.querySelector(".day.on"); if (o) r.scrollLeft += o.getBoundingClientRect().left - r.getBoundingClientRect().left - (r.clientWidth - o.offsetWidth) / 2; }));
  };
  function leave() { QP.stop(); clearInterval(TM); TM = 0; const R = P && P.rec; if (R) { R.off = 1; clearInterval(R.tick); try { R.mr.state !== "inactive" && R.mr.stop(); } catch (e) {} R.stream.getTracks().forEach(t => t.stop()); if (R.ac) R.ac.close().catch(() => {}); } if (P && (R || P.mic)) V3MIC.off(); if (P) P.urls.forEach(u => URL.revokeObjectURL(u)); P = null; }
  const _mc = mockCleanup; window.mockCleanup = mockCleanup = function () { leave(); return _mc.apply(this, arguments); };
  V2.step = () => null;   // 좌우 스와이프로 v2 세트가 열리지 않게
  { const _sy = SYNC.sync; SYNC.sync = function (r) { return _sy.call(this, r && !P && !FS && !(W() && W().busy()) && !(typeof M !== "undefined" && M)); }; }   // 연습·모의테스트 중에는 동기화가 화면을 새로고침하지 않게
  function page(view, html, title) {
    if (FS) fsClose(); if (W()) W().close();
    try { hideReader(); TTSX.stopAll(); stopTest(true); } catch (e) {} mockCleanup(); VIEW = view; document.documentElement.classList.add("v2fbday"); renderRail("v3");
    $m().innerHTML = `<section class="v3 mock">${html}</section>`; document.title = `${title || "오늘"} · Miri Notes 3`; window.scrollTo(0, 0);
  }
  const say = (t, el) => { try { if (TTSX.state !== "idle") TTSX.stopAll(); TTSX.start("m", null, "once", t, el || null); } catch (e) {} };

  /* ===== 오늘 ===== */
  const mocks = () => (Array.isArray(store._v2err) ? store._v2err : []).filter(h => !/^fb:/.test(h.rid));
  const perQ = h => (h.t.tense || 0) / (h.n || 1), pass = h => h.n >= 14 && perQ(h) <= 1;
  const monday = () => { const x = new Date(), k = (x.getDay() + 6) % 7; return addDay(day(), -k); };
  const itemRow = id => { const it = Q(id), h = todayRec(id), n = st().rec[id]; if (!it) return "";
    const s = h && h.fin ? "ok" : h ? "ing" : "", ty = D.TYPE[it.type];
    return `<button type="button" class="v3i ${s}" data-v3="go" data-id="${id}"><span class="v3dot">${s === "ok" ? "✓" : s === "ing" ? "…" : ""}</span><span><b>${E(it.name)}</b><small>${kind(it)} · ${ty.name}${h && h.t !== undefined ? ` · 시제 실수 ${h.t}개` : n && !h ? ` · ${md(n.last)}에 연습함` : ""}</small></span></button>`; };
  function home() {
    if (W() && W().on()) return W().work();
    const s = st(), p = plan(), sg = stage(), d = day(), n = gap(s.start, d), tq = tenseQueue().length, td = (s.tday && s.tday.d === d && s.tday.n) || 0;
    const memos = Object.keys(s.memo).filter(id => Q(id) && (!s.rec[id] || s.rec[id].last === d) && !p.redo.concat(p.nw).includes(id)).sort((a, b) => s.memo[a].d < s.memo[b].d ? 1 : -1).slice(0, 2), wk = mocks().filter(h => h.d >= monday()).length, all = p.redo.concat(p.nw), fin = all.filter(id => (todayRec(id) || {}).fin).length;
    page("home", `${W() ? W().bar() : ""}<div class="v3st"><p class="v3k">${n < 0 ? `${md(s.start)}에 시작해요 · 지금은 미리 해 보기` : `${n + 1}일째`}</p><h2>${STAGE[sg][0]}</h2><p>${STAGE[sg][1]}</p>
      <ol class="v3bar">${[1, 2, 3].map(k => `<li class="${k === sg ? "on" : k < sg ? "past" : ""}">${["동사", "낯선 질문", "실전"][k - 1]}<small>${md(addDay(s.start, (k - 1) * 14))}~</small></li>`).join("")}</ol></div>
      <div class="card"><h3>오늘 할 일 <small>${fin} / ${all.length}</small></h3>
        <button type="button" class="v3i ${td >= 8 || !tq ? "ok" : ""}" data-v3="tab" data-k="tense"><span class="v3dot">${td >= 8 || !tq ? "✓" : ""}</span><span><b>시제 문장 8개</b><small>몸풀기 · 오늘 ${td}개</small></span></button>
        ${p.redo.length ? `<h4>전에 한 문제 다시</h4>${p.redo.map(itemRow).join("")}` : ""}
        <h4>새 문제</h4>${p.nw.map(itemRow).join("") || `<p class="note">남은 새 문제가 없어요.</p>`}
        ${memos.length ? `<h4>회사에서 순서를 적은 질문</h4>${memos.map(itemRow).join("")}` : ""}
        ${sg === 3 ? `<h4>이번 주 모의테스트</h4><button type="button" class="v3i ${wk >= 2 ? "ok" : ""}" data-v3="tab" data-k="mock"><span class="v3dot">${wk >= 2 ? "✓" : wk}</span><span><b>모의테스트 2번</b><small>이번 주 ${wk}번 채점함</small></span></button>` : ""}
        <div class="acts"><button type="button" class="b" data-v3="more">＋ 한 문제 더</button></div></div>
      <details class="card v3how" data-how${(() => { try { return localStorage.getItem("v3how") === "0" ? "" : " open"; } catch (e) { return " open"; } })()}><summary>하는 순서</summary>
        <h4>시제 문장 8개 <small>녹음 안 해도 돼요</small></h4><p>먼저 소리 내어 말하고, 그다음 정답을 봐요.</p>
        <h4>새 문제 하나</h4><ol><li>질문 듣고 시제 고르기</li><li>스크립트 없이 녹음하고 채점</li><li>고친 문장(최대 3개)을 5번씩 소리 내어 말하기</li><li>고친 문장을 <b>보지 않고</b> 처음부터 다시 녹음하고 채점</li><li>실수가 남으면 한 번만 더, 그리고 '오늘은 끝내기'</li></ol>
        <h4>전에 한 문제 다시</h4><p>새 문제만큼 중요해요. 하루 지나고도 맞아야 진짜 고쳐진 거예요.</p>
        <h4>시간이 없는 날</h4><p>전에 한 문제 다시 → 새 문제 1개. 시제 문장은 건너뛰어도 돼요.</p></details>
      <details class="card v3set"><summary>계획 바꾸기</summary>
        <label>시작하는 날 <input type="date" data-v3in="start" value="${E(s.start)}"></label>
        <label>하루 새 문제 <select data-v3in="per">${[1, 2, 3].map(k => `<option value="${k}"${k === s.per ? " selected" : ""}>${k}개</option>`).join("")}</select></label>
        <label>단계 <select data-v3in="stage"><option value="0">날짜대로 (${autoStage()}단계)</option>${[1, 2, 3].map(k => `<option value="${k}"${s.stage === k ? " selected" : ""}>${STAGE[k][0]}</option>`).join("")}</select></label>
        <p class="note">하루 문제 수를 바꾸면 오늘 문제도 바로 다시 짜요. 이미 한 문제는 남아요.</p></details>`, "오늘");
  }

  /* ===== 연습 ===== */
  async function practice(id, from) {
    const it = Q(id); if (!it) return; const ty = D.TYPE[it.type];
    page(from || VIEW, "", it.name); const me = P = { id, it, ty, from: from || "home", urls: [], tries: [], show: false, left: PREP, base: null };
    const ss = D.STORY.filter(isCore), sc = it.script && CARDS[it.script];
    $q("#main .v3").innerHTML = `<div class="card v3p"><div class="v3top"><button type="button" class="b sm" data-v3="back">← 목록</button><span>${kind(it)} · ${E(it.name)}</span></div>
      <p class="q blur" id="v3q">${E(it.q)}</p>
      <div class="acts"><button type="button" class="b sm" data-v3="q">🔊 질문 듣기</button><button type="button" class="b sm" data-v3="show">🙈 글자 숨김</button>${qvNo(id) ? `<button type="button" class="b sm" data-v3="qv1">✨ Gemini 음성 만들기</button>` : ""}</div><p class="v3warn" data-qm hidden></p>
      <div class="v3prep"><div class="v3cd" data-cd><b>${PREP}</b><small>초 준비</small></div><div><p class="v3ask">이 질문의 시제는?</p><div class="v3ch">${[["now", "현재"], ["past", "과거"], ["mix", "과거 → 현재"]].map(([k, t]) => `<button type="button" data-v3="tense" data-k="${k}">${t}</button>`).join("")}</div><p class="v3fb" data-tfb hidden></p></div></div>
      ${it.kind === "new" && it.type === "past" ? `<p class="v3ask">어떤 이야기를 쓸까?</p><div class="v3ch wrap">${ss.map(s => `<button type="button" data-v3="pick" data-k="${s.k}">${s.icon} ${E(s.name)}</button>`).join("")}</div><div data-pick></div>` : ""}
      ${it.kind === "story" ? beatsHTML(D.STORY.find(s => s.k === it.story), it) : `<details class="v3fr"${stage() === 1 ? " open" : ""}><summary>말하는 순서</summary><ol>${ty.frame.map(([a, b]) => `<li>${a}${b ? `<small>${E(b)}</small>` : ""}</li>`).join("")}</ol></details>`}${memoHTML(id)}</div>
      <div class="card v3p"><div class="v3clk" data-clk><b data-time>0:00</b><span data-tmsg>목표 1:00~1:20</span></div><div class="v3tb"><i data-fill></i><em></em></div>
        <div class="v2fb-meter" data-meter hidden><i></i></div><p class="v3warn" data-warn hidden></p><div data-res></div>
        ${sc && sc.text ? `<details class="v2dr-sc" data-sc id="${E(it.script)}" data-id="${E(it.script)}" hidden><summary>📄 원래 스크립트 보기</summary><button type="button" class="b sm" data-v3="sc">🔊 스크립트 듣기</button><div class="script" data-script>${scriptBody(sc)}</div></details>` : ""}</div><div class="v3rec" data-acts></div>`;
    paint(); askQ();   // 아이폰은 누른 순간에 바로 재생해야 소리가 나서, 저장 기록 읽기보다 먼저
    const slow = p => Promise.race([p, new Promise((_, no) => setTimeout(() => no(new Error("저장소 응답 없음")), 3000))]);
    try { const s = await slow(DB.get("sess", id + "|" + day())); if (s && !me.tries.length && !me.rec) me.tries = s.tries; const h = (st().rec[id] || { h: [] }).h.filter(x => x.d < day()).pop(); if (h) { const o = await slow(DB.get("sess", id + "|" + h.d)); if (o) me.base = o.tries.filter(t => t.p).pop() || null; } } catch (e) { console.warn(e); }
    if (P === me && me.tries.length && !me.rec) paint();
  }
  /* 질문 재생: Gemini 질문 음성 → 미리 만든 음성 파일(v3/q) → 그래도 없으면 기기 음성. 소리가 막히면 질문 글자를 보여 줌
     (v3.2.2) 아이폰 기기 음성은 마이크를 한 번 쓴 뒤 멈추는 일이 있어서, 음성이 없던 질문은 파일로 만들어 둠. 질문 글을 고치면 번호표(h)가 안 맞아 파일을 안 씀 */
  const _qsrc = QV.src;
  QV.src = function (id) { const u = _qsrc.call(QV, id); if (u) return u; const h = (window.V3QA || {})[id]; return h && CARDS[id] && h === QV.sig(id) ? `v3/q/${id}.mp3` : null; };
  const QP = { a: new Audio(), on: 0, tk: 0, wd: 0,
    stop() { this.tk++; this.on = 0; clearInterval(this.wd); try { this.a.pause(); } catch (e) {} if (synth) synth.cancel(); qmsg(); },
    play(id, text) {
      try { if (TTSX.state !== "idle") TTSX.stopAll(); } catch (e) {} this.stop(); const T = this, k = T.tk, a = T.a; T.on = 1; T.heard = 0; qmsg();
      const end = () => { if (T.tk === k) { clearInterval(T.wd); T.on = 0; qmsg(); } }, bad = w => { if (T.tk === k) { T.tk++; clearInterval(T.wd); T.on = 0; try { a.pause(); } catch (e) {} T.a = new Audio(); qmsg(`소리가 안 나와서 질문을 글자로 보여 드려요. '질문 듣기'를 누르면 다시 시도해요. (${w || "막힘"})`); const x = $q('[data-v3="show"]'); if (P && !P.show && x) x.click(); } };
      const dev = () => { if (T.tk !== k) return; if (!synth) return bad("음성 없음"); const u = T.u = new SpeechSynthesisUtterance(text); u.lang = "en-US"; u.rate = TS.rate || 1; if (TS.voice) { u.voice = TS.voice; u.lang = TS.voice.lang; }
        u.onstart = () => { T.heard = 1; }; u.onend = end; u.onerror = e => { if (e.error !== "canceled" && e.error !== "interrupted") bad("기기 음성 " + e.error); };
        setTimeout(() => { if (T.tk === k) { synth.resume(); synth.speak(u); } }, 60); setTimeout(() => { if (T.tk === k && T.on && !T.heard) { synth.cancel(); bad("기기 음성 무응답"); } }, 3500); };
      let src = null; try { src = QV.src(id); } catch (e) {} if (!src) return dev();
      a.onended = end; a.onerror = () => { a.onerror = null; dev(); }; a.src = src; a.playbackRate = TS.rate || 1;
      let pos = -1, same = 0; T.wd = setInterval(() => { if (T.tk !== k) return; if (a.ended) return end(); if (a.currentTime !== pos) { pos = a.currentTime; same = 0; } else if (++same >= (a.readyState < 2 ? 16 : 8)) bad(a.readyState < 2 ? "파일 못 받음" : "재생 멈춤"); }, 500);   // (v3.2.1) 4초(아직 받는 중이면 8초) 동안 재생이 안 움직이면 멈춘 것 → 알리고 20초 준비는 그대로 시작
      const p = a.play(); if (p && p.catch) p.catch(e => { if (T.tk === k && e.name !== "AbortError" && a.onerror) bad(e.name); });
    } };
  function qmsg(t) { const m = $q("[data-qm]"), b = $q('[data-v3="q"]'); if (m) { m.hidden = !t; m.textContent = t || ""; } if (b) b.textContent = QP.on ? "🔊 듣는 중…" : "🔊 질문 듣기"; }
  const memoHTML = id => { const m = st().memo[id], a = (m && m.a) || []; return a.some(Boolean) ? `<details class="v3fr"><summary>📝 회사에서 적은 순서 · 막힐 때만 보기</summary><ol>${a.filter(Boolean).map(x => `<li>${E(x)}</li>`).join("")}</ol></details>` : ""; };
  const beatsHTML = (s, it) => `<details class="v3fr"><summary>${s.icon} 순서가 기억 안 날 때만 보기</summary><p class="v3first">첫 문장 <b>${E((it && it.first) || s.first)}</b></p><ol>${s.beats.map(([a, b]) => `<li>${E(a)}<small>${E(b)}</small></li>`).join("")}</ol><p class="v3first">끝 문장 <b>${E(s.last)}</b></p></details>`;
  function askQ() {   // 질문 → 끝나면 20초
    const me = P; if (!me || me.rec) return; clearInterval(TM); me.left = PREP; cd();
    QP.play(me.id, me.it.q);
    const t0 = Date.now(); let seen = 0, run = 0;
    TM = setInterval(() => { if (P !== me || me.rec) { clearInterval(TM); return; } const on = QP.on; if (on) { seen = 1; return; }
      if (!run) { if (seen || Date.now() - t0 > 2500) run = Date.now(); return; }
      me.left = Math.max(0, PREP - Math.floor((Date.now() - run) / 1000)); cd(); if (!me.left) clearInterval(TM); }, 250);
  }
  function cd() { const el = $q("[data-cd]"); if (!el || !P) return; el.firstElementChild.textContent = P.left || "시작"; el.lastElementChild.textContent = P.left ? "초 준비" : "이제 말하기"; el.classList.toggle("go", !P.left); }
  const url = b => { const u = URL.createObjectURL(b); P.urls.push(u); return u; };
  const cur = () => P.tries[P.tries.length - 1];
  const keep = me => DB.put("sess", me.id + "|" + me.d, { tries: me.tries });

  const blobOf = async (me, n) => { if (me.blobs && me.blobs[n]) return me.blobs[n]; const b = await DB.get("aud", `${me.id}|${me.d || day()}|${n}`); return b ? new Blob([b.buf], { type: b.type }) : null; };
  async function paint() {
    const me = P, A = $q("[data-acts]"), R = $q("[data-res]"); if (!me || !A) return; const t = cur(), n = me.tries.length, h = todayRec(me.id);
    A.innerHTML = me.rec ? `<button type="button" class="b test rec" data-v3="stop">■ 다 말했어요</button>` : me.mic ? `<button type="button" class="b" disabled>🎙 마이크 켜는 중…</button>` : me.busy ? `<button type="button" class="b" disabled>⏳ 채점하는 중…</button>`
      : `<button type="button" class="b${t && !t.p ? "" : " test"}" data-v3="rec">${n ? "🔄 다시 녹음" : "● 녹음 시작"}</button>${t && !t.p ? `<button type="button" class="b test" data-v3="grade">🤖 채점</button>` : ""}`;
    const sc = $q("[data-sc]"); if (sc) sc.hidden = !n || !!me.rec;   // 스크립트는 한 번 말한 뒤에만
    if (me.rec || !t) { R.innerHTML = ""; return; }
    $q("[data-time]").textContent = mmss(t.sec); $q("[data-tmsg]").textContent = "목표 1:00~1:20"; $q("[data-clk]").className = "v3clk";
    R.innerHTML = `<h4>${n}번째 녹음 <small>${mmss(t.sec)}${t.sec < 45 ? " · 짧아요. 자세한 것 하나 더" : t.sec > LIMIT + 5 ? " · 길어요. 80초 안에" : ""}</small></h4><audio controls preload="metadata" data-au></audio>
      ${me.err ? `<p class="v3warn">채점하지 못했어요. ${E(me.err)}</p>` : ""}${t.p ? resHTML(me, t) : `<p class="note">채점하면 틀린 동사와 고칠 문장 3개가 나와요. Gemini 키가 없으면 들어 보고 동사만 직접 확인하세요.</p>`}
      <div class="acts v3end"><button type="button" class="b${h && h.fin ? " done" : ""}" data-v3="fin">${h && h.fin ? "✓ 오늘은 끝" : "오늘은 끝내기"}</button></div>`;
    const b = await blobOf(me, n).catch(() => null), el = $q("[data-au]"); if (P === me && el && b) el.src = url(b);
  }
  function resHTML(me, t) {
    const base = me.tries.slice(0, -1).filter(x => x.p).pop() || me.base, ten = cnt(t.p, "tense"), sv = cnt(t.p, "sv");
    const cmp = k => { if (!base) return ""; const d = cnt(t.p, k) - cnt(base.p, k); return !d ? `<i>그대로</i>` : d < 0 ? `<i class="down">▼ ${-d}</i>` : `<i class="up">▲ ${d}</i>`; };
    const sy = (t.say || []).slice(0, 3), re = t.re || [], ok = re.filter(x => x.status === "fixed").length, ag = re.filter(x => x.status === "again");
    return `<div class="v3sum ${ten + sv ? "bad" : "good"}"><b>${ten + sv ? `동사 실수 ${ten + sv}개` : "동사 실수 없음"}</b><span>${ten + sv ? `시제 ${ten} · 수일치 ${sv}` : "이 시제 그대로 가면 돼요"}</span></div>
      ${re.length ? `<p class="v3re">지난번 실수 ${re.length}개 중 <b>${ok}개 고침</b>${ag.length ? ` · 또 나온 것: ${ag.map(x => E(x.said || "")).filter(Boolean).join(", ")}` : ""}</p>` : ""}
      ${sy.length ? `<h4>이 문장만 5번씩 말하기</h4><ul class="v3say">${sy.map((x, i) => `<li><p>${E(x.en || "")}</p><small>${E(x.ko || "")}${x.why ? " · " + E(x.why) : ""}</small><div><button type="button" class="b sm" data-v3="say" data-i="${i}">🔊</button><button type="button" class="v3five" data-v3="five" data-i="${i}" aria-label="말한 횟수">${[1, 2, 3, 4, 5].map(k => `<i class="${(x.c || 0) >= k ? "on" : ""}"></i>`).join("")}<span>${x.c || 0} / 5</span></button></div></li>`).join("")}</ul><p class="note">다 말했으면 아래 '다시 녹음'으로 한 번 더 답해 보세요.</p>` : ""}
      <div class="v2sail v3five5"><div class="v2sail-g">${S.ERT.map(([k, nm]) => `<div><b>${cnt(t.p, k)}</b><span>${nm}</span>${cmp(k)}</div>`).join("")}</div></div>
      <details><summary>틀린 곳 모두 보기</summary><p class="note">${E(t.p.note || "")}</p><div class="v2dr-fb">${S.sailQ(t.p).replace(/^<br>/, "")}</div>${t.p.transcript ? `<p class="note mktr">${E(t.p.transcript)}</p>` : ""}</details>`;
  }

  /* (v3.2.1) 녹음할 때마다 마이크를 새로 켜고, 끝나면 완전히 끔. 응답이 없으면 기다리지 않고 알려 줌 */
  const wait = (p, ms, m) => { let t; return Promise.race([p, new Promise((_, no) => { t = setTimeout(() => no(new Error(m)), ms); })]).finally(() => clearTimeout(t)); };
  let micOK = false;
  const warn = t => { const w = $q("[data-warn]"); if (w) { w.hidden = !t; w.textContent = t || ""; } };
  async function recStart() {
    const me = P; if (!me || me.rec || me.busy || me.mic) return; clearInterval(TM);
    if (!navigator.mediaDevices || !window.MediaRecorder) { alert("이 브라우저는 녹음을 지원하지 않아요."); return; }
    QP.stop(); try { TTSX.stopAll(); } catch (e) {} document.querySelectorAll(".v3 audio").forEach(a => a.pause());
    V3MIC.off(); me.mic = 1; paint(); warn("");
    let stream, late = 0; const ask = V3MIC.get({ audio: { echoCancellation: true, noiseSuppression: true } }); ask.then(x => { if (late) x.getTracks().forEach(t => t.stop()); }, () => {});
    try { stream = await wait(ask, micOK ? 6000 : 30000, "slow"); micOK = true; }
    catch (e) { late = 1; me.mic = 0; if (P !== me) return; paint(); warn(e.message === "slow" ? "마이크가 응답하지 않아요. '녹음'을 한 번 더 눌러 주세요. 그래도 안 되면 앱을 완전히 닫았다가 다시 여세요." : e.name === "NotAllowedError" ? "마이크 권한이 필요해요. 브라우저 설정에서 마이크를 허용한 뒤 다시 눌러 주세요." : `마이크를 켜지 못했어요. 한 번 더 눌러 주세요. (${e.name || e.message})`); return; }
    me.mic = 0; if (P !== me || me.rec) { stream.getTracks().forEach(t => t.stop()); return; }
    let mime = pickMime(), mr, R;
    try { mr = mime ? new V3MIC.MR(stream, { mimeType: mime }) : new V3MIC.MR(stream); mr.start(1000); } catch (e) { V3MIC.off(); paint(); warn(`녹음을 시작하지 못했어요. 한 번 더 눌러 주세요. (${e.name || e.message})`); return; }
    R = me.rec = { mr, stream, ch: [], t0: Date.now(), heard: 0 };
    me.err = ""; me.d = day(); mr.ondataavailable = e => { if (e.data && e.data.size) R.ch.push(e.data); };
    stream.getAudioTracks().forEach(t => { t.onended = () => { if (P === me && me.rec === R && !R.sec) { R.cut = 1; recStop(); } }; });   // 전화 등으로 마이크가 끊기면 거기까지 저장
    try { const AC = window.AudioContext || window.webkitAudioContext; R.ac = new AC(); R.an = R.ac.createAnalyser(); R.an.fftSize = 2048; R.ac.createMediaStreamSource(stream).connect(R.an); if (R.ac.state === "suspended") R.ac.resume(); R.buf = new Float32Array(2048); } catch (e) { R.an = null; }
    mr.onstop = R.fin = () => {
      if (R.end) return; R.end = 1; clearTimeout(R.wd);
      clearInterval(R.tick); stream.getTracks().forEach(t => t.stop()); if (R.ac) R.ac.close().catch(() => {}); if (R.off || P !== me) return; V3MIC.off(); me.rec = null;
      ["[data-meter]", "[data-warn]"].forEach(x => { const el = $q(x); if (el) el.hidden = true; });
      const blob = new Blob(R.ch, { type: (mr.mimeType || mime || "audio/webm").split(";")[0] }); if (!blob.size) { paint(); warn("소리가 녹음되지 않았어요. 한 번 더 눌러 주세요."); return; }
      me.tries.push({ at: Date.now(), sec: R.sec, p: null });
      const no = me.tries.length; (me.blobs = me.blobs || {})[no] = blob;
      blob.arrayBuffer().then(buf => DB.put("aud", `${me.id}|${me.d}|${no}`, { buf, type: blob.type })).then(() => keep(me)).catch(e => console.warn("녹음 저장 실패", e));
      mark(me.id, { k: me.tries.length, sec: Math.round(R.sec) }); if (P === me) { paint(); if (R.cut) warn("마이크가 중간에 끊겨서 거기까지만 저장했어요."); }
    };
    document.querySelectorAll(".v3fr").forEach(f => { f.open = false; }); paint(); $q("[data-clk]").scrollIntoView({ block: "center", behavior: "smooth" });
    R.tick = setInterval(() => { if (P !== me) return; const s = (Date.now() - R.t0) / 1000, c = $q("[data-clk]"), w = $q("[data-warn]"), m = $q("[data-meter]");
      $q("[data-time]").textContent = mmss(s); $q("[data-fill]").style.width = Math.min(100, s / MAX * 100) + "%"; c.className = "v3clk " + (s >= LIMIT ? "over" : s >= GOOD ? "ok" : "on");
      $q("[data-tmsg]").textContent = s >= LIMIT ? "80초 넘었어요. 마무리 문장으로 끝내기" : s >= GOOD ? "좋아요. 이제 느낀 점 한 문장" : "녹음 중 · 목표 1:00~1:20";
      if (R.an) { m.hidden = false; R.an.getFloatTimeDomainData(R.buf); let q = 0, pk = 0; for (const v of R.buf) { q += v * v; pk = Math.max(pk, Math.abs(v)); } m.firstElementChild.style.width = Math.min(100, Math.sqrt(q / R.buf.length) * 600) + "%"; if (pk > 0.01) R.heard = 1; w.hidden = R.heard || s < 8; w.textContent = "마이크 소리가 안 들어와요. 마이크 설정을 확인해 주세요."; }
      if (s >= MAX) recStop(); }, 250);
  }
  function recStop() { const R = P && P.rec; if (!R || R.sec) return; R.sec = Math.min(MAX, (Date.now() - R.t0) / 1000); R.wd = setTimeout(R.fin, 2500); try { R.mr.stop(); } catch (e) { R.fin(); } }   // 2.5초 안에 끝났다는 신호가 없으면 받은 데까지로 마무리

  /* 채점: 모의테스트와 같은 기준(v1 + SAIL 5종) + 지난 실수 확인 + 따라 말할 문장 3개 */
  function prompt1(me, prev) {
    const e0 = prev ? errs(prev.p) : [];
    return mockPrompt([{ label: me.ty.name, card: { q: me.it.q }, blob: 1 }]) + `

IMPORTANT — THIS IS ONE PRACTICE ANSWER, NOT A WHOLE TEST:
- There is only ONE question and ONE answer, spoken WITHOUT a script. per_q has exactly one item with "no": 1. "level" = the level this one answer shows.
- The expected base tense for this question type is: ${me.ty.tn}. The learner's first priority is verbs (tense, then 3rd-person -s). Be especially careful to catch every wrong verb form, and do not invent errors.
- Add a top-level key "say": the 1 to 3 sentences the learner should repeat aloud, tense errors first, then subject-verb agreement, then other errors. Each one: {"en": "the learner's own sentence, corrected. Keep the learner's words. Short and easy, one idea", "ko": "Korean meaning", "why": "very short Korean reason"}. If there are no errors, "say" is [].
${e0.length ? `- Count the errors of THIS recording first. Then add a top-level key "recheck": one item for EVERY earlier mistake below: {"i": number, "status": "fixed | again | avoided", "said": "exact words this time, or empty"}. "fixed" = the same kind of phrase is correct now, "again" = the same mistake is still there, "avoided" = it did not come up.

EARLIER MISTAKES:
${e0.map((x, i) => `${i + 1}. [${S.erType(x)}] said "${x.said || ""}" → correct "${x.fix || ""}"`).join("\n")}` : ""}`;
  }
  function addSay(l, d) { const s = st(); let n = 0; (l || []).forEach(x => { if (x && x.en && x.ko && !s.say.some(y => y.en === x.en)) { s.say.push({ en: String(x.en), ko: String(x.ko), w: String(x.why || ""), d: d || day() }); n++; } }); s.say = s.say.slice(-30); return n; }   // (v3.4.0) 채점에서 나온 '고친 문장' → 🎧 한글 → 영어
  async function oldSay() { let n = 0; try { for (const k of (await DB.keys("sess")).sort((a, b) => String(a).split("|")[1] < String(b).split("|")[1] ? -1 : 1)) { const o = await DB.get("sess", k); ((o && o.tries) || []).forEach(t => { n += addSay(t.say, String(k).split("|")[1]); }); } } catch (e) {} if (n) save(); return n; }   // 이 기기에 남은 예전 채점에서도 한 번 모음
  async function grade() {
    const me = P, t = me && cur(); if (!t || me.busy || me.rec) return;
    if (!AI.keys().length) { alert("채점은 Gemini API 키가 필요해요. 🔑 버튼에서 키를 넣어 주세요."); try { openKeyBox(); } catch (e) {} return; }
    me.err = ""; me.busy = 1; me.d = me.d || day(); const n = me.tries.length, prev = me.tries.slice(0, -1).filter(x => x.p).pop() || me.base; paint();
    try {
      const a = await blobOf(me, n); if (!a) throw new Error("저장된 녹음을 찾지 못했어요.");
      const wav = await wait(toWav16k(a), 20000, "녹음 파일을 읽지 못했어요. 다시 녹음해 주세요."), mp3 = await wait(mockMp3(new Int16Array(await wav.arrayBuffer(), 44), 32), 60000, "녹음을 변환하지 못했어요. 채점을 다시 눌러 주세요.");
      const txt = await wait(geminiCall([{ text: prompt1(me, prev) }, { text: `Q1 [${me.ty.name}]\nQUESTION: ${me.it.q}\nANSWER (${Math.round(t.sec)} seconds) — audio follows:` }, { inlineData: { mimeType: "audio/mp3", data: await b64(mp3) } }], true), 180000, "Gemini가 3분 동안 응답하지 않았어요. 채점을 다시 눌러 주세요.");
      const r = JSON.parse(txt.replace(/^\s*```(json)?|```\s*$/g, "").trim()), p = (r.per_q || [])[0]; if (!p) throw new Error("채점 결과가 비어 있어요. 다시 눌러 주세요.");
      t.p = p; t.re = prev && Array.isArray(r.recheck) ? r.recheck : []; t.say = Array.isArray(r.say) ? r.say : []; await keep(me).catch(() => {});
      const c = {}; S.ERT.forEach(([k]) => { c[k] = cnt(p, k); }); mark(me.id, { t: c.tense, v: c.sv, a: S.ERT.reduce((x, [k]) => x + c[k], 0) });
      const s = st(); errs(p).filter(x => ["tense", "sv"].includes(S.erType(x)) && x.said && x.fix).forEach(x => { if (!s.err.some(y => y.a === x.said)) s.err.push({ a: x.said, b: x.fix, w: x.tip || "", d: day() }); }); s.err = s.err.slice(-40); addSay(t.say); save();   // 시제 탭 '내가 틀린 말' + 🎧 회사 모드
    } catch (e) { me.err = (e && e.message) || String(e); }
    me.busy = 0; if (P === me) paint();
  }

  /* ===== 이야기 ===== */
  function stories() {
    const row = s => { const n = s.qs.filter((_, i) => (st().rec[`v3-s-${s.k}-${i + 1}`] || {}).ok).length;
      return `<button type="button" class="v3i" data-v3="st" data-k="${s.k}"><span class="v3dot ic">${s.icon}</span><span><b>${E(s.name)}</b><small>${E(s.use)}</small></span><em>${n} / ${s.qs.length}</em></button>`; };
    const brow = x => { const r = st().rec[x.k]; return `<button type="button" class="v3i" data-v3="bst" data-k="${x.k}"><span class="v3dot ic">${x.icon}</span><span><b>${E(x.name)}</b><small>${E(x.use)}</small></span><em>${r ? (r.ok ? "✓" : md(r.last)) : ""}</em></button>`; };
    const a = D.STORY.filter(isCore), b = D.STORY.filter(s => !isCore(s));
    page("story", `<div class="card"><h3>핵심 이야기 <small>${a.length}개</small></h3><p class="note">첫 문장과 끝 문장만 외우고, 가운데는 순서만 기억해요. 문장은 매번 달라도 돼요.</p>${a.map(row).join("")}</div>${b.length ? `<div class="card"><h3>예비 이야기 <small>${b.length}개</small></h3>${b.map(row).join("")}</div>` : ""}
      <div class="card"><h3>루틴 · 비교 <small>${D.BASE.length}개</small></h3><p class="note">'오늘'에 '기존 주제'로 나오는 질문이에요.</p>${[["cmp", "비교 (예전 → 요즘)"], ["now", "루틴 (현재)"]].map(([ty, h]) => `<h4>${h}</h4>${D.BASE.filter(x => x.type === ty).map(brow).join("")}`).join("")}</div>`, "이야기");
  }
  let KO = false;
  const scBox = (s, c) => c && c.text ? `<div class="card" ><details class="v2dr-sc v3nb" id="${E(s.card)}" data-id="${E(s.card)}"><summary>📄 원래 스크립트 보기</summary><button type="button" class="b sm" data-v3="sc2" data-id="${E(s.card)}">🔊 스크립트 듣기</button>${s.mk ? `<p class="v3mkl"><span>전체 화면 표시</span><button type="button" data-v3="fk" data-k="u" aria-pressed="${!FSO.u}"><u>동사</u></button><button type="button" data-v3="fk" data-k="w" aria-pressed="${!FSO.w}"><em>관사·전치사·복수</em></button></p>` : ""}<div class="script" data-script>${scriptBody(c)}</div></details></div>` : "";
  function story(k) {
    const s = D.STORY.find(x => x.k === k), c = CARDS[s.card]; if (!s) return; const mine = c && (c.src || []).includes("miri");
    page("story", `<div class="card v3s${KO ? " ko" : ""}"><div class="v3top"><button type="button" class="b sm" data-v3="tab" data-k="story">← 이야기</button><span>${mine ? "Miri Note" : "Script"}</span></div>
      <h2>${s.icon} ${E(s.name)}</h2><p class="note">${E(s.use)}</p>
      <div class="acts"><button type="button" class="b sm" data-v3="ko" data-k="${k}">${KO ? "영어 가림" : "영어 보임"}</button><button type="button" class="b sm" data-v3="core" data-k="${k}">${isCore(s) ? "★ 핵심" : "☆ 예비"}</button></div>
      <p class="v3first">첫 문장 <button type="button" class="v3sp" data-v3="sp">${E(s.first)}</button></p>
      <ol class="v3beats">${s.beats.map(([a, b]) => `<li>${E(a)}<small>${E(b)}</small></li>`).join("")}</ol>
      <p class="v3first">끝 문장 <button type="button" class="v3sp" data-v3="sp">${E(s.last)}</button></p>
      <p class="v3first">꼭 넣을 표현</p><p class="v3al">${s.al.map(x => `<button type="button" data-v3="sp">${E(x)}</button>`).join("")}</p></div>
      <div class="card"><h3>이 질문들을 막아요</h3>${s.qs.map((x, i) => { const id = `v3-s-${k}-${i + 1}`, r = st().rec[id]; return `<div class="v3qq"><p>${E(x[0])}</p>${x[1] ? `<p class="v3first">바꿔 말할 첫 문장 <button type="button" class="v3sp" data-v3="sp">${E(x[1])}</button></p>` : ""}<button type="button" class="b sm test" data-v3="go" data-id="${id}">🎤 이 질문으로 말하기${r ? (r.ok ? " ✓" : ` · ${md(r.last)}`) : ""}</button></div>`; }).join("")}</div>
      ${scBox(s, c)}`, s.name);
  }
  function base(k) {   // 루틴·비교: 첫 문장·끝 문장·순서는 카드에서 그대로 가져옴 (문단 = pb)
    const s = D.BASE.find(x => x.k === k), c = s && CARDS[k]; if (!c) return; const ss = sentences(c.text), r = st().rec[k], sp = x => `<button type="button" class="v3sp" data-v3="sp">${E(x)}</button>`;
    const pb = c.pb || [0], kr = c.kr || [], flow = pb.map((a, i) => kr.slice(a, pb[i + 1] === undefined ? kr.length : pb[i + 1]).join(" ")).filter(Boolean);
    page("story", `<div class="card v3s${KO ? " ko" : ""}"><div class="v3top"><button type="button" class="b sm" data-v3="tab" data-k="story">← 이야기</button><span>${(c.src || []).includes("miri") ? "Miri Note" : "Script"}</span></div>
      <h2>${s.icon} ${E(s.name)}</h2><p class="note">${D.TYPE[s.type].name} · 시제는 ${D.TYPE[s.type].tn}</p>
      <div class="acts"><button type="button" class="b sm" data-v3="ko" data-k="${k}">${KO ? "영어 가림" : "영어 보임"}</button></div>
      <p class="v3first">첫 문장 ${sp(ss[0])}</p>
      <ol class="v3beats">${flow.map(x => `<li>${E(x)}</li>`).join("")}</ol>
      <p class="v3first">끝 문장 ${sp(ss[ss.length - 1])}</p>
      <p class="v3first">꼭 넣을 표현</p><p class="v3al">${s.al.map(x => `<button type="button" data-v3="sp">${E(x)}</button>`).join("")}</p></div>
      <div class="card"><h3>질문</h3><div class="v3qq"><p>${E(c.q)}</p><button type="button" class="b sm test" data-v3="go" data-id="${k}">🎤 이 질문으로 말하기${r ? (r.ok ? " ✓" : ` · ${md(r.last)}`) : ""}</button></div></div>
      ${scBox(s, c)}`, s.name);
  }

  /* ===== 이야기 스크립트 듣기: 전체 화면 (v3.1.0) =====
     글씨 크기는 스크립트가 한 화면에 다 들어가는 가장 큰 크기로 자동. 화면을 누르면 일시정지 / 이어 듣기 / 끝났으면 다시 듣기.
     빨간 밑줄·빨간 글씨 = STORY·BASE의 mk, 노란 칠 = al */
  let FS = null, FSO = {};   // FSO = 꺼 둔 표시 (u 동사 밑줄 / w 관사·전치사·복수) — 이야기 화면의 듣기 버튼 아래 이름을 누르면 껐다 켰다 (전체 화면에는 안 보임)
  try { FSO = JSON.parse(localStorage.getItem("v3fso")) || {}; } catch (e) {}
  const fsKinds = el => { el.classList.toggle("no-u", !!FSO.u); el.classList.toggle("no-w", !!FSO.w); };
  const fsOf = card => D.STORY.concat(D.BASE).find(s => s.card === card && s.mk);
  function fsSent(s, x) {   // 문장 하나 → 노란 칠 + 빨간 밑줄 (작은 글씨는 CSS로 그려서 단어 하이라이트 계산에 안 섞임)
    const cut = new Set([0, x.length]), hl = [], mk = [];
    s.al.forEach(a => { const k = x.toLowerCase().indexOf(a.toLowerCase()); if (k >= 0) hl.push([k, k + a.length]); });
    s.mk.forEach(([ty, ph, tag]) => { const o = ph.indexOf("[["), w = ph.slice(o + 2, ph.indexOf("]]")), k = x.indexOf(ph.replace("[[", "").replace("]]", "")); if (k >= 0) mk.push([k + o, k + o + w.length, ty, tag || ""]); });
    hl.concat(mk).forEach(r => { cut.add(r[0]); cut.add(r[1]); }); const c = [...cut].sort((a, b) => a - b); let out = "";
    for (let i = 0; i < c.length - 1; i++) { const m = mk.find(r => r[0] <= c[i] && r[1] >= c[i + 1]); let h = E(x.slice(c[i], c[i + 1]));
      if (m && m[2] === "w") h = `<em>${h}</em>`;
      else if (m) h = `<u class="${m[2]}"${m[3] && m[1] === c[i + 1] ? ` data-t="${m[3]}"` : ""}>${m[2] === "v" ? h.replace(/^(?!was\b|is\b)(\w+)s\b/, "$1<em>s</em>") : h}</u>`; if (hl.some(r => r[0] <= c[i] && r[1] >= c[i + 1])) h = `<mark>${h}</mark>`; out += h; }
    return out;
  }
  function fsFit() {
    const b = FS && FS.el.querySelector(".v3fs-b"); if (!b) return; let lo = 13, hi = 34;
    while (hi - lo > 0.25) { const m = (lo + hi) / 2; b.style.fontSize = m + "px"; if (b.scrollHeight <= b.clientHeight) lo = m; else hi = m; } b.style.fontSize = lo + "px";
  }
  function fsPaint() {
    if (!FS) return; const b = FS.el.querySelector(".v3fs-p"), on = TTSX.id === FS.s.card && TTSX.state !== "idle" ? TTSX.state : "end";
    FS.el.dataset.s = on; b.textContent = { playing: "▶ 재생 중", paused: "⏸ 일시정지됨", end: "🔄 다시 듣기" }[on];
    FS.el.querySelectorAll("[data-l]").forEach(x => x.setAttribute("aria-pressed", String(+x.dataset.l === FS.loop)));
  }
  function fsPlay() { const T = TTSX; T.start("a", FS.s.card, FS.loop ? "loop" : "once"); fsBind(); fsPaint(); }
  function fsBind() { TTSX.queue.forEach(q => { q.el = FS.el.querySelector(`.s[data-i="${q.si}"]`); q.pel = null; }); }
  function fsTap() { if (TTSX.id !== FS.s.card || TTSX.state === "idle") fsPlay(); else if (TTSX.state === "playing") TTSX.pause(); else resume(); fsPaint(); }
  function resume() { if (TTSX.inQ && !TTSX.withQ) TTSX.start("a", TTSX.id, TTSX.mode), FS && fsBind(); else TTSX.resume(); }   // 반복 사이 쉬는 0.8초에 멈췄으면 처음부터 (v1은 이때 질문을 읽음)
  /* (v3.3.0) 1회 ↔ 무한 반복: 듣는 중에 바꾸면 끊지 않고 이어서, 다 끝난 뒤에 무한 반복을 누르면 바로 다시 시작. 열 때는 항상 1회 */
  function fsLoop(n) { FS.loop = n; if (TTSX.id === FS.s.card && TTSX.state !== "idle") { TTSX.mode = n ? "loop" : "once"; paintTTS(); } else if (n) fsPlay(); else fsPaint(); }
  function fsOpen(s, from) {
    if (FS) fsClose(); const c = CARDS[s.card], ss = sentences(c.text), el = document.createElement("div");
    el.className = "v3fs"; fsKinds(el); el.dataset.id = s.card; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", s.name + " 스크립트 듣기");
    el.innerHTML = `<button type="button" class="b sm v3fs-x">✕ 닫기</button><b class="v3fs-n">${s.icon} ${E(s.name)}</b><div class="v3fs-c"><div class="v3fs-l" role="group" aria-label="반복"><button type="button" data-l="0">1회</button><button type="button" data-l="1">🔁 무한 반복</button></div><button type="button" class="b sm v3fs-p"></button></div>
      <div class="v3fs-b"><div>${paras(c.text).map(p => `<p>${p.map(i => `<span class="s" data-i="${i}">${fsSent(s, ss[i])}</span>`).join(" ")}</p>`).join("")}</div></div>`;
    document.body.appendChild(el); FS = { s, el, from, loop: 0, of: document.documentElement.style.overflow }; document.documentElement.style.overflow = "hidden";
    el.addEventListener("click", e => { e.stopPropagation(); const l = e.target.closest("[data-l]"); if (e.target.closest(".v3fs-x")) fsClose(); else if (l) fsLoop(+l.dataset.l); else if (!e.target.closest(".v3fs-l")) fsTap(); });
    ["touchstart", "touchend", "mousedown"].forEach(n => el.addEventListener(n, e => e.stopPropagation(), { passive: true }));   // 길게 눌러 복사·스와이프가 끼어들지 않게
    fsFit(); fsPlay(); el.querySelector(".v3fs-p").focus({ preventScroll: true });
  }
  function fsClose() { const f = FS; if (!f) return; FS = null; TTSX.stopAll(); f.el.remove(); document.documentElement.style.overflow = f.of; if (f.from && f.from.isConnected) f.from.focus({ preventScroll: true }); }
  { const _pt = paintTTS; window.paintTTS = paintTTS = function () { const r = _pt.apply(this, arguments); fsPaint(); scPaint(); return r; }; }
  /* (v3.3.0) 전체 화면이 아닌 '스크립트 듣기' 버튼: 1번 1회 · 2번 무한 반복 · 3번 정지 (v1과 같은 방식) */
  const scId = b => b.dataset.id || (P && P.it.script);
  function scPaint() { document.querySelectorAll('[data-v3="sc"],[data-v3="sc2"]').forEach(b => { const on = TTSX.kind === "a" && TTSX.state !== "idle" && TTSX.id === scId(b); b.textContent = !on ? "🔊 스크립트 듣기" : TTSX.state === "paused" ? "⏸ 일시정지됨" : TTSX.mode === "loop" ? "🔁 무한 반복 중" : "▶ 1회 재생 중"; }); }
  function scTap(b) { const T = TTSX, id = scId(b); if (T.kind !== "a" || T.id !== id || T.state === "idle") T.start("a", id, "once"); else if (T.state === "paused") resume(); else if (T.mode === "once") { T.mode = "loop"; paintTTS(); } else T.stopAll(); }
  window.addEventListener("resize", () => { fsFit(); setTimeout(fsFit, 300); });   // 가로·세로로 돌리면 글씨 크기 다시 맞춤 (아이폰은 주소창이 늦게 접혀서 한 번 더)
  window.addEventListener("keydown", e => { if (!FS) return; if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); fsClose(); } else if (e.key === " " || e.key === "Enter") { if (e.target.closest && e.target.closest(".v3fs-x,[data-l]")) return; e.preventDefault(); e.stopPropagation(); if (!e.repeat) fsTap(); } }, true);

  /* ===== 낯선 질문 ===== */
  let NT = "all", QVB = 0;
  const qvMiss = () => D.NEWIDS.concat(D.STORY.flatMap(s => s.qs.map((_, i) => `v3-s-${s.k}-${i + 1}`))).filter(id => { try { return CARDS[id] && !QV.has(id); } catch (e) { return false; } });
  function news() {
    const g = [["all", "전체"], ["past", "경험"], ["now", "묘사·루틴"], ["cmp", "비교 14번"], ["op", "의견 15번"]], ids = D.NEWIDS.filter(id => NT === "all" || D.ITEMS[id].type === NT), miss = qvMiss().length;
    page("new", `<div class="card"><h3>낯선 질문 <small>${D.NEWIDS.length}개</small></h3><p class="note">미리노트에 없는 주제예요. 연습용으로 새로 쓴 질문이고 기출은 아니에요. 스크립트를 만들지 말고 그 자리에서 말하세요.</p>
      <div class="acts"><button type="button" class="b test" data-v3="rnd">🎲 아무거나 하나</button></div>
      <div class="v3ch wrap">${g.map(([k, t]) => `<button type="button" class="${k === NT ? "on" : ""}" data-v3="nt" data-k="${k}">${t}</button>`).join("")}</div>${ids.map(itemRow).join("")}</div>
      ${miss ? `<div class="card"><p class="note">질문 음성 ${miss}개가 아직 Gemini 음성이 아니라 다른 목소리로 나와요.</p><div class="acts"><button type="button" class="b" data-v3="qv"${QVB ? " disabled" : ""}>${QVB ? "⏳ 만드는 중…" : `🔊 질문 음성 ${miss}개 만들기`}</button></div></div>` : ""}`, "낯선 질문");
  }
  const qvNo = id => { try { return !!CARDS[id] && !_qsrc.call(QV, id); } catch (e) { return false; } };
  async function makeQ1(b) {
    const me = P; if (!AI.key()) { alert("먼저 위쪽 🔑 API 키에 Gemini 키를 넣어 주세요."); try { openKeyBox(); } catch (e) {} return; }
    b.disabled = true; b.textContent = "⏳ 만드는 중…";
    try { await QV.make1(me.id); b.remove(); if (P === me && !me.rec) qmsg("Gemini 음성을 만들었어요. '질문 듣기'를 눌러 보세요."); try { await QV.upload([me.id]); } catch (e) {} }
    catch (e) { b.disabled = false; b.textContent = "✨ Gemini 음성 만들기"; alert("질문 음성을 만들지 못했어요.\n" + String((e && e.message) || e).slice(0, 160)); }
  }
  async function makeQV() {
    if (QVB) return; if (!AI.key()) { alert("먼저 위쪽 🔑 API 키에 Gemini 키를 넣어 주세요."); try { openKeyBox(); } catch (e) {} return; }
    const ids = qvMiss(), ok = []; let err = null; QVB = 1; const b = () => $q('[data-v3="qv"]');
    for (let i = 0; i < ids.length; i++) { const x = b(); if (x) { x.disabled = true; x.textContent = `⏳ ${i + 1} / ${ids.length}`; } try { await QV.make1(ids[i]); ok.push(ids[i]); } catch (e) { err = e; if (AI.isQuota(e) && /per.?day|daily/i.test(String(e.message || ""))) break; } await new Promise(r => setTimeout(r, 1200)); }
    let up = ""; try { if (ok.length) up = (await QV.upload(ok)) === 0 && !SYNC.token() ? " 동기화 토큰이 없어서 이 기기에만 저장했어요." : " 다른 기기에서도 들려요."; } catch (e) { up = " 공유는 실패했어요: " + (e.message || e); }
    QVB = 0; alert(`질문 음성 ${ok.length} / ${ids.length}개를 만들었어요.${up}${err && ok.length < ids.length ? "\n" + String(err.message || err).slice(0, 120) : ""}`); if (VIEW === "new" && !P) news();
  }

  /* ===== 시제 ===== */
  const un = t => String(t).replace(/\[\[|\]\]/g, "").trim();
  function deck() {
    const s = st(), out = s.err.slice().reverse().map(x => ({ id: "m:" + x.a, g: "내가 틀린 말", bad: x.a, en: x.b, why: x.w }));
    const T = D.TENSE.map((x, i) => ({ id: "t" + i, g: { now: "현재", past: "과거", mix: "과거 → 현재" }[x[0]], ko: x[1], en: x[2], why: x[3] }));
    const C = (window.V2FB || []).flatMap(f => f.qs.flatMap(q => (q.fb || []).filter(x => /과거|현재|루틴|→ ?(has|is|plays|takes|affects|makes|say)|동사원형|be동사/.test(x[2] || "")).map((x, i) => ({ id: `${f.key}-${q.no}-${i}`, g: "강사 첨삭 " + md(f.date), bad: un(x[0]), en: String(x[1]).replace(/\[\[/g, "**").replace(/\]\]/g, "**"), why: x[2] }))));
    const mix = []; for (let i = 0; i < Math.max(T.length, C.length); i++) { const t = T[(i * 11) % T.length]; if (i < T.length) mix.push(t); if (C[i]) mix.push(C[i]); }   // 11 = 현재·과거·비교가 골고루 섞이게 (32와 서로소)
    return out.concat(mix);
  }
  const tenseQueue = () => { const s = st(), d = day(); return deck().filter(x => { const r = s.ten[x.id]; return !r || (r.k < 2 && r.d !== d); }); };
  let TC = null;
  function tense() {
    const s = st(), d = day(), n = s.tday && s.tday.d === d ? s.tday.n : 0, q = tenseQueue(); TC = q[0] || null; const all = deck(), ok = all.filter(x => (s.ten[x.id] || {}).k >= 2).length;
    page("tense", TC ? `<div class="card v3t"><div class="v3top"><span>${E(TC.g)}</span><span>오늘 ${n} / 8</span></div>
      ${TC.bad ? `<p class="v3bad">${E(TC.bad)}</p><p class="note">동사를 고쳐서 소리 내어 말해 보세요.</p>` : `<p class="v3ko">${E(TC.ko)}</p><p class="note">영어로 소리 내어 말해 보세요.</p>`}
      <div data-ans hidden><p class="v3en">${bold(TC.en)}</p><p class="note">${E(TC.why || "")}</p></div>
      <div class="acts" data-ta><button type="button" class="b test" data-v3="ans">정답 보기</button></div></div>
      ${n >= 8 ? `<p class="note v3c">오늘 8개를 다 했어요. 더 해도 되고, 새 문제로 가도 돼요.</p>` : ""}<p class="note v3c">두 번 맞힌 문장 ${ok} / ${all.length} · 맞힌 문장은 다음 날 한 번 더 나와요.</p>`
      : `<div class="card"><h3>오늘 시제 문장은 다 했어요</h3><p class="note">맞힌 문장은 내일 다시 나와요.</p><div class="acts"><button type="button" class="b test" data-v3="tab" data-k="home">오늘 할 일로</button></div></div>`, "시제");
  }
  function tAnswer(good) {
    const s = st(), d = day(), r = s.ten[TC.id] || { k: 0 }; s.tday = s.tday && s.tday.d === d ? { d, n: s.tday.n + 1 } : { d, n: 1 };
    if (good) s.ten[TC.id] = { k: r.k + 1, d }; else { s.ten[TC.id] = { k: 0, d }; }
    save(); tense();
  }

  /* ===== 모의테스트: v2 그대로 + 낯선 질문 3개 섞기 + 80초 알림 ===== */
  const mixOn = () => st().mix !== 0;
  const _bm = window.buildMock;
  window.buildMock = buildMock = function (limit) {
    const qs = _bm.apply(this, arguments); if (!mixOn() || limit < 1000 || qs.length < 14) return qs;
    const no = limit - 1000, past = D.NEW.filter(x => x[1] === "past"), cmp = D.NEW.filter(x => x[1] === "cmp"), p = past[(no * 3) % past.length], c = cmp[no % cmp.length], n = qs.length;
    const put = (i, k, t) => { const card = CARDS["v3-" + k]; if (card) qs[i] = { card, label: `낯선 질문 · ${t}` }; };
    put(8, p[0], p[2]); put(n - 2, c[0], c[2]); put(n - 1, c[4], c[2]); return qs;
  };
  const _rm = window.renderMock;
  window.renderMock = renderMock = function () {
    VIEW = "mock"; const r = _rm.apply(this, arguments);
    try { const f = $q("#main .v2mk"); if (f) f.insertAdjacentHTML("afterend", `<div class="card v3mx"><button type="button" class="b" data-v3="mix">낯선 질문 3개 섞기: ${mixOn() ? "켜짐" : "꺼짐"}</button><p class="note">10번, 14번, 15번 자리에 미리노트에 없는 질문이 나와요. 켜면 위 구성표와 그 세 문제가 달라져요.</p></div>`); document.title = "모의테스트 · Miri Notes 3"; } catch (e) {}
    return r;
  };
  setInterval(() => { try { const R = typeof M !== "undefined" && M && M.rec; if (R && Date.now() - R.t0 > LIMIT * 1000) { const l = $q("[data-live]"); if (l && !l.classList.contains("v3over")) { l.classList.add("v3over"); l.textContent = "80초 넘었어요. 마무리 문장으로 끝내고 다음으로 가세요."; } } } catch (e) {} }, 500);
  const goMock = () => { const mk = window.V2MOCKS || [], done = store._mock || {}, x = mk.find(m => !done["r" + m.no]) || mk[0]; renderMock("r" + x.no); };

  /* ===== 기록 ===== */
  function log() {
    const h = mocks(), l3 = h.slice(-3), good = l3.length === 3 && l3.every(pass), s = st(), rs = Object.keys(s.rec).map(id => ({ id, r: s.rec[id], it: Q(id) })).filter(x => x.it).sort((a, b) => a.r.last < b.r.last ? 1 : -1);
    page("log", `<div class="card"><h3>${good ? "시험 접수해도 돼요" : "시험 접수 기준"}</h3><p class="note">모의테스트 3번 연속으로 14문항 이상 답하고, 시제 실수가 문항당 1개 이하면 접수해요. 공식 기준이 아니라 우리가 정한 선이에요.</p>
        <div class="v3gate">${[0, 1, 2].map(i => { const x = l3[i]; return `<div class="${x ? (pass(x) ? "ok" : "no") : ""}"><b>${x ? perQ(x).toFixed(1) : "–"}</b><span>${x ? `${md(x.d)} ${E(x.name)}` : "아직"}</span><small>${x ? `${x.n}문항` : ""}</small></div>`; }).join("")}</div>
        ${h.length ? `<div class="v2sail"><div class="v2sail-w"><table><tr><th>모의테스트</th>${S.ERT.map(x => `<th>${x[1]}</th>`).join("")}</tr>${h.slice(-8).reverse().map(x => `<tr><td>${md(x.d)} ${E(x.name)}</td>${S.ERT.map(([k]) => `<td>${((x.t[k] || 0) / (x.n || 1)).toFixed(1)}</td>`).join("")}</tr>`).join("")}</table></div><p class="note">문항당 실수 개수예요. Gemini가 센 숫자라 몇 개는 틀릴 수 있어요.</p></div>` : `<p class="note">아직 채점한 모의테스트가 없어요.</p>`}</div>
      <div class="card"><h3>연습한 문제 <small>${rs.filter(x => x.r.ok).length} / ${rs.length} 완료</small></h3><p class="note">다른 날 두 번 연습하고, 마지막 시제 실수가 1개 이하면 완료예요.</p>
        ${rs.slice(0, 30).map(({ id, r, it }) => `<button type="button" class="v3i ${r.ok ? "ok" : ""}" data-v3="go" data-id="${id}"><span class="v3dot">${r.ok ? "✓" : ""}</span><span><b>${E(it.name)}</b><small>${r.h.map(x => `${md(x.d)} ${x.t === undefined ? "채점 안 함" : `시제 ${x.t}`}`).join(" → ")}</small></span></button>`).join("") || `<p class="note">아직 없어요. '오늘' 탭에서 첫 문제를 해 보세요.</p>`}</div>`, "기록");
  }

  /* ===== 버튼 ===== */
  const TAB = { home, story: stories, new: news, tense, mock: goMock, log };
  const busyLeave = () => !(P && P.rec) || confirm("녹음 중이에요. 지금 나가면 이 녹음은 사라져요. 나갈까요?");
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-v3]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const a = b.dataset.v3, k = b.dataset.k, s = st();
    if (["tab", "st", "go", "back", "more", "rnd"].includes(a) && !busyLeave()) return;
    if (a === "tab") TAB[k]();
    else if (a === "st") story(k);
    else if (a === "go") practice(b.dataset.id, VIEW);
    else if (a === "back") { const f = P && P.from; P && P.it.kind === "story" && f === "story" ? story(P.it.story) : (TAB[f] || home)(); }
    else if (a === "more") { const p = plan(), x = nextNew(1, p.nw.concat(p.redo)); if (!x.length) { alert("남은 새 문제가 없어요."); return; } p.nw.push(x[0]); save(); practice(x[0], "home"); }
    else if (a === "rnd") { const l = D.NEWIDS.filter(id => !s.rec[id]), x = l.length ? l : D.NEWIDS; practice(x[Math.floor(Math.random() * x.length)], "new"); }
    else if (a === "nt") { NT = k; news(); }
    else if (a === "qv") makeQV();
    else if (a === "qv1") makeQ1(b);
    else if (a === "q") { if (P.rec) return; if (P.left < PREP && !cur()) QP.play(P.id, P.it.q); else askQ(); }
    else if (a === "show") { P.show = !P.show; $q("#v3q").classList.toggle("blur", !P.show); b.textContent = P.show ? "👁 글자 보임" : "🙈 글자 숨김"; }
    else if (a === "tense") { const ok = k === P.ty.tense, f = $q("[data-tfb]"); b.parentNode.querySelectorAll("button").forEach(x => { x.className = x === b ? (ok ? "good" : "bad") : x.dataset.k === P.ty.tense ? "good" : ""; }); f.hidden = false; f.textContent = ok ? `맞아요. ${P.ty.tn}로 시작하세요.` : `이 질문은 ${P.ty.tn}예요. ${{ now: "평소 하는 일이나 지금 사실이라서요.", past: "이미 끝난 일이라서요.", mix: "예전은 과거형, 요즘은 현재형으로 나눠요." }[P.ty.tense]}`; }
    else if (a === "pick") { const x = D.STORY.find(y => y.k === k), fit = (P.it.fit || []).includes(k); b.parentNode.querySelectorAll("button").forEach(y => { y.className = y === b ? "on" : ""; }); $q("[data-pick]").innerHTML = `<p class="v3fb">${fit ? "이 질문에 잘 맞아요." : "연결할 수 있으면 좋아요. 첫 문장만 질문에 맞게 바꾸세요."}</p><details class="v3fr" open><summary>순서만 보기</summary><ol>${x.beats.map(([p, q]) => `<li>${E(p)}<small>${E(q)}</small></li>`).join("")}</ol></details>`; }
    else if (a === "rec") recStart();
    else if (a === "stop") recStop();
    else if (a === "grade") grade();
    else if (a === "say") say(cur().say[+b.dataset.i].en, b.closest("li").querySelector("p"));
    else if (a === "five") { const x = cur().say[+b.dataset.i]; x.c = ((x.c || 0) + 1) % 6; b.querySelectorAll("i").forEach((i, j) => i.classList.toggle("on", j < x.c)); b.querySelector("span").textContent = `${x.c} / 5`; P.d = P.d || day(); keep(P).catch(() => {}); }
    else if (a === "fin") { const h = todayRec(P.id); mark(P.id, { fin: h && h.fin ? 0 : 1 }); if ((todayRec(P.id) || {}).fin) { (TAB[P.from] || home)(); } else paint(); }
    else if (a === "sc") scTap(b);
    else if (a === "bst") base(k);
    else if (a === "fk") { FSO[k] = FSO[k] ? 0 : 1; b.setAttribute("aria-pressed", String(!FSO[k])); try { localStorage.setItem("v3fso", JSON.stringify(FSO)); } catch (er) {} }
    else if (a === "sc2" && fsOf(b.dataset.id)) fsOpen(fsOf(b.dataset.id), b);
    else if (a === "sc2") scTap(b);
    else if (a === "sp") say(b.textContent, b);
    else if (a === "ko") { KO = !KO; D.STORY.some(x => x.k === k) ? story(k) : base(k); }
    else if (a === "core") { const x = D.STORY.find(y => y.k === k); s.core[k] = isCore(x) ? 0 : 1; save(); story(k); }
    else if (a === "ans") { $q("[data-ans]").hidden = false; $q("[data-ta]").innerHTML = `<button type="button" class="b sm" data-v3="ten">🔊</button><button type="button" class="b" data-v3="tno">틀렸어요</button><button type="button" class="b test" data-v3="tok">맞았어요</button>`; }
    else if (a === "ten") say(plain(TC.en));
    else if (a === "tok" || a === "tno") tAnswer(a === "tok");
    else if (a === "mix") { s.mix = mixOn() ? 0 : 1; save(); b.textContent = `낯선 질문 3개 섞기: ${mixOn() ? "켜짐" : "꺼짐"}`; }
  }, true);
  document.addEventListener("click", e => { if (e.target.id === "v3q" && P) { const b = $q('[data-v3="show"]'); if (b) b.click(); } });
  document.addEventListener("change", e => { const k = e.target.dataset && e.target.dataset.v3in; if (!k) return; const s = st(); if (k === "start") { if (!e.target.value) return; s.start = e.target.value; } else s[k] = +e.target.value; save(); home(); });

  document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches("[data-how]")) try { localStorage.setItem("v3how", e.target.open ? "1" : "0"); } catch (er) {} }, true);
  V2.v3 = { plan, orderOf, deck, ITEMS: D.ITEMS, home, page, st, Q, day, oldSay, tab: k => TAB[k](), busyLeave };
  document.documentElement.classList.remove("v3boot"); home();
})();
