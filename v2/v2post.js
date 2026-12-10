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
    $("#rail").innerHTML = `<div class="v2r v2tabs">${tabs}${mockChip("m1", curN).replace(/>[^<]*<\/button>$/, ">🎯 모의테스트</button>")}<button class="day v2fillc${curN === "fill" ? " on" : ""}" data-v2fill="1">🗣 FILLER 연습</button></div><div class="v2r v2tps">${tps}</div><div class="v2r v2sets">${sets}</div>`;
    requestAnimationFrame(() => document.querySelectorAll("#rail .v2r").forEach(r => { const on = r.querySelector(".day.on"); if (on) r.scrollLeft += on.getBoundingClientRect().left - r.getBoundingClientRect().left - (r.clientWidth - on.offsetWidth) / 2; }));
  };
  const lab = document.querySelector("#railrow .raillab"); if (lab) lab.remove();

  /* ===== 세트용 메모: 취소선 · 파란 글씨 ===== */
  const _sb = scriptBody;
  window.scriptBody = scriptBody = function (c) {
    const h = _sb(c); if (!c || !c.v2ops) return h;
    const t = document.createElement("div"); t.innerHTML = h;
    const sp = i => t.querySelector(`span.s[data-i="${i}"]`);
    const blue = (txt, cls) => { const b = document.createElement("span"); b.className = "v2b " + (cls || ""); b.textContent = txt; return b; };
    let warn = 0;
    c.v2ops.forEach(o => {
      const i = o.at != null ? o.at : o.before != null ? o.before : o.after; const s = sp(i); if (!s) { warn++; return; }
      if (o.m && !s.textContent.replace(/\s+/g, " ").trim().startsWith(o.m)) warn++;
      if (o.add != null) { const b = blue("+ " + o.add, "v2new"); if (o.before != null) s.before(b); else s.after(b); return; }
      s.classList.add("v2x");
      if (o.to) { let a = s; while (a.nextSibling && a.nextSibling.classList && a.nextSibling.classList.contains("v2b")) a = a.nextSibling; a.after(blue("→ " + o.to)); }
    });
    const head = `<p class="v2memo">✏️ 이 세트용으로 바꿔 말하기 · <s>취소선</s> 빼기 · <b>파란 글씨</b> 대신 말하기 · 음성은 원본 그대로${warn ? ` · <em>⚠️ v1 문장이 바뀌어 메모 위치 확인 필요</em>` : ""}</p>`;
    return head + t.innerHTML;
  };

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
        const tp = ids(x => x.topic === d.topic && (d.tab === "rp" ? x.tab === "rp" : x.tab !== "rp") && x.full);   // 주제 전체 = 이 주제의 기본 + 14·15 세트 전부
        const pl = (list, label, title) => `<button type="button" class="b sm hwpl" data-hwpl="${list.join(",")}" data-kind="all" data-wq="1" data-label="${label}" data-state="0" title="${title}">${label}</button>`;
        bar.innerHTML = `<p class="v2crumb">${E(tabName)} › ${d.icon} ${E(d.topic)} ${d.star ? `<i>${stars(d.star)}</i>` : ""} › <b>${E(d.set)}</b> <span>(${k}/${sib.length})</span></p>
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
  window.buildMock = buildMock = function () {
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
  const _rm = renderMock;
  window.renderMock = renderMock = function (k) {
    const r = _rm.apply(this, arguments);
    try {
      const ul = document.querySelector("#main .mrules"); if (ul) ul.firstElementChild.innerHTML = "<b>약 14문항</b>: 기본 세트 3개(주제가 서로 다르게, ★ 많은 주제가 더 자주) + 롤플레이 1세트(Q11→Q12→Q13) + 14·15번 1세트. 매번 랜덤이에요.";
      const p = document.querySelector("#main .dayhead .goal"); if (p) p.textContent = "실제 OPIc 순서처럼 세트 단위로 뽑아 풀어 보는 모의테스트예요.";
      const dn = document.querySelector("#main .dayhead .dnum"); if (dn) dn.textContent = "🎯";
    } catch (e) {}
    return r;
  };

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
