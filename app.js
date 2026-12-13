const $ = (s) => document.querySelector(s);
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const byId = Object.fromEntries(PLACES.map((p) => [p.id, p]));

/* ── 화면 전환: #map/geo 처럼 뒤에 장소 id를 붙이면 지도에서 그 장소를 연다 ── */
function route() {
  const [view, arg] = (location.hash.slice(1) || "home").split("/");
  const name = document.getElementById(view)?.classList.contains("view") ? view : "home";
  document.querySelectorAll(".view").forEach((v) => v.classList.toggle("on", v.id === name));
  document.querySelectorAll(".rail a").forEach((a) => a.classList.toggle("on", a.hash === "#" + name));
  if (name === "home") renderHome();
  if (name === "prep") renderSteps();
  if (name === "calendar") renderCal();
  if (name === "map") showMap(arg);
  window.scrollTo(0, 0);
}
addEventListener("hashchange", route);

/* ── 홈 ── */
function renderHome() {
  const date = load("pg.dday", "");
  $("#dday-date").value = date;
  if (date) {
    const days = Math.ceil((new Date(date + "T00:00") - new Date().setHours(0, 0, 0, 0)) / 864e5);
    $("#dday-num").textContent = days > 0 ? "D-" + days : days === 0 ? "D-Day" : "D+" + -days;
  } else $("#dday-num").textContent = "–";

  const items = packItems();
  const done = items.filter((i) => i.done).length;
  $("#pack-num").textContent = done;
  $("#pack-total").textContent = "/" + items.length;
  $("#pack-pct").textContent = (items.length ? Math.round((done / items.length) * 100) : 0) + "%";

  const cls = load("pg.classes", []);
  $("#ects-num").textContent = cls.reduce((s, c) => s + (Number(c.ects) || 0), 0);
  $("#class-count").textContent = `등록한 과목 ${cls.length}개`;

  const today = isoDate(new Date());
  const next = allEvents().filter((e) => e.date >= today && !e.done && e.kind !== "amu").slice(0, 4);
  $("#upcoming").innerHTML = next.length
    ? next.map((e) => `<li data-date="${e.date}"><span>${KIND[e.kind]}</span><div class="txt"><b>${esc(e.title)}</b><small>${fmtDate(e.date)}</small></div><span class="dist">${dLabel(e.date)}</span></li>`).join("")
    : `<li class="empty">출국일이나 절차 마감일을 넣으면 여기에 보입니다</li>`;
  renderNotices();
}
$("#upcoming").addEventListener("click", (e) => {
  const d = e.target.closest("[data-date]")?.dataset.date; if (!d) return;
  calMonth = new Date(d + "T00:00"); calDay = d; location.hash = "calendar";
});
// notices.json은 GitHub Actions(tools/fetch-notices.mjs)가 매일 새로 만든다
let notices = null, noticesAll = false;
async function renderNotices() {
  if (!notices) {
    try { notices = (await (await fetch("notices.json", { cache: "no-cache" })).json()).items; }
    catch { $("#notices").innerHTML = `<li class="empty">공지를 불러오지 못했습니다</li>`; return; }
  }
  const list = noticesAll ? notices : notices.slice(0, 6);
  $("#notices").innerHTML = list.map((n) => `<li class="report"><details><summary><span>${n.src === "야기엔카 기숙사" ? "🏠" : n.src === "AMU 교환학생처" ? "🌍" : "🎓"}</span>
    <div class="txt"><b>${esc(n.ko || n.title)}</b>${n.ko ? `<small>${esc(n.title)}</small>` : ""}<small>${esc(n.src)}${n.date ? " · " + fmtDate(n.date) : ""}</small></div><span class="chev">▾</span></summary>
    <div class="notice-body">${n.koBody ? `<p>${esc(n.koBody)}</p><p class="orig-text">${esc(n.body)}</p>` : n.body ? `<p>${esc(n.body)}</p><p class="orig-text">번역은 다음 갱신 때 붙습니다</p>` : ""}</div>
    <a class="orig" href="${esc(n.link)}" target="_blank" rel="noopener">원문 전체 보기 ↗</a></details></li>`).join("");
  $("#notices-more").hidden = notices.length <= 6;
  $("#notices-more").textContent = noticesAll ? "접기" : `더 보기 (${notices.length}건)`;
}
$("#notices-more").addEventListener("click", () => { noticesAll = !noticesAll; renderNotices(); });
$("#dday-date").addEventListener("change", (e) => { save("pg.dday", e.target.value); renderHome(); });

