/* 미리노트 v2 — 🔁 다시 연습 (2.6.23)
   모의테스트를 채점하면 문항별 녹음·피드백을 회차별로 저장 → 문항 하나씩 다시 녹음 → 그 문항만 채점 → 처음과 비교.
   저장 = 이 기기 브라우저(IndexedDB "miri_v2_mk"): sess(회차 1개 = 피드백·기록) / aud(녹음, ArrayBuffer)
   v1 파일은 안 건드림. v2post.js 뒤에 불러옴 (V2.sail = 5종 실수 도움 함수) */
(function () {
  const S = V2.sail, E = S.E, $m = () => document.querySelector("#main");
  const today = () => new Date().toLocaleDateString("sv-SE"), md = d => String(d || "").slice(5).replace("-", "/");
  const mmss = s => { s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0"); };

  /* ===== 저장 ===== */
  const DB = { db: null,
    open() { if (this.db) return Promise.resolve(this.db); return new Promise((ok, no) => { const r = indexedDB.open("miri_v2_mk", 1); r.onupgradeneeded = () => { r.result.createObjectStore("sess"); r.result.createObjectStore("aud"); }; r.onsuccess = () => ok(this.db = r.result); r.onerror = () => no(r.error); }); },
    async run(st, mode, f) { const db = await this.open(); return new Promise((ok, no) => { const t = db.transaction(st, mode), q = f(t.objectStore(st)); t.oncomplete = () => ok(q && q.result); t.onerror = t.onabort = () => no(t.error || new Error("저장하지 못했어요")); }); },
    get(st, k) { return this.run(st, "readonly", o => o.get(k)); }, all() { return this.run("sess", "readonly", o => o.getAll()); },
    put(st, k, v) { return this.run(st, "readwrite", o => o.put(v, k)); }, del(st, k) { return this.run(st, "readwrite", o => o.delete(k)); } };
  const putAud = async (k, blob) => DB.put("aud", k, { buf: await blob.arrayBuffer(), type: blob.type || "audio/mpeg" });
  const getAud = async k => { const a = await DB.get("aud", k); return a ? new Blob([a.buf], { type: a.type }) : null; };
  const audKey = (s, it, n) => `${s.rid}|${it.no}|${n}`;   // n = 0 처음 녹음, 1~ 재녹음

  /* 재녹음 한 번(시각 at으로 구분)을 저장된 최신 회차에 끼워 넣음 → 채점 중에 다른 문항을 녹음해도 서로 안 지움 */
  async function saveTry(s, it, t) {
    const put = o => { const i = o.tries.findIndex(x => x.at === t.at); if (i < 0) o.tries.push(t); else o.tries[i] = t; }; put(it);
    const cur = await DB.get("sess", s.rid); if (!cur) return; put(cur.items[it.no - 1]); await DB.put("sess", s.rid, cur);
  }

  /* 채점이 끝난 모의테스트 저장 (v2post.js의 mockGrade 덮어쓰기에서 부름). 다시 채점하면 피드백만 바꾸고 재녹음 기록은 남김 */
  V2.drillSave = async function (me, rid, name) {
    const pq = {}; ((me.ai && me.ai.per_q) || []).forEach(p => { pq[+p.no] = p; });
    const old = await DB.get("sess", rid).catch(() => null);
    const s = { rid, key: me.key, name, d: old ? old.d : today(), at: old ? old.at : Date.now(), lv: me.ai.level || "-", items: me.res.map((x, i) => {
      const o = old && old.items[i]; return { no: i + 1, label: x.label, cid: x.card.id, q: x.card.q, text: x.card.text || "", sec: x.blob ? x.total : 0, p: x.blob ? pq[i + 1] || null : null, tries: o ? o.tries : [] }; }) };
    if (!old) for (let i = 0; i < me.res.length; i++) { const x = me.res[i]; if (x.blob) await putAud(`${rid}|${i + 1}|0`, x.mp3 || x.blob); }
    await DB.put("sess", rid, s);
    try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) {}
    return s;
  };

  /* ===== 계산 ===== */
  const errs = p => (p && Array.isArray(p.errors) ? p.errors : []);
  const five = p => errs(p).filter(x => S.erType(x) !== "other").length;
  const cnt = (p, k) => errs(p).filter(x => S.erType(x) === k).length;
  /* 완료 = 채점한 재녹음 가운데 '처음 틀린 곳'이 다시 나오지 않고(❌ 0) 하나 이상 고쳐 말한 것이 있을 때. 처음 틀린 곳이 없던 문항(건너뛴 문항 포함)은 과제 수행 ⭕면 완료 */
  const tryOk = (it, t) => { if (!t.p) return false; const e = errs(it.p); if (!e.length) return t.p.task === "⭕"; const r = t.re || []; return r.some(x => x.status === "fixed") && !r.some(x => x.status === "again") && r.length >= e.length; };
  const done = it => it.tries.some(t => tryOk(it, t));
  const order = s => s.items.slice().sort((a, b) => (done(a) - done(b)) || (!!b.p - !!a.p) || five(b.p) - five(a.p) || a.no - b.no);

  /* ===== 화면 상태 ===== */
  let D = null;   // { s: 회차, list: 회차들, it: 문항, rec, urls, sort }
  const closeAc = R => { const a = R.ac; R.ac = R.an = null; if (a) a.close().catch(() => {}); };
  function stop() {
    if (!D) return; const R = D.rec; D.rec = null;
    if (R) { clearInterval(R.tick); R.off = true; try { R.mr.state !== "inactive" && R.mr.stop(); } catch (e) {} try { R.stream.getTracks().forEach(t => t.stop()); } catch (e) {} closeAc(R); }
    (D.urls || []).forEach(u => { try { URL.revokeObjectURL(u); } catch (e) {} }); D = null;
  }
  const url = b => { const u = URL.createObjectURL(b); D.urls.push(u); return u; };
  const _mc = mockCleanup; window.mockCleanup = mockCleanup = function () { stop(); return _mc.apply(this, arguments); };   // 다른 화면으로 가면 항상 불림
  const _st = V2.step; V2.step = function () { return D ? null : _st.apply(this, arguments); };   // 연습 화면에서는 좌우 스와이프·←→로 세트가 바뀌지 않게
  const enter = () => { try { hideReader(); TTSX.stopAll(); stopTest(true); } catch (e) {} mockCleanup(); document.documentElement.classList.add("v2fbday"); renderRail("fb:drill"); };

  /* ===== 목록 ===== */
  async function showList(rid) {
    enter(); D = { urls: [], s: null, it: null }; const me = D;
    $m().innerHTML = `<section class="mock v2dr"><div class="card"><p class="note">불러오는 중…</p></div></section>`;
    let list = []; try { list = (await DB.all()).sort((a, b) => b.at - a.at); } catch (e) { console.warn(e); }
    if (D !== me) return;
    if (!list.length) { $m().innerHTML = `<section class="mock v2dr"><div class="card"><h3>🔁 다시 연습</h3><p>아직 저장된 모의테스트가 없어요.</p><p class="note">모의테스트를 끝내고 <b>🤖 OPIc 채점</b>을 하면, 문항별 녹음과 피드백이 여기에 저장돼요. 저장은 채점한 기기에만 돼요.</p></div></section>`; window.scrollTo(0, 0); return; }
    const s = D.s = list.find(x => x.rid === rid) || list[0], ok = s.items.filter(done).length;
    const row = it => { const n = five(it.p), top = S.ERT.map(([k, nm]) => [nm, cnt(it.p, k)]).filter(x => x[1]).map(x => `${x[0]} ${x[1]}`).join(" · ");
      return `<button type="button" class="v2dr-i${done(it) ? " ok" : ""}" data-dr="open" data-no="${it.no}"><span class="v2dr-n">${done(it) ? "✅" : it.p ? n : "–"}</span><span class="v2dr-t"><b>${it.no}번</b> ${E(it.label)}<small>${it.sec ? (top || "5종 실수 없음") : "건너뛴 문항"}${it.tries.length ? ` · 재녹음 ${it.tries.length}번 (${md(it.tries[it.tries.length - 1].d)})` : ""}</small></span></button>`; };
    $m().innerHTML = `<section class="mock v2dr"><div class="card"><h3>🔁 다시 연습</h3>
      <div class="v2dr-s">${list.map(x => `<button type="button" class="b sm${x === s ? " on" : ""}" data-dr="sess" data-rid="${E(x.rid)}">${md(x.d)} ${E(x.name)} · ${E(x.lv)}</button>`).join("")}</div>
      <p><b>${ok} / ${s.items.length}</b> 완료 <span class="note">실수 많은 순이에요. 하루에 위에서 3~5개만 하세요.</span></p>
      ${order(s).map(row).join("")}
      <p class="note">녹음과 피드백은 채점한 이 기기에만 저장돼요. 브라우저 데이터를 지우면 같이 없어져요.</p>
      <div class="acts"><button type="button" class="b sm" data-dr="del">🗑 이 회차 지우기</button></div></div></section>`;
    window.scrollTo(0, 0);
  }

  /* ===== 문항 연습 ===== */
  const ICON = { fixed: "⭕ 고침", again: "❌ 또 틀림", avoided: "△ 이번엔 안 나옴" };
  function cmpHTML(it, t, n) {
    const a = it.p, b = t.p, line = (nm, x, y, tm) => { const d = y - x, v = tm ? mmss : z => z; return `<tr><td>${nm}</td><td>${v(x)}</td><td>${v(y)}</td><td class="${tm || !d ? "" : d < 0 ? "down" : "up"}">${tm ? "" : !d ? "그대로" : (d < 0 ? "▼ " : "▲ ") + Math.abs(d)}</td></tr>`; };
    const rows = a ? S.ERT.map(([k, nm]) => line(nm, cnt(a, k), cnt(b, k))).join("") + line("5종 합계", five(a), five(b)).replace("<tr>", '<tr class="now">') + line("멈춤", +a.pauses || 0, +b.pauses || 0) + line("음/어", +a.fillers || 0, +b.fillers || 0) + line("다시 말하기", +a.restarts || 0, +b.restarts || 0) + line("길이", it.sec, t.sec, 1) : "";
    const e0 = errs(it.p), re = {}; (t.re || []).forEach(x => { re[+x.i] = x; });
    return `<h4>${tryOk(it, t) ? "✅ 완료 — 처음 틀린 말이 다시 안 나왔어요" : "처음과 비교"}</h4>
      ${rows ? `<div class="v2sail"><div class="v2sail-w"><table><tr><th></th><th>처음</th><th>${n}차 재녹음</th><th>변화</th></tr>${rows}</table></div></div>` : `<p class="note">처음에 건너뛴 문항이라 비교할 녹음이 없어요. 길이 ${mmss(t.sec)}</p>`}
      ${e0.length ? `<h4>처음 틀린 곳</h4><ul class="mlist v2dr-re">${e0.map((x, i) => { const r = re[i + 1] || {}; return `<li><b class="${E(r.status || "")}">${ICON[r.status] || "– 확인 못 함"}</b> ${E(x.fix || "")}${r.said ? `<br><small>이번에 한 말: ${E(r.said)}</small>` : ""}</li>`; }).join("")}</ul>` : ""}
      <h4>이번 녹음 피드백 ${E(t.p.task || "")}</h4><p class="note">${E(t.p.note || "")}</p><div class="v2dr-fb">${S.sailQ(t.p).replace(/^<br>/, "")}</div>${trans(t.p)}`;
  }
  const trans = p => p && p.transcript ? `<details><summary><small>들은 그대로 받아쓰기 ( (...) = 멈춤 )</small></summary><p class="note mktr">${E(p.transcript)}</p></details>` : "";
  async function showItem(no) {
    const s = D && D.s; if (!s) return; enter(); D = { urls: [], s, it: s.items.find(x => x.no === +no) }; const me = D, it = D.it, ord = order(s), k = ord.indexOf(it), c = CARDS[it.cid];
    D.next = ord[k + 1]; D.prev = ord[k - 1];
    const e0 = errs(it.p);
    $m().innerHTML = `<section class="mock v2dr"><p class="progress">🔁 ${md(s.d)} ${E(s.name)} · ${it.no}번 · ${E(it.label)}</p>
      <div class="card"><div class="acts"><button type="button" class="b sm" data-dr="list">← 목록</button><button type="button" class="b sm" data-dr="prev"${D.prev ? "" : " disabled"}>◀ 이전</button><button type="button" class="b sm" data-dr="next"${D.next ? "" : " disabled"}>다음 ▶</button></div>
        <p class="q" id="drq">${E(it.q)}</p><div class="acts"><button type="button" class="b sm" data-dr="q">🔊 질문 듣기</button></div>
        <h4>처음 녹음 ${it.sec ? `<small>${mmss(it.sec)}</small>` : ""}</h4>
        ${it.sec ? `<audio controls preload="metadata" data-draud="0"></audio>` : `<p class="note">처음에 건너뛴 문항이에요. 지금 한 번 말해 보세요.</p>`}
        ${it.p ? `<p class="note">${E(it.p.note || "")}</p><h4>고칠 곳 ${e0.length ? e0.length + "개" : "없음"}</h4><div class="v2dr-fb">${S.sailQ(it.p).replace(/^<br>/, "")}</div>${trans(it.p)}` : ""}
        <details class="v2dr-sc" id="${E(it.cid)}" data-id="${E(it.cid)}"><summary>📄 스크립트 보기 <small>(먼저 안 보고 말해 보기)</small></summary><div class="script" data-script>${c && c.text ? scriptBody(c) : `<p>${E(it.text)}</p>`}</div></details></div>
      <div class="card"><h4>🔴 재녹음</h4><p class="note">위 '고칠 곳'만 보고, 스크립트는 접은 채로 질문에 맞게 말하세요.</p>
        <div class="clock" data-drclock><b data-drtime>0:00</b><span>/ 3:00 (최대)</span></div><div class="v2fb-meter" data-drmeter hidden><i></i></div><p class="v2fb-warn" data-drwarn hidden></p>
        <div class="acts" data-dracts></div><div data-drres></div></div></section>`;
    window.scrollTo(0, 0); paint();
    if (it.sec) { const b = await getAud(audKey(s, it, 0)).catch(() => null), el = document.querySelector('[data-draud="0"]'); if (D === me && el) { if (b) el.src = url(b); else el.outerHTML = `<p class="note">저장된 처음 녹음을 찾지 못했어요.</p>`; } }
  }
  async function paint() {
    if (!D || !D.it) return; const me = D, it = D.it, n = it.tries.length, t = it.tries[n - 1], A = document.querySelector("[data-dracts]"), R = document.querySelector("[data-drres]"); if (!A) return;
    A.innerHTML = D.rec ? `<button type="button" class="b test rec" data-dr="stop">■ 녹음 끝</button>` : D.busy ? `<button type="button" class="b" disabled>⏳ ${E(D.busy)}</button>` : `<button type="button" class="b test" data-dr="rec">${n ? "🔄 다시 녹음" : "● 녹음 시작"}</button>${t && !t.p ? `<button type="button" class="b test" data-dr="grade">🤖 이 문항만 채점</button>` : ""}`;
    if (D.rec) { R.innerHTML = ""; return; }
    if (!t) { R.innerHTML = ""; return; }
    document.querySelector("[data-drtime]").textContent = mmss(t.sec);
    R.innerHTML = `<h4>${n}차 재녹음 <small>${md(t.d)} · ${mmss(t.sec)}</small></h4><audio controls preload="metadata" data-draud="${n}"></audio>${D.err ? `<p class="v2fb-warn">채점하지 못했어요. ${E(D.err)}</p>` : ""}${t.p ? cmpHTML(it, t, n) : ""}
      ${n > 1 ? `<details><summary>지난 재녹음 ${n - 1}번</summary><ul class="mlist">${it.tries.slice(0, -1).map((x, i) => `<li>${i + 1}차 · ${md(x.d)} · ${mmss(x.sec)} · ${x.p ? `5종 실수 ${five(x.p)}개${tryOk(it, x) ? " ✅" : ""}` : "채점 안 함"}</li>`).join("")}</ul></details>` : ""}`;
    const b = await getAud(audKey(D.s, it, n)).catch(() => null), el = document.querySelector(`[data-draud="${n}"]`); if (D === me && el && b) el.src = url(b);
  }

  /* 녹음 (최대 3분) */
  async function recStart() {
    if (!D || !D.it || D.rec || D.busy) return; const me = D;
    if (!navigator.mediaDevices || !window.MediaRecorder) { alert("이 브라우저는 녹음을 지원하지 않아요."); return; }
    try { TTSX.stopAll(); } catch (e) {} document.querySelectorAll(".v2dr audio").forEach(a => a.pause());
    let stream; try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); } catch (e) { alert("마이크 권한이 필요해요. 브라우저 설정에서 마이크를 허용한 뒤 다시 눌러 주세요."); return; }
    if (D !== me || me.rec) { stream.getTracks().forEach(t => t.stop()); return; }
    const mime = pickMime(), mr = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream), R = me.rec = { mr, stream, chunks: [], t0: Date.now(), heard: 0 };
    me.err = ""; mr.ondataavailable = e => { if (e.data && e.data.size) R.chunks.push(e.data); };
    try { const AC = window.AudioContext || window.webkitAudioContext; R.ac = new AC(); R.an = R.ac.createAnalyser(); R.an.fftSize = 2048; R.ac.createMediaStreamSource(stream).connect(R.an); if (R.ac.state === "suspended") R.ac.resume(); R.buf = new Float32Array(2048); } catch (e) { R.an = null; }
    mr.onstop = async () => {
      clearInterval(R.tick); stream.getTracks().forEach(t => t.stop()); closeAc(R);
      if (R.off || D !== me) return; me.rec = null;
      const blob = new Blob(R.chunks, { type: (mr.mimeType || mime || "audio/webm").split(";")[0] }), m = document.querySelector("[data-drmeter]"); if (m) m.hidden = true;
      if (!blob.size) { paint(); return; }
      const it = me.it, t = { d: today(), at: Date.now(), sec: R.sec || (Date.now() - R.t0) / 1000, p: null, re: null };
      try { await putAud(audKey(me.s, it, it.tries.length + 1), blob); await saveTry(me.s, it, t); } catch (e) { alert("녹음을 저장하지 못했어요. 기기 저장 공간을 확인해 주세요."); }
      if (D === me) paint();
    };
    mr.start(1000); paint();
    R.tick = setInterval(() => { if (D !== me) return; const sec = (Date.now() - R.t0) / 1000, el = document.querySelector("[data-drtime]"); if (el) el.textContent = mmss(sec);
      const m = document.querySelector("[data-drmeter]"), w = document.querySelector("[data-drwarn]");
      if (R.an && m) { m.hidden = false; R.an.getFloatTimeDomainData(R.buf); let q = 0, pk = 0; for (const v of R.buf) { q += v * v; pk = Math.max(pk, Math.abs(v)); } m.firstElementChild.style.width = Math.min(100, Math.sqrt(q / R.buf.length) * 600) + "%"; if (pk > 0.01) R.heard = 1; if (w) { w.hidden = R.heard || sec < 10; w.textContent = "⚠️ 마이크 소리가 안 들어와요. 마이크 설정을 확인해 주세요."; } }
      if (sec >= 180) recStop(); }, 250);
  }
  function recStop() { const R = D && D.rec; if (!R || R.sec) return; R.sec = Math.min(180, (Date.now() - R.t0) / 1000); try { R.mr.stop(); } catch (e) { R.mr.onstop(); } }

  /* 이 문항만 채점: 모의테스트와 같은 기준 + 처음 틀린 곳을 고쳤는지 */
  function prompt1(it) {
    const e0 = errs(it.p);
    return mockPrompt([{ label: it.label, card: { q: it.q }, blob: 1 }]) + `

IMPORTANT — THIS IS ONE PRACTICE ANSWER, NOT A WHOLE TEST:
- There is only ONE question and ONE answer. The learner re-recorded this answer to fix earlier mistakes. per_q has exactly one item with "no": 1. "level" = the level this one answer shows.
- First count the errors of THIS recording exactly as described above, without looking at the earlier mistakes.
${e0.length ? `- Then add a top-level key "recheck": one item for EVERY earlier mistake listed below: {"i": number in the list, "status": "fixed | again | avoided", "said": "the exact words this time, or empty"}.
  "fixed" = the learner said the same kind of phrase and it is correct now. "again" = the same mistake (same words or the same rule in that phrase) is still there. "avoided" = that phrase did not come up this time. Judge only from what you hear.

EARLIER MISTAKES:
${e0.map((x, i) => `${i + 1}. [${S.erType(x)}] said "${x.said || ""}" → correct "${x.fix || ""}"`).join("\n")}` : ""}`;
  }
  async function grade() {
    if (!D || !D.it || D.busy || D.rec) return; const me = D, it = D.it, n = it.tries.length, t = it.tries[n - 1]; if (!t) return;
    if (!AI.keys().length) { alert("채점은 Gemini API 키가 필요해요. 🔑 버튼에서 키를 넣어 주세요."); try { openKeyBox(); } catch (e) {} return; }
    me.err = ""; me.busy = "이 문항을 채점하는 중…"; paint();
    try {
      const blob = await getAud(audKey(me.s, it, n)); if (!blob) throw new Error("저장된 녹음을 찾지 못했어요.");
      const wav = await toWav16k(blob), mp3 = await mockMp3(new Int16Array(await wav.arrayBuffer(), 44), 32);
      const txt = await geminiCall([{ text: prompt1(it) }, { text: `Q1 [${it.label}]\nQUESTION: ${it.q}\nANSWER (${Math.round(t.sec)} seconds) — audio follows:` }, { inlineData: { mimeType: "audio/mp3", data: await b64(mp3) } }], true);
      const r = JSON.parse(txt.replace(/^\s*```(json)?|```\s*$/g, "").trim()), p = (r.per_q || [])[0]; if (!p) throw new Error("채점 결과가 비어 있어요. 다시 눌러 주세요.");
      t.p = p; t.re = Array.isArray(r.recheck) ? r.recheck : []; await saveTry(me.s, it, t);   // 채점 중에 다른 화면으로 가도 결과는 저장됨
    } catch (e) { me.err = (e && e.message) || String(e); }
    me.busy = ""; if (D === me) paint();
  }

  /* ===== 버튼 ===== */
  document.addEventListener("click", async e => {
    const b = e.target.closest && e.target.closest("[data-dr]"); if (!b) return; e.preventDefault(); e.stopPropagation(); const a = b.dataset.dr;
    if (a === "home") return showList(b.dataset.rid); if (!D) return;
    if (D.rec && ["list", "prev", "next"].includes(a) && !confirm("녹음 중이에요. 지금 나가면 이 녹음은 사라져요. 나갈까요?")) return;
    if (a === "sess") showList(b.dataset.rid);
    else if (a === "list") showList(D.s.rid);
    else if (a === "open") showItem(b.dataset.no);
    else if (a === "prev" && D.prev) showItem(D.prev.no);
    else if (a === "next" && D.next) showItem(D.next.no);
    else if (a === "q") { const c = CARDS[D.it.cid]; if (D.rec) return; if (TTSX.state !== "idle") TTSX.stopAll(); else if (c && c.q === D.it.q) TTSX.start("q", D.it.cid, "once"); else TTSX.start("m", null, "once", D.it.q, document.querySelector("#drq")); }
    else if (a === "rec") recStart();
    else if (a === "stop") recStop();
    else if (a === "grade") grade();
    else if (a === "del") { const s = D.s; if (!confirm(`${md(s.d)} ${s.name}의 녹음과 피드백을 모두 지울까요? 되돌릴 수 없어요.`)) return;
      try { for (const it of s.items) for (let i = 0; i <= it.tries.length; i++) await DB.del("aud", audKey(s, it, i)); await DB.del("sess", s.rid); } catch (er) { alert("지우지 못했어요. 다시 눌러 주세요."); } showList(); }
  }, true);
  V2.drill = showList;
})();
