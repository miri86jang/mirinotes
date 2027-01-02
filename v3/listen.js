/* 미리노트 v3 — 🎧 회사 모드 (v3.4.0 · v3.js 뒤에 불러옴)
   회사에서는 말하거나 녹음할 수 없어서, 듣고 속으로 먼저 말하는 연습만 모음. 마이크는 쓰지 않음.
   한글 → 영어: 한글 → 쉬기(3·4·6초) → 정답 2번 / 질문 → 첫 문장: 질문 → 10초 → 첫 문장 → 이야기 나머지
   듣는 화면을 누르면 '막힘' 표시 → 먼저 나오고, 다른 날 두 번 안 막히면 지워짐
   소리: v3/a (한글·영어 문장, 글의 번호표가 파일 이름) · 질문은 QV · 이야기는 카드의 Gemini 음성. 파일이 없으면 기기 음성(화면이 켜져 있을 때만)
   쉬는 시간은 타이머가 아니라 '무음 소리' — 화면이 꺼져도 이어지게 (v1 전체듣기와 같은 방식)
   저장: store._v3의 hard(막힘)·memo(적은 순서)·lis(오늘 들은 수) = 동기화됨 / 마지막으로 들은 시각·쉬는 시간·회사/집 = 이 기기만 */
(function () {
  const D = window.V3D, X = V2.v3, E = V2.sail.E, $q = s => document.querySelector(s), FILES = window.V3LA || {};
  const ls = (k, v) => { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) {} return null; };
  const plain = t => String(t).replace(/\*\*/g, ""), bold = t => E(t).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"), today = () => X.day();
  const koSay = t => String(t).replace(/^(.*?)\s*\((매일|평소|지금도)\)\s*$/, (m, a, w) => `${{ 매일: "매일,", 평소: "평소에,", 지금도: "지금도" }[w]} ${a}`);   // (매일) 같은 힌트는 앞에 붙여 읽음
  const fid = (lang, t) => lang + GEM.hash(t), file = (lang, t) => FILES[fid(lang, t)] ? `v3/a/${fid(lang, t)}.mp3` : null;
  let GAP = [3, 4, 6].includes(+ls("v3gap")) ? +ls("v3gap") : 4, LH = {}; try { LH = JSON.parse(ls("v3lh")) || {}; } catch (e) {}

  /* ===== 문장·질문 목록 ===== */
  const G = { now: "현재", past: "과거", mix: "과거와 현재" };
  function sents() {
    const s = X.st(), a = s.say.slice().reverse().map(x => ({ id: "s:" + GEM.hash(x.en), g: "내가 틀린 문장", ko: x.ko, en: x.en, why: x.w })), T = D.TENSE, out = a;
    D.LISTEN.forEach((x, i) => out.push({ id: "f" + i, g: "강사가 고쳐 준 문장", ko: x[0], en: x[1], why: x[2] }));
    T.forEach((_, i) => { const j = (i * 11) % T.length, x = T[j]; out.push({ id: "t" + j, g: G[x[0]], ko: x[1], en: x[2], why: x[3] }); }); return out;
  }
  const firstOf = it => it.first || (CARDS[it.script] && sentences(CARDS[it.script].text)[0]) || "";
  function quests() {
    const p = X.plan(), t = p.redo.concat(p.nw), ids = [...new Set(t.concat(X.orderOf(1)))].map(X.Q).filter(it => it && it.script && CARDS[it.script] && CARDS[it.script].text);
    return ids.map(it => ({ id: it.id, q: 1, now: t.includes(it.id), g: D.TYPE[it.type].name, name: it.name, ko: it.q, en: firstOf(it), why: `시제는 ${D.TYPE[it.type].tn}`, script: it.script }));
  }
  const hard = id => X.st().hard[id], hardOf = q => (q ? quests() : sents()).filter(x => hard(x.id));
  const cnt = k => ((X.st().lis[today()] || {})[k]) || 0;
  function bump(k) { const s = X.st(), d = today(); (s.lis[d] = s.lis[d] || {})[k] = cnt(k) + 1; Object.keys(s.lis).sort().slice(0, -45).forEach(x => delete s.lis[x]); }
  function setHard(id, on) { const s = X.st(); if (on) s.hard[id] = { d: today(), n: 0 }; else delete s.hard[id]; }
  function passed(id) { const h = hard(id), d = today(); if (!h || h.d === d || h.l === d) return; h.l = d; if (++h.n >= 2) setHard(id, 0); }   // 표시한 다음 날부터, 다른 날 두 번 안 막히면 지움

  /* ===== 듣기 ===== */
  const A = new Audio(); A.preload = "auto"; let L = null;   // L = 지금 듣는 것 { q, it, nx, steps, i, on, el, hist, tk }
  const BL = {}, SIL = {}, sil = ms => SIL[ms] || (SIL[ms] = URL.createObjectURL(GEM.wav(new Int16Array(8 * ms), 8000)));
  function pre(u) { if (!u || BL[u] || !/^v3\//.test(u)) return; BL[u] = u; fetch(u).then(r => r.ok ? r.blob() : Promise.reject()).then(b => { BL[u] = URL.createObjectURL(b); }).catch(() => { delete BL[u]; }); }   // 다음 문장은 미리 받아 둠 (셔틀·엘리베이터)
  const qsrc = id => { try { return QV.src(id); } catch (e) { return null; } };
  function steps(x) {
    const en = plain(x.en), e = { src: file("e", en), say: en, lang: "en-US" };
    if (!x.q) { const k = koSay(x.ko); return [{ ph: "ask", src: file("k", k), say: k, lang: "ko-KR" }, { ph: "gap", sil: GAP * 1000 }, { ph: "ans", ...e }, { ph: "ans", sil: 800 }, { ph: "ans", ...e }, { ph: "ans", sil: 1400 }]; }
    const m = useRec("a", x.script) ? recMeta(x.script) : null, a = [{ ph: "ask", src: qsrc(x.id), say: x.ko, lang: "en-US" }, { ph: "gap", sil: 10000 }, { ph: "ans", ...e }, { ph: "ans", sil: 700 }];
    if (m && m.t && m.t[1]) a.push({ ph: "story", src: recSrc(x.script), from: Math.max(0, m.t[1][0] - 0.05), t: m.t }); a.push({ ph: "ans", sil: 1500 }); return a;
  }
  const silent = x => steps(x).some(s => !s.sil && !s.src);   // 소리 파일이 없어서 화면이 꺼지면 못 듣는 것
  function pick(q, not) {   // 막힌 것(30분 안에 안 들은 것) → 오늘 문제 → 오래 안 들은 순서
    let l = (q ? quests() : sents()).filter(x => x.id !== not); if (document.hidden) { const y = l.filter(x => !silent(x)); if (y.length) l = y; }
    const at = x => LH[x.id] || 0, d0 = new Date(today() + "T00:00:00").getTime(), old = Date.now() - 18e5;
    const r = x => hard(x.id) && at(x) < old ? 0 : x.now && at(x) < d0 ? 1 : 2; return l.map((x, i) => [r(x), at(x), i, x]).sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])[0][3];
  }
  const koV = () => (speechSynthesis.getVoices() || []).find(v => /^ko/i.test(v.lang));
  function load(x) { L.it = x; L.steps = steps(x); L.i = 0; L.bad = L.bad || 0; L.nx = pick(L.q, x.id); steps(L.nx).forEach(s => pre(s.src)); media(); step(); }
  function step() {
    if (!L) return; const s = L.steps[L.i], k = ++L.tk, go = () => { if (L && L.tk === k && L.on) next(); }; hush(); paint(); if (!L.on) return;
    if (!s.sil && !s.src) {   // 기기 음성
      if (document.hidden || !window.speechSynthesis) return void setTimeout(go, 50);
      const u = L.u = new SpeechSynthesisUtterance(s.say); u.lang = s.lang; const v = /^ko/.test(s.lang) ? koV() : TS.voice; if (v) { u.voice = v; u.lang = v.lang; }
      u.onend = go; u.onerror = e => { if (!/canceled|interrupted/.test(e.error)) go(); }; setTimeout(() => { if (L && L.tk === k && L.on) speechSynthesis.speak(u); }, 40); return;
    }
    A.onended = go; A.onerror = () => { if (!L || L.tk !== k) return; if (++L.bad > 6) { L.on = 0; L.msg = "소리를 못 받았어요. 인터넷을 확인하고 '일시정지됨'을 눌러 주세요."; L.bad = 0; return paint(); } if (!s.sil && s.ph !== "story") { s.src = null; step(); } else go(); };
    A.onloadedmetadata = () => { if (s.from && L && L.tk === k) try { A.currentTime = s.from; } catch (e) {} };
    A.src = s.sil ? sil(s.sil) : BL[s.src] || s.src; A.playbackRate = 1;
    const p = A.play(); if (p && p.catch) p.catch(e => { if (L && L.tk === k && e.name === "NotAllowedError") { L.on = 0; L.msg = "화면의 '일시정지됨'을 누르면 다시 나와요."; paint(); } });
  }
  function hush() { A.onended = A.onerror = null; try { A.pause(); } catch (e) {} if (window.speechSynthesis) speechSynthesis.cancel(); }
  function next() {
    L.msg = ""; if (++L.i < L.steps.length) { if (!L.steps[L.i].sil) L.bad = Math.max(0, L.bad - 1); return step(); }
    const x = L.it; bump(L.q ? "q" : "k"); if (!L.hit) passed(x.id); if (++L.n % 10 === 0) save(); seen(x); L.hist.push(x); load(fresh());
  }
  const seen = x => { LH[x.id] = Date.now(); ls("v3lh", JSON.stringify(LH)); L.hit = 0; };
  const fresh = () => L.nx && !(document.hidden && silent(L.nx)) ? L.nx : pick(L.q, L.it.id);
  function jump(d) { if (!L) return; L.msg = ""; L.on = 1; if (d > 0) { const x = L.it; seen(x); L.hist.push(x); load(fresh()); } else { L.hit = 0; load(L.i > 1 || !L.hist.length ? L.it : L.hist.pop()); } }
  function toggle() { if (!L) return; L.msg = ""; const s = L.steps[L.i]; L.on = L.on ? 0 : 1; if (!L.on) { if (s.sil || s.src) { A.pause(); paint(); } else step(); return; }
    if ((s.sil || s.src) && A.src && A.currentTime > 0 && !A.ended && !A.error && A.onended) { paint(); A.play().catch(() => step()); } else step(); }
  function hit() { if (!L) return; const x = L.it, on = hard(x.id) && (L.hit || hard(x.id).d === today()); setHard(x.id, !on); L.hit = on ? 0 : 1; save(); paint(); }   // 예전에 표시한 것도 또 막히면 오늘 날짜로 다시
  function open(q, from) {
    close(); X.page("home", "", "듣기"); try { V3MIC.off(); } catch (e) {}   // 마이크 끄고 재생용 소리 길로
    const el = document.createElement("div"); el.className = "v3ls"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", q ? "질문 → 첫 문장 듣기" : "한글 → 영어 듣기");
    el.innerHTML = `<div class="v3ls-h"><button type="button" class="b sm" data-l="x">✕ 닫기</button><b>${q ? "질문 → 첫 문장" : "한글 → 영어"}</b><span data-n></span></div>
      <button type="button" class="v3ls-m" data-l="hit"><small data-g></small><span class="ko" data-ko></span><span class="v3ls-g"><i data-bar></i></span><span class="tip" data-tip></span><span class="en" data-en></span><small data-w></small><em data-hit></em></button>
      ${q ? "" : `<div class="v3ls-s"><span>쉬는 시간</span>${seg()}</div>`}<div class="v3ls-b"><button type="button" class="b" data-l="prev" aria-label="이전">⏮</button><button type="button" class="b test" data-l="play"></button><button type="button" class="b" data-l="next" aria-label="다음">⏭</button></div>`;
    document.body.appendChild(el); L = { q, el, on: 1, hist: [], tk: 0, n: 0, of: document.documentElement.style.overflow }; document.documentElement.style.overflow = "hidden";
    el.addEventListener("click", e => { e.stopPropagation(); const b = e.target.closest("[data-l]"), g = e.target.closest("[data-gap]"); if (g) return setGap(+g.dataset.gap); if (!b) return; const a = b.dataset.l; a === "x" ? (close(), X.home()) : a === "hit" ? hit() : a === "play" ? toggle() : jump(a === "next" ? 1 : -1); });
    ["touchstart", "touchend", "mousedown"].forEach(n => el.addEventListener(n, e => e.stopPropagation(), { passive: true }));
    handlers(); load(pick(q)); el.querySelector('[data-l="play"]').focus({ preventScroll: true });
  }
  function close() { const l = L; if (!l) return; L = null; hush(); A.removeAttribute("src"); l.el.remove(); document.documentElement.style.overflow = l.of; try { navigator.mediaSession.playbackState = "none"; } catch (e) {} save(); }
  function paint() {
    if (!L) return; const x = L.it, s = L.steps[L.i], f = k => L.el.querySelector(k), ans = s.ph === "ans" || s.ph === "story", h = hard(x.id), now = h && h.d === today();
    L.el.dataset.ph = s.ph; L.el.classList.toggle("qm", !!L.q); L.el.classList.toggle("off", !L.on); L.el.classList.toggle("hit", !!now);
    f("[data-n]").textContent = `오늘 ${cnt(L.q ? "q" : "k") + 1}번째`; f("[data-g]").textContent = L.q ? [x.now ? "오늘 문제" : "", ans ? x.name : ""].filter(Boolean).join(" · ") || "질문" : x.g; f("[data-ko]").textContent = x.ko;
    f("[data-tip]").textContent = L.msg || (s.ph === "ask" ? "듣는 중" : s.ph === "gap" ? (L.q ? "시제와 첫 문장을 속으로 떠올려 보세요" : "속으로 영어로 말해 보세요") : s.ph === "story" ? "이어서 이야기" : "정답");
    if (s.ph !== "story") f("[data-en]").innerHTML = ans ? bold(x.en) : ""; f("[data-w]").textContent = ans ? x.why || "" : "";
    f("[data-hit]").textContent = now ? "✋ 막힌 것으로 표시했어요. 한 번 더 누르면 취소" : h ? "전에 막혔던 거예요. 또 막히면 화면을 누르세요" : "막히면 화면을 누르세요";
    f('[data-l="play"]').textContent = L.on ? "▶ 재생 중" : "⏸ 일시정지됨"; const b = f("[data-bar]"); if (L.bt !== L.tk) { L.bt = L.tk; b.style.animation = "none"; void b.offsetWidth; b.style.animation = s.ph === "gap" ? `v3lsg ${s.sil}ms linear forwards` : "none"; }
    try { navigator.mediaSession.playbackState = L.on ? "playing" : "paused"; } catch (e) {}
  }
  A.addEventListener("timeupdate", () => { if (!L) return; const s = L.steps[L.i]; if (s.ph !== "story" || A.currentTime < s.from - 0.5) return; let k = 1; s.t.forEach((t, i) => { if (i && t[0] - 0.1 <= A.currentTime) k = i; }); const t = sentences(CARDS[L.it.script].text)[k], el = L.el.querySelector("[data-en]"); if (t && el.textContent !== t) el.textContent = t; });
  const seg = () => `<span class="v3seg" role="group" aria-label="쉬는 시간">${[3, 4, 6].map(g => `<button type="button" data-gap="${g}" aria-pressed="${g === GAP}">${g}초</button>`).join("")}</span>`;
  function setGap(g) { GAP = g; ls("v3gap", g); document.querySelectorAll("[data-gap]").forEach(b => b.setAttribute("aria-pressed", String(+b.dataset.gap === g))); if (L && !L.q && L.i < 1) L.steps = steps(L.it); }
  function media() { try { navigator.mediaSession.metadata = new MediaMetadata({ title: L.q ? L.it.name : L.it.ko, artist: L.q ? "질문 → 첫 문장" : "한글 → 영어", album: "Miri Notes 3" }); } catch (e) {} }
  function handlers() { try { const m = navigator.mediaSession, f = (k, g) => m.setActionHandler(k, () => { if (L) g(); }); f("nexttrack", () => jump(1)); f("previoustrack", () => jump(-1)); f("pause", () => { if (L.on) toggle(); }); f("play", () => { if (!L.on) toggle(); }); } catch (e) {} }
  document.addEventListener("visibilitychange", () => { if (!L || !L.on || !document.hidden) return; const s = L.steps[L.i]; if (!s.sil && !s.src) { if (L.i === 0) load(pick(L.q, L.it.id)); else next(); } });   // 기기 음성은 화면이 꺼지면 안 나와서 넘어감
  window.addEventListener("pagehide", () => { if (L) save(); });
  window.addEventListener("keydown", e => { if (!L) return; const k = e.key; if (k === "Escape") { close(); X.home(); } else if (k === " ") { if (e.repeat) return; toggle(); } else if (k === "ArrowRight") jump(1); else if (k === "ArrowLeft") jump(-1); else if (k === "Enter" && !(e.target.closest && e.target.closest(".v3ls button:not(.v3ls-m)"))) hit(); else return; e.preventDefault(); e.stopPropagation(); }, true);

  /* ===== 🎧 회사 화면 ===== */
  const on = () => ls("v3where") === "work";
  const bar = () => `<div class="v3seg v3wh" role="group" aria-label="공부하는 곳">${[["work", "🎧 회사"], ["home", "🗣 집"]].map(([k, t]) => `<button type="button" data-w="${k}" aria-pressed="${(k === "work") === on()}">${t}</button>`).join("")}</div>`;
  const row = (a, ic, t, sm, n, ok) => `<button type="button" class="v3i${ok ? " ok" : ""}" data-w="${a}"><span class="v3dot ic">${ic}</span><span><b>${t}</b><small>${sm}</small></span>${n ? `<em>${n}</em>` : ""}</button>`;
  function work() {
    const k = hardOf(0).length, q = hardOf(1).length, b = bone(), m = b && X.st().memo[b], done = m && m.d === today() && m.a.some(Boolean);
    X.page("home", `${bar()}<div class="card"><h3>일하면서 듣기</h3>
        ${row("k", "🎧", "한글 → 영어", `한글을 듣고 속으로 먼저 말해요 · ${k ? `막힌 문장 ${k}개 먼저` : `${sents().length}문장`}`, cnt("k") ? `오늘 ${cnt("k")}` : "")}
        ${row("q", "💬", "질문 → 첫 문장", `오늘 집에서 말할 질문부터 나와요${q ? ` · 막힌 질문 ${q}개` : ""}`, cnt("q") ? `오늘 ${cnt("q")}` : "")}
        ${row("story", "🔁", "이야기 반복 듣기", "집중이 안 될 때만 틀어 두세요")}
        <div class="v3ls-s"><span>한글 뒤에 쉬는 시간</span>${seg()}</div></div>
      <div class="card"><h3>1~2분 시간 날 때</h3>
        ${row("write", "✍️", k ? "막힌 문장 쓰기" : "문장 쓰기", k ? `한글만 보고 영어로 써요 · ${k}개` : "막힌 문장이 없으면 다른 문장이 나와요")}
        ${b ? row("bone", done ? "✓" : "📝", "낯선 질문 순서 적기", `${E(X.Q(b).name)} · 집에서 이 질문으로 말해요`, "", done) : ""}</div>`, "회사");
  }

  /* ===== 쓰기 ===== */
  let WR = null; const wrote = {};
  const words = t => plain(t).toLowerCase().replace(/’/g, "'").replace(/[^a-z0-9' -]/g, "").split(/[\s-]+/).filter(Boolean);
  function miss(en, my) {   // 정답에서 내가 안 쓴(다르게 쓴) 말
    const o = plain(en).split(/\s+/), a = o.map(w => words(w).join("")), b = words(my), n = a.length, m = b.length, d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
    let i = 0, j = 0, bad = m > d[0][0]; const out = []; while (i < n) { if (j < m && a[i] === b[j]) { out.push(E(o[i])); i++; j++; } else if (j < m && d[i][j + 1] >= d[i + 1][j]) j++; else { out.push(`<u>${E(o[i])}</u>`); bad = true; i++; } } return { html: out.join(" "), bad };
  }
  function write() {
    const l = sents(), h = l.filter(x => hard(x.id) && !wrote[x.id]), r = l.filter(x => !wrote[x.id]).sort((a, b) => (LH["w" + a.id] || 0) - (LH["w" + b.id] || 0)); WR = h[0] || r[0]; if (!WR) { Object.keys(wrote).forEach(k => delete wrote[k]); return write(); }
    X.page("home", `<div class="card v3t"><div class="v3top"><button type="button" class="b sm" data-w="back">← 회사</button><span>${hard(WR.id) ? "막힌 문장" : E(WR.g)}</span></div><p class="v3ko">${E(WR.ko)}</p>
      <textarea class="v3ta" data-my rows="3" lang="en" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false" aria-label="영어로 쓰기" placeholder="영어로 써 보세요"></textarea><div data-ans hidden></div>
      <div class="acts" data-wa><button type="button" class="b test" data-w="ans">정답 보기</button></div></div>`, "쓰기");
  }
  function answer() {
    const my = $q("[data-my]").value.trim(), r = miss(WR.en, my), a = $q("[data-ans]"); a.hidden = false; $q("[data-my]").readOnly = true;
    a.innerHTML = `<p class="v3en${my ? " v3ms" : ""}">${my ? r.html : bold(WR.en)}</p>${my ? `<p class="note">${r.bad ? "빨간 밑줄이 다르게 쓴 곳이에요. 뜻이 같으면 맞은 걸로 해도 돼요." : "정답과 같아요."}</p>` : ""}<p class="note">${E(WR.why || "")}</p>`;
    $q("[data-wa]").innerHTML = `<button type="button" class="b" data-w="no">틀렸어요</button><button type="button" class="b test" data-w="ok">맞았어요</button>`;
  }
  function wrDone(ok) { wrote[WR.id] = 1; LH["w" + WR.id] = Date.now(); ls("v3lh", JSON.stringify(LH)); if (ok) passed(WR.id); else setHard(WR.id, 1); save(); write(); }

  /* ===== 낯선 질문 순서 적기 ===== */
  let BN = "";
  function bone() {   // 오늘 적던 질문 → 오늘 문제 중 낯선 질문 → 아직 안 한 낯선 질문
    const s = X.st(), d = today(), t = Object.keys(s.memo).find(id => s.memo[id].d === d && X.Q(id)); if (t) return t;
    const p = X.plan(), free = id => !s.rec[id] && !s.memo[id] && X.Q(id); return p.nw.find(id => X.Q(id).kind === "new" && !s.memo[id]) || X.orderOf(2).find(free) || D.NEWIDS.find(id => !s.memo[id]) || "";
  }
  function bones(id) {
    BN = id; const it = X.Q(id), ty = D.TYPE[it.type], a = (X.st().memo[id] || {}).a || [], f = [["첫 문장 (영어로)", ty.frame[0][1]], ["순서 1", ""], ["순서 2", ""], ["순서 3", ""], ["끝 문장 (영어로)", ty.frame[ty.frame.length - 1][1]]];
    X.page("home", `<div class="card v3p"><div class="v3top"><button type="button" class="b sm" data-w="back">← 회사</button><span>${E(it.name)} · ${ty.name}</span></div><p class="q">${E(it.q)}</p>
      <div class="acts"><button type="button" class="b sm" data-w="ask">🔊 질문 듣기</button><button type="button" class="b sm" data-w="other">다른 질문</button></div>
      <p class="note">문장을 다 쓰지 말고, 순서는 동사 위주로 짧게 적어요. 시제는 ${ty.tn}예요.</p>
      ${f.map(([l, h], i) => `<label class="v3bn"><span>${l}</span><textarea class="v3ta" rows="${i % 4 ? 1 : 2}" data-bn="${i}" autocapitalize="off" spellcheck="false" placeholder="${E(h)}">${E(a[i] || "")}</textarea></label>`).join("")}
      <div class="acts"><button type="button" class="b test" data-w="back">다 적었어요</button></div><p class="note">적는 대로 저장돼요. 집에서 이 질문을 열면 접힌 채로 들어 있어요.</p></div>`, "순서 적기");
  }
  let BT = 0;
  document.addEventListener("input", e => { const i = e.target.dataset && e.target.dataset.bn; if (i === undefined || !BN) return; const s = X.st(), m = s.memo[BN] = s.memo[BN] || { a: ["", "", "", "", ""] }; m.a[+i] = e.target.value; m.d = today(); if (!m.a.some(x => x.trim())) delete s.memo[BN]; else Object.keys(s.memo).sort((a, b) => s.memo[a].d < s.memo[b].d ? 1 : -1).slice(40).forEach(k => delete s.memo[k]); clearTimeout(BT); BT = setTimeout(save, 400); });

  /* ===== 버튼 ===== */
  document.addEventListener("click", e => {
    const g = e.target.closest && e.target.closest("[data-gap]"); if (g && !L) { setGap(+g.dataset.gap); return; }
    const b = e.target.closest && e.target.closest("[data-w]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const a = b.dataset.w;
    if (a === "work" || a === "home") { ls("v3where", a); X.home(); }
    else if (a === "k" || a === "q") open(a === "q", b);
    else if (a === "story") X.tab("story");
    else if (a === "write") write(); else if (a === "ans") answer(); else if (a === "ok" || a === "no") wrDone(a === "ok");
    else if (a === "bone") bones(bone());
    else if (a === "other") { const s = X.st(), l = D.NEWIDS.filter(id => id !== BN && !s.rec[id] && !s.memo[id]); if (l.length) bones(l[Math.floor(Math.random() * l.length)]); }
    else if (a === "ask") { const u = qsrc(BN); if (u) { A.onended = A.onerror = A.onloadedmetadata = null; A.src = u; A.play().catch(() => {}); } else try { TTSX.start("m", null, "once", X.Q(BN).q, null); } catch (er) {} }
    else if (a === "back") { save(); hush(); work(); }
  }, true);

  V2.v3w = { on, bar, work, close, busy: () => !!L || !!$q("[data-bn],[data-my]"),
    voices() { const o = {}, add = (l, t) => { o[fid(l, t)] = { lang: l, text: t }; }; sents().filter(x => !/^s:/.test(x.id)).forEach(x => { add("k", koSay(x.ko)); add("e", plain(x.en)); }); quests().forEach(x => add("e", x.en)); return o; },   // v3/a/make.py가 만들 목록
    get L() { return L; }, A, sents, quests, steps, silent };
  X.oldSay().then(n => { if (n && on() && !L && $q('[data-w="k"]')) work(); });
  if (!(typeof M !== "undefined" && M)) X.home();
})();
