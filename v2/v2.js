/* 미리노트 v2 — v1 카드(DAYS)로 세트형 DAYS를 만든다. v1 스크립트보다 먼저 실행됨.
   - 세트 하나 = v2의 '일차' 하나 (좌우 스와이프 = 세트 이동, 위아래 = 세트 안 카드)
   - 세트 카드는 원본 카드 복사본(새 id) + aud = 원본 → v1의 음성 연결(alias)로 Gemini 음성 그대로
   - v1 원본 카드는 숨은 일차(n=999)에 그대로 둠 (음성 연결에 필요) */
(function () {
  const TABS = [["basic", "기본"], ["rp", "롤플레이"], ["f1415", "14·15번"]];
  /* 카드 번호를 세트 순서와 상관없이 고정 (질문 Gemini 음성이 번호에 묶이므로) */
  const CODE = { "음악": "mu", "집": "ho", "집에서 휴가": "va", "음식": "fo", "날씨": "we", "명절": "hd", "지형": "ge", "가구": "fu", "건강": "he", "국내여행": "dt", "해외여행": "ot", "미용실": "hs", "기술": "te", "인터넷": "in", "은행": "ba", "치과": "de", "업무환경": "wp", "음식점": "re", "예약": "ap", "호텔": "ht", "패션": "fa", "재활용": "rc", "산업": "id", "모임": "ga", "교통": "tr", "여가시간": "ft", "가족·친구": "ff", "카페": "ca", "영화": "mv", "해변": "be" };
  const V2 = window.V2 = { TABS, days: [], byTopic: {}, pend: [] };
  /* (2.0.6) 전체듣기 흐름: En = 카드별 키워드(v2/kw.js) · Ko = 기존 한글 흐름. 버튼으로 바꾸고 기억함 (기본 En) */
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  let LANG = "en"; try { if (localStorage.getItem("opic_v2_flow") === "ko") LANG = "ko"; } catch (e) {}
  const paintLang = () => { document.documentElement.classList.toggle("v2en", LANG === "en"); document.querySelectorAll("[data-ul='v2lang']").forEach(b => { b.textContent = LANG === "en" ? "En" : "Ko"; b.classList.toggle("on", LANG === "en"); }); };
  V2.hwLangBtn = () => `<button type="button" class="b sm v2lang${LANG === "en" ? " on" : ""}" data-ul="v2lang" title="흐름: En(키워드) ↔ Ko(한글 흐름)">${LANG === "en" ? "En" : "Ko"}</button>`;
  V2.flowH = () => { const f = document.querySelector("#upl .v2flow"); return f ? f.offsetHeight : 0; };
  V2.hwFlow = (c, ko) => {
    const K = window.V2KW || {}, kw = (c.v2slot && K[c.v2slot]) || K[c.v2orig] || K[c.aud] || "";
    const en = kw ? `<div class="v2kw">${E(kw)}</div>` : "";
    paintLang();
    return `<div class="v2flow">${en ? `<div class="v2f-en">${en}</div>` : ""}<div class="v2f-ko${en ? "" : " solo"}">${ko || ""}</div></div>`;
  };
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ul='v2lang']"); if (!b) return; e.stopPropagation(); e.preventDefault();
    LANG = LANG === "en" ? "ko" : "en"; try { localStorage.setItem("opic_v2_flow", LANG); } catch (er) {} paintLang(); }, true);
  V2.build = function (V1) {
    const ALL = {};
    V1.forEach(d => (d.groups || []).forEach(g => (g.cards || []).forEach(c => { ALL[c.id] = c; })));
    const root = id => { let c = ALL[id], k = 0; while (c && c.aud && ALL[c.aud] && k++ < 6) c = ALL[c.aud]; return c ? c.id : id; };
    const copy = (o, nid, extra) => { const c = JSON.parse(JSON.stringify(o)); c.id = nid; c.aud = root(o.id); c.v2orig = o.id; delete c.same; return Object.assign(c, extra || {}); };
    const out = []; let n = 0;
    const T = (window.V2SETS && V2SETS.T) || [];
    ["basic", "f1415"].forEach(tab => T.forEach(t => (t[tab] || []).forEach(s => {
      n++; let full = true;
      const day = { n, tab, topic: t.name, icon: t.icon, star: t.star, set: s.label, title: `${t.icon} ${t.name} · ${s.label}`, short: `${t.name} ${s.label}`, groups: [] };
      s.qs.forEach((x, j) => {
        if (!x.id || !ALL[x.id]) {
          full = false; V2.pend.push({ n, k: x.k, name: x.pend || x.id });
          day.groups.push({ topic: x.k, cards: [], pending: { title: "🆕 " + (x.pend || ("카드 없음: " + x.id)), ask: ["새 카드를 v1 미리노트에 넣으면 여기에 자동으로 나타나요."] } });
          return;
        }
        const no = (s.label.match(/\d+/) || ["0"])[0], code = CODE[t.name] || ("t" + T.indexOf(t));
        const c = copy(ALL[x.id], `v2-${code}-${tab === "basic" ? "b" : "f"}${no}-q${j + 1}`, { v2ops: x.ops || null, v2k: x.k, v2slot: `${t.name}|${no}|${x.k.split(" ")[0]}` });
        if (x.en) { c.v2origQ = c.q; c.q = x.en; }   // 세트 자리 질문 = 강의안 사진 질문
        delete c.ts; delete c.tslot; delete c.tl;
        day.groups.push({ topic: x.k, cards: [c] });
      });
      day.full = full; out.push(day);
    })));
    /* 롤플레이: v1 Day14 세트 */
    const d14 = V1.find(d => d.n === 14);
    if (d14) {
      const st5 = (V2SETS && V2SETS.RP_STAR5) || [];
      const sets = d14.groups.filter(g => (g.cards || []).length).map(g => ({ g, no: +((g.topic.match(/Set\s*(\d+)/) || [])[1] || 99) }));
      const ordered = st5.map(k => sets.find(s => s.no === k)).filter(Boolean).concat(sets.filter(s => !st5.includes(s.no)));
      ordered.forEach(({ g, no }) => {
        n++;
        const name = g.topic.replace(/^Set\s*\d+\s*·\s*/, "").replace(/⭐/g, "").replace(/\s+/g, " ").trim();
        const star = st5.includes(no) ? 5 : 0;
        const day = { n, tab: "rp", topic: name, icon: "🎭", star, set: "Set " + no, title: `🎭 ${name} · Set ${no}`, short: `롤플레이 ${name}`, full: true, groups: [] };
        day.groups.push({ topic: "롤플레이 Q11 → Q12 → Q13", cards: g.cards.map(o => { const c = copy(o, `v2-rp${no}-${o.id}`); if (c.ts) c.ts = `v2-rp${no}-${c.ts}`; return c; }) });
        out.push(day);
      });
    }
    out.forEach(d => { (V2.byTopic[d.tab + "|" + d.topic] = V2.byTopic[d.tab + "|" + d.topic] || []).push(d.n); });
    V2.days = out.slice();
    out.push({ n: 999, hid: 1, title: "v1 원본", groups: V1.flatMap(d => d.groups || []).filter(g => (g.cards || []).length).map(g => ({ topic: g.topic, cards: g.cards })) });
    return out;
  };
})();
