(function () {
  "use strict";
  const C = window.SITE_CONFIG;
  const CORE = { "#ff9614": "#fff4cd", "#32f05a": "#dcffe4", "#2adce0": "#e1fcff", "#a846ff": "#f2e1ff" };
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;

  /* ---------- посилання на форми з підстановкою духа ---------- */
  function formLink(base, entry, value) {
    if (!base) return "#";
    if (!entry) return base;
    const u = new URL(base);
    u.searchParams.set("usp", "pp_url");
    u.searchParams.set(entry, value);
    return u.toString();
  }
  $("btn-final").href = $("dock-join").href = C.joinFormUrl || C.joinTeamFormUrl || "#";
  $("stone").href = C.newTeamFormUrl || "#";

  /* ---------- відеозвернення ---------- */
  (function () {
    const box = $("video-box"), v = C.video || "";
    if (!v) { box.remove(); return; }
    const yt = v.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
    if (yt) {
      const f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + yt[1] + "?rel=0&playsinline=1";
      f.title = "Відеозвернення"; f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen"; f.allowFullscreen = true; f.loading = "lazy";
      box.appendChild(f);
    } else {
      const el = document.createElement("video");
      el.src = v; el.controls = true; el.playsInline = true; el.preload = "metadata";
      if (C.videoPoster) el.poster = C.videoPoster;
      box.appendChild(el);
    }
  })();

  /* ---------- дані команд (по духах) ---------- */
  const team = {};          // name(lowercase) -> {raised, goal, people, pct}
  let teamsReady = false;

  /* ---------- на що збір ---------- */
  const gl = $("goal-list");
  C.goalItems.forEach(([n, t], i) => {
    if (i) { const s = document.createElement("li"); s.className = "goal__sep"; s.setAttribute("aria-hidden", "true"); gl.appendChild(s); }
    const li = document.createElement("li");
    li.innerHTML = (n ? `<span class="goal__num">${n}</span>` : "") + `<span></span>`;
    li.lastChild.textContent = t;
    gl.appendChild(li);
  });

  /* ---------- карусель ---------- */
  const track = $("track"), dots = $("dots"), chips = $("chips");
  const slides = C.spirits.map((s, i) => {
    const color = C.groups[s.group] || "#2adce0";
    const el = document.createElement("div");
    el.className = "slide" + (s.card ? "" : " slide--soon");
    el.style.setProperty("--c", color);
    el.setAttribute("role", "group");
    el.setAttribute("aria-label", `${s.name}, ${i + 1} з ${C.spirits.length}`);
    if (s.card) {
      el.innerHTML = `<img src="assets/cards/${s.card}.webp" alt="Картка духа ${s.name}" loading="lazy">`;
    } else {
      el.innerHTML = `<img class="back" src="assets/cards/back.webp" alt="" loading="lazy">
        <img class="emblem" src="assets/emblems/${s.emblem}.webp" alt="Емблема духа ${s.name}" loading="lazy">
        <div class="name"></div><div class="soon">картка зʼявиться згодом</div>`;
      el.querySelector(".name").textContent = s.name;
    }
    el.addEventListener("click", () => (i === active && s.card ? openLB(i) : go(i)));
    track.appendChild(el);

    const d = document.createElement("button");
    d.className = "dot"; d.setAttribute("aria-label", s.name);
    d.addEventListener("click", () => go(i));
    dots.appendChild(d);
    return el;
  });

  const chipEls = Object.entries(C.groups).map(([g, color]) => {
    const b = document.createElement("button");
    b.className = "chip"; b.textContent = g; b.setAttribute("role", "tab");
    b.style.setProperty("--c", color);
    b.addEventListener("click", () => go(C.spirits.findIndex((s) => s.group === g)));
    chips.appendChild(b);
    return b;
  });

  let active = -1;
  function setActive(i) {
    if (i === active) return;
    active = i;
    const s = C.spirits[i], color = C.groups[s.group] || "#2adce0";
    slides.forEach((el, k) => el.classList.toggle("is-active", k === i));
    [...dots.children].forEach((el, k) => el.classList.toggle("is-active", k === i));
    chipEls.forEach((el) => el.setAttribute("aria-selected", el.textContent === s.group ? "true" : "false"));
    root.style.setProperty("--acc", color);
    root.style.setProperty("--acc-core", CORE[color] || "#ffffff");
    $("info-group").textContent = /і$/.test(s.group) ? s.group + " духи" : s.group;
    $("info-team").textContent = "Команда " + s.gen;
    const info = $("info");
    if (info.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches)
      info.animate([{ opacity: 0, transform: "translateY(6px)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "ease-out" });
    $("btn-join").href = formLink(C.joinTeamFormUrl, C.joinTeamFieldEntry, s.name);
    $("btn-new").href = formLink(C.newTeamFormUrl, C.newTeamFieldEntry, s.name);
    renderTeamState();
  }
  function renderTeamState() {
    if (active < 0) return;
    const s = C.spirits[active], t = team[s.name.toLowerCase()], box = $("team-state");
    const has = !!t;
    $("btn-join").hidden = !has;
    $("btn-new").hidden = has;
    $("btn-join").textContent = "Доєднатись";
    if (!teamsReady) { box.innerHTML = ""; return; }
    if (has) {
      box.innerHTML = `<div class="bar"><div class="bar__fill"></div></div>
        <div class="team-state__row"><span><b></b> ₴ з <span class="g"></span> ₴</span><b class="p"></b></div>
        <div class="team-state__row"><span class="m"></span></div>`;
      box.querySelector(".team-state__row b").textContent = fmt(t.raised);
      box.querySelector(".g").textContent = fmt(t.goal);
      box.querySelector(".p").textContent = pctTxt(t.pct);
      box.querySelector(".m").textContent = t.people != null ? "учасників у команді: " + fmt(t.people) : "";
      const fill = box.querySelector(".bar__fill");
      requestAnimationFrame(() => requestAnimationFrame(() => (fill.style.width = Math.min(100, t.pct) + "%")));
    } else {
      box.innerHTML = `<div class="team-state__none">Команди ще нема. Стань першим!</div>`;
    }
  }
  // Під час плавної прокрутки кнопками/крапками не перемикаємо духа на проміжні картки.
  let lock = false, lockTimer;
  function unlock() { lock = false; clearTimeout(lockTimer); }
  function go(i) {
    i = (i + slides.length) % slides.length;
    const el = slides[i];
    lock = true; clearTimeout(lockTimer);
    lockTimer = setTimeout(unlock, 900);
    track.scrollTo({ left: el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2, behavior: "smooth" });
    setActive(i);
  }
  track.addEventListener("scrollend", unlock);
  ["pointerdown", "touchstart", "wheel"].forEach((ev) => track.addEventListener(ev, unlock, { passive: true }));
  function nearest() {
    const mid = track.scrollLeft + track.clientWidth / 2;
    let best = 0, bd = Infinity;
    slides.forEach((el, k) => { const d = Math.abs(el.offsetLeft + el.offsetWidth / 2 - mid); if (d < bd) { bd = d; best = k; } });
    return best;
  }
  let raf;
  track.addEventListener("scroll", () => {
    if (lock) return;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(() => setActive(nearest()));
  }, { passive: true });
  $("prev").addEventListener("click", () => go(active - 1));
  $("next").addEventListener("click", () => go(active + 1));
  track.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { e.preventDefault(); go(active - 1); }
    if (e.key === "ArrowRight") { e.preventDefault(); go(active + 1); }
  });
  // старт: дух із посилання, інакше перший, у кого вже є картка
  const withCard = C.spirits.map((s, i) => (s.card ? i : -1)).filter((i) => i >= 0);
  // посилання на конкретного духа: сайт/#Лелека — карусель відкриється на ньому
  const fromHash = C.spirits.findIndex((s) => s.name.toLowerCase() === decodeURIComponent(location.hash.slice(1)).toLowerCase());
  const start = fromHash >= 0 ? fromHash : withCard.length ? withCard[0] : 0;
  setActive(start);
  requestAnimationFrame(() => { const el = slides[start]; track.scrollLeft = el.offsetLeft - (track.clientWidth - el.offsetWidth) / 2; });

  /* ---------- картка на весь екран ---------- */
  const lb = $("lb"), lbImg = $("lb-img");
  let lbIdx = -1;
  const withCards = () => C.spirits.map((s, k) => (s.card ? k : -1)).filter((k) => k >= 0);
  function showLB(i) {
    lbIdx = i;
    const s = C.spirits[i];
    lb.classList.remove("is-zoom");
    lbImg.src = `assets/cards/full/${s.card}.webp`;
    lbImg.alt = `Картка духа ${s.name}`;
  }
  function openLB(i) {
    if (!C.spirits[i].card) return;
    showLB(i);
    lb.hidden = false; document.body.classList.add("lb-open");
    history.pushState({ lb: 1 }, "");
    $("lb-close").focus({ preventScroll: true });
  }
  function closeLB(fromHistory) {
    if (lb.hidden) return;
    lb.hidden = true; document.body.classList.remove("lb-open");
    if (lbIdx >= 0 && lbIdx !== active) go(lbIdx);
    if (!fromHistory && history.state && history.state.lb) history.back();
  }
  function stepLB(d) {
    const list = withCards(); if (!list.length) return;
    const p = list.indexOf(lbIdx);
    showLB(list[(p + d + list.length) % list.length]);
  }
  $("lb-close").addEventListener("click", () => closeLB());
  $("lb-prev").addEventListener("click", () => stepLB(-1));
  $("lb-next").addEventListener("click", () => stepLB(1));
  lbImg.addEventListener("click", (e) => { e.stopPropagation(); lb.classList.toggle("is-zoom"); });
  $("lb-stage").addEventListener("click", (e) => { if (e.target === e.currentTarget) closeLB(); });
  addEventListener("popstate", () => closeLB(true));
  addEventListener("keydown", (e) => {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLB();
    if (e.key === "ArrowLeft") stepLB(-1);
    if (e.key === "ArrowRight") stepLB(1);
  });
  // свайп вліво/вправо — наступна/попередня картка (коли не збільшено)
  let tx = null, ty = 0;
  lb.addEventListener("touchstart", (e) => { if (e.touches.length === 1) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; } else tx = null; }, { passive: true });
  lb.addEventListener("touchend", (e) => {
    if (tx == null || lb.classList.contains("is-zoom")) return;
    const dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty; tx = null;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) stepLB(dx < 0 ? 1 : -1);
  }, { passive: true });

  /* ---------- статистика з Google Таблиці (CSV) ---------- */
  function parseCSV(text) {
    const rows = []; let row = [], cur = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"') { if (text[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === ",") { row.push(cur); cur = ""; }
      else if (ch === "\n" || ch === "\r") { if (ch === "\r" && text[i + 1] === "\n") i++; row.push(cur); rows.push(row); row = []; cur = ""; }
      else cur += ch;
    }
    if (cur || row.length) { row.push(cur); rows.push(row); }
    return rows;
  }
  function pctTxt(p) { return p == null ? "—" : (p < 10 && p > 0 ? p.toFixed(1) : Math.round(p)) + "%"; }
  // «184350», «184 350», «184,350», «184350,50», «184 350 ₴» → число
  const num = (v) => {
    let t = String(v == null ? "" : v).replace(/[\s\u00a0\u202f₴]|грн/g, "");
    t = /^-?\d{1,3}(,\d{3})+(\.\d+)?$/.test(t) ? t.replace(/,/g, "") : t.replace(",", ".");
    const n = parseFloat(t); return isFinite(n) ? n : null;
  };
  const fmt = (n) => (n == null ? "—" : Math.round(n).toLocaleString("uk-UA"));
  const ALIASES = {
    raised: ["зібрано", "raised"], goal: ["ціль", "мета", "goal"], teams: ["команд", "команди", "teams"],
    people: ["учасників", "учасники", "people"], donations: ["донатів", "донати", "donations"], updated: ["оновлено", "updated"],
  };
  function countUp(el, to) {
    if (to == null) { el.textContent = "—"; return; }
    const t0 = performance.now(), dur = 1600;
    const step = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3); el.textContent = fmt(to * e); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }
  function showStats(map) {
    const get = (k) => { for (const a of ALIASES[k]) if (a in map) return map[a]; return undefined; };
    const raised = num(get("raised")), goal = num(get("goal"));
    countUp($("st-raised"), raised);
    $("st-goal").textContent = fmt(goal);
    const nTeams = num(get("teams"));
    countUp($("st-teams"), nTeams != null ? nTeams : teamsReady ? Object.keys(team).length : null);
    countUp($("st-people"), num(get("people")));
    countUp($("st-donations"), num(get("donations")));
    const pct = raised != null && goal ? Math.min(100, (raised / goal) * 100) : 0;
    $("st-pct").textContent = (pct < 10 ? pct.toFixed(1) : Math.round(pct)) + "%";
    $("st-bar").setAttribute("aria-valuenow", Math.round(pct));
    requestAnimationFrame(() => ($("st-bar").firstElementChild.style.width = pct + "%"));
    const upd = get("updated");
    $("st-updated").textContent = upd ? "оновлено " + upd : "";
  }
  // ?debug у адресі сайту — показати на сторінці, що саме відповіла таблиця
  const DEBUG = /[?&]debug/.test(location.search);
  const dbg = (msg) => {
    if (!DEBUG) return;
    let box = $("dbg");
    if (!box) { box = document.createElement("pre"); box.id = "dbg";
      box.style.cssText = "white-space:pre-wrap;text-align:left;font:12px/1.4 monospace;color:#9fe;background:#111;padding:12px;margin:20px auto;max-width:900px;border:1px solid #333";
      $("stats").appendChild(box); }
    box.textContent += msg + "\n\n";
  };
  const fetchText = (u) => fetch(u).then((r) => r.text().then((t) => {
    dbg(`${u}\n→ HTTP ${r.status}, ${r.headers.get("content-type")}\n${t.slice(0, 400)}`);
    if (!r.ok) throw new Error("HTTP " + r.status);
    if (/^\s*</.test(t)) throw new Error("таблиця повернула HTML, а не CSV");
    return t;
  }));
  // Google сам кешує опубліковані таблиці; спершу пробуємо посилання як є, потім з міткою часу
  const getCSV = (u) => fetchText(u)
    .catch((e) => { dbg("спроба 1: " + e); return fetchText(u + (u.includes("?") ? "&" : "?") + "t=" + Date.now()); })
    .catch((e) => { dbg("спроба 2: " + e); throw e; })
    .then(parseCSV);

  // Завантажуємо обидва аркуші й самі визначаємо, де «Збір», а де «Команди» (за заголовком «дух»),
  // тож переплутані посилання в config.js нічого не зламають.
  const clean = (rows) => { if (rows && rows[0] && rows[0][0]) rows[0][0] = rows[0][0].replace(/^\ufeff/, ""); return rows; };
  const isTeams = (rows) => !!(rows && rows.length && rows[0].some((h) => /^\s*(дух|команда|name)/i.test(h)));
  const sheetsP = Promise.all([C.statsCsvUrl, C.teamsCsvUrl].map((u) => (u ? getCSV(u).then(clean).catch(() => null) : Promise.resolve(null))))
    .then((list) => {
      const out = { stats: null, teams: null };
      list.forEach((rows) => { if (!rows) return; if (isTeams(rows)) out.teams = out.teams || rows; else out.stats = out.stats || rows; });
      dbg("визначено: збір — " + (out.stats ? "є" : "нема") + ", команди — " + (out.teams ? "є" : "нема"));
      return out;
    });
  const statsP = sheetsP.then(({ stats: rows }) => {
    if (!rows) throw new Error("не вдалося прочитати аркуш «Збір»");
    const map = {};
    rows.forEach((r) => { if (r.length >= 2) map[r[0].trim().toLowerCase()] = r[1].trim(); });
    dbg("збір, прочитано: " + JSON.stringify(map));
    return map;
  });
  const teamsP = sheetsP.then(({ teams: rows }) => {
    if (!rows || !rows.length) return;
    const head = rows[0].map((h) => h.trim().toLowerCase());
    const col = (...names) => head.findIndex((h) => names.some((n) => h.startsWith(n)));
    const iN = col("дух", "команда", "name"), iR = col("зібрано", "raised"), iG = col("ціль", "мета", "goal"),
          iP = col("учасник", "people"), iPct = col("відсоток", "%", "percent");
    rows.slice(1).forEach((r) => {
      const name = (r[iN] || "").trim().toLowerCase(), raised = num(r[iR]);
      if (!name || raised == null) return;
      const goal = num(r[iG]) || C.teamGoalDefault || null;
      const pct = iPct >= 0 && num(r[iPct]) != null ? num(r[iPct]) : goal ? (raised / goal) * 100 : null;
      team[name.replace("чугайстр", "чугайстер")] = { raised, goal, people: iP >= 0 ? num(r[iP]) : null, pct };
    });
    dbg("команди, заголовки: " + JSON.stringify(head) + "\nкоманди, прочитано: " + JSON.stringify(team));
  }).catch((e) => dbg("команди: " + e)).then(() => { teamsReady = true; renderTeamState(); renderRank(); });

  function renderRank() {
    const ol = $("rank"); ol.innerHTML = "";
    const list = C.spirits.map((s, i) => ({ s, i, t: team[s.name.toLowerCase()] }));
    list.sort((a, b) => (b.t ? b.t.pct ?? 0 : -1) - (a.t ? a.t.pct ?? 0 : -1) || (b.t?.raised ?? 0) - (a.t?.raised ?? 0));
    list.forEach(({ s, i, t }, k) => {
      const li = document.createElement("li");
      li.style.setProperty("--c", C.groups[s.group] || "#fff");
      if (!t) li.classList.add("is-empty");
      li.innerHTML = `<span class="rank__n">${k + 1}</span><img class="rank__em" src="assets/emblems/${s.emblem}.webp" alt="" loading="lazy">
        <span class="rank__name"></span><span class="rank__pct"></span><span class="rank__bar"><i></i></span><span class="rank__sum"></span>`;
      li.querySelector(".rank__name").textContent = s.name;
      li.querySelector(".rank__pct").textContent = t ? pctTxt(t.pct) : "команди ще нема";
      li.querySelector(".rank__sum").textContent = t ? fmt(t.raised) + " ₴" : "";
      li.dataset.w = t ? Math.min(100, t.pct || 0) : 0;
      li.title = t ? `${s.name}: ${fmt(t.raised)} з ${fmt(t.goal)} ₴` : `${s.name}: команди ще нема`;
      li.addEventListener("click", () => { go(i); $("spirits").scrollIntoView({ behavior: "smooth" }); });
      ol.appendChild(li);
    });
    if (statsShown) fillRank();
  }
  function fillRank() { $("rank").querySelectorAll("li").forEach((li) => (li.querySelector(".rank__bar i").style.width = li.dataset.w + "%")); }

  let statsShown = false;
  // анімуємо цифри, коли блок статистики зʼявляється на екрані
  const io = new IntersectionObserver((es) => {
    if (!es.some((e) => e.isIntersecting) || statsShown) return;
    statsShown = true; io.disconnect();
    // Якщо аркуш «Збір» недоступний або неповний — рахуємо загальні цифри з аркуша «Команди».
    Promise.all([statsP.catch((e) => { dbg("збір: " + e); return {}; }), teamsP]).then(([map]) => {
      const t = Object.values(team);
      const derived = {};
      if (t.length) {
        derived["зібрано"] = String(t.reduce((a, x) => a + (x.raised || 0), 0));
        derived["команд"] = String(t.length);
        const ppl = t.filter((x) => x.people != null);
        if (ppl.length) derived["учасників"] = String(ppl.reduce((a, x) => a + x.people, 0));
      }
      if (C.totalGoal) derived["ціль"] = String(C.totalGoal);
      const merged = { ...derived };
      Object.entries(map).forEach(([k, v]) => { if (v !== "") merged[k] = v; });
      dbg("загальні цифри: " + JSON.stringify(merged));
      if (!Object.keys(merged).length) $("st-updated").textContent = "статистика тимчасово недоступна";
      else showStats(merged);
      fillRank();
    });
  }, { threshold: 0.2 });
  io.observe($("stats"));

  /* ---------- панель для телефона: зʼявляється після першого екрана ---------- */
  const dockVis = { hero: true, final: false };
  const dockIO = new IntersectionObserver((es) => {
    es.forEach((e) => (dockVis[e.target.id === "top" ? "hero" : "final"] = e.isIntersecting));
    $("dock").classList.toggle("is-on", !dockVis.hero && !dockVis.final);
  }, { threshold: 0 });
  dockIO.observe($("top")); dockIO.observe($("final"));

  /* ---------- порошинки на фоні ---------- */
  const cv = $("dust"), ctx = cv.getContext("2d");
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    let W, H, P = [];
    const resize = () => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      W = cv.width = innerWidth * dpr; H = cv.height = innerHeight * dpr;
      P = Array.from({ length: Math.round((innerWidth * innerHeight) / 26000) }, () => ({
        x: Math.random() * W, y: Math.random() * H, r: (Math.random() * 1.6 + .4) * dpr,
        vx: (Math.random() - .5) * .12 * dpr, vy: (-Math.random() * .18 - .03) * dpr, a: Math.random() * .5 + .15, ph: Math.random() * 6.28,
      }));
    };
    resize(); addEventListener("resize", resize);
    const tick = (t) => {
      ctx.clearRect(0, 0, W, H);
      for (const p of P) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -5) { p.y = H + 5; p.x = Math.random() * W; }
        if (p.x < -5) p.x = W + 5; if (p.x > W + 5) p.x = -5;
        const a = p.a * (.6 + .4 * Math.sin(t / 900 + p.ph));
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = `rgba(220,230,230,${a})`; ctx.fill();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
})();
