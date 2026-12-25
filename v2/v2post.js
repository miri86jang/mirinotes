/* 미리노트 v2 — v1 스크립트 실행 뒤에 덮어쓰기 (탭·주제·세트 선택줄, 세트용 메모 표시, 빈출듣기, 모의테스트) */
(function () {
  const VD = () => V2.days;
  const dayOf = n => VD().find(d => d.n === n);
  const cur = () => { try { return +(localStorage.getItem("opic_v2_day") || 1); } catch (e) { return 1; } };
  const stars = s => s >= 1 ? "★" : s > 0 ? "☆" : "";   // (2.6.1) 선택주제 = ★ 하나, 돌발 = 별 없음
  const E = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ===== 선택줄: 탭 → 주제 → 세트 ===== */
  window.renderRail = renderRail = function (curN) {
    { const dd = typeof curN === "number" && dayOf(curN), mk = typeof curN === "string" && (/^fb:/.test(curN) || (typeof MOCK_INFO !== "undefined" && MOCK_INFO[curN]));
      if ((dd && dd.fb) || mk) { $("#rail").innerHTML = mockRail(dd ? dd.fb : curN.replace(/^fb:/, "")); return; } }   // (2.5.0) 모의테스트 선택줄
    let d = dayOf(typeof curN === "number" ? curN : cur()) || VD()[0];
    if (d.tab === "rpt" && V2.mode() !== "topic") d = dayOf(d.src) || d;   // (2.6.20) 주제별 롤플레이 묶음 → 탭별에서는 원래 세트
    const tab = d.tab, topics = [];
    VD().filter(x => x.tab === tab).forEach(x => { if (!topics.some(t => t.topic === x.topic)) topics.push(x); });
    const tabs = V2.TABS.map(([k, label]) => { const f = VD().find(x => x.tab === k); return f ? `<button class="day v2tab${k === tab && typeof curN === "number" ? " on" : ""}" data-day="${f.n}">${label}</button>` : ""; }).join("");
    const tps = topics.map(t => `<button class="day v2tp${t.topic === d.topic ? " on" : ""}${t.star >= 1 ? " s5" : t.star > 0 ? " s3" : ""}" data-day="${t.n}">${t.tab === "rp" ? "" : t.icon + " "}${E(t.topic)}${t.star ? ` <i>${stars(t.star)}</i>` : ""}</button>`).join("");
    const sets = VD().filter(x => x.tab === tab && x.topic === d.topic).map(x => `<button class="day v2set${x.n === d.n ? " on" : ""}${x.full || x.fb ? "" : " soon"}" data-day="${x.n}">${E(x.set)}</button>`).join("");
    const top = V2.mode() === "topic" && typeof curN === "number";
    const tbtn = `<button class="day v2tab v2tt${top ? " on" : ""}" data-v2topic="1" data-n="${d.n}">📚 주제별</button>`;
    if (top) {   // (2.1.0) 📚 주제별: 주제 줄 = 모든 주제, 세트 줄 = 그 주제의 기본 · 14·15 · 롤플레이 세트
      const tt = V2.tt(d.n) || V2.TT[0], TL = { basic: "기본", f1415: "14·15", rp: "🎭", rpt: "🎭" };
      const tps2 = V2.TT.map(t => `<button class="day v2tp${t === tt ? " on" : ""}${t.star >= 1 ? " s5" : t.star > 0 ? " s3" : ""}" data-day="${t.ns[0]}" data-v2tt="${E(t.name)}">${t.icon} ${E(t.name)}${t.star ? ` <i>${stars(t.star)}</i>` : ""}</button>`).join("");
      const sets2 = tt.ns.map(n => { const x = dayOf(n); return `<button class="day v2set${n === d.n ? " on" : ""}${x.full || x.tab === "rpt" ? "" : " soon"}" data-day="${n}" data-v2tt="${E(tt.name)}"><small>${TL[x.tab]}</small>${E(x.tab === "rp" || x.tab === "rpt" ? x.set + " " + x.topic : x.set)}</button>`; }).join("");
      $("#rail").innerHTML = `<div class="v2r v2tabs">${tbtn}${mockChip("m1", curN).replace(/>[^<]*<\/button>$/, ">🎯 모의테스트</button>")}<button class="day v2fillc${curN === "fill" ? " on" : ""}" data-v2fill="1">🗣 FILLER 연습</button>${tabs.replace(/ on"/g, '"')}</div><div class="v2r v2tps">${tps2}</div><div class="v2r v2sets">${sets2}</div>`;
      requestAnimationFrame(() => document.querySelectorAll("#rail .v2r").forEach(r => { const on = r.querySelector(".day.on"); if (on) r.scrollLeft += on.getBoundingClientRect().left - r.getBoundingClientRect().left - (r.clientWidth - on.offsetWidth) / 2; }));
      return;
    }
    $("#rail").innerHTML = `<div class="v2r v2tabs">${tbtn.replace(" on\"", "\"")}${mockChip("m1", curN).replace(/>[^<]*<\/button>$/, ">🎯 모의테스트</button>")}<button class="day v2fillc${curN === "fill" ? " on" : ""}" data-v2fill="1">🗣 FILLER 연습</button>${tabs}</div><div class="v2r v2tps">${tps}</div><div class="v2r v2sets">${sets}</div>`;
    requestAnimationFrame(() => document.querySelectorAll("#rail .v2r").forEach(r => { const on = r.querySelector(".day.on"); if (on) r.scrollLeft += on.getBoundingClientRect().left - r.getBoundingClientRect().left - (r.clientWidth - on.offsetWidth) / 2; }));
  };
  /* (2.5.0) 모의테스트 선택줄: 탭 줄 + [📝 피드백1 · mock1 · mock2 … · 🎲 랜덤] */
  function mockRail(on) {
    const tabs = V2.TABS.map(([k, label]) => { const f = VD().find(x => x.tab === k); return f ? `<button class="day v2tab" data-day="${f.n}">${label}</button>` : ""; }).join("");
    const st = (typeof store !== "undefined" && store._mock) || {};
    const fbs = (V2.fb || []).map(o => `<button class="day v2set v2mkc fb${on === o.f.key ? " on" : ""}" data-day="${o.n}">📝 ${E(o.f.name)}</button>`).join("");
    const ms = (window.V2MOCKS || []).map(m => `<button class="day v2set v2mkc${on === "r" + m.no ? " on" : ""}${st["r" + m.no] ? " done" : ""}" data-mock="r${m.no}">mock${m.no}${st["r" + m.no] ? " ✓" : ""}</button>`).join("");
    setTimeout(() => document.querySelectorAll("#rail .v2r").forEach(r => { const x = r.querySelector(".day.on"); if (x) r.scrollLeft += x.getBoundingClientRect().left - r.getBoundingClientRect().left - (r.clientWidth - x.offsetWidth) / 2; }), 0);
    return `<div class="v2r v2tabs"><button class="day v2tab v2tt" data-v2topic="1">📚 주제별</button><button class="day mock on" data-mock="m1">🎯 모의테스트</button><button class="day v2fillc" data-v2fill="1">🗣 FILLER 연습</button>${tabs}</div><div class="v2r v2sets"><button class="day v2set v2mkc${on === "drill" ? " on" : ""}" data-dr="home">🔁 다시 연습</button>${fbs}${ms}<button class="day v2set v2mkc${on === "m2" ? " on" : ""}" data-mock="m2">🎲 랜덤</button></div>`;
  }
  const lab = document.querySelector("#railrow .raillab"); if (lab) lab.remove();

  /* ===== 세트용 메모: 취소선 · 파란 글씨 =====
     (2.1.0) 카드 스크립트(c.text) = 메모를 반영한 문장 → 듣기·Gemini 음성·녹음 채점 모두 바뀐 문장으로.
     화면은 원문(c.v2base)에 취소선 + 파란 글씨로 그대로 보여 주고, 말하는 문장(남긴 원문·파란 글씨)만 눌러서 듣기 가능 */
  const _sb = scriptBody;
  window.scriptBody = scriptBody = function (c) {
    if (!c || !c.v2ops || !c.v2base || c.v2plain) return _sb(c);
    const r = V2.applyOps(c.v2base, c.v2ops), ss = sentences(c.text);
    const S = (i, cls, pre) => `<span class="s${i === 0 ? " mp" : ""}${cls ? " " + cls : ""}" data-i="${i}"${pre ? ` data-pre="${pre}"` : ""} title="누르면 이 문장: 1번 1회 · 2번 무한 반복 · 3번 정지 · 길게 누르면 문장 복사">${deco(c, ss[i] || "")}</span>`;
    const B = (pieces, cls, pre) => pieces.map(is => is.map((i, j) => S(i, cls + (j ? " v2cont" : ""), j ? "" : pre)).join(" "));   // 한 메모에 문장이 여러 개면 기호는 첫 문장에만
    const row = x => [...B(x.preI, "v2b v2new", "+"), x.keepI != null ? S(x.keepI) : `<span class="v2x">${deco(c, x.t)}</span>`, ...B(x.toI, "v2b", "→"), ...B(x.postI, "v2b v2new", "+")].join(" ");
    const body = paras(c.v2base).map(idx => `<p class="para">${idx.map(i => r.rows[i] ? row(r.rows[i]) : "").join(" ")}</p>`).join("");
    const gem = GEM.has(c.id) || (c.v2voice && GEM.has(c.v2voice));
    const head = `<p class="v2memo">✏️ 이 세트용으로 바꿔 말하기 · <s>취소선</s> 빼기 · <b>파란 글씨</b> 대신 말하기 · 🔊 듣기는 바뀐 문장으로${gem ? " (Gemini ✓)" : " · Gemini 음성은 ✨ Gem 또는 🌙 밤에 만들기"}${r.warn || ss.length !== r.sents.length ? ` · <em>⚠️ v1 문장이 바뀌어 메모 위치 확인 필요</em>` : ""}</p>`;
    return head + (typeof ppBox === "function" ? ppBox(body) : body);
  };
  /* (2.6.19) 스크립트 맨 아래 * 비상용 메모 (화면만 · 음성·채점에는 안 들어감) */
  const _sb2 = scriptBody;
  window.scriptBody = scriptBody = function (c) {
    const h = _sb2(c), S = (window.V2SETS && V2SETS.SOS) || {}, m = c && (S[c.v2orig] || S[c.aud] || S[c.id]);
    return m ? h + `<p class="v2sos">* 비상용 : ${E(m)}</p>` : h;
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
        const tabName = (V2.TABS.find(t => t[0] === (d.tab === "rpt" ? "rp" : d.tab)) || [])[1] || "";
        const sib = VD().filter(x => x.tab === d.tab && x.topic === d.topic), k = sib.findIndex(x => x.n === n) + 1;
        const bar = document.createElement("div"); bar.className = "v2bar";
        const s5 = ids(x => x.star >= 1 && x.full && x.tab !== "fb"), sh = ids(x => x.star > 0 && x.star < 1 && x.full && x.tab !== "fb"), s3 = ids(x => !(x.star >= 1) && x.full && x.tab !== "fb");   // (2.6.1) 선택주제 / 돌발주제
        const TM = V2.mode() === "topic" && V2.tt(n);
        const tp = d.fb ? ids(x => x.n === n) : TM ? ids(x => TM.ns.includes(x.n) && x.tab !== "rp" && x.full) : ids(x => x.topic === d.topic && (d.tab === "rp" ? x.tab === "rp" : x.tab !== "rp") && x.full);   // 주제 전체 = 이 주제의 기본 + 14·15 세트 전부 (2.2.9: 주제별 보기에서도 롤플레이 빼기)
        const pl = (list, label, title) => `<button type="button" class="b sm hwpl" data-hwpl="${list.join(",")}" data-kind="all" data-wq="1" data-label="${label}" data-state="0" title="${title}">${label}</button>`;
        const crumb = TM ? `📚 주제별 › ${TM.icon} ${E(TM.name)} ${TM.star ? `<i>${stars(TM.star)}</i>` : ""} › <b>${E(tabName)} ${E(d.set)}${d.tab === "rp" || d.tab === "rpt" ? " " + E(d.topic) : ""}</b> <span>(${TM.ns.indexOf(n) + 1}/${TM.ns.length})</span>`
          : `${E(tabName)} › ${d.icon} ${E(d.topic)} ${d.star ? `<i>${stars(d.star)}</i>` : ""} › <b>${E(d.set)}</b> <span>(${k}/${sib.length})</span>`;
        bar.innerHTML = `<p class="v2crumb">${crumb}</p>
          <p class="v2pl">${pl(tp, "주제전체듣기", "이 주제의 세트 전부(기본 + 14·15) 질문 → 답변 이어서")}${pl(ids(x => x.n === n), "세트듣기", "이 세트 질문 → 답변 이어서 듣기")}${pl(s5, "★ 선택주제 듣기", "선택주제(★) 세트 전부 질문 → 답변 이어서")}${pl(sh, "☆ 빈출 돌발 듣기", "자주 나오는 돌발(☆) 세트 전부 질문 → 답변 이어서")}${pl(s3, "돌발주제 듣기", "돌발주제 세트 전부 질문 → 답변 이어서")}</p>`;
        const h = document.querySelector("#main .dayhead"); if (h) h.after(bar);
        if (d.fb && V2.fbBox) bar.insertAdjacentHTML("beforeend", V2.fbBox(d.fb, "day"));   // (2.4.0) 피드백 카드 화면 위: 묶음 녹음 버튼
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
  const wpick = arr => { const w = arr.map(d => d.star >= 1 ? 3 : d.star > 0 ? 2 : 1), sum = w.reduce((a, b) => a + b, 0); let r = Math.random() * sum; for (let i = 0; i < arr.length; i++) { r -= w[i]; if (r < 0) return arr[i]; } return arr[arr.length - 1]; };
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
  /* (2.5.0) 모의테스트 = 선택줄 칸 하나씩: 📝 피드백1 · mock1 · mock2 … · 🎲 랜덤 (한 화면에 한 회) */
  try { MOCK_INFO.m2 = { n: "", limit: 0, title: "🎲 랜덤 모의테스트", range: "전체 세트" }; MK().forEach(m => { MOCK_INFO["r" + m.no].title = "🎯 mock" + m.no; }); } catch (e) {}
  window.renderMock = renderMock = function (k) {
    const r = _rm.apply(this, arguments);
    try {
      const dn = document.querySelector("#main .dayhead .dnum"); if (dn) dn.textContent = "🎯";
      const p = document.querySelector("#main .dayhead .goal"), ul = document.querySelector("#main .mrules");
      const m = /^r\d+$/.test(k) && MK().find(x => "r" + x.no === k);
      if (!m) {
        if (ul) ul.firstElementChild.innerHTML = "<b>약 14문항</b>: 기본 세트 3개(주제가 서로 다르게, 선택주제(★)가 더 자주) + 롤플레이 1세트(Q11→Q12→Q13) + 14·15번 1세트. 매번 랜덤이에요.";
        if (p) p.textContent = "실제 OPIc 순서처럼 세트 단위로 뽑아 풀어 보는 모의테스트예요.";
        return r;
      }
      if (ul) ul.firstElementChild.innerHTML = "<b>약 14문항</b>: 콤보 3세트(Q2~10) + 롤플레이(Q11~13) + 14·15번을 실제 시험 순서 그대로 내요. 매번 같은 문제예요.";
      if (p) p.textContent = `기출 기반 고정 모의테스트 · ${m.mix}`;
      const st = (store._mock || {})[k];
      const box = document.createElement("div"); box.className = "card v2mk";
      box.innerHTML = `<h4>📋 mock${m.no} 문제 구성</h4><div class="v2mk-ps">${m.parts.map(x => `<span class="v2mk-p ${x.kind === "선택" ? "sel" : "pop"}"><small>${E(x.slot)} ${E(x.kind)}</small>${E(mkName(x))}</span>`).join("")}</div>${m.why ? `<p class="note">기출: ${E(m.why)}</p>` : ""}${st ? `<p class="v2mk-res">✓ 지난 결과 ${E(st.level || "-")}${st.v2 ? " · OPIc 종합 등급" : st.score !== undefined ? ` (예전 암기 채점 ${st.score}점)` : ""} (${E(st.date || "")})</p>` : ""}${MK().filter(x => !(store._mock || {})["r" + x.no]).length <= 1 ? `<p class="v2mk-left warn">안 푼 회차가 1개 이하예요 · Claude에게 <b>'모의테스트 10회 추가'</b>라고 말해 주세요</p>` : ""}`;
      const h = document.querySelector("#main .dayhead"); if (h) h.after(box);
    } catch (e) { console.warn(e); }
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

  /* ===== (2.4.0) 📝 모의테스트 피드백: 카드 한 줄 + 묶음 녹음 (제한 시간 없음 · 일시정지 · 다시 듣기 · 저장/보내기) ===== */
  const FBX = () => V2.fb || [];
  const fbOf = key => FBX().find(x => x.f.key === key);
  const fbCards = (key, a, b) => { const o = fbOf(key), d = o && dayOf(o.n); if (!d) return []; return d.groups.map(g => (g.cards || [])[0]).filter(c => c && c.v2fbno >= (a || 0) && c.v2fbno <= (b || 99)); };
  const mmss = s => { s = Math.max(0, Math.floor(s)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };
  /* 녹음 보관: 이 기기 브라우저(IndexedDB)에 묶음별 마지막 녹음 1개 */
  const IDB = { db: null,
    open() { if (this.db) return Promise.resolve(this.db); return new Promise((ok, no) => { try { const r = indexedDB.open("miri_v2_fbrec", 1); r.onupgradeneeded = () => r.result.createObjectStore("rec"); r.onsuccess = () => ok(this.db = r.result); r.onerror = () => no(r.error); } catch (e) { no(e); } }); },
    async get(k) { try { const db = await this.open(); return await new Promise(ok => { const r = db.transaction("rec").objectStore("rec").get(k); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); }); } catch (e) { return null; } },
    async put(k, v) { try { const db = await this.open(); await new Promise(ok => { const t = db.transaction("rec", "readwrite"); t.objectStore("rec").put(v, k); t.oncomplete = ok; t.onerror = ok; }); } catch (e) {} } };
  const recKey = (key, a, b) => `${key}|${a}-${b}`;
  /* (2.6.6) 피드백 질문 Gemini 음성 지금 만들기 (밤 🌙 기다리지 않고, 이 피드백 질문만) */
  const fbQvMiss = key => { try { return fbCards(key).filter(c => c.q && !QV.has(c.id)); } catch (e) { return []; } };
  let FQV = null;
  const fbQvBtn = key => { const m = fbQvMiss(key); if (FQV && FQV.key === key) return `<p class="v2fb-qv"><button type="button" class="b sm" disabled>⏳ 질문 음성 만드는 중… ${FQV.done} / ${FQV.total}</button></p>`;
    return m.length ? `<p class="v2fb-qv"><button type="button" class="b sm test" data-fbqv="${key}">🔊 질문 음성 ${m.length}개 지금 만들기 (Gemini)</button></p>` : `<p class="note">🔊 질문 음성 모두 Gemini ✓</p>`; };
  async function fbQvMake(key) {
    if (FQV) return; if (!AI.key()) { alert("먼저 위쪽 🔑 API 키에 Gemini 키를 넣어 주세요."); try { openKeyBox(); } catch (e) {} return; }
    const ids = fbQvMiss(key).map(c => c.id); if (!ids.length) return;
    FQV = { key, done: 0, total: ids.length }; const re = () => { const o = fbOf(key); if (o && cur() === o.n) renderDay(o.n); };
    re(); const ok = []; let err = null;
    for (const id of ids) {
      try { await QV.make1(id); ok.push(id); } catch (e) { err = e; if (AI.isQuota(e) && /per.?day|daily/i.test(String(e.message || ""))) break; }
      FQV.done++; const b = document.querySelector(".v2fb-qv button"); if (b) b.textContent = `⏳ 질문 음성 만드는 중… ${FQV.done} / ${FQV.total}`;
      await new Promise(r => setTimeout(r, 1200));
    }
    let up = ""; try { if (ok.length) { const n = await QV.upload(ok); up = n === 0 && !SYNC.token() ? " (☁️ 동기화 토큰이 없어서 이 기기에만 저장)" : " · ☁️ 다른 기기에서도 들려요"; } } catch (e) { up = " · ☁️ 공유 실패: " + (e.message || e); }
    FQV = null; try { paintGem(); } catch (e) {} re();
    alert(`🔊 질문 음성 ${ok.length} / ${ids.length}개 만들었어요${up}` + (err && ok.length < ids.length ? `\n못 만든 것: ${ids.length - ok.length}개 (${String(err.message || err).slice(0, 120)})` : ""));
  }
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-fbqv]"); if (!b) return; e.preventDefault(); e.stopPropagation(); fbQvMake(b.dataset.fbqv); }, true);
  V2.fbBox = (key, where) => {
    const o = fbOf(key); if (!o) return "";
    const f = o.f, total = f.qs.reduce((s, x) => s + (x.fb || []).length, 0);
    const chips = fbCards(key).map(c => { const x = f.qs.find(y => y.no === c.v2fbno) || {}; return `<button type="button" class="v2fb-c" data-fbgo="${c.id}"><small>Q${c.v2fbno} · ${(x.fb || []).length ? "고칠 곳 " + x.fb.length : "지적 없음"}</small>${E(x.k || c.tag)}</button>`; }).join("");
    const recs = f.rec.map(([a, b]) => `<button type="button" class="b sm test" data-fbrec="${key}" data-a="${a}" data-b="${b}">🎙 ${a}~${b}번 녹음</button><span class="v2fb-saved" data-fbsaved="${recKey(key, a, b)}"></span>`).join("");
    setTimeout(() => f.rec.forEach(([a, b]) => IDB.get(recKey(key, a, b)).then(r => { document.querySelectorAll(`[data-fbsaved="${recKey(key, a, b)}"]`).forEach(el => { el.textContent = r ? `저장됨 ${mmss(r.sec)} · ${r.date}` : ""; }); })), 0);
    return `<div class="v2fb${where === "day" ? " inday" : ""}">${where === "day" ? "" : `<div class="v2fb-h"><button type="button" class="b sm" data-day="${o.n}">📝 ${E(f.name)}</button><span class="v2mk-mix">${E(f.date.slice(5).replace("-", "/"))} 과제 첨삭 · 고칠 곳 ${total}개</span></div><p class="note">${E(f.src)} · 카드를 누르면 질문+답변 카드로 가요. 카드 안 '✏️ 말할 때 주의'에 이번에 틀린 곳이 있어요.</p><div class="v2fb-l">${chips}</div>`}<p class="v2fb-r">${recs}</p>${fbQvBtn(key)}<p class="note">녹음은 시간 제한 없이 ${f.rec.map(([a, b]) => a + "~" + b + "번").join(", ")}을 각각 한 파일로 녹음해요. 끝나면 다시 듣고 저장·보내기로 과제에 올리면 돼요.</p></div>`;
  };
  /* 모의테스트 화면: 맨 위에 피드백 줄 */
  const _rm2 = window.renderMock;
  window.renderMock = renderMock = function (k) {
    fbStop(true);
    document.documentElement.classList.add("v2fbday");   // 모의테스트 화면도 카드 한 장씩 말고 그대로
    if (k === "m1") { const last = FBX()[FBX().length - 1]; if (last) return renderDay(last.n); if (MK().length) k = "r" + MK()[0].no; }   // 🎯 모의테스트 탭 = 가장 최근 피드백부터
    return _rm2.call(this, k);
  };
  const _rd2 = window.renderDay;
  window.renderDay = renderDay = function (n) {   // (2.5.0) 피드백 화면은 카드 한 장씩 넘기기 말고 아래로 쭉
    fbStop(true); const d = typeof n === "number" && dayOf(n);
    document.documentElement.classList.toggle("v2fbday", !!(d && d.fb));
    return _rd2.apply(this, arguments); };

  /* 묶음 녹음 화면 */
  let FR = null;
  const fbEl = s => document.querySelector("#main .v2fbr " + s);
  function fbTime() { if (!FR) return 0; return (FR.acc + (FR.state === "rec" && !FR.qp && FR.ts ? Date.now() - FR.ts : 0)) / 1000; }
  function fbPaint() {
    if (!FR || !document.querySelector("#main .v2fbr")) return;
    const c = FR.list[FR.i], st = FR.state, live = st === "rec" || st === "pause";
    fbEl("[data-fbn]").textContent = `${FR.a}~${FR.b}번 · ${FR.i + 1} / ${FR.list.length}`;
    const q = fbEl("#fbq"); q.textContent = c ? c.q : ""; q.classList.toggle("blur", !FR.show);
    fbEl("[data-fbk]").textContent = c ? `Q${c.v2fbno} · ${c.v2k.replace(/^Q\d+\s*/, "")}` : "";
    fbEl("[data-fbshow]").textContent = FR.show ? "👁 글자 보임" : "🙈 글자 숨김";
    fbEl("[data-fbprev]").disabled = FR.i <= 0; fbEl("[data-fbnext]").disabled = FR.i >= FR.list.length - 1;
    fbEl("[data-time]").textContent = mmss(fbTime());
    const clk = fbEl("[data-clock]"); clk.classList.toggle("on", st === "rec" && !FR.qp); clk.classList.toggle("pz", st === "pause" || !!FR.qp);
    fbEl("[data-fblive]").textContent = st === "idle" ? "질문을 듣고 준비되면 '● 녹음 시작'. 다음 문제로 넘어가도 녹음은 이어져요."
      : FR.qp ? "🔊 질문 듣는 중 · 녹음 잠깐 멈춤 (끝나면 자동으로 이어서 녹음)"
      : st === "rec" ? "🔴 녹음 중 · 답하고 '다음 ▶'으로 넘어가세요. 다 끝나면 '■ 녹음 끝'"
      : st === "pause" ? "⏸ 일시정지 · '▶ 이어서 녹음'을 누르면 같은 파일에 이어서 녹음돼요"
      : st === "saving" ? "🎧 녹음을 정리하고 있어요…" : "✅ 녹음 완료 · 들어 보고 저장·보내기로 과제에 올리세요";
    fbEl("[data-fbmain]").innerHTML = st === "idle" ? `<button class="b test" data-fbact="start">● 녹음 시작</button>`
      : live ? `${st === "rec" ? `<button class="b" data-fbact="pause">⏸ 일시정지</button>` : `<button class="b test" data-fbact="resume">▶ 이어서 녹음</button>`}<button class="b test rec" data-fbact="stop">■ 녹음 끝</button>`
      : st === "done" ? `<button class="b test" data-fbact="play">${FR.playing ? "⏸ 멈춤" : "▶ 듣기"}</button><button class="b" data-fbact="save"${FR.conv ? " disabled" : ""}>${FR.conv ? "⏳ mp3로 바꾸는 중…" : FR.mp3 ? "📤 mp3 저장·보내기" : "💾 mp3로 저장·보내기"}</button><button class="b test" data-fbact="grade"${FR.grading ? " disabled" : ""}>${FR.grading ? "⏳ 채점 중…" : FR.ai ? "🤖 다시 채점" : "🤖 Gemini 채점"}</button><button class="b" data-fbact="again">🔄 다시 녹음</button>` : "";
    const au = fbEl("audio"); if (au) au.hidden = st !== "done";
    const ai = fbEl("[data-fbai]"); if (ai && !FR.grading) ai.innerHTML = st === "done" && FR.ai ? fbAiHTML(FR) : "";
  }
  async function fbOpen(key, a, b) {
    fbStop(true); try { hideReader(); TTSX.stopAll(); stopTest(true); mockCleanup(); } catch (e) {}
    const o = fbOf(key); if (!o) return;
    document.documentElement.classList.add("v2fbday");
    FR = { key, a, b, list: fbCards(key, a, b), i: 0, state: "idle", acc: 0, ts: 0, show: false, chunks: [], blob: null, url: "", playing: false, qp: 0 };
    renderRail("fb:" + key);
    $("#main").innerHTML = `<section class="mock v2fbr"><p class="progress">📝 ${E(o.f.name)} 묶음 녹음 · <span data-fbn></span></p>
      <div class="card"><p class="v2fbr-k" data-fbk></p><p class="q blur" id="fbq" data-qbox></p>
        <div class="acts" style="margin-bottom:10px"><button class="b sm" data-fbact="prev" data-fbprev>◀ 이전</button><button class="b sm" data-fbact="q">🔊 질문 듣기</button><button class="b sm" data-fbact="show" data-fbshow></button><button class="b sm" data-fbact="next" data-fbnext>다음 ▶</button></div>
        <div class="clock v2fbr-clock" data-clock><b data-time>0:00</b><span>제한 없음</span></div>
        <p class="live" data-fblive></p>
        <div class="v2fb-meter" data-fbmeter hidden><i></i></div><p class="v2fb-warn" data-fbwarn hidden></p>
        <div class="acts" data-fbmain></div>
        <audio controls preload="metadata" hidden></audio>
        <div data-fbai></div>
        <p class="note">질문이 나오는 동안은 녹음이 잠깐 멈춰서 파일엔 내 답변만 들어가요. 녹음은 이 기기에 '${a}~${b}번' 마지막 1개가 저장돼요.</p>
        <div class="acts"><button class="b sm" data-fbact="back">← 모의테스트</button><button class="b sm" data-day="${o.n}">📖 카드 보기</button></div></div></section>`;
    const au = fbEl("audio"); au.addEventListener("play", () => { FR && (FR.playing = true); fbPaint(); }); au.addEventListener("pause", () => { FR && (FR.playing = false); fbPaint(); }); au.addEventListener("ended", () => { FR && (FR.playing = false); fbPaint(); });
    const old = await IDB.get(recKey(key, a, b));
    if (old && FR && FR.key === key && FR.a === a && old.blob) { FR.blob = old.blob; FR.mime = old.mime; FR.acc = old.sec * 1000; FR.state = "done"; FR.url = URL.createObjectURL(old.blob); au.src = FR.url; FR.ai = old.ai || null; FR.aiModel = old.aiModel || ""; }
    FR.tick = setInterval(() => { if (!FR) return; const t = fbEl("[data-time]"); if (t) t.textContent = mmss(fbTime()); fbMeter(); }, 250);
    window.scrollTo(0, 0); fbPaint();
    if (FR.state === "idle") fbQ();
  }
  /* 질문 듣기: 녹음 중이면 잠깐 멈췄다가 질문이 끝나면 이어서 */
  function fbQ() {
    if (!FR) return; const c = FR.list[FR.i]; if (!c) return;
    const recOn = FR.state === "rec" && FR.mr && FR.mr.state === "recording";
    if (recOn) { try { FR.mr.pause(); FR.acc += Date.now() - FR.ts; FR.ts = 0; FR.qp = 1; } catch (e) {} }
    try { TTSX.start("q", c.id, "once"); } catch (e) {}
    clearInterval(FR.qw); const my = Date.now(); FR.qtok = my; let seen = false;
    FR.qw = setInterval(() => {
      if (!FR || FR.qtok !== my) return;
      const st = window.TTSX ? TTSX.state : "idle"; if (st === "playing") seen = true;
      if ((seen || Date.now() - my > 1500) && st !== "playing") { clearInterval(FR.qw); if (FR.qp) { FR.qp = 0; if (FR.state === "rec" && FR.mr && FR.mr.state === "paused") { try { FR.mr.resume(); FR.ts = Date.now(); } catch (e) {} } } fbPaint(); }
    }, 300);
    fbPaint();
  }
  /* (2.5.x) 마이크 소리 막대 + 소리가 안 들어오면 경고 (12/14 무음 녹음 사고 뒤) */
  function fbMeter() {
    const R = FR; if (!R) return; const m = fbEl("[data-fbmeter]"), w = fbEl("[data-fbwarn]"); if (!m) return;
    const live = R.state === "rec" || R.state === "pause"; m.hidden = !live || !R.an;
    if (w) { w.hidden = !(R.lv && R.lv.warned && (live || R.state === "done")); if (!w.hidden) w.textContent = R.lv.heard ? "✅ 이제 마이크 소리가 들어와요" : "⚠️ 마이크 소리가 안 들어와요! '■ 녹음 끝'을 누르고 마이크 설정(블루투스·음소거·다른 앱)을 확인한 뒤 다시 녹음하세요."; }
    if (!live || !R.an) return;
    const a = R.buf || (R.buf = new Float32Array(R.an.fftSize)); R.an.getFloatTimeDomainData(a);
    let sum = 0, pk = 0; for (let i = 0; i < a.length; i++) { const v = a[i]; sum += v * v; if (Math.abs(v) > pk) pk = Math.abs(v); }
    const rms = Math.sqrt(sum / a.length); m.querySelector("i").style.width = Math.min(100, Math.round(rms * 600)) + "%";
    if (R.state !== "rec" || R.qp) return;   // 질문 듣는 중·일시정지는 세지 않음
    const L = R.lv; L.ms += 250; if (pk > 0.01) L.heard = 1;
    if (!L.heard && !L.warned && L.ms >= 20000) { L.warned = 1; fbMeter(); try { navigator.vibrate && navigator.vibrate(400); } catch (e) {} alert("⚠️ 녹음 20초 동안 마이크 소리가 전혀 안 들어왔어요.\n'■ 녹음 끝'을 누르고 마이크 설정을 확인한 뒤 다시 녹음하세요."); }
  }
  async function fbStart() {
    if (!navigator.mediaDevices || !window.MediaRecorder) { alert("이 브라우저는 녹음을 지원하지 않아요."); return; }
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { const l = fbEl("[data-fblive]"); if (l) l.textContent = "마이크 권한이 필요해요. 브라우저 설정에서 마이크를 허용한 뒤 다시 눌러 주세요."; return; }
    if (!FR) return;
    try { TTSX.stopAll(); } catch (e) {}
    const mime = typeof pickMime === "function" ? pickMime() : "";
    const mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    FR.mr = mr; FR.mime = mr.mimeType || mime || "audio/webm"; FR.mp3 = null; FR.conv = 0; FR.chunks = [];
    FR.lv = { ms: 0, heard: 0, warned: 0 }; FR.an = null;
    try { const AC = window.AudioContext || window.webkitAudioContext, ac = new AC(), an = ac.createAnalyser(); an.fftSize = 2048; ac.createMediaStreamSource(stream).connect(an); if (ac.state === "suspended") ac.resume(); FR.ac = ac; FR.an = an; } catch (e) {} FR.acc = 0; FR.ts = Date.now(); FR.state = "rec"; FR.qp = 0;
    if (FR.url) { try { URL.revokeObjectURL(FR.url); } catch (e) {} FR.url = ""; }
    mr.ondataavailable = e => { if (e.data && e.data.size && FR && FR.mr === mr) FR.chunks.push(e.data); };
    mr.start(1000); fbPaint();
  }
  function fbPause() { if (!FR || FR.state !== "rec") return; if (typeof FR.mr.pause !== "function") { alert("이 브라우저는 녹음 일시정지를 지원하지 않아요."); return; }
    try { if (FR.qp) { FR.qp = 0; clearInterval(FR.qw); try { TTSX.stopAll(); } catch (e) {} } else { FR.mr.pause(); FR.acc += Date.now() - FR.ts; } FR.ts = 0; FR.state = "pause"; } catch (e) {} fbPaint(); }
  function fbResume() { if (!FR || FR.state !== "pause") return; try { FR.mr.resume(); FR.ts = Date.now(); FR.state = "rec"; } catch (e) {} fbPaint(); }
  function fbFinish(quiet) {
    return new Promise(ok => {
      if (!FR || !FR.mr || (FR.state !== "rec" && FR.state !== "pause")) return ok();
      const R = FR, mr = R.mr; if (R.state === "rec" && !R.qp && R.ts) R.acc += Date.now() - R.ts; R.ts = 0; R.qp = 0; clearInterval(R.qw); R.state = "saving"; if (!quiet) fbPaint();
      mr.onstop = async () => {
        const blob = new Blob(R.chunks, { type: (R.mime || "audio/webm").split(";")[0] }), sec = R.acc / 1000;
        R.blob = blob; R.ai = null; R.state = "done"; R.mr = null; try { R.ac && R.ac.close(); } catch (e) {} R.an = null;
        await IDB.put(recKey(R.key, R.a, R.b), { blob, mime: R.mime, sec, date: new Date().toISOString().slice(5, 10).replace("-", "/") });
        if (FR === R && !quiet) { R.url = URL.createObjectURL(blob); const au = fbEl("audio"); if (au) au.src = R.url; fbPaint(); }
        ok();
      };
      try { mr.stop(); } catch (e) { mr.onstop(); }
    });
  }
  function fbStop(quiet) {   // 다른 화면으로 가면: 녹음 중이던 건 끝내고 저장
    if (!FR) return; const R = FR; clearInterval(R.tick); clearInterval(R.qw);
    if (R.mr && (R.state === "rec" || R.state === "pause")) fbFinish(true);
    const au = document.querySelector("#main .v2fbr audio"); if (au) try { au.pause(); } catch (e) {}
    FR = null;
  }

  /* ===== (2.6.22) SAIL 성적표와 같은 5종 실수 (시제·수일치·복수·전치사·관사) + 구성 채점 — v2에서만 v1 채점 문구·결과 화면에 덧붙임 ===== */
  const ERT = [["tense", "시제"], ["sv", "수일치"], ["plural", "복수"], ["prep", "전치사"], ["article", "관사"]];
  const ERSUB = { past_to_present: "과거→현재로 샘", present_to_past: "루틴·지금→과거로 샘", perfect: "현재완료 오용", adverb: "시간 부사와 안 맞음", missing: "빠뜨림", extra: "괜히 넣음", wrong: "잘못 고름" };
  const erType = x => ERT.some(t => t[0] === x.type) ? x.type : "other";
  const SAILP = `

EXTRA CHECK — THE SAME 5 ERROR TYPES AS THE LEARNER'S SAIL REPORT (very important):
The learner keeps getting IH, and every report names the same weak points: tense shifts, subject-verb agreement, plurals, prepositions, articles, and paragraph organization. Check every answer word by word for these.
Before checking an answer, decide its base tense from the question: routine / description / present fact = present; past experience = past; past-vs-present comparison = past for "back then" and present for "now". Then check EVERY verb against it, in BOTH directions.
Add these to every per_q item:
  "base_tense": "very short Korean label, e.g. 현재(루틴) / 과거(경험) / 과거→현재(비교)",
  "errors": every error of the 5 types heard in that answer (max 15; tense errors first, then in spoken order), plus at most 3 important errors of type "other". Each one: {"type": "tense | sv | plural | prep | article | other", "sub": "see below, or empty", "said": "exact words heard (the short phrase only)", "fix": "corrected English", "tip": "very short Korean reason"},
  "flow": {"mp": "⭕ or △ or ❌", "order": "⭕ or △ or ❌", "end": "⭕ or △ or ❌", "note": "one short Korean sentence: where the connection between ideas broke"}
"sub" for tense: "past_to_present" (present form inside a past story), "present_to_past" (past form inside a routine or a fact that is true now), "perfect" (present perfect used wrongly, or needed but missing), "adverb" (the verb clashes with a time word in the same sentence, e.g. "these days I went", "a few years ago I go"). Use "adverb" when there is such a time word.
"sub" for article and prep: "missing", "extra" (not needed), "wrong".
"flow": mp = the first sentence gives the main point; order = ideas follow a clear order and are linked; end = a clear closing sentence. In role-plays: mp = says who is calling and why, order = questions or explanation and options follow clearly, end = closing request or thanks.
Counting rules: one mistake = one type only. The same mistake repeated in the answer = list each time. If the learner corrected it right away, do not list it (it is a restart). A correct tense change that the story needs is NOT an error. If you are not sure what you heard, leave it out.
These lists do not set the level by themselves; the level is still one holistic rating.`;
  if (typeof mockPrompt === "function") { const _mp = mockPrompt; window.mockPrompt = mockPrompt = rs => _mp(rs) + SAILP; }
  const sailOK = r => ((r && r.per_q) || []).some(p => p && (p.flow || p.base_tense));   // 예전에 채점한 결과에는 없음
  const sailErrs = r => ((r && r.per_q) || []).reduce((a, p) => a.concat((p && Array.isArray(p.errors) ? p.errors : []).map(x => Object.assign({ no: +p.no }, x))), []);
  function sailCount(r) { const t = {}; ERT.forEach(([k]) => t[k] = 0); sailErrs(r).forEach(x => { const k = erType(x); if (k !== "other") t[k]++; }); return t; }
  const sailHist = () => (typeof store !== "undefined" && Array.isArray(store._v2err) ? store._v2err : []);
  function sailSave(rid, name, r, n) {   // 채점할 때마다 이 기기에 기록 (같은 녹음을 다시 채점하면 바꿔 씀)
    if (!sailOK(r) || !n) return;
    store._v2err = sailHist().filter(h => h.rid !== rid).concat({ rid, name, d: new Date().toLocaleDateString("sv-SE"), lv: r.level || "-", n, t: sailCount(r) }).slice(-30); save();
  }
  const sailAvg = (h, k) => (h.t[k] || 0) / (h.n || 1);
  function sailTop(r, rid, n, qn) {   // 맨 위 5종 합계 + 시제 자세히 + 지난 회차 비교
    if (!sailOK(r)) return "";
    const now = { t: sailCount(r), n: n || 1, lv: r.level || "-" }, hs = sailHist(), at = hs.findIndex(h => h.rid === rid), past = (at < 0 ? hs : hs.slice(0, at)).slice(-4), last = past[past.length - 1];
    const er = sailErrs(r), sub = (ty, ks) => ks.map(k => [ERSUB[k], er.filter(x => erType(x) === ty && x.sub === k)]).filter(x => x[1].length);
    const line = (ty, ks) => sub(ty, ks).map(([nm, xs]) => `${nm} <b>${xs.length}</b> <small>(${[...new Set(xs.map(x => qn(x.no)))].map(E).join(", ")})</small>`).join(" · ");
    const te = line("tense", ["past_to_present", "present_to_past", "perfect", "adverb"]), ar = line("article", ["missing", "extra", "wrong"]);
    const diff = k => { if (!last) return ""; const d = sailAvg(now, k) - sailAvg(last, k); return Math.abs(d) < 0.05 ? `<i class="same">그대로</i>` : d < 0 ? `<i class="down">▼ ${(-d).toFixed(1)}</i>` : `<i class="up">▲ ${d.toFixed(1)}</i>`; };
    return `<div class="v2sail"><h4>SAIL 5종 실수</h4>
      <div class="v2sail-g">${ERT.map(([k, nm]) => `<div><b>${now.t[k]}</b><span>${nm}</span><small>문항당 ${sailAvg(now, k).toFixed(1)}</small>${diff(k)}</div>`).join("")}</div>
      ${te ? `<p>시제: ${te}</p>` : ""}${ar ? `<p>관사: ${ar}</p>` : ""}
      ${past.length ? `<details><summary>지난 회차와 비교 (문항당 실수)</summary><div class="v2sail-w"><table><tr><th>회차</th><th>등급</th>${ERT.map(x => `<th>${x[1]}</th>`).join("")}</tr>${past.map(h => `<tr><td>${E(h.d.slice(5).replace("-", "/"))} ${E(h.name)}</td><td>${E(h.lv)}</td>${ERT.map(([k]) => `<td>${sailAvg(h, k).toFixed(1)}</td>`).join("")}</tr>`).join("")}<tr class="now"><td>이번</td><td>${E(now.lv)}</td>${ERT.map(([k]) => `<td>${sailAvg(now, k).toFixed(1)}</td>`).join("")}</tr></table></div></details>` : ""}
      <p class="note">Gemini가 듣고 센 숫자라 몇 개는 틀릴 수 있어요. 이 비교 기록은 ☁️ 동기화를 켠 내 기기끼리만 공유돼요.</p></div>`;
  }
  function sailQ(p) {   // 문항별: 기준 시제 · 구성 · 틀린 문장
    p = p || {}; const er = Array.isArray(p.errors) ? p.errors : [], f = p.flow || {}, ord = ERT.map(t => t[0]).concat("other"), nm = k => (ERT.find(t => t[0] === k) || [0, "기타"])[1];
    const xs = er.slice().sort((a, b) => ord.indexOf(erType(a)) - ord.indexOf(erType(b)));
    return `${p.base_tense ? `<br><small>기준 시제: <b>${E(p.base_tense)}</b></small>` : ""}${p.flow ? `<br><small>구성: 핵심 문장 ${E(f.mp || "-")} · 순서 ${E(f.order || "-")} · 마무리 ${E(f.end || "-")}${f.note ? ` — ${E(f.note)}` : ""}</small>` : ""}
      ${xs.length ? `<ul class="bad v2er">${xs.map(x => `<li>${x.type ? `<span class="v2et ${erType(x)}">${nm(erType(x))}${ERSUB[x.sub] ? " · " + ERSUB[x.sub] : ""}</span><br>` : ""}❌ ${E(x.said || "")}<br>⭕ <b>${E(x.fix || "")}</b>${x.tip ? ` <small>· ${E(x.tip)}</small>` : ""}</li>`).join("")}</ul>` : ""}`;
  }
  const mkRid = me => me.v2rid || (me.v2rid = "m" + Date.now()), mkN = me => me.res.filter(x => x.blob).length;
  V2.sail = { E, ERT, erType, sailOK, sailQ };   // v2drill.js(🔁 다시 연습)에서 같이 씀
  const drBtn = me => me.v2saved ? `<div class="acts v2dr-go"><button type="button" class="b test" data-dr="home" data-rid="${E(me.v2rid)}">🔁 문항별로 다시 연습하기</button></div>` : "";
  if (typeof mockAiHTML === "function") { const _ma = mockAiHTML; window.mockAiHTML = mockAiHTML = me => {
    const h = _ma(me); try {
      if (!sailOK(me.ai)) return h;
      const d = document.createElement("div"); d.innerHTML = h;
      const top = d.querySelector(".metrics") || d.querySelector(".row"); if (top) top.insertAdjacentHTML("afterend", sailTop(me.ai, mkRid(me), mkN(me), n => n + "번"));
      const hd = [...d.querySelectorAll("h4")].find(x => x.textContent.trim() === "문항별 메모"), ul = hd && hd.nextElementSibling, pq = {}; (me.ai.per_q || []).forEach(p => { pq[+p.no] = p; });
      if (ul) [...ul.children].forEach((li, i) => { const t = li.querySelector("details"), q = me.res[i] && me.res[i].blob ? sailQ(pq[i + 1]) : ""; if (t) t.insertAdjacentHTML("beforebegin", q); else li.insertAdjacentHTML("beforeend", q); });
      if (top) top.insertAdjacentHTML("afterend", drBtn(me));
      return d.innerHTML;
    } catch (e) { console.warn(e); return h; } }; }
  if (typeof showMockResult === "function") { const _sr = showMockResult; window.showMockResult = showMockResult = function () {
    const r = _sr.apply(this, arguments); try { [...document.querySelectorAll("#main .result > .note")].forEach(p => { if (/녹음은 이 화면에만/.test(p.textContent)) p.textContent = M && M.v2saved ? "문항별 녹음과 피드백을 이 기기에 저장했어요. 🎯 모의테스트 → 🔁 다시 연습에서 언제든 볼 수 있어요." : "🤖 채점하면 문항별 녹음과 피드백이 이 기기에 저장돼요. 채점하지 않고 나가면 녹음은 사라져요."; }); } catch (e) {}
    return r; }; }
  if (typeof mockGrade === "function") { const _mg = mockGrade; window.mockGrade = mockGrade = async function (btn) {
    const me = M, was = me && me.ai; const r = await _mg.apply(this, arguments);
    if (me && me.ai && me.ai !== was) {
      const nm = /^r\d+$/.test(me.key) ? "mock" + me.key.slice(1) : String((MOCK_INFO[me.key] || {}).title || me.key).replace(/^\P{L}+/u, "");
      try { sailSave(mkRid(me), nm, me.ai, mkN(me)); } catch (e) { console.warn(e); }
      try { await V2.drillSave(me, mkRid(me), nm); me.v2saved = true; if (M === me) showMockResult(); }   // 문항별 녹음·피드백 저장 → '다시 연습하기' 버튼
      catch (e) { console.warn(e); if (M === me) alert("채점은 됐지만 문항별 녹음을 이 기기에 저장하지 못했어요. 나가기 전에 '⬇️ 녹음 mp3로 받기'를 눌러 주세요."); }
    }
    return r; }; }

  /* ===== (2.6.5) 🤖 묶음 녹음 Gemini 채점 — v1 모의테스트 채점(ACTFL 등급)과 같은 기준 · 녹음 한 파일을 통째로 보내고 문항별로 나눠 듣게 함 ===== */
  function fbPrompt(R) {
    const rs = R.list.map(c => ({ label: c.v2k || c.tag, card: c, blob: 1, total: 0 }));
    const base = typeof mockPrompt === "function" ? mockPrompt(rs) : "You are a certified ACTFL OPIc rater. Return JSON only.";
    return base + `

IMPORTANT — THIS SAMPLE IS DIFFERENT FROM THE USUAL FORMAT:
- This is only PART of a test: questions Q${R.a} to Q${R.b} (${rs.length} questions). Rate the level that this part shows.
- The answers are in ONE continuous audio file (it comes after the question list). The learner answered the questions in the listed order, one after another, without saying the question number. The question audio was not recorded. Use the content to find where each answer starts and ends.
- per_q: number the items 1 to ${rs.length} in the listed order (item 1 = Q${R.a}). Add to each item:
  "start": "m:ss" where that answer starts in the audio,
  "sec": the answer length in seconds.
- If an answer seems to be missing, still give its per_q item with task "❌" and say so in note.`;
  }
  async function fbGrade() {
    const R = FR; if (!R || !R.blob || R.grading) return;
    if (typeof AI === "undefined" || !AI.keys().length) { alert("Gemini 채점은 API 키가 필요해요. 🔑 버튼에서 키를 넣어 주세요."); try { openKeyBox(); } catch (e) {} return; }
    const box = fbEl("[data-fbai]"), say = t => { if (FR === R && box) box.innerHTML = `<div class="ai"><b>${t}</b><p class="note">${Math.round(R.acc / 60000)}분짜리 녹음을 한꺼번에 보내서 1~3분 걸릴 수 있어요. 이 화면에 그대로 있어 주세요.</p></div>`; };
    R.grading = 1; fbPaint();
    try {
      say("🎧 녹음을 채점용으로 줄이는 중…");
      const wav = await toWav16k(R.blob), pcm = new Int16Array(await wav.arrayBuffer(), 44), mp3 = await mockMp3(pcm, 32);
      const qs = R.list.map((c, i) => `${i + 1}. Q${c.v2fbno} [${(c.v2k || "").replace(/^Q\d+\s*/, "")}]\nQUESTION: ${c.q}`).join("\n\n");
      const parts = [{ text: fbPrompt(R) }, { text: "QUESTIONS (in answer order):\n\n" + qs + "\n\nANSWERS — one continuous audio file follows:" }, { inlineData: { mimeType: "audio/mp3", data: await b64(mp3) } }];
      say("🤖 Gemini가 녹음을 듣고 채점하는 중이에요…");
      const txt = await geminiCall(parts, true, m => say(`🤖 Gemini가 녹음을 듣고 채점하는 중이에요… (${MODEL_NAME(m)})`));
      const res = JSON.parse(txt.replace(/^\s*```(json)?|```\s*$/g, "").trim());
      R.ai = res; R.aiModel = AI_LASTMODEL;
      try { const o = fbOf(R.key); sailSave(fbRid(R), `${o ? o.f.name : ""} Q${R.a}~${R.b}`, res, R.list.length); } catch (e) { console.warn(e); }
      const k = recKey(R.key, R.a, R.b), old = await IDB.get(k);
      if (old) { old.ai = res; old.aiModel = R.aiModel; old.aiDate = new Date().toISOString().slice(5, 10).replace("-", "/"); await IDB.put(k, old); }
    } catch (e) {
      if (FR === R && box) box.innerHTML = `<div class="ai"><b>채점하지 못했어요.</b><p class="note">${E(e && e.message || e)}</p></div>`;
      R.grading = 0; if (FR === R) { const keep = box && box.innerHTML; fbPaint(); if (box && !R.ai) box.innerHTML = keep; } return;
    }
    R.grading = 0; if (FR === R) fbPaint();
  }
  const fbRid = R => `fb:${R.key}:${R.a}:${Math.round(R.acc / 1000)}`;
  function fbAiHTML(R) {
    const r = R.ai || {}, crit = r.criteria || {}, pq = {}; (r.per_q || []).forEach(p => { pq[+p.no] = p; });
    const CR = [["task", "과제 수행"], ["text_type", "문장 → 문단"], ["time_frames", "시제"], ["accuracy", "정확도 (문법)"], ["fluency", "유창성"], ["vocabulary", "어휘·표현"], ["comprehensibility", "발음·알아듣기"]];
    const L = (a, f, cls) => (a || []).length ? `<ul class="${cls || ""}">${a.map(f).join("")}</ul>` : "<p class='note'>없음</p>";
    const low = typeof MOCK_LV !== "undefined" && MOCK_LV.indexOf(r.level) < MOCK_LV.indexOf("IH");
    return `<div class="ai"><h4 style="margin-top:0">🤖 Gemini 채점 · Q${R.a}~${R.b} <span class="aimodel">${E(MODEL_NAME(R.aiModel || ""))}</span></h4>
      <div class="row"><div class="grade${low ? " low" : ""}"><b>${E(r.level || "-")}</b><small>이 묶음 등급</small></div><div class="score"><p style="margin:0">${E(r.level_reason || "")}</p><p class="note">녹음 한 파일을 통째로 듣고 매긴 참고 등급이에요 (스크립트 비교 없음 · 문항 구분은 Gemini가 내용으로 나눔).</p></div></div>
      ${sailTop(r, fbRid(R), R.list.length, n => "Q" + ((R.list[n - 1] || {}).v2fbno || n))}
      <h4>다음 등급까지 막힌 점</h4><p>${E(r.next_gap || "")}</p>
      <h4>문항별 고칠 곳</h4><ul class="mlist">${R.list.map((c, i) => { const p = pq[i + 1] || {};
        return `<li><b>Q${c.v2fbno}</b> ${E((c.v2k || "").replace(/^Q\d+\s*/, ""))} ${E(p.task || "")}${p.start ? ` <small>(${E(p.start)}부터${p.sec ? " · 약 " + mmss(+p.sec) : ""})</small>` : ""}<br><small>${E(p.note || "")}</small>${p.pauses !== undefined ? `<br><small>⏸ 멈춤 ${+p.pauses || 0}번 (3초+ ${+p.long_pauses || 0}) · 음/어 ${+p.fillers || 0} · 다시 말하기 ${+p.restarts || 0}</small>` : ""}
          ${sailQ(p)}
          ${p.transcript ? `<details><summary><small>들은 그대로 받아쓰기 ( (...) = 멈춤 )</small></summary><p class="note mktr">${E(p.transcript)}</p></details>` : ""}</li>`; }).join("")}</ul>
      <h4>여러 답변에서 반복된 실수</h4>${L(r.patterns, x => `<li><b>${E(x.issue || "")}</b>${x.where ? ` <small>(${E(x.where)})</small>` : ""}<br>${x.said ? `❌ ${E(x.said)}<br>` : ""}${x.fix ? `⭕ ${E(x.fix)}` : ""}</li>`, "bad")}
      <h4>강점</h4>${L(r.strengths, x => `<li>${E(x)}</li>`, "good")}
      <h4>기준별 평가 (ACTFL)</h4><ul class="mlist">${CR.map(([k, n]) => crit[k] ? `<li><b>${n}</b> — <b>${E(crit[k].lv || "")}</b> · ${E(crit[k].note || "")}</li>` : "").join("")}</ul>
      <h4>다음 연습</h4>${L(r.drills, x => `<li>${E(x)}</li>`)}</div>`;
  }
  /* (2.5.x) 녹음은 mp3로 저장·보내기 (과제 제출용) — lamejs(v1 loadLame)로 이 기기에서 바로 변환, 실패하면 원래 파일 */
  async function toMp3(blob, name) {
    if (typeof loadLame === "function") await loadLame(); if (!window.lamejs) throw new Error("mp3 변환 도구를 불러오지 못했어요");
    const AC = window.AudioContext || window.webkitAudioContext, ac = new AC();
    const ab = await blob.arrayBuffer();
    const buf = await new Promise((ok, no) => { const p = ac.decodeAudioData(ab, ok, no); if (p && p.then) p.then(ok, no); });
    try { ac.close(); } catch (e) {}
    const rate = buf.sampleRate, ch = buf.numberOfChannels, len = buf.length, pcm = new Int16Array(len);
    const d0 = buf.getChannelData(0), d1 = ch > 1 ? buf.getChannelData(1) : null;
    for (let i = 0; i < len; i++) { let v = d1 ? (d0[i] + d1[i]) / 2 : d0[i]; v = Math.max(-1, Math.min(1, v)); pcm[i] = v < 0 ? v * 0x8000 : v * 0x7FFF; }
    const enc = new lamejs.Mp3Encoder(1, rate, 96), out = [], step = 1152 * 200;
    for (let i = 0; i < len; i += step) {   // 조금씩 나눠서 → 긴 녹음도 화면이 멈추지 않게
      for (let k = i; k < Math.min(len, i + step); k += 1152) { const m = enc.encodeBuffer(pcm.subarray(k, Math.min(k + 1152, len))); if (m.length) out.push(new Uint8Array(m)); }
      await new Promise(r => setTimeout(r, 0));
    }
    const f = enc.flush(); if (f.length) out.push(new Uint8Array(f));
    return new File(out, name, { type: "audio/mpeg" });
  }
  const FB_MOBILE = /iPhone|iPad|Android/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  async function fbShare(file, quiet) {   // quiet: 변환 직후 자동 시도(아이폰은 다시 눌러야 공유창이 뜰 수 있음) · PC는 공유창 없이 바로 다운로드
    try { if (FB_MOBILE && navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: file.name }); return true; } }
    catch (e) { if (e && e.name === "AbortError") return true; if (quiet) return false; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(file); a.download = file.name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
    return true;
  }
  async function fbSave() {
    if (!FR || !FR.blob || FR.conv) return; const R = FR, o = fbOf(R.key);
    const base = `${o ? o.f.name : "feedback"}_Q${R.a}-${R.b}_${new Date().toISOString().slice(5, 10).replace("-", "")}`;
    if (R.mp3) { await fbShare(R.mp3); return; }
    R.conv = 1; fbPaint();
    try { R.mp3 = await toMp3(R.blob, base + ".mp3"); }
    catch (e) {
      R.conv = 0; if (FR === R) fbPaint();
      if (!confirm("mp3로 바꾸지 못했어요. (" + (e && e.message || e) + ")\n원래 녹음 파일(m4a 등)로 저장할까요?")) return;
      const ext = /mp4|m4a|aac/.test(R.mime || R.blob.type) ? "m4a" : /ogg/.test(R.mime || "") ? "ogg" : "webm";
      await fbShare(new File([R.blob], base + "." + ext, { type: R.blob.type || "audio/mp4" })); return;
    }
    R.conv = 0; if (FR === R) fbPaint();
    await fbShare(R.mp3, true);   // 바로 안 뜨면 버튼이 '📤 mp3 저장·보내기'로 바뀌어 있어요 → 한 번 더 누르기
  }
  document.addEventListener("click", e => {
    const t = e.target.closest && e.target;
    const g = t && t.closest("[data-fbgo]");
    if (g) { e.preventDefault(); e.stopPropagation(); const c = CARDS[g.dataset.fbgo]; if (!c) return; renderDay(c.day); setTimeout(() => { const el = document.getElementById(c.id); if (el) el.scrollIntoView({ block: "start" }); }, 60); return; }
    const r = t && t.closest("[data-fbrec]");
    if (r) { e.preventDefault(); e.stopPropagation(); fbOpen(r.dataset.fbrec, +r.dataset.a, +r.dataset.b); return; }
    const b = t && t.closest("#main .v2fbr [data-fbact]"); if (!b || !FR) return;
    e.preventDefault(); e.stopPropagation();
    const a = b.dataset.fbact;
    if (a === "start") fbStart();
    else if (a === "pause") fbPause();
    else if (a === "resume") fbResume();
    else if (a === "stop") fbFinish(false);
    else if (a === "q") fbQ();
    else if (a === "show") { FR.show = !FR.show; fbPaint(); }
    else if (a === "prev" || a === "next") { const j = FR.i + (a === "next" ? 1 : -1); if (j < 0 || j >= FR.list.length) return; FR.i = j; try { TTSX.stopAll(); } catch (er) {} fbPaint(); fbQ(); }
    else if (a === "play") { const au = fbEl("audio"); if (!au || !au.src) return; try { TTSX.stopAll(); } catch (er) {} if (au.paused) au.play(); else au.pause(); }
    else if (a === "save") fbSave();
    else if (a === "grade") fbGrade();
    else if (a === "again") { if (!confirm("지금 녹음을 지우고 처음부터 다시 녹음할까요? (저장·보내기를 안 했다면 먼저 해 두세요)")) return; const au = fbEl("audio"); if (au) { au.pause(); au.removeAttribute("src"); } FR.blob = null; FR.ai = null; FR.mp3 = null; FR.acc = 0; FR.i = 0; FR.state = "idle"; fbPaint(); fbQ(); }
    else if (a === "back") { const o = fbOf(FR.key); fbStop(true); if (o) renderDay(o.n); }
  }, true);
  window.addEventListener("pagehide", () => { if (FR && FR.mr) fbFinish(true); });

  /* 처음 화면 다시 그리기 (위 덮어쓰기 반영) */
  try { const n = cur(); renderDay(dayOf(n) ? n : VD()[0].n, true); } catch (e) { console.warn(e); }
})();