/* ── 폴란드어 ── */
let unit = UNITS[0];
let plVoice = null;
function pickVoice() { plVoice = speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("pl")) || null; }
if ("speechSynthesis" in window) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

function speak(text) {
  if (!("speechSynthesis" in window)) return alert("이 브라우저는 음성 읽기를 지원하지 않습니다.");
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace("…", ""));
  u.lang = "pl-PL"; u.rate = 0.85;
  if (plVoice) u.voice = plVoice;
  $("#voice-note").hidden = !!plVoice;
  speechSynthesis.speak(u);
}

function renderUnits() {
  $("#units").innerHTML = UNITS.map((u) => `<button class="tab ${u === unit ? "on" : ""}" data-id="${u.id}">${esc(u.title)}</button>`).join("");
  $("#cards").innerHTML = unit.phrases.map(([pl, ko, mean], i) => `
    <li><div class="txt"><div class="pl">${esc(pl)}</div><div class="ko">${esc(ko)}</div><div class="mean">${esc(mean)}</div></div>
    <button class="say" data-i="${i}" aria-label="${esc(pl)} 듣기">🔊</button></li>`).join("");
  $("#quiz").hidden = true;
}
$("#units").addEventListener("click", (e) => {
  const id = e.target.dataset.id; if (!id) return;
  unit = UNITS.find((u) => u.id === id); renderUnits();
});
$("#cards").addEventListener("click", (e) => { const i = e.target.dataset.i; if (i != null) speak(unit.phrases[i][0]); });

/* 퀴즈: 폴란드어를 듣고·보고 뜻 고르기 */
let quiz = null;
function nextQuestion() {
  const { order, n, score } = quiz;
  if (n >= order.length) {
    $("#quiz").innerHTML = `<b>${score} / ${order.length}</b> 맞혔습니다. <button class="btn" id="quiz-again">다시</button>`;
    return;
  }
  const answer = unit.phrases[order[n]];
  const others = unit.phrases.filter((p) => p !== answer).sort(() => Math.random() - 0.5).slice(0, 3);
  const opts = [answer, ...others].sort(() => Math.random() - 0.5);
  $("#quiz").innerHTML = `
    <small class="note">${n + 1} / ${order.length}</small>
    <div class="row"><b style="font-size:1.2rem;color:var(--ink)">${esc(answer[0])}</b> <button class="say" id="quiz-say" aria-label="듣기">🔊</button></div>
    <div class="quiz-opts">${opts.map((o) => `<button class="btn" data-ok="${o === answer}">${esc(o[2])}</button>`).join("")}</div>`;
  quiz.current = answer;
}
$("#quiz-start").addEventListener("click", () => {
  quiz = { order: unit.phrases.map((_, i) => i).sort(() => Math.random() - 0.5), n: 0, score: 0 };
  $("#quiz").hidden = false; nextQuestion();
});
$("#quiz").addEventListener("click", (e) => {
  if (e.target.id === "quiz-say") return speak(quiz.current[0]);
  if (e.target.id === "quiz-again") return $("#quiz-start").click();
  const ok = e.target.dataset.ok; if (ok == null || quiz.answered) return;
  quiz.answered = true;
  if (ok === "true") quiz.score++;
  $("#quiz").querySelectorAll("[data-ok]").forEach((b) => b.classList.add(b.dataset.ok === "true" ? "right" : "wrong"));
  setTimeout(() => { quiz.n++; quiz.answered = false; nextQuestion(); }, 900);
});

/* ── 지도 ── */
let map, layers = {}, baseMarker;
const onCats = new Set(load("pg.filters", Object.keys(CATEGORIES)));

