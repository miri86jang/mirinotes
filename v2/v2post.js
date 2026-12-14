/* 미리노트 v2 — v1 스크립트 실행 뒤에 덮어쓰기 (탭·주제·세트 선택줄, 세트용 메모 표시, 빈출듣기, 모의테스트) */
(function () {
  const VD = () => V2.days;
  const dayOf = n => VD().find(d => d.n === n);
  const cur = () => { try { return +(localStorage.getItem("opic_v2_day") || 1); } catch (e) { return 1; } };
  const stars = s => s >= 5 ? "★★★★★" : s >= 3 ? "★★★" : "";
  const E = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ===== 선택줄: 탭 → 주제 → 세트 ===== */
  window.renderRail = renderRail = function (curN) {
    const d = dayOf(typeof curN === "number" ? curN : cur()) || VD()[0];
    const tab = d.tab, topics = [];
    VD().filter(x => x.tab === tab).forEach(x => { if (!topics.some(t => t.topic === x.topic)) topics.push(x); });
    const tabs = V2.TABS.map(([k, label]) => { const f = VD().find(x => x.tab === k); return f ? `<button class="day v2tab${k === tab && typeof curN === "number" ? " on" : ""}" data-day="${f.n}">${label}</button>` : ""; }).join("");
    const tps = topics.map(t => `<button class="day v2tp${t.topic === d.topic ? " on" : ""}${t.star >= 5 ? " s5" : t.star >= 3 ? " s3" : ""}" data-day="${t.n}">${t.tab === "rp" ? "" : t.icon + " "}${E(t.topic)}${t.star ? ` <i>${stars(t.star)}</i>` : ""}</button>`).join("");
    const sets = VD().filter(x => x.tab === tab && x.topic === d.topic).map(x => `<button class="day v2set${x.n === d.n ? " on" : ""}${x.full ? "" : " soon"}" data-day="${x.n}">${E(x.set)}</button>`).join("");
    const top = V2.mode() === "topic" && typeof curN === "number";
    const tbtn = `<button class="day v2tab v2tt${top ? " on" : ""}" data-v2topic="1" data-n="${d.n}">📚 주제별</button>`;
    if (top) {   // (2.1.0) 📚 주제별: 주제 줄 = 모든 주제, 세트 줄 = 그 주제의 기본 · 14·15 · 롤플레이 세트
      const tt = V2.tt(d.n) || V2.TT[0], TL = { basic: "기본", f1415: "14·15", rp: "🎭" };
      const tps2 = V2.TT.map(t => `<button class="day v2tp${t === tt ? " on" : ""}${t.star >= 5 ? " s5" : t.star >= 3 ? " s3" : ""}" data-day="${t.ns[0]}" data-v2tt="${E(t.name)}">${t.icon} ${E(t.name)}${t.star ? ` <i>${stars(t.star)}</i>` : ""}</button>`).join("");
      const sets2 = tt.ns.map(n => { const x = dayOf(n); return `<button class="day v2set${n === d.n ? " on" : ""}${x.full ? "" : " soon"}" data-day="${n}" data-v2tt="${E(tt.name)}"><small>${TL[x.tab]}</small>${E(x.tab === "rp" ? x.set + " " + x.topic : x.set)}</button>`; }).join("");
      $("#rail").innerHTML = `<div class="v2r v2tabs">${tabs.replace(/ on"/g, '"')}${tbtn}${mockChip("m1", curN).replace(/>[^<]*<\/button>$/, ">🎯 모의테스트</button>")}<button class="day v2fillc${curN === "fill" ? " on" : ""}" data-v2fill="1">🗣 FILLER 연습</button></div><div class="v2r v2tps">${tps2}</div><div class="v2r v2sets">${sets2}</div>`;
      requestAnimationFrame(() => document.querySelectorAll("#rail .v2r").forEach(r => { const on = r.querySelector(".day.on"); if (on) r.scrollLeft += on.getBoundingClientRect().left - r.getBoundingClientRect().left - (r.clientWidth - on.offsetWidth) / 2; }));
      return;
    }
    $("#rail").innerHTML = `<div class="v2r v2tabs">${tabs}${tbtn.replace(" on\"", "\"")}${mockChip("m1", curN).replace(/>[^<]*<\/button>$/, ">🎯 모의테스트</button>")}<button class="day v2fillc${curN === "fill" ? " on" : ""}" data-v2fill="1">🗣 FILLER 연습</button></div><div class="v2r v2tps">${tps}</div><div class="v2r v2sets">${sets}</div>`;
    requestAnimationFrame(() => document.querySelectorAll("#rail .v2r").forEach(r => { const on = r.querySelector(".day.on"); if (on) r.scrollLeft += on.getBoundingClientRect().left - r.getBoundingClientRect().left - (r.clientWidth - on.offsetWidth) / 2; }));
  };
  const lab = document.querySelector("#railrow .raillab"); if (lab) lab.remove();

  /* ===== 세트용 메모: 취소선 · 파란 글씨 =====
     (2.1.0) 카드 스크립트(c.text) = 메모를 반영한 문장 → 듣기·Gemini 음성·녹음 채점 모두 바뀐 문장으로.
     화면은 원문(c.v2base)에 취소선 + 파란 글씨로 그대로 보여 주고, 말하는 문장(남긴 원문·파란 글씨)만 눌러서 듣기 가능 */
  const _sb = scriptBody;
  window.scriptBody = scriptBody = function (c) {
    if (!c || !c.v2ops || !c.v2base) return _sb(c);
    const r = V2.applyOps(c.v2base, c.v2ops), ss = sentences(c.text);
    const S = (i, cls, pre) => `<span class="s${i === 0 ? " mp" : ""}${cls ? " " + cls : ""}" data-i="${i}"${pre ? ` data-pre="${pre}"` : ""} title="누르면 이 문장: 1번 1회 · 2번 무한 반복 · 3번 정지 · 길게 누르면 문장 복사">${deco(c, ss[i] || "")}</span>`;
    const B = (pieces, cls, pre) => pieces.map(is => is.map((i, j) => S(i, cls + (j ? " v2cont" : ""), j ? "" : pre)).join(" "));   // 한 메모에 문장이 여러 개면 기호는 첫 문장에만
    const row = x => [...B(x.preI, "v2b v2new", "+"), x.keepI != null ? S(x.keepI) : `<span class="v2x">${deco(c, x.t)}</span>`, ...B(x.toI, "v2b", "→"), ...B(x.postI, "v2b v2new", "+")].join(" ");
    const body = paras(c.v2base).map(idx => `<p class="para">${idx.map(i => r.rows[i] ? row(r.rows[i]) : "").join(" ")}</p>`).join("");
    const gem = GEM.has(c.id) || (c.v2voice && GEM.has(c.v2voice));
    const head = `<p class="v2memo">✏️ 이 세트용으로 바꿔 말하기 · <s>취소선</s> 빼기 · <b>파란 글씨</b> 대신 말하기 · 🔊 듣기는 바뀐 문장으로${gem ? " (Gemini ✓)" : " · Gemini 음성은 ✨ Gem 또는 🌙 밤에 만들기"}${r.warn || ss.length !== r.sents.length ? ` · <em>⚠️ v1 문장이 바뀌어 메모 위치 확인 필요</em>` : ""}</p>`;
    return head + (typeof ppBox === "function" ? ppBox(body) : body);
  };
  /* 같은 메모를 쓰는 다른 세트 카드(v2voice)는 첫 카드의 Gemini 음성을 같이 씀 */
  if (window.GEM) {
    const _al = GEM.alias;
    GEM.alias = function () {
      const r = _al.apply(this, arguments);
      for (const k in CARDS) { const c = CARDS[k], a = c.v2voice; if (!a || !CARDS[a] || c.text !== CARDS[a].text) continue;
        const ra = this.remote[a], m = this.remote[k]; if (ra && !ra._al && (!m || m._al)) this.remote[k] = Object.assign({}, ra, { _al: 1 });
        const g = this.map[a]; if (g && g.h === this.sig(a) && (!this.map[k] || this.map[k].h !== g.h)) this.map[k] = g; }
      for (const k in CARDS) { const qa = CARDS[k].v2qvoice; if (!qa) continue;   // (2.3.2) 모아 듣기 카드 질문 음성
        const ra = this.remote[qa + "#q"], m = this.remote[k + "#q"]; if (ra && !ra._al && (!m || m._al)) this.remote[k + "#q"] = Object.assign({}, ra, { _al: 1 }); }
      return r;
    };
    try { GEM.alias(); if (typeof paintGem === "function") paintGem(); } catch (e) {}
    /* 공유 목록(remote)을 받은 뒤 같이 쓰는 카드도 바로 연결 */
    const _lr = GEM.loadRemote; GEM.loadRemote = async function () { const r = await _lr.apply(this, arguments);
      for (const k in CARDS) { const c = CARDS[k]; if (!c.v2voice) continue; const v = this.remote[k];
        if (v && v._al && v.h === this.sig(k) && !(this.map[k] && this.map[k].h === v.h)) this.map[k] = { url: this.DIR + "/" + v.f, t: v.t, dur: v.dur, n: v.n, h: v.h, v: v.voice, shared: true, ps: v.ps }; }
      return r; };
    /* 같이 쓰는 카드에서 ✨ Gem을 눌러도 첫 카드 음성을 만들기 */
    const _mk = GEM.make; GEM.make = function (id) { const c = CARDS[id]; return _mk.call(this, c && c.v2voice && CARDS[c.v2voice] ? c.v2voice : id).then(r => { try { this.alias(); paintGem(); } catch (e) {} return r; }); };
  }

  /* ===== 세트 화면 위: 위치 · 빈출듣기 ===== */
  const ids = f => VD().filter(f).flatMap(d => d.groups.flatMap(g => (g.cards || []).map(c => c.id)));
  const _rd = window.renderDay;
  window.renderDay = renderDay = function (n) {
    const r = _rd.apply(this, arguments);
    try {
      if (typeof n === "number") {
        const d = dayOf(n); if (!d) return r;
        try { localStorage.setItem("opic_v2_day", String(n)); } catch (e) {}
        const tabName = (V2.TABS.find(t => t[0] === d.tab) || [])[1] || "";
        const sib = VD().filter(x => x.tab === d.tab && x.topic === d.topic), k = sib.findIndex(x => x.n === n) + 1;
        const bar = document.createElement("div"); bar.className = "v2bar";
        const s5 = ids(x => x.star >= 5 && x.full), s3 = ids(x => x.star >= 3 && x.full);
        const TM = V2.mode() === "topic" && V2.tt(n);
        const tp = TM ? ids(x => TM.ns.includes(x.n) && x.tab !== "rp" && x.full) : ids(x => x.topic === d.topic && (d.tab === "rp" ? x.tab === "rp" : x.tab !== "rp") && x.full);   // 주제 전체 = 이 주제의 기본 + 14·15 세트 전부 (2.2.9: 주제별 보기에서도 롤플레이 빼기)
        const pl = (list, label, title) => `<button type="button" class="b sm hwpl" data-hwpl="${list.join(",")}" data-kind="all" data-wq="1" data-label="${label}" data-state="0" title="${title}">${label}</button>`;
        const crumb = TM ? `📚 주제별 › ${TM.icon} ${E(TM.name)} ${TM.star ? `<i>${stars(TM.star)}</i>` : ""} › <b>${E(tabName)} ${E(d.set)}${d.tab === "rp" ? " " + E(d.topic) : ""}</b> <span>(${TM.ns.indexOf(n) + 1}/${TM.ns.length})</span>`
          : `${E(tabName)} › ${d.icon} ${E(d.topic)} ${d.star ? `<i>${stars(d.star)}</i>` : ""} › <b>${E(d.set)}</b> <span>(${k}/${sib.length})</span>`;
        bar.innerHTML = `<p class="v2crumb">${crumb}</p>
          <p class="v2pl">${pl(tp, "주제전체듣기", "이 주제의 세트 전부(기본 + 14·15) 질문 → 답변 이어서")}${pl(ids(x => x.n === n), "세트듣기", "이 세트 질문 → 답변 이어서 듣기")}${pl(s5, "★5 빈출듣기", "★5 주제 세트 전부 질문 → 답변 이어서")}${pl(s3, "★3 빈출듣기", "★3 이상 주제 세트 전부 질문 → 답변 이어서")}</p>`;
        const h = document.querySelector("#main .dayhead"); if (h) h.after(bar);
        const hb = document.querySelector("#main .hwbar"); if (hb) hb.remove();
        document.querySelectorAll("#main .ofill").forEach(x => { if (!V2.fillHTML) V2.fillHTML = x.innerHTML; });
        document.querySelectorAll("#main .omist, #main .omsyn").forEach(x => x.remove());
        document.title = `${d.short} · Miri Notes 2`;
      }
      if (typeof paintChip === "function") paintChip();
    } catch (e) { console.warn(e); }
    return r;
  };

  /* ===== 모의테스트: 기본 세트 3개(주제 다르게) + 롤플레이 1 + 14·15 1 ===== */
  if (window.MOCK_INFO) { MOCK_INFO.m1.title = "🎯 모의테스트"; MOCK_INFO.m1.range = "전체 세트"; MOCK_INFO.m1.n = ""; }
  const wpick = arr => { const w = arr.map(d => d.star >= 5 ? 3 : d.star >= 3 ? 2 : 1), sum = w.reduce((a, b) => a + b, 0); let r = Math.random() * sum; for (let i = 0; i < arr.length; i++) { r -= w[i]; if (r < 0) return arr[i]; } return arr[arr.length - 1]; };
  /* (2.2.0) 기출 기반 고정 모의테스트 1~10회 (v2/mocks.js) — MOCK_INFO.rN.limit = 1000 + N */
  const MK = () => window.V2MOCKS || [];
  const setNo = x => +((String(x).match(/\d+/) || [])[0] || 0);
  try { MK().forEach(m => { MOCK_INFO["r" + m.no] = { n: m.no, limit: 1000 + m.no, title: "🎯 모의테스트 " + m.no + "회", range: m.mix }; }); } catch (e) {}
  const mkPart = p => {
    if (p.rp) { const d = VD().find(x => x.tab === "rp" && setNo(x.set) === p.rp); return { d, cs: d ? p.ids.map(id => d.groups[0].cards.find(c => c.v2orig === id)).filter(Boolean) : [] }; }
    const d = VD().find(x => x.tab === (p.f ? "f1415" : "basic") && x.topic === p.topic && setNo(x.set) === p.set);
    return { d, cs: d ? d.groups.map(g => g.cards[0]).filter(Boolean) : [] };
  };
  const mkName = p => { const r = mkPart(p); return r.d ? (p.rp ? "🎭 " + r.d.topic : r.d.icon + " " + r.d.topic) + (p.f ? " (14·15)" : "") : "?"; };
  const buildFixed = no => {
    const m = MK().find(x => x.no === no); if (!m) return [];
    const qs = [];
    m.parts.forEach(p => { const r = mkPart(p); if (!r.d) return;
      r.cs.forEach((c, j) => { const g = p.rp ? (c.tslot || "Q1" + (j + 1)) : (r.d.groups[j].topic.split(" ")[0]);
        qs.push({ card: CARDS[c.id], label: `${p.slot} ${p.kind} · ${p.rp ? "롤플레이 " + r.d.topic : r.d.topic + " " + r.d.set} · ${g}` }); }); });
    return qs.filter(x => x.card);
  };
  const _bm0 = function () {
    const qs = [], used = new Set();
    for (let k = 1; k <= 3; k++) {
      const pool = VD().filter(d => d.tab === "basic" && d.full && !used.has(d.topic)); if (!pool.length) break;
      const d = wpick(pool); used.add(d.topic);
      d.groups.forEach((g, j) => qs.push({ card: CARDS[g.cards[0].id], label: `기본 ${k} · ${d.topic} ${d.set} · ${g.topic.split(" ")[0]}` }));
    }
    const rp = VD().filter(d => d.tab === "rp");
    if (rp.length) {
      const d = wpick(rp), cs = d.groups[0].cards, slots = [];
      cs.forEach(c => { const s = c.tslot || (c.tag || "").slice(0, 3); if (!slots.includes(s)) slots.push(s); });
      slots.forEach(s => { const mem = cs.filter(c => (c.tslot || (c.tag || "").slice(0, 3)) === s); const c = mem[Math.floor(Math.random() * mem.length)]; qs.push({ card: CARDS[c.id], label: `롤플레이 · ${d.topic} · ${s}` }); });
    }
    const f = VD().filter(d => d.tab === "f1415" && d.full && !used.has(d.topic));
    if (f.length) { const d = wpick(f); d.groups.forEach(g => qs.push({ card: CARDS[g.cards[0].id], label: `14·15 · ${d.topic} ${d.set} · ${g.topic.split(" ")[0]}` })); }
    return qs.filter(x => x.card);
  };
  window.buildMock = buildMock = function (limit) { return limit > 1000 ? buildFixed(limit - 1000) : _bm0(); };
  const _rm = renderMock;
  window.renderMock = renderMock = function (k) {
    const r = _rm.apply(this, arguments);
    try {
      const ul = document.querySelector("#main .mrules"); if (ul) ul.firstElementChild.innerHTML = "<b>약 14문항</b>: 기본 세트 3개(주제가 서로 다르게, ★ 많은 주제가 더 자주) + 롤플레이 1세트(Q11→Q12→Q13) + 14·15번 1세트. 매번 랜덤이에요.";
      const p = document.querySelector("#main .dayhead .goal"); if (p) p.textContent = "실제 OPIc 순서처럼 세트 단위로 뽑아 풀어 보는 모의테스트예요.";
      const dn = document.querySelector("#main .dayhead .dnum"); if (dn) dn.textContent = "🎯";
      const ms = MK(); if (ms.length) {
        const st = (store._mock || {}), left = ms.filter(m => !st["r" + m.no]).length;
        const rows = ms.map(m => { const r = st["r" + m.no];
          return `<li class="v2mk-r${r ? " done" : ""}"><button class="b sm test" data-m="start" data-k="r${m.no}">${m.no}회</button><span class="v2mk-mix">${E(m.mix)}</span>${r ? `<span class="v2mk-res">✓ ${r.score}점 · ${E(r.level)} (${E(r.date)})</span>` : ""}<div class="v2mk-ps">${m.parts.map(p => `<span class="v2mk-p ${p.kind === "선택" ? "sel" : "pop"}"><small>${E(p.slot)} ${E(p.kind)}</small>${E(mkName(p))}</span>`).join("")}</div>${m.why ? `<p class="note">기출: ${E(m.why)}</p>` : ""}</li>`; }).join("");
        const box = document.createElement("div"); box.className = "card v2mk";
        box.innerHTML = `<h4>📋 기출 모의테스트 ${ms[0].no}~${ms[ms.length - 1].no}회</h4><p class="note">많이 나온 기출 우선 · 5자리(콤보 3 + 롤플레이 + 14·15)를 선택(서베이)·돌발로 나눠 '선택3+돌발2' / '선택2+돌발3'을 번갈아 넣었어요. 아래 '시작하기'는 지금처럼 랜덤이에요.</p><p class="v2mk-left${left <= 1 ? " warn" : ""}">${left ? `안 푼 회차 ${left}개` : "10회 모두 풀었어요"}${left <= 1 ? " · Claude에게 <b>'모의테스트 10회 추가'</b>라고 말해 주세요" : ""}</p><ol class="v2mk-l">${rows}</ol>`;
        const main = document.querySelector("#main .dayhead"); if (main) main.after(box);
      }
    } catch (e) {}
    return r;
  };

  /* (2.1.0) 📚 주제별 ↔ 탭별 바꾸기 */
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target.closest("#rail [data-v2topic]");
    if (t) { e.preventDefault(); e.stopPropagation(); V2.setMode("topic"); const n = cur(); const ok = dayOf(n) && dayOf(n).tt;
      try { ttsStop(); stopTest(true); } catch (er) {} renderDay(ok ? n : V2.TT[0].ns[0], true); return; }
    const k = e.target.closest && e.target.closest("#rail [data-v2tt]"); if (k) { V2.setTT(k.dataset.v2tt); return; }   // 주제·세트 칩: 주제 기억 → v1 data-day 처리로 이어짐
    if (e.target.closest && e.target.closest("#rail .v2tab:not([data-v2topic])")) V2.setMode("");
  }, true);

  /* <base href="../"> 때문에 #링크가 v1으로 넘어가지 않게 */
  document.addEventListener("click", e => { const a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return; e.preventDefault(); const id = a.getAttribute("href").slice(1); const el = id && document.getElementById(id); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); }, true);

  /* PC: 선택줄 가로 스크롤 — 마우스 휠(세로 → 가로) + 마우스로 끌기 */
  document.addEventListener("wheel", e => { const r = e.target.closest && e.target.closest("#rail .v2r"); if (!r || r.scrollWidth <= r.clientWidth) return; const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (!d) return; e.preventDefault(); r.scrollLeft += d; }, { passive: false });
  { let dr = null;
    document.addEventListener("mousedown", e => { const r = e.button === 0 && e.target.closest && e.target.closest("#rail .v2r"); if (r && r.scrollWidth > r.clientWidth) dr = { r, x: e.clientX, s: r.scrollLeft, moved: false }; });
    document.addEventListener("mousemove", e => { if (!dr) return; const dx = e.clientX - dr.x; if (Math.abs(dx) > 5) dr.moved = true; if (dr.moved) { dr.r.scrollLeft = dr.s - dx; dr.r.classList.add("drag"); } });
    document.addEventListener("mouseup", () => { if (dr && dr.moved) { const r = dr.r; const stop = ev => { ev.stopPropagation(); ev.preventDefault(); }; r.addEventListener("click", stop, { capture: true, once: true }); setTimeout(() => r.removeEventListener("click", stop, { capture: true }), 0); r.classList.remove("drag"); } dr = null; }); }

  /* ===== 🗣 FILLER 연습 (v1 'Filler 표현' 박스를 탭 한 화면으로) ===== */
  V2.showFill = function () {
    try { hideReader(); TTSX.stopAll(); stopTest(true); mockCleanup(); } catch (e) {}
    renderRail("fill");
    const body = V2.fillHTML ? V2.fillHTML.replace(/<summary>[\s\S]*?<\/summary>/, "") : "<p>Filler 표현을 불러오지 못했어요. 세트 화면을 한 번 연 뒤 다시 눌러 주세요.</p>";
    $("#main").innerHTML = `<section class="dayhead"><div><h2>🗣 FILLER 연습</h2><p class="goal">막힐 때 쓰는 표현이에요. 표현을 누르면 소리로 들려줘요.</p></div></section><article class="card v2fill">${body}</article>`;
    window.scrollTo(0, 0); try { if (typeof paintChip === "function") paintChip(); } catch (e) {}
  };
  document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest("[data-v2fill]"); if (b) { e.preventDefault(); V2.showFill(); return; }
    const o = e.target.closest && e.target.closest(".v2fill .ok"); if (o && window.speechSynthesis) { const u = new SpeechSynthesisUtterance(o.textContent.replace(/[…—].*$/, "").trim()); u.lang = "en-US"; u.rate = 0.9; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  });

  /* 처음 화면 다시 그리기 (위 덮어쓰기 반영) */
  try { const n = cur(); renderDay(dayOf(n) ? n : VD()[0].n, true); } catch (e) { console.warn(e); }
})();
