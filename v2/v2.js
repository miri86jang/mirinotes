/* 미리노트 v2 — v1 카드(DAYS)로 세트형 DAYS를 만든다. v1 스크립트보다 먼저 실행됨.
   - 세트 하나 = v2의 '일차' 하나 (좌우 스와이프 = 세트 이동, 위아래 = 세트 안 카드)
   - 세트 카드는 원본 카드 복사본(새 id) + aud = 원본 → v1의 음성 연결(alias)로 Gemini 음성 그대로
   - v1 원본 카드는 숨은 일차(n=999)에 그대로 둠 (음성 연결에 필요) */
(function () {
  const TABS = [["basic", "기본"], ["rp", "롤플레이"], ["f1415", "14·15번"]];
  /* 카드 번호를 세트 순서와 상관없이 고정 (질문 Gemini 음성이 번호에 묶이므로) */
  const CODE = { "시험 전 꼭": "mx", "경험 모음": "ex", "음악": "mu", "집": "ho", "집에서 휴가": "va", "음식": "fo", "날씨": "we", "명절": "hd", "지형": "ge", "가구": "fu", "건강": "he", "국내여행": "dt", "해외여행": "ot", "미용실": "hs", "기술": "te", "인터넷": "in", "은행": "ba", "치과": "de", "업무환경": "wp", "음식점": "re", "예약": "ap", "호텔": "ht", "패션": "fa", "재활용": "rc", "산업": "id", "모임": "ga", "교통": "tr", "여가시간": "ft", "가족·친구": "ff", "카페": "ca", "영화": "mv", "해변": "be" };
  const V2 = window.V2 = { TABS, days: [], byTopic: {}, pend: [] };
  /* (2.0.6) 전체듣기 흐름: En = 카드별 키워드(v2/kw.js) · Ko = 기존 한글 흐름. 버튼으로 바꾸고 기억함 (기본 En) */
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  let LANG = "en"; try { if (localStorage.getItem("opic_v2_flow") === "ko") LANG = "ko"; } catch (e) {}
  const paintLang = () => { document.documentElement.classList.toggle("v2en", LANG === "en"); document.querySelectorAll("[data-ul='v2lang']").forEach(b => { b.textContent = LANG === "en" ? "En" : "Ko"; b.classList.toggle("on", LANG === "en"); }); };
  V2.hwLangBtn = () => `<button type="button" class="b sm v2lang${LANG === "en" ? " on" : ""}" data-ul="v2lang" title="흐름: En(키워드) ↔ Ko(한글 흐름)">${LANG === "en" ? "En" : "Ko"}</button>`;
  /* (2.1.7) 전체듣기 '첫문장' 버튼: 누르면 스크립트에서 첫 문장(MP)만 보이기 · 소리는 그대로 · 기억함 */
  let ONE = false; try { ONE = localStorage.getItem("opic_v2_first") === "1"; } catch (e) {}
  const paintOne = () => { document.documentElement.classList.toggle("v2one", ONE); document.querySelectorAll("[data-ul='v2one']").forEach(b => { b.classList.toggle("on", ONE); b.setAttribute("aria-pressed", String(ONE)); }); };
  V2.hwFirstBtn = () => { setTimeout(paintOne, 0); return `<button type="button" class="b sm v2one${ONE ? " on" : ""}" data-ul="v2one" aria-pressed="${ONE}" title="스크립트에서 첫 문장만 보기 (소리는 그대로)">첫문장</button>`; };
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ul='v2one']"); if (!b) return; e.stopPropagation(); e.preventDefault();
    ONE = !ONE; try { localStorage.setItem("opic_v2_first", ONE ? "1" : "0"); } catch (er) {} paintOne(); }, true);
  paintOne();
  V2.flowH = () => { const f = document.querySelector("#upl .v2flow"); return f ? f.offsetHeight : 0; };
  V2.hwFlow = (c, ko) => {
    const K = window.V2KW || {}, kw = (c.v2slot && K[c.v2slot]) || K[c.v2orig] || K[c.aud] || "";
    const en = kw ? `<div class="v2kw">${E(kw)}</div>` : "";
    paintLang();
    return `<div class="v2flow">${en ? `<div class="v2f-en">${en}</div>` : ""}<div class="v2f-ko${en ? "" : " solo"}">${ko || ""}</div></div>`;
  };
  document.addEventListener("click", e => { const b = e.target.closest && e.target.closest("[data-ul='v2lang']"); if (!b) return; e.stopPropagation(); e.preventDefault();
    LANG = LANG === "en" ? "ko" : "en"; try { localStorage.setItem("opic_v2_flow", LANG); } catch (er) {} paintLang(); }, true);
  /* (2.1.0) 세트용 메모를 반영한 '말할 문장' 만들기 → 그 문장으로 v2 전용 Gemini 음성
     반환: text(새 스크립트) · kr(문장별 해석) · rows(화면용: 원래 문장 i마다 [앞에 끼울 것, 원문(빼면 x), 바꾼 것, 뒤에 끼울 것]) */
  const SENT = t => (String(t).match(/[^.!?]+[.!?]+['"]?/g) || [t]).map(x => x.trim()).filter(Boolean);
  V2.applyOps = function (text, ops, kr) {
    const ss = SENT(text), rows = ss.map((t, i) => ({ i, t, pre: [], x: false, to: [], post: [] }));
    let warn = 0;
    (ops || []).forEach(o => {
      if (o.up || o.upOnly) return;   // 형광펜용 (문장 아님)
      const i = o.at != null ? o.at : o.before != null ? o.before : o.after, r = rows[i]; if (!r) { warn++; return; }
      if (o.m && !r.t.replace(/\s+/g, " ").startsWith(o.m)) warn++;
      if (o.add != null) { (o.before != null ? r.pre : r.post).push(o.add); return; }
      r.x = true; if (o.to) r.to.push(o.to);
    });
    const out = [], newKr = []; let n = 0;
    const KO = (window.V2SETS && V2SETS.KO) || {};   // (2.2.2) 파란 글씨 해석
    const put = (txt, k) => SENT(txt).map(x => { out.push(x); newKr.push(k || KO[x] || ""); return n++; });
    rows.forEach(r => {
      r.preI = r.pre.map(t => put(t)); r.keepI = r.x ? null : put(r.t, kr && kr[r.i])[0];
      r.toI = r.to.map(t => put(t)); r.postI = r.post.map(t => put(t));
    });
    return { text: out.join(" "), sents: out, kr: newKr, rows, warn };
  };
  /* (2.1.0) 보기 방식: "" = 탭별(기본·롤플레이·14·15) / "topic" = 📚 주제별 */
  V2.mode = () => { try { return localStorage.getItem("opic_v2_mode") === "topic" ? "topic" : ""; } catch (e) { return ""; } };
  V2.setMode = m => { try { localStorage.setItem("opic_v2_mode", m || ""); } catch (e) {} };
  V2.tt = n => { const d = V2.days.find(x => x.n === n); if (!d || !d.tt) return null; let k = ""; try { k = localStorage.getItem("opic_v2_tt") || ""; } catch (e) {} return V2.TT.find(t => t.name === (d.tt.includes(k) ? k : d.tt[0])); };
  V2.setTT = k => { try { localStorage.setItem("opic_v2_tt", k); } catch (e) {} };
  /* 좌우 스와이프·방향키: 다음 세트 번호 (주제별이면 지금 주제 안 → 끝나면 다음 주제) */
  V2.step = (cur, dir) => {
    if (V2.mode() !== "topic") { const ns = V2.days.filter(d => d.tab !== "rpt").map(d => d.n), i = ns.indexOf(cur); return i < 0 ? null : ns[i + dir]; }
    const seq = []; V2.TT.forEach(t => t.ns.forEach(n => seq.push([t.name, n])));
    const t = V2.tt(cur), i = seq.findIndex(x => x[0] === (t && t.name) && x[1] === cur), nx = i < 0 ? null : seq[i + dir];
    if (!nx) return null; V2.setTT(nx[0]); return nx[1];
  };
  V2.build = function (V1) {
    const ALL = {};
    /* (2.4.0) 피드백용 새 카드(v1에 없음)는 숨은 원본 일차(13일차 묶음)에 넣어 둠 → v1 카드처럼 음성·녹음 그대로 */
    (window.V2FB || []).forEach(f => (f.cards || []).forEach(c => {
      if (V1.some(d => (d.groups || []).some(g => (g.cards || []).some(x => x.id === c.id)))) return;
      const d = V1.find(x => x.n === 13) || V1[V1.length - 1]; d.groups.push({ topic: "🆕 " + f.name + " 새 카드", cards: [JSON.parse(JSON.stringify(c))] });
    }));
    V1.forEach(d => (d.groups || []).forEach(g => (g.cards || []).forEach(c => { ALL[c.id] = c; })));
    const root = id => { let c = ALL[id], k = 0; while (c && c.aud && ALL[c.aud] && k++ < 6) c = ALL[c.aud]; return c ? c.id : id; };
    const copy = (o, nid, extra) => { const c = JSON.parse(JSON.stringify(o)); c.id = nid; c.aud = root(o.id); c.v2orig = o.id; delete c.same; return Object.assign(c, extra || {}); };
    const out = [], VOICE = {}, LATE = []; let n = 0;
    const T = (window.V2SETS && V2SETS.T) || [];
    ["basic", "f1415"].forEach(tab => T.forEach(t => (t[tab] || []).forEach(s => {
      n++; let full = true;
      const day = { n, tab, nomock: !!t.nomock, topic: t.name, icon: t.icon, star: t.star, set: s.label, title: `${t.icon} ${t.name} · ${s.label}`, short: `${t.name} ${s.label}`, groups: [] };
      s.qs.forEach((x, j) => {
        if (!x.id || !ALL[x.id]) {
          full = false; V2.pend.push({ n, k: x.k, name: x.pend || x.id });
          day.groups.push({ topic: x.k, cards: [], pending: { title: "🆕 " + (x.pend || ("카드 없음: " + x.id)), ask: ["새 카드를 v1 미리노트에 넣으면 여기에 자동으로 나타나요."] } });
          return;
        }
        const no = (s.label.match(/\d+/) || ["0"])[0], code = CODE[t.name] || ("t" + T.indexOf(t));
        const c = copy(ALL[x.id], `v2-${code}-${tab === "basic" ? "b" : "f"}${no}-q${j + 1}`, { v2ops: x.ops || null, v2k: x.k, v2slot: `${t.name}|${no}|${x.k.split(" ")[0]}` });
        if (x.en) { c.v2origQ = c.q; c.q = x.en; }   // 세트 자리 질문 = 강의안 사진 질문
        if (x.ops) {   // (2.1.0) 메모 반영 문장이 이 카드의 스크립트 → 음성·녹음 채점·학습도 바뀐 문장으로 (화면은 원문 + 취소선·파란 글씨)
          const r = V2.applyOps(c.text, x.ops, c.kr);
          c.v2base = c.text; c.text = r.text; c.kr = r.kr; delete c.pb;
          x.ops.forEach(o => { if (o.up) c.up = (c.up || []).concat(o.up); if (o.upOnly) c.up = o.upOnly.slice(); });   // 세트용 형광펜 (up = 추가, upOnly = 이것만)
          const vk = c.v2orig + "|" + r.text; if (VOICE[vk]) c.v2voice = VOICE[vk]; else if (t.nomock) LATE.push([c, vk]); else VOICE[vk] = c.id;   // 같은 메모를 쓰는 다른 세트 카드는 음성 하나를 같이 씀 · (2.3.2) 모아 듣기 주제(nomock)는 원래 세트 카드 음성을 따라감
        }
        delete c.ts; delete c.tslot; delete c.tl;
        day.groups.push({ topic: x.k, cards: [c] });
      });
      day.full = full && !t.nomock; out.push(day);   // (2.3.x) nomock 주제(새 카드 모음)는 모의테스트·빈출듣기에서 빼기
    })));
    LATE.forEach(([c, vk]) => { if (VOICE[vk]) c.v2voice = VOICE[vk]; else VOICE[vk] = c.id; });
    /* (2.3.2) 모아 듣기 주제(nomock) 카드의 질문 음성 = 같은 질문을 쓰는 원래 세트 카드 음성 */
    const QOWN = {}; out.forEach(d => { if (d.nomock) return; d.groups.forEach(g => (g.cards || []).forEach(c => { if (c.q && !QOWN[c.q]) QOWN[c.q] = c.id; })); });
    out.forEach(d => { if (!d.nomock) return; d.groups.forEach(g => (g.cards || []).forEach(c => { if (c.q && QOWN[c.q]) c.v2qvoice = QOWN[c.q]; })); });
    /* 롤플레이: v1 Day14 세트 */
    const d14 = V1.find(d => d.n === 14);
    if (d14) {
      const st5 = (V2SETS && V2SETS.RP_STAR5) || [];
      const sets = d14.groups.filter(g => (g.cards || []).length).map(g => ({ g, no: +((g.topic.match(/Set\s*(\d+)/) || [])[1] || 99) }));
      const ro = (V2SETS && V2SETS.RP_ORDER) || st5;   // (2.3.0) 기출 빈도 순서 (없으면 예전처럼 ★ 세트 먼저)
      const ordered = ro.map(k => sets.find(s => s.no === k)).filter(Boolean).concat(sets.filter(s => !ro.includes(s.no)));
      ordered.forEach(({ g, no }) => {
        n++;
        const name = g.topic.replace(/^Set\s*\d+\s*·\s*/, "").replace(/⭐/g, "").replace(/\s+/g, " ").trim();
        const star = st5.includes(no) ? 1 : ((V2SETS && V2SETS.RP_HALF) || []).includes(no) ? 0.5 : 0;   // (2.6.1) 선택주제 ★ 하나 / 돌발 별 없음
        const day = { n, tab: "rp", topic: name, icon: "🎭", star, set: "Set " + no, title: `🎭 ${name} · Set ${no}`, short: `롤플레이 ${name}`, full: true, groups: [] };
        day.groups.push({ topic: "롤플레이 Q11 → Q12 → Q13", cards: g.cards.map(o => { const c = copy(o, `v2-rp${no}-${o.id}`); if (c.ts) c.ts = `v2-rp${no}-${c.ts}`; return c; }) });
        out.push(day);
      });
    }
    /* (2.4.0) 📝 모의테스트 피드백 (v2/feedback.js): 질문+답변 카드 + 강사가 고친 내 실수 박스 · 모의테스트 화면에서 열기 */
    V2.fb = [];
    (window.V2FB || []).forEach(f => {
      n++;
      const day = { n, tab: "fb", fb: f.key, topic: f.name, icon: "📝", star: 0, set: "Q2~15", title: `📝 ${f.name} · 모의테스트 피드백`, short: f.name, full: false, groups: [] };
      f.qs.forEach(x => {
        if (!ALL[x.id]) { day.groups.push({ topic: `Q${x.no} ${x.k}`, cards: [], pending: { title: "🆕 카드 없음: " + x.id, ask: [] } }); return; }
        const c = copy(ALL[x.id], `v2-${f.key}-q${x.no}`, { v2k: `Q${x.no} ${x.k}`, v2fbno: x.no });
        if (x.en) { c.v2origQ = c.q; c.q = x.en; }
        if (x.ops) {   // (2.4.1) 피드백 카드용 바꿔 말하기 (세트 메모와 같은 방식: 화면은 취소선 + 파란 글씨, 음성·채점은 바뀐 문장)
          const r = V2.applyOps(c.text, x.ops, c.kr); c.v2ops = x.ops; c.v2base = c.text; c.text = r.text; c.kr = r.kr; delete c.pb; c.v2plain = 1;   // (2.4.2) 취소선 없이 바뀐 문장만
          x.ops.forEach(o => { if (o.up) c.up = (c.up || []).concat(o.up); });
        }
        c.gr = (x.fb || []).map(([w, r, t]) => ({ wrong: w, right: r, tip: (t ? t + " " : "") + `(${f.name})` }));
        if (!c.gr.length) delete c.gr;
        delete c.ts; delete c.tslot; delete c.tl;
        day.groups.push({ topic: `Q${x.no} ${x.k} · 고칠 곳 ${(x.fb || []).length}개`, cards: [c] });
      });
      out.push(day); V2.fb.push({ f, n });
    });
    out.forEach(d => { (V2.byTopic[d.tab + "|" + d.topic] = V2.byTopic[d.tab + "|" + d.topic] || []).push(d.n); });
    V2.days = out.slice();
    /* (2.1.0) 📚 주제별 보기: 기본 → 14·15 → 롤플레이를 주제 하나로 묶기 */
    const RT = (window.V2SETS && V2SETS.RP_TOPIC) || {}, TT = [];
    const tget = (name, src) => { let x = TT.find(t => t.name === name); if (!x) TT.push(x = { name, icon: src.icon, star: src.star || 0, ns: [] }); return x; };
    T.forEach(t => { const x = tget(t.name, t); ["basic", "f1415"].forEach(tab => out.filter(d => d.tab === tab && d.topic === t.name).forEach(d => x.ns.push(d.n))); });
    const RC = (window.V2SETS && V2SETS.RP_CARD) || {}, RPT = [];
    out.filter(d => d.tab === "rp").sort((a, b) => +a.set.replace(/\D/g, "") - +b.set.replace(/\D/g, "")).forEach(d => {
      const no = +d.set.replace(/\D/g, ""), rc = RC[no];
      if (!rc) {   // 배정표에 없는 세트: 예전처럼 세트 통째로
        const ks = (RT[no] || []).filter(k => TT.some(t => t.name === k));
        (ks.length ? ks : [d.topic]).forEach(k => { const x = tget(k, { icon: "🎭", star: d.star }); x.ns.push(d.n); });
        return;
      }
      /* (2.6.20) 카드 하나씩 주제 배정 → 주제마다 그 주제 카드만 모은 롤플레이 묶음(tab rpt, 주제별 보기 전용) */
      const cs = d.groups[0].cards, by = {};
      cs.forEach(c => ((rc.c && rc.c[c.v2orig]) || rc.all || []).forEach(k => (by[k] = by[k] || []).push(c)));
      Object.keys(by).forEach(k => {
        const ti = Object.keys(by).indexOf(k);
        const sub = by[k].map(o => { const c = JSON.parse(JSON.stringify(o)); c.id = `v2-rt${no}-${ti}-${o.v2orig}`; delete c.ts; return c; });
        n++;
        const dd = { n, tab: "rpt", src: d.n, topic: d.topic, icon: "🎭", star: d.star, set: d.set, title: `🎭 ${d.topic} · ${d.set} → ${k}`, short: `롤플레이 ${d.topic}`, full: false, groups: [{ topic: d.groups[0].topic, cards: sub }] };
        RPT.push(dd); tget(k, { icon: "🎭", star: d.star }).ns.push(n);
      });
    });
    out.push(...RPT); V2.days.push(...RPT);
    TT.forEach(t => t.ns.forEach(n => { const d = out.find(x => x.n === n); (d.tt = d.tt || []).push(t.name); }));
    { const i = TT.findIndex(t => t.name === "경험 모음"); if (i >= 0) TT.push(TT.splice(i, 1)[0]); }   // (2.6.13) 📖 경험 모음은 주제별 맨 뒤
    V2.TT = TT;
    out.push({ n: 999, hid: 1, title: "v1 원본", groups: V1.flatMap(d => d.groups || []).filter(g => (g.cards || []).length).map(g => ({ topic: g.topic, cards: g.cards })) });
    return out;
  };
})();