function dist(a, b) { // 직선거리 km (하버사인)
  const r = Math.PI / 180, dLat = (b.lat - a.lat) * r, dLng = (b.lng - a.lng) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLng / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const fmtDist = (km) => (km < 1 ? Math.round(km * 1000) + "m" : km.toFixed(1) + "km");
const icon = (emoji, cls = "") => L.divIcon({ className: "", html: `<div class="pin ${cls}">${emoji}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] });
const gmaps = (p) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`;
function popup(p) {
  return `<div class="popup"><b>${esc(p.name)}</b><small>${esc(p.desc)}</small>
    ${p.addr ? `<small>${esc(p.addr)}</small>` : ""}${p.hours ? `<small>🕒 ${esc(p.hours)}</small>` : ""}
    <a href="${gmaps(p)}" target="_blank" rel="noopener">구글 지도 길찾기 →</a></div>`;
}

function initMap() {
  map = L.map("leaflet", { zoomControl: false }).setView([52.44, 16.925], 13);
  L.control.zoom({ position: "bottomright" }).addTo(map);
  // shortcut: OSM 공식 타일은 개인용 소량 이용만 허용, 공개 배포로 방문자가 늘면 타일 제공자(키 필요)로 바꿀 것
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19, className: "tiles-gray", attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(map);
  for (const c in CATEGORIES) layers[c] = L.layerGroup();
  for (const p of PLACES) p.marker = L.marker([p.lat, p.lng], { icon: icon(CATEGORIES[p.cat].icon), title: p.name }).bindPopup(popup(p)).addTo(layers[p.cat]);

  $("#base").innerHTML = PLACES.filter((p) => p.cat === "campus" || p.cat === "dorm")
    .map((p) => `<option value="${p.id}">${CATEGORIES[p.cat].icon} ${esc(p.name)}</option>`).join("");
  $("#base").value = load("pg.base", "geo");
  $("#base").addEventListener("change", (e) => { save("pg.base", e.target.value); renderMap(); });
  renderMap();
}

function renderMap() {
  $("#filters").innerHTML = Object.entries(CATEGORIES).map(([c, v]) =>
    `<button class="tab ${onCats.has(c) ? "on" : ""}" data-c="${c}">${v.icon} ${v.label}</button>`).join("");
  for (const c in layers) onCats.has(c) ? layers[c].addTo(map) : layers[c].remove();

  const base = byId[$("#base").value] || byId.geo;
  baseMarker?.remove();
  baseMarker = L.marker([base.lat, base.lng], { icon: icon("📍", "base"), zIndexOffset: 1000, title: "기준 위치" }).addTo(map);

  const near = PLACES.filter((p) => p !== base && onCats.has(p.cat) && p.cat !== "campus" && p.cat !== "dorm")
    .map((p) => ({ p, d: dist(base, p) })).sort((a, b) => a.d - b.d).slice(0, 8);
  $("#near").innerHTML = near.map(({ p, d }) => `
    <li data-id="${p.id}"><span>${CATEGORIES[p.cat].icon}</span>
    <div class="txt"><b>${esc(p.name)}</b><small>${esc(p.desc)}${p.hours ? " · " + esc(p.hours) : ""}</small></div>
    <span class="dist">${fmtDist(d)}</span></li>`).join("");
}
$("#filters").addEventListener("click", (e) => {
  const c = e.target.closest("[data-c]")?.dataset.c; if (!c) return;
  onCats.has(c) ? onCats.delete(c) : onCats.add(c);
  save("pg.filters", [...onCats]); renderMap();
});
$("#near").addEventListener("click", (e) => { const id = e.target.closest("li")?.dataset.id; if (id) location.hash = "map/" + id; });

function showMap(id) {
  if (typeof L === "undefined") { $("#leaflet").textContent = "지도를 불러오지 못했습니다. 인터넷 연결을 확인하세요."; return; }
  if (!map) initMap();
  setTimeout(() => {
    map.invalidateSize();
    const p = byId[id];
    if (p) {
      if (!onCats.has(p.cat)) { onCats.add(p.cat); renderMap(); }
      map.setView([p.lat, p.lng], 16); p.marker.openPopup();
    }
  });
}

/* ── 짐 체크리스트 ── */
const defaultPack = () => Object.entries(PACKING).flatMap(([cat, list]) => list.map(([text, local]) => ({ cat, text, local: !!local, done: false })));
const packItems = () => load("pg.pack", null) ?? defaultPack();

function renderPack() {
  const items = packItems();
  const done = items.filter((i) => i.done).length;
  $("#pack-bar").style.width = (items.length ? (done / items.length) * 100 : 0) + "%";
  $("#pack-count").textContent = `${items.length}개 중 ${done}개 챙김`;
  const cats = [...new Set([...Object.keys(PACKING), ...items.map((i) => i.cat)])];
  $("#pack-cat").innerHTML = cats.map((c) => `<option>${esc(c)}</option>`).join("");
  $("#pack-list").innerHTML = cats.map((c) => {
    const list = items.map((it, i) => ({ it, i })).filter(({ it }) => it.cat === c);
    if (!list.length) return "";
    return `<div class="pack-cat"><h3>${esc(c)} <small>${list.filter(({ it }) => it.done).length}/${list.length}</small></h3>
      ${list.map(({ it, i }) => `<div class="pack-item">
        <label><input type="checkbox" data-i="${i}" ${it.done ? "checked" : ""}><span>${esc(it.text)}</span></label>
        ${it.local ? `<a class="local" href="#map/${it.cat === "한국 음식" ? "wowkorea" : "pepco-sol"}">현지에서 사도 됨</a>` : ""}
        <button class="del" data-del="${i}" aria-label="${esc(it.text)} 삭제">×</button></div>`).join("")}</div>`;
  }).join("");
}
$("#pack-list").addEventListener("change", (e) => {
  const items = packItems(); items[e.target.dataset.i].done = e.target.checked; save("pg.pack", items); renderPack();
});
$("#pack-list").addEventListener("click", (e) => {
  const i = e.target.dataset.del; if (i == null) return;
  const items = packItems(); items.splice(i, 1); save("pg.pack", items); renderPack();
});
$("#pack-add").addEventListener("submit", (e) => {
  e.preventDefault();
  const items = packItems(); items.push({ cat: $("#pack-cat").value, text: $("#pack-text").value.trim(), local: false, done: false });
  save("pg.pack", items); $("#pack-text").value = ""; renderPack();
});
$("#pack-reset").addEventListener("click", () => {
  if (confirm("내가 추가한 항목과 체크 표시가 모두 지워집니다. 되돌릴까요?")) { localStorage.removeItem("pg.pack"); renderPack(); }
});

/* ── 수업 ── */
const DAYS = ["", "월", "화", "수", "목", "금"];
function renderClasses() {
  const cls = load("pg.classes", []);
  $("#timetable").innerHTML = `<div class="week">${[1, 2, 3, 4, 5].map((d) => `
    <div class="day"><h3>${DAYS[d]}</h3>${cls.map((c, i) => ({ c, i })).filter(({ c }) => +c.day === d)
      .sort((a, b) => a.c.start.localeCompare(b.c.start)).map(({ c, i }) => `
      <div class="class"><small>${esc(c.start)}–${esc(c.end)}</small><b>${esc(c.name)}</b>
        <small>${[c.room && "강의실 " + c.room, byId[c.building]?.name, c.teacher, c.ects && c.ects + " ECTS"].filter(Boolean).map(esc).join(" · ")}</small>
        <div class="acts">${c.building ? `<a href="#map/${esc(c.building)}">지도</a>` : ""}<button data-del="${i}">삭제</button></div>
      </div>`).join("")}</div>`).join("")}</div>`;
}
$("#class-add [name=building]").innerHTML = `<option value="">건물 (선택)</option>` +
  PLACES.filter((p) => p.cat === "campus").map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join("");
$("#class-add").addEventListener("submit", (e) => {
  e.preventDefault();
  const c = Object.fromEntries(new FormData(e.target));
  if (c.end <= c.start) return alert("끝나는 시간이 시작 시간보다 늦어야 합니다.");
  save("pg.classes", [...load("pg.classes", []), c]);
  e.target.reset(); renderClasses();
});
$("#timetable").addEventListener("click", (e) => {
  const i = e.target.dataset.del; if (i == null) return;
  const cls = load("pg.classes", []); cls.splice(i, 1); save("pg.classes", cls); renderClasses();
});
$("#links").innerHTML = LINKS.map(([t, u]) => `<li><a href="${u}" target="_blank" rel="noopener">${esc(t)} ↗</a></li>`).join("");

/* ── 날짜 공통 ── */
const isoDate = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fmtDate = (s) => { const d = new Date(s + "T00:00"); return `${d.getMonth() + 1}월 ${d.getDate()}일 (${"일월화수목금토"[d.getDay()]})`; };
function dLabel(s) {
  const n = Math.round((new Date(s + "T00:00") - new Date(isoDate(new Date()) + "T00:00")) / 864e5);
  return n === 0 ? "오늘" : n > 0 ? "D-" + n : "D+" + -n;
}
const KIND = { dday: "✈️", step: "📋", mine: "📌", amu: "🎓" };

// 캘린더에 뜨는 것: 출국일 + 마감일 넣은 절차 + 내 일정 + AMU 학사 일정
function allEvents() {
  const out = AMU_CAL.map(([date, title]) => ({ date, title, kind: "amu" }));
  const dday = load("pg.dday", "");
  if (dday) out.push({ date: dday, title: "출국", kind: "dday" });
  const st = load("pg.steps", {});
  for (const ph of STEPS) for (const s of ph.items) if (st[s.id]?.due) out.push({ date: st[s.id].due, title: s.title, kind: "step", done: !!st[s.id].done });
  load("pg.events", []).forEach((e, i) => out.push({ ...e, kind: "mine", i }));
  return out.sort((a, b) => a.date.localeCompare(b.date));
}

/* ── 절차 ── */
function renderSteps() {
  const st = load("pg.steps", {});
  const all = STEPS.flatMap((p) => p.items);
  const done = all.filter((s) => st[s.id]?.done).length;
  $("#steps-bar").style.width = (done / all.length) * 100 + "%";
  $("#steps-count").textContent = `${all.length}단계 중 ${done}단계 완료`;
  $("#steps").innerHTML = STEPS.map((ph) => `<div class="pack-cat"><h3>${esc(ph.phase)} <small>${ph.items.filter((s) => st[s.id]?.done).length}/${ph.items.length}</small></h3>
    ${ph.items.map((s) => `<div class="pack-item step">
      <label><input type="checkbox" data-step="${s.id}" ${st[s.id]?.done ? "checked" : ""}><span><b>${esc(s.title)}</b>${s.desc ? `<small>${esc(s.desc)}</small>` : ""}</span></label>
      <input type="date" class="due" data-due="${s.id}" value="${esc(st[s.id]?.due || "")}" aria-label="${esc(s.title)} 마감일">
    </div>`).join("")}</div>`).join("");
}
function setStep(id, patch) { const st = load("pg.steps", {}); st[id] = { ...st[id], ...patch }; save("pg.steps", st); renderSteps(); }
$("#steps").addEventListener("change", (e) => {
  if (e.target.dataset.step) setStep(e.target.dataset.step, { done: e.target.checked });
  if (e.target.dataset.due) setStep(e.target.dataset.due, { due: e.target.value });
});
$("#prep-tabs").addEventListener("click", (e) => {
  const pane = e.target.dataset.pane; if (!pane) return;
  $("#prep-tabs").querySelectorAll(".tab").forEach((t) => t.classList.toggle("on", t === e.target));
  $("#steps-pane").hidden = pane !== "steps-pane";
  $("#visa-pane").hidden = pane !== "visa-pane";
});

/* ── 비자 ── */
function renderVisa() {
  $("#visa-fee").innerHTML = `${VISA.fee.toLocaleString("ko-KR")}<small>원</small>`;
  const days = Math.max(0, Number($("#funds-days").value) || 0);
  $("#funds-pln").innerHTML = `${(days * VISA.dailyPln).toLocaleString("ko-KR")}<small> PLN</small>`;
  $("#visa-steps").innerHTML = VISA.steps.map((s) => `<li>${esc(s)}</li>`).join("");
  const got = load("pg.visaDocs", []);
  $("#visa-docs").innerHTML = `<h3>서류 <small>${got.filter(Boolean).length}/${VISA.docs.length}</small></h3>` +
    VISA.docs.map(([t, d], i) => `<div class="pack-item step"><label><input type="checkbox" data-doc="${i}" ${got[i] ? "checked" : ""}>
      <span><b>${i + 1}. ${esc(t)}</b><small>${esc(d)}</small></span></label></div>`).join("");
  $("#visa-src").innerHTML = `주한 폴란드 대사관 「유학 목적 폴란드 내셔널 비자 체크리스트」 ${VISA.checkedAt} 기준. 바뀔 수 있으니 신청 전에
    <a href="${VISA.page}" target="_blank" rel="noopener">대사관 페이지</a>에서 최신본을 확인하세요. ·
    <a href="${VISA.book}" target="_blank" rel="noopener">e-Konsulat 예약</a>`;
}
$("#funds-days").addEventListener("input", renderVisa);
$("#visa-docs").addEventListener("change", (e) => {
  const i = e.target.dataset.doc; if (i == null) return;
  const got = load("pg.visaDocs", []); got[i] = e.target.checked; save("pg.visaDocs", got); renderVisa();
});

/* ── 캘린더 ── */
let calMonth = new Date(), calDay = null;
function renderCal() {
  const y = calMonth.getFullYear(), m = calMonth.getMonth();
  $("#cal-title").textContent = `${y}년 ${m + 1}월`;
  const events = allEvents();
  const byDate = {};
  for (const e of events) (byDate[e.date] ||= []).push(e);
  const first = new Date(y, m, 1), startPad = (first.getDay() + 6) % 7; // 월요일 시작
  const days = new Date(y, m + 1, 0).getDate(), today = isoDate(new Date());
  let html = "월화수목금토일".split("").map((d) => `<div class="cal-dow">${d}</div>`).join("");
  html += "<div></div>".repeat(startPad);
  for (let d = 1; d <= days; d++) {
    const iso = isoDate(new Date(y, m, d)), evs = byDate[iso] || [];
    html += `<button class="cal-day ${iso === today ? "today" : ""} ${iso === calDay ? "sel" : ""}" data-date="${iso}">
      <span>${d}</span>${evs.slice(0, 3).map((e) => `<i class="ev ${e.kind} ${e.done ? "done" : ""}">${esc(e.title)}</i>`).join("")}${evs.length > 3 ? `<i class="ev more">+${evs.length - 3}</i>` : ""}</button>`;
  }
  $("#cal-grid").innerHTML = html;

  const prefix = `${y}-${String(m + 1).padStart(2, "0")}`;
  const list = calDay ? byDate[calDay] || [] : events.filter((e) => e.date.startsWith(prefix));
  $("#cal-day-title").textContent = calDay ? fmtDate(calDay) : "이번 달 일정";
  $("#cal-list").innerHTML = list.length ? list.map((e) => `<li><span>${KIND[e.kind]}</span>
    <div class="txt"><b>${esc(e.title)}</b><small>${fmtDate(e.date)}${e.kind === "step" ? " · 절차 마감일 (절차·비자에서 바꿈)" : ""}</small></div>
    ${e.kind === "mine" ? `<button class="del" data-del="${e.i}" aria-label="${esc(e.title)} 삭제">×</button>` : `<span class="dist">${dLabel(e.date)}</span>`}</li>`).join("")
    : `<li class="empty">일정이 없습니다</li>`;
  if (calDay) $("#event-add [name=date]").value = calDay;
}
$("#cal-grid").addEventListener("click", (e) => {
  const d = e.target.closest("[data-date]")?.dataset.date; if (!d) return;
  calDay = calDay === d ? null : d; renderCal();
});
$("#cal-prev").addEventListener("click", () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1); calDay = null; renderCal(); });
$("#cal-next").addEventListener("click", () => { calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1); calDay = null; renderCal(); });
$("#cal-today").addEventListener("click", () => { calMonth = new Date(); calDay = isoDate(new Date()); renderCal(); });
$("#event-add").addEventListener("submit", (e) => {
  e.preventDefault();
  const { date, title } = Object.fromEntries(new FormData(e.target));
  save("pg.events", [...load("pg.events", []), { date, title: title.trim() }]);
  calMonth = new Date(date + "T00:00"); calDay = date; e.target.title.value = ""; renderCal();
});
$("#cal-list").addEventListener("click", (e) => {
  const i = e.target.dataset.del; if (i == null) return;
  const ev = load("pg.events", []); ev.splice(i, 1); save("pg.events", ev); renderCal();
});

