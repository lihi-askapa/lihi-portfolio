/* =========================================
   GAME REDESIGN (mockup)
   clean header + settings menu, XP bar, level pills, achievements,
   cartoon bee (welcome + pull request), career level-map pipeline,
   deploy animation, hidden terminal, terminal theme, EN/HE
========================================= */
(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const T = {
    en: {
      langShort: "עב", settings: "Settings", theme: "Terminal theme", term: "Open terminal (~)", social: "Find me",
      level: "LEVEL", boss: "FINAL LEVEL", xp: "XP", trophies: "achievements",
      hiBee: "Hi! Welcome 🍯",
      exP: "Each role is a level. Watch the run, then tap a level to read its logs.",
      rerun: "Play again", logs: "logs", cleared: "level cleared",
      prT: "Pull request: hire-lihi → your-team",
      prP: "A recruiter wants to merge an experienced DevOps engineer into the team. All checks passed.",
      prA: "Review & merge", prR: "Later", prFrom: "🐝 delivered by the bee",
      deH: "Ready to ship", deP: "One last pipeline, running live.", foot: "Psst… press",
      stat1: "GPA", stat2: "devs trained", stat3: "tickets",
      ach: "ACHIEVEMENT UNLOCKED",
      a: { explorer: "Explorer – reached the riddles", hacker: "Hacker – opened the terminal", puzzle: "Puzzle master – moved a piece", polyglot: "Polyglot – switched language", night: "Night shift – terminal theme on", shipped: "Shipped! – watched the deploy", merge: "Merged – accepted the pull request" },
      stages: [
        { t: "Unit 9900", d: "Officer · Full-Stack Dev", dur: "2021–2025", ic: "🎖️" },
        { t: "DevOps Student", d: "Check Point", dur: "2025–2026", ic: "🛠️" },
        { t: "Site Reliability Eng.", d: "Check Point", dur: "2026–now", ic: "🚀" }
      ]
    },
    he: {
      langShort: "EN", settings: "הגדרות", theme: "מצב טרמינל", term: "פתיחת טרמינל (~)", social: "איפה למצוא אותי",
      level: "שלב", boss: "שלב אחרון", xp: "XP", trophies: "הישגים",
      hiBee: "היי! ברוכים הבאים 🍯",
      exP: "כל תפקיד הוא שלב. צפו בריצה, ולחצו על שלב כדי לקרוא את הלוגים שלו.",
      rerun: "לשחק שוב", logs: "לוגים", cleared: "שלב הושלם",
      prT: "Pull request: hire-lihi ← your-team",
      prP: "מגייס/ת רוצה למזג מהנדסת DevOps מנוסה לצוות. כל הבדיקות עברו.",
      prA: "Review & merge", prR: "אחר כך", prFrom: "🐝 הדבורה הביאה",
      deH: "מוכנה ל-deploy", deP: "פייפליין אחרון, רץ בשידור חי.", foot: "פססט… לחצו על",
      stat1: "ממוצע", stat2: "מפתחים הוכשרו", stat3: "טיקטים",
      ach: "הישג חדש",
      a: { explorer: "חוקרת – הגעת לחידות", hacker: "האקרית – פתחת את הטרמינל", puzzle: "אלופת פאזלים – הזזת חלק", polyglot: "דו-לשונית – החלפת שפה", night: "משמרת לילה – מצב טרמינל", shipped: "Shipped! – צפית ב-deploy", merge: "Merged – אישרת את ה-pull request" },
      stages: [
        { t: "יחידה 9900", d: "קצינה · מפתחת Full-Stack", dur: "2021–2025", ic: "🎖️" },
        { t: "סטודנטית DevOps", d: "צ'ק פוינט", dur: "2025–2026", ic: "🛠️" },
        { t: "מהנדסת SRE", d: "צ'ק פוינט", dur: "2026–היום", ic: "🚀" }
      ]
    }
  };
  const LEVELS = [["#about", 1], ["#experience", 2], ["#education", 3], ["#projects", 4], ["#riddles", 5], ["#contact", "boss"]];

  /* English by default. A language switch lasts for this visit (tab) only. */
  try { localStorage.removeItem("site-lang"); } catch (e) {}
  let lang = sessionStorage.getItem("site-lang") === "he" ? "he" : "en";
  const GPA = "91.83";
  const t = k => T[lang][k];

  /* ---------- i18n for the existing site (dictionary in i18n-he.js) ---------- */
  const orig = new WeakMap(), lastSet = new WeakMap();
  const SKIP = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "NOSCRIPT", "TEXTAREA"]);
  function translateTree(root) {
    const HE = Object.assign({}, window.HE_JS || {}, window.HE || {});
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: n => {
        for (let p = n.parentElement; p; p = p.parentElement) if (SKIP.has(p.tagName) || p.hasAttribute("data-nf")) return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    let n;
    while ((n = w.nextNode())) {
      if (!orig.has(n) || (lastSet.has(n) && lastSet.get(n) !== n.nodeValue)) orig.set(n, n.nodeValue);
      const o = orig.get(n);
      let v = o;
      if (lang === "he") { const key = o.replace(/\s+/g, " ").trim(); if (HE[key]) v = o.replace(/^(\s*)[\s\S]*?(\s*)$/, "$1" + HE[key] + "$2"); }
      if (n.nodeValue !== v) n.nodeValue = v;
      lastSet.set(n, v);
    }
    $$("[placeholder],[aria-label],[title]", root).forEach(el => {
      if (el.closest("[data-nf]")) return;
      ["placeholder", "aria-label", "title"].forEach(a => {
        if (!el.hasAttribute(a)) return;
        const k = "data-nfo-" + a;
        if (!el.hasAttribute(k)) el.setAttribute(k, el.getAttribute(a));
        const o = el.getAttribute(k);
        el.setAttribute(a, lang === "he" && HE[o] ? HE[o] : o);
      });
    });
  }
  function applyLang() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "he" ? "rtl" : "ltr";
    translateTree(document.body);
    $$("[data-nf-t]").forEach(e => (e.textContent = t(e.dataset.nfT)));
    $$("[data-nf-title]").forEach(e => { e.setAttribute("title", t(e.dataset.nfTitle)); e.setAttribute("aria-label", t(e.dataset.nfTitle)); });
    $$(".nf-level").forEach(e => (e.textContent = e.dataset.lv === "boss" ? "★ " + t("boss") + " ★" : t("level") + " " + e.dataset.lv));
    renderPipe(); updateTrophies();
    if (parked) parkBee(parked); /* move to the other side when the direction flips */
  }

  /* ---------- achievements ---------- */
  const got = new Set(JSON.parse(sessionStorage.getItem("nf-ach") || "[]"));
  const ACH_ICON = { explorer: "🧭", hacker: "💻", puzzle: "🧩", polyglot: "🌍", night: "🌙", shipped: "📦", merge: "🤝" };
  function unlock(id) {
    if (got.has(id)) return;
    got.add(id); sessionStorage.setItem("nf-ach", JSON.stringify([...got]));
    const box = $("#nfToasts");
    const el = document.createElement("div"); el.className = "nf-toast";
    el.innerHTML = '<span class="ico"></span><div><small></small><b></b></div>';
    el.querySelector(".ico").textContent = ACH_ICON[id] || "🏆";
    el.querySelector("small").textContent = "🏆 " + t("ach");
    el.querySelector("b").textContent = T[lang].a[id];
    box.appendChild(el); setTimeout(() => el.remove(), 3800);
    updateTrophies();
  }
  function updateTrophies() { const e = $("#nfTrophy"); if (e) { e.textContent = "🏆 " + got.size + "/" + Object.keys(ACH_ICON).length; e.title = t("trophies"); } }

  /* ---------- header: clean + settings menu ---------- */
  const ICONS = {
    linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="2" width="20" height="20" rx="3"/><path d="M7 10v7"/><circle cx="7" cy="7" r="1"/><path d="M11 17v-7m0 3c0-1.7 1.2-3 3-3s3 1.3 3 3v4"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 19c-4.3 1.4-4.3-2.5-6-3m12 5v-3.5c0-1 .1-1.4-.5-2 2.8-.3 5.5-1.4 5.5-6a4.6 4.6 0 0 0-1.3-3.2 4.2 4.2 0 0 0-.1-3.2s-1.1-.3-3.5 1.3a12.3 12.3 0 0 0-6.2 0C6.5 2.8 5.4 3.1 5.4 3.1a4.2 4.2 0 0 0-.1 3.2A4.6 4.6 0 0 0 4 9.5c0 4.6 2.7 5.7 5.5 6-.6.6-.6 1.2-.5 2V21"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/></svg>'
  };
  function socialLinks() {
    /* same links as the old header (LinkedIn, GitHub, email, phone) */
    const src = $$(".navbar .social-links a");
    const keys = ["linkedin", "github", "mail", "phone"];
    return src.map((a, i) => '<a href="' + a.getAttribute("href") + '"' + (a.target ? ' target="_blank" rel="noopener noreferrer"' : "") + ' aria-label="' + a.getAttribute("aria-label") + '">' + ICONS[keys[i]] + "</a>").join("");
  }
  function setupHeader() {
    const logo = $(".navbar .logo");
    logo.insertAdjacentHTML("afterbegin", '<svg class="nf-logo-bee" viewBox="0 0 64 56" aria-hidden="true">' + beeSvgInner() + "</svg>");
    logo.onclick = () => { location.hash = "#home"; scrollTo({ top: 0, behavior: "smooth" }); };
    const make = () => {
      const d = document.createElement("div"); d.className = "nf-tools"; d.setAttribute("data-nf", "");
      d.innerHTML =
        '<button type="button" class="nf-chip nf-lang-btn" data-nf-t="langShort"></button>' +
        '<button type="button" class="nf-chip nf-gear" aria-haspopup="true" data-nf-title="settings">⚙️</button>' +
        '<div class="nf-menu" role="menu">' +
        '<button type="button" class="nf-theme-btn" role="menuitem"><span>💻</span><span data-nf-t="theme"></span><span class="sw"></span></button>' +
        '<button type="button" class="nf-term-btn" role="menuitem"><span>⌨️</span><span data-nf-t="term"></span></button>' +
        "</div>";
      return d;
    };
    $(".navbar .social-links").after(make());
    $("#mobileMenu").appendChild(make());
    $$(".nf-gear").forEach(g => (g.onclick = e => { e.stopPropagation(); const m = g.nextElementSibling; const o = !m.classList.contains("open"); $$(".nf-menu").forEach(x => x.classList.remove("open")); m.classList.toggle("open", o); }));
    document.addEventListener("click", e => { if (!e.target.closest(".nf-tools")) $$(".nf-menu").forEach(x => x.classList.remove("open")); });
    $$(".nf-lang-btn").forEach(b => (b.onclick = () => { lang = lang === "he" ? "en" : "he"; sessionStorage.setItem("site-lang", lang); applyLang(); unlock("polyglot"); }));
    $$(".nf-theme-btn").forEach(b => (b.onclick = () => { const on = document.body.classList.toggle("oncall"); $$(".nf-theme-btn .sw").forEach(x => x.classList.toggle("on", on)); if (on) unlock("night"); }));
    $$(".nf-term-btn").forEach(b => (b.onclick = () => { $$(".nf-menu").forEach(x => x.classList.remove("open")); toggleTerm(true); }));

    /* social links: no longer in the header -> under the hero buttons and in the contact section */
    const heroSoc = document.createElement("div"); heroSoc.className = "nf-social"; heroSoc.setAttribute("data-nf", ""); heroSoc.innerHTML = socialLinks();
    $(".hero-buttons").after(heroSoc);
    const contSoc = document.createElement("div"); contSoc.className = "nf-social nf-social-center"; contSoc.setAttribute("data-nf", ""); contSoc.innerHTML = socialLinks();
    $(".contact-subtitle").after(contSoc);

    /* XP bar + achievements counter */
    const xp = document.createElement("div"); xp.id = "nfXp"; xp.setAttribute("data-nf", ""); xp.setAttribute("aria-hidden", "true");
    xp.innerHTML = '<span class="lvl" id="nfLvl">LV 0</span><div class="track"><div class="fill" id="nfFill"></div></div><span class="trophy" id="nfTrophy"></span>';
    document.body.appendChild(xp);
    const toasts = document.createElement("div"); toasts.id = "nfToasts"; toasts.setAttribute("data-nf", ""); toasts.setAttribute("aria-live", "polite");
    document.body.appendChild(toasts);
    const nav = $(".navbar"); const setH = () => document.documentElement.style.setProperty("--nf-nav-h", nav.offsetHeight + "px"); setH(); addEventListener("resize", setH);
  }

  /* ---------- level pills + XP ---------- */
  function setupLevels() {
    LEVELS.forEach(([sel, lv]) => {
      const sec = $(sel); if (!sec) return;
      const h = $("h2", sec); if (!h) return;
      const p = document.createElement("span"); p.className = "nf-level" + (lv === "boss" ? " boss" : ""); p.dataset.lv = lv; p.setAttribute("data-nf", "");
      h.before(p);
    });
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      $("#nfFill").style.width = Math.min(100, (scrollY / Math.max(1, max)) * 100) + "%";
      let cur = 0;
      LEVELS.forEach(([sel], i) => { const s = $(sel); if (s && s.getBoundingClientRect().top < innerHeight * 0.5) cur = i + 1; });
      $("#nfLvl").textContent = "LV " + cur;
    };
    addEventListener("scroll", onScroll, { passive: true }); onScroll();
  }

  /* ---------- hero stat badges (facts from the site) ---------- */
  function setupHeroStats() {
    const w = $(".hero-photo-wrapper"); if (!w) return;
    const add = (cls, val, key) => { const s = document.createElement("div"); s.className = "nf-stat " + cls; s.setAttribute("data-nf", ""); s.innerHTML = "<b></b><span></span>"; s.querySelector("b").textContent = val; s.querySelector("span").setAttribute("data-nf-t", key); w.appendChild(s); };
    add("s1", GPA, "stat1"); add("s2", "35+", "stat2"); add("s3", "7d→2d", "stat3");
  }

  /* ---------- the bee ---------- */
  function beeSvgInner() {
    return '<g class="wing"><ellipse cx="24" cy="14" rx="11" ry="9" fill="#e8f6ff" fill-opacity=".85" stroke="#9fd8ff" stroke-width="1.5"/></g>' +
      '<g class="wing"><ellipse cx="37" cy="12" rx="11" ry="9" fill="#e8f6ff" fill-opacity=".7" stroke="#9fd8ff" stroke-width="1.5"/></g>' +
      '<ellipse cx="30" cy="34" rx="21" ry="16" fill="#ffc93c" stroke="#241a00" stroke-width="2.5"/>' +
      '<path d="M22 19.5q-3 14.5 0 29M31 18q-3 16 0 32" stroke="#241a00" stroke-width="5" fill="none" stroke-linecap="round"/>' +
      '<path d="M9 34l-6 2 6 2" fill="#241a00"/>' +
      '<circle cx="50" cy="30" r="11" fill="#ffc93c" stroke="#241a00" stroke-width="2.5"/>' +
      '<circle cx="53" cy="27" r="3.2" fill="#241a00"/><circle cx="54" cy="26" r="1.1" fill="#fff"/>' +
      '<path d="M50 35q3 3 6 0" stroke="#241a00" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="46" cy="33" r="2.3" fill="#ff8fb8" fill-opacity=".8"/>' +
      '<path d="M48 20q-1-8 3-11M54 21q2-8 7-9" stroke="#241a00" stroke-width="2" fill="none" stroke-linecap="round"/>' +
      '<circle cx="51" cy="9" r="2.2" fill="#241a00"/><circle cx="61" cy="12" r="2.2" fill="#241a00"/>';
  }
  let bee, bubble;
  /* keep the bee + its speech bubble inside the viewport and below the fixed header/XP bar */
  const topSafe = () => { const xp = $("#nfXp"); return xp ? xp.getBoundingClientRect().bottom : 72; };
  function placeBee(x, y, noBubble) {
    const W = 76, H = 66, m = 8, rtl = document.documentElement.dir === "rtl";
    const bw = noBubble ? 0 : bubble.offsetWidth || 160, bh = noBubble ? 0 : bubble.offsetHeight || 30;
    const bL = noBubble ? 0 : rtl ? W - 40 - bw : 40, bR = bL + bw; /* bubble edges relative to the bee */
    x = Math.max(m - Math.min(0, bL), Math.min(innerWidth - m - Math.max(W, bR), x));
    y = Math.max(topSafe() + bh + m, Math.min(innerHeight - H - m, y));
    bee.style.left = x + "px"; bee.style.top = y + "px";
  }
  function setupBee() {
    bee = document.createElement("div"); bee.id = "nfBee"; bee.setAttribute("aria-hidden", "true"); bee.setAttribute("data-nf", "");
    bee.innerHTML = '<div class="bubble" data-nf-t="hiBee"></div><svg viewBox="0 0 64 56">' + beeSvgInner() + "</svg>";
    document.body.appendChild(bee); bubble = $(".bubble", bee);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rtl = () => document.documentElement.dir === "rtl";
    /* 1. welcome: fly in next to the photo and say hi */
    setTimeout(() => {
      const ph = $(".hero-photo").getBoundingClientRect();
      bee.classList.toggle("flip", rtl());
      /* next to the photo if it is on screen, otherwise in the top corner of what the visitor sees */
      if (ph.bottom > topSafe() + 40 && ph.top < innerHeight - 80) placeBee(rtl() ? ph.right + 30 : ph.left - 120, ph.top - 60);
      else placeBee(rtl() ? innerWidth : 0, 0);
      setTimeout(() => bubble.classList.add("show"), 1500);
      setTimeout(() => bubble.classList.remove("show"), 4300);
    }, 700);
    /* 2. deliver the pull request, then stay parked at the bottom where the card is/was */
    addEventListener("resize", () => parked && parkBee(parked));
    if (sessionStorage.getItem("nf-pr")) { setTimeout(() => parkBee("rest"), 5000); return; }
    setTimeout(() => {
      parkBee("card");
      setTimeout(() => { $("#nfPager").classList.add("show"); sessionStorage.setItem("nf-pr", "1"); }, 1500);
    }, 9000);
  }
  /* "card": on the top edge of the PR card (without covering its text); "rest": down where the card sits */
  let parked = null;
  function parkBee(mode) {
    parked = mode;
    const rtl = document.documentElement.dir === "rtl";
    bee.classList.toggle("flip", rtl);
    /* the card's final, un-animated box */
    const pr = $("#nfPager"), cs = getComputedStyle(pr), w = pr.offsetWidth, h = pr.offsetHeight;
    const left = cs.left !== "auto" ? parseFloat(cs.left) : innerWidth - parseFloat(cs.right) - w;
    const top = innerHeight - parseFloat(cs.bottom) - h;
    placeBee(rtl ? left + 6 : left + w - 82, mode === "card" ? top - 60 : top + h - 66, true);
  }

  /* ---------- pull request ---------- */
  function setupPR() {
    const pr = document.createElement("div"); pr.id = "nfPager"; pr.setAttribute("data-nf", ""); pr.setAttribute("role", "status");
    pr.innerHTML = '<div class="top"><span class="ltr">PR #2026 · ✓ checks passed</span><span data-nf-t="prFrom"></span></div>' +
      '<h4 class="ltr" style="text-align:start" data-nf-t="prT"></h4><p data-nf-t="prP"></p>' +
      '<div class="acts"><button type="button" class="ack" data-nf-t="prA"></button><button type="button" class="later" data-nf-t="prR"></button></div>';
    document.body.appendChild(pr);
    const close = () => { pr.classList.remove("show"); parkBee("rest"); };
    pr.querySelector(".ack").onclick = () => { close(); unlock("merge"); location.hash = "#contact"; };
    pr.querySelector(".later").onclick = close;
  }

  /* ---------- experience = level map ---------- */
  let sel = 0, ran = false;
  function setupPipe() {
    const sec = $("#experience"); if (!sec) return;
    sec.classList.add("nf-piped");
    const title = $(".timeline-title", sec);
    const sub = document.createElement("p"); sub.className = "nf-sub"; sub.setAttribute("data-nf", ""); sub.setAttribute("data-nf-t", "exP");
    const pipe = document.createElement("div"); pipe.className = "nf-pipe"; pipe.id = "nfPipe"; pipe.setAttribute("data-nf", "");
    const head = document.createElement("div"); head.className = "nf-loghead"; head.id = "nfLogHead"; head.setAttribute("data-nf", "");
    title.after(sub, pipe, head);
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "nf-chip nf-rerun"; btn.setAttribute("data-nf", "");
    btn.innerHTML = '<span>↻</span><span data-nf-t="rerun"></span>'; btn.onclick = runPipe;
    $(".timeline", sec).after(btn);
  }
  const items = () => $$("#experience .timeline-item").reverse(); /* oldest first */
  function renderPipe() {
    const p = $("#nfPipe"); if (!p) return;
    p.innerHTML = "";
    T[lang].stages.forEach((s, i) => {
      const st = document.createElement("div");
      st.className = "nf-stage" + (ran ? " done" : "") + (i === sel ? " open" : "");
      st.innerHTML = '<button type="button" class="nf-node"><span class="nf-ic"></span><span class="nf-stars"></span><span class="t"></span><span class="d"></span><span class="dur"></span></button>';
      st.querySelector(".nf-ic").textContent = ran ? "✓" : s.ic;
      st.querySelector(".nf-stars").textContent = ran ? "★★★" : "";
      st.querySelector(".t").textContent = s.t; st.querySelector(".d").textContent = s.d; st.querySelector(".dur").textContent = s.dur;
      st.querySelector(".nf-node").onclick = () => { sel = i; renderPipe(); };
      p.appendChild(st);
    });
    showLog();
  }
  function showLog() {
    items().forEach((it, i) => it.classList.toggle("nf-show", i === sel));
    const h = $("#nfLogHead"); if (!h) return;
    h.innerHTML = "<span></span><span style=\"color:var(--g-mint)\"></span>";
    h.children[0].textContent = "📜 " + T[lang].stages[sel].t + " · " + t("logs");
    h.children[1].textContent = "★★★ " + t("cleared");
  }
  function runPipe() {
    ran = false; sel = 0; renderPipe();
    const st = $$(".nf-stage");
    st.forEach((e, i) => {
      setTimeout(() => { e.classList.add("run"); sel = i; showLog(); $$(".nf-stage").forEach((x, k) => x.classList.toggle("open", k === i)); }, i * 1300);
      setTimeout(() => { e.classList.remove("run"); e.classList.add("done"); e.querySelector(".nf-ic").textContent = "✓"; e.querySelector(".nf-stars").textContent = "★★★"; if (i === st.length - 1) ran = true; }, i * 1300 + 1000);
    });
  }

  /* ---------- deploy before the footer ---------- */
  function setupDeploy() {
    const s = document.createElement("section"); s.className = "nf-section"; s.setAttribute("data-nf", ""); s.style.paddingTop = "30px";
    s.innerHTML = '<h2 class="nf-title" data-nf-t="deH"></h2><p class="nf-sub" data-nf-t="deP"></p><div class="nf-deploy" id="nfDeploy"><div class="nf-dots"><i></i><i></i><i></i></div>' +
      '<div class="nf-ln"><span class="nf-a">$</span> git push origin main</div>' +
      '<div class="nf-ln nf-mu">→ GitHub Actions: workflow "deploy-lihi" triggered</div>' +
      '<div class="nf-ln">→ docker build -t lihi:2026 . <span class="nf-g">✓</span></div>' +
      '<div class="nf-ln">→ running 44 tests <span class="nf-bar"><b id="nfBar"></b></span> <span class="nf-g" id="nfTests"></span></div>' +
      '<div class="nf-ln">→ terraform apply -auto-approve <span class="nf-g">✓ 0 to destroy</span></div>' +
      '<div class="nf-ln nf-g">✓ deployed lihi → your-team · ready for the next challenge 🐝</div></div>' +
      '<p class="nf-sub" style="margin-top:22px;margin-bottom:0"><span data-nf-t="foot"></span> <span class="nf-kbd">~</span></p>';
    $(".footer").before(s);
  }

  /* ---------- hidden terminal ---------- */
  let out, tin;
  function setupTerm() {
    const d = document.createElement("div"); d.id = "nfTerm"; d.setAttribute("aria-hidden", "true"); d.setAttribute("data-nf", "");
    d.innerHTML = '<div class="th"><span>lihi@devops:~</span><span>type "help" · Esc to close</span></div><div class="out" id="nfOut"></div>' +
      '<div class="in"><span class="nf-a">lihi@devops:~$</span><input id="nfIn" autocomplete="off" spellcheck="false" aria-label="terminal input"></div>';
    document.body.appendChild(d);
    out = $("#nfOut"); tin = $("#nfIn");
    const CMD = {
      help: () => "commands: whoami · ls projects · docker ps · git log · cat resume.pdf · achievements · sudo hire lihi · lang · theme · clear · exit",
      whoami: () => "lihi askapa — DevOps / SRE @ Check Point · CS student @ HIT (GPA " + GPA + ") · ex-Unit 9900 officer",
      "ls projects": () => { toggleTerm(false); location.hash = "#projects"; return "opening ./projects …"; },
      "docker ps": () => "CONTAINER   IMAGE              STATUS\nwaf-ai      lihi/waf-ai:4.0    Up · tickets 7d → 2d\nhealth      lihi/health:2.8    Up · 44/44 tests passing\nlearning    hit/cs:year-3      Up · GPA " + GPA,
      "git log": () => "2026  feat: SRE @ Check Point\n2025  feat: DevOps student @ Check Point\n2021  init: Unit 9900 — officer & full-stack dev",
      "cat resume.pdf": () => { window.open("images/Lihi_Askapa_resume_DevOps.pdf", "_blank"); return "opening resume…"; },
      achievements: () => "🏆 " + got.size + "/" + Object.keys(ACH_ICON).length + "\n" + Object.keys(ACH_ICON).map(k => (got.has(k) ? "✓ " : "· ") + T.en.a[k]).join("\n"),
      "sudo hire lihi": () => { setTimeout(() => { toggleTerm(false); location.hash = "#contact"; }, 900); return "[sudo] permission granted ✓ → redirecting to contact"; },
      lang: () => { $(".nf-lang-btn").click(); return "language switched"; },
      theme: () => { $(".nf-theme-btn").click(); return "theme toggled"; },
      clear: () => { out.textContent = ""; return null; },
      exit: () => { toggleTerm(false); return null; }
    };
    tin.addEventListener("keydown", e => {
      if (e.key !== "Enter") return;
      const v = tin.value.trim().toLowerCase(); tin.value = "";
      print("lihi@devops:~$ " + v, "nf-mu"); if (!v) return;
      const r = CMD[v] ? CMD[v]() : "command not found: " + v + ' — try "help"';
      if (r) print(r);
    });
    document.addEventListener("keydown", e => {
      const typing = /INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || "");
      if ((e.key === "`" || e.key === "~") && (!typing || document.activeElement === tin)) { e.preventDefault(); toggleTerm(); }
      if (e.key === "Escape") { toggleTerm(false); $$(".nf-menu").forEach(x => x.classList.remove("open")); }
    });
  }
  function print(s, c) { const d = document.createElement("div"); if (c) d.className = c; d.textContent = s; out.appendChild(d); out.scrollTop = out.scrollHeight; }
  function toggleTerm(force) {
    const el = $("#nfTerm"); const o = force ?? !el.classList.contains("open");
    el.classList.toggle("open", o); el.setAttribute("aria-hidden", String(!o));
    if (o) { unlock("hacker"); if (!out.textContent) print('Welcome to lihi-os 🐝 Type "help".', "nf-g"); setTimeout(() => tin.focus(), 300); }
  }

  /* ---------- scroll triggers ---------- */
  function observe() {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      if (e.target.id === "nfPipe" && !ran) runPipe();
      if (e.target.id === "riddles") unlock("explorer");
      if (e.target.id === "nfDeploy") {
        $$(".nf-ln", e.target).forEach((l, i) => setTimeout(() => l.classList.add("v"), i * 650));
        setTimeout(() => { $("#nfBar").style.width = "100%"; let n = 0; const iv = setInterval(() => { n += 2; $("#nfTests").textContent = Math.min(n, 44) + "/44 passed"; if (n >= 44) { clearInterval(iv); unlock("shipped"); } }, 35); }, 2000);
      }
      io.unobserve(e.target);
    }), { threshold: 0.3 });
    ["#nfPipe", "#riddles", "#nfDeploy"].forEach(s => $(s) && io.observe($(s)));
    /* puzzle piece moved */
    document.addEventListener("pointerup", e => { if (e.target.closest && e.target.closest(".puzzle-skill")) unlock("puzzle"); });
  }

  function init() {
    setupHeader(); setupLevels(); setupHeroStats(); setupPipe(); setupPR(); setupBee(); setupDeploy(); setupTerm();
    applyLang(); observe();
    let pend = false;
    new MutationObserver(() => {
      if (lang !== "he" || pend) return;
      pend = true; setTimeout(() => { pend = false; translateTree(document.body); }, 50);
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