/* ── 후기 ── */
const isWeb = (u) => /^https?:\/\//i.test(u);
const reviewDetail = (r) => `<li class="report"><details><summary><div class="txt"><b>${esc(r.title)}</b>
  <small>${[r.src, r.date].filter(Boolean).map(esc).join(" · ")}${r.ad ? ' <span class="badge ad">협업</span>' : ""}</small><small>${esc(r.note)}</small></div><span class="chev">▾</span></summary>
  ${r.img ? `<img class="shot" src="${esc(r.img)}" alt="${esc(r.title)} 사진" loading="lazy" referrerpolicy="no-referrer">` : ""}
  ${r.gallery ? `<div class="gallery">${r.gallery.map(([src, cap]) => `<figure><img src="${esc(src)}" alt="${esc(cap)}" loading="lazy" referrerpolicy="no-referrer"><figcaption>${esc(cap)}</figcaption></figure>`).join("")}</div>` : ""}
  <dl>${r.detail.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join("")}</dl>
  <a class="orig" href="${esc(r.url)}" target="_blank" rel="noopener">원문 보기 (${esc(r.src)}) ↗</a></details></li>`;
const reviewLi = (r, del) => r.detail ? reviewDetail(r) : `<li><div class="txt"><a href="${esc(r.url)}" target="_blank" rel="noopener"><b>${esc(r.title)}</b></a>
  <small>${[r.src, r.date].filter(Boolean).map(esc).join(" · ")}${r.ad ? ' <span class="badge ad">협업</span>' : ""}</small>
  ${r.note ? `<small>${esc(r.note)}</small>` : ""}</div>${del != null ? `<button class="del" data-del="${del}" aria-label="${esc(r.title)} 삭제">×</button>` : "<span>↗</span>"}</li>`;
function renderReviews() {
  $("#jnu-tips").innerHTML = JNU_TIPS.map(([k, v]) => `<div class="pack-item step"><span><b>${esc(k)}</b><small>${esc(v)}</small></span></div>`).join("");
  $("#review-list").innerHTML = REVIEWS.map((g) => `<h2>${esc(g.group)}</h2><ul class="list">${g.items.map((r) => reviewLi(r)).join("")}</ul>`).join("");
  const mine = load("pg.reviews", []);
  $("#my-reviews").innerHTML = mine.length ? mine.map((r, i) => reviewLi(r, i)).join("") : `<li class="empty">찾은 글의 주소를 넣어 두세요</li>`;
  $("#review-search").innerHTML = REVIEW_SEARCH.map(([t, u]) => `<li><div class="txt"><a href="${u}" target="_blank" rel="noopener">${esc(t)}</a></div><span>↗</span></li>`).join("");
}
$("#review-add").addEventListener("submit", (e) => {
  e.preventDefault();
  const r = Object.fromEntries(new FormData(e.target));
  if (!isWeb(r.url)) return alert("http:// 또는 https:// 로 시작하는 주소를 넣어 주세요.");
  save("pg.reviews", [...load("pg.reviews", []), { title: r.title.trim(), url: r.url.trim(), note: r.note.trim(), src: "내가 추가" }]);
  e.target.reset(); renderReviews();
});
$("#my-reviews").addEventListener("click", (e) => {
  const i = e.target.dataset.del; if (i == null) return;
  const mine = load("pg.reviews", []); mine.splice(i, 1); save("pg.reviews", mine); renderReviews();
});

renderUnits(); renderPack(); renderClasses(); renderVisa(); renderReviews(); route();
