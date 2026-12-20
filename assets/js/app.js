/* =========================================================
   描画と動き（通常は編集不要です。内容は data.js で変更します）
   ========================================================= */
(() => {
  const S = window.SITE;
  const body = document.body;
  const page = body.dataset.page;
  const R = body.dataset.root || "";             // ルートへの相対パス（"" or "../"）
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(hover:hover)").matches;

  /* ---------- helpers ---------- */
  const NAV = [
    { key: "profile", href: "profile/", ja: "プロフィール", en: "PROFILE" },
    { key: "skills",  href: "skills/",  ja: "スキル",       en: "SKILLS" },
    { key: "works",   href: "works/",   ja: "実績",         en: "WORKS" },
    { key: "career",  href: "career/",  ja: "経歴・資格",   en: "CAREER" },
  ];
  const ym = s => (s && /^\d{4}-\d{2}$/.test(s)) ? s.replace("-", ".") : (s || "");
  const ymJa = s => (s && /^\d{4}-\d{2}$/.test(s)) ? `${s.slice(0, 4)}年${+s.slice(5)}月` : (s || "");
  const period = w => `${ym(w.from)} – ${w.to ? ym(w.to) : "現在"}`;
  const duration = w => {
    if (!/^\d{4}-\d{2}$/.test(w.from || "")) return "";
    const [fy, fm] = w.from.split("-").map(Number);
    const end = w.to ? w.to.split("-").map(Number) : [new Date().getFullYear(), new Date().getMonth() + 1];
    const m = (end[0] - fy) * 12 + (end[1] - fm) + 1, y = Math.floor(m / 12), r = m % 12;
    return `（${y ? y + "年" : ""}${r ? r + "ヶ月" : ""}）`;
  };
  const grad = t => t.replace(/\[\[(.+?)\]\]/g, '<em class="grad-text" style="font-style:normal">$1</em>');
  const todo = t => String(t).replace(/【要入力】/g, '<span class="todo">要入力</span>');
  const tags = (arr, cls = "tag sm") => arr.map(t => `<span class="${cls}">${t}</span>`).join("");
  const PH = ["要件", "基本", "詳細", "実装", "試験", "運用"];
  const phases = p => `<div class="phase">${PH.map((n, i) => `<span class="${p[i] ? "on" : ""}">${n}</span>`).join("")}</div>`;
  const img = (src, alt) => `<img src="${src}" alt="${alt}" loading="lazy" onerror="this.remove()" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover">`;
  const workGrad = i => ["linear-gradient(135deg,var(--c1),var(--c2))", "linear-gradient(135deg,var(--c3),var(--c1))", "linear-gradient(135deg,var(--c2),var(--c3))"][i % 3];
  const more = (href, text, style = "") => `<a class="more mag" href="${R}${href}" style="${style}">${text} <i>→</i></a>`;
  const head = (en, ja, link = "") => `<div class="sec-head"><div><div class="en">${en}</div><h2><span class="ln"><span>${ja}</span></span></h2></div>${link}</div>`;

  /* ---------- header / footer / drawer ---------- */
  const header = () => `
    <div class="progress" id="progress"></div>
    <header class="site" id="hdr"><div class="wrap">
      <a class="logo mag" href="${R || "./"}"><span class="mark">${S.initials}</span><span>${S.name}<small>${S.nameEn}</small></span></a>
      <nav class="g" aria-label="グローバルナビゲーション"><ul>
        ${NAV.map(n => `<li><a class="${page === n.key || (page === "work" && n.key === "works") ? "on" : ""}" href="${R}${n.href}"><span data-t="${n.ja}">${n.ja}</span></a></li>`).join("")}
      </ul></nav>
      <a class="btn btn-grad btn-sm mag" href="${R}contact/">お問い合わせ</a>
      <button class="burger" id="burger" aria-label="メニューを開く"><i></i><i></i><i></i></button>
    </div></header>
    <div class="drawer" id="drawer" aria-hidden="true">
      <button class="close" id="drawerClose" aria-label="メニューを閉じる">×</button>
      <ul>
        <li><a href="${R || "./"}">ホーム<small>HOME</small></a></li>
        ${NAV.map(n => `<li><a href="${R}${n.href}">${n.ja}<small>${n.en}</small></a></li>`).join("")}
        <li><a href="${R}contact/">お問い合わせ<small>CONTACT</small></a></li>
      </ul>
      <a class="btn btn-grad" href="${R}contact/">お問い合わせ <span class="arw">→</span></a>
    </div>`;
  const footer = () => `
    <footer class="site"><div class="wrap">
      <nav>${NAV.map(n => `<a href="${R}${n.href}">${n.ja}</a>`).join("")}<a href="${R}contact/">お問い合わせ</a></nav>
      <span class="en">© ${new Date().getFullYear()} ${S.nameEn.replace(/\b(\w)(\w*)/g, (m, a, b) => a + b.toLowerCase())}</span>
    </div></footer>
    <a class="totop" id="totop" href="#" aria-label="ページの先頭へ">↑</a>`;

  /* ---------- sections ---------- */
  const hero = () => `
    <section class="hero" id="hero">
      <div class="layer hero-bg" data-depth="10"></div>
      <div class="layer" data-depth="30"><div class="orb o1"></div><div class="orb o2"></div><div class="orb o3"></div></div>
      <canvas id="net" aria-hidden="true"></canvas>
      <div class="hero-grid"></div>
      <div class="hero-big" id="heroBig" aria-hidden="true">ENGINEERING</div>
      <div class="hero-inner" id="heroInner"><div class="wrap">
        <div>
          ${S.available ? `<span class="eyebrow fx d4"><span class="dot"></span>AVAILABLE FOR NEW PROJECTS</span>` : ""}
          <h1 id="heroTitle">${S.hero.lines.map(l => `<span class="ln">${grad(l)}</span>`).join("")}</h1>
          <p class="lead fx d1">${todo(S.hero.lead)}</p>
          <p class="role fx d2">${S.name} ／ <span class="typed" id="typed">${S.roles[0]}</span></p>
          <div class="btns fx d3">
            <a class="btn btn-grad mag" href="#works">実績を見る <span class="arw">→</span></a>
            <a class="btn btn-ghost mag" href="${R}skills/">スキルシート</a>
          </div>
        </div>
        <div class="hero-visual">
          <div class="glass portrait" data-depth="-14">${img(R + "assets/images/hero-portrait.png", S.name)}</div>
          ${S.hero.chips.map((c, i) => `<div class="glass chip c${i + 1} fx d${i + 1}" data-depth="${[-40, -60, -30][i]}">${c.dot ? `<i></i>${c.small}` : `<b>${c.big}</b>${c.small}`}</div>`).join("")}
        </div>
      </div></div>
      <div class="scroll-cue">SCROLL</div>
    </section>`;

  const marquee = () => {
    const names = [...new Set(S.skills.flatMap(g => g.items.map(i => i.name)))].slice(0, 10);
    const row = names.map(n => `<span>${n}</span>`).join("");
    return `<div class="marquee" aria-hidden="true"><div class="track" id="marq">${row}${row}</div></div>`;
  };

  const stats = () => `
    <div class="stats"><div class="wrap"><div class="row rv">
      ${S.stats.map(s => `<div class="stat"><div class="v"><span class="count" data-to="${s.value}">0</span><small>${s.unit}</small></div><div class="k">${todo(s.label)}</div></div>`).join("")}
    </div></div></div>`;

  const profileSec = () => `
    <section class="sec" id="profile">
      <div class="ghost" data-speed="-0.35">PROFILE — PROFILE —</div>
      <div class="wrap"><div class="about">
        <div class="about-wrap rv">
          <div class="about-img"><div class="inner" data-par="0.12">${img(R + "assets/images/profile.jpg", S.name)}</div></div>
          <div class="about-badge"><b class="en">${todo(S.profile.details.find(d => d.k === "活動開始")?.v || "")}</b>活動開始</div>
        </div>
        <div>
          <div class="sec-head" style="margin-bottom:30px"><div><div class="en">PROFILE</div><h2><span class="ln"><span>プロフィール</span></span></h2></div></div>
          <div class="rv">
            <h3>${S.profile.heading}</h3>
            ${S.profile.paragraphs.map(p => `<p>${todo(p)}</p>`).join("")}
            <dl class="prof">${S.profile.facts.map(f => `<div><dt>${f.k}</dt><dd>${todo(f.v)}</dd></div>`).join("")}</dl>
            <div style="margin-top:30px">${more("profile/", "プロフィール詳細")}</div>
          </div>
        </div>
      </div></div>
    </section>`;

  const strengthsSec = () => `
    <section class="sec bg">
      <div class="ghost" data-speed="0.3" style="left:-40%">STRENGTHS — STRENGTHS —</div>
      <div class="wrap">
        ${head("STRENGTHS", "得意領域")}
        <div class="bento stagger">
          ${S.strengths.map((s, i) => i === 0
            ? `<div class="tile feature w2 h2 tilt"><div class="no">01</div><h3>${s.title}</h3><p>${todo(s.text)}</p><div class="big">01</div><div class="glow"></div></div>`
            : `<div class="tile tilt"><div class="ico">${s.icon}</div><div class="no">${String(i + 1).padStart(2, "0")}</div><h3>${s.title}</h3><p>${todo(s.text)}</p></div>`).join("")}
        </div>
      </div>
    </section>`;

  const skillsSec = () => {
    const bars = S.skills.flatMap(g => g.items).filter(i => i.bar);
    return `
    <section class="sec" id="skills">
      <div class="ghost" data-speed="-0.3">SKILLS — SKILLS — SKILLS —</div>
      <div class="wrap">
        ${head("SKILLS", "スキル", more("skills/", "スキルシートを見る"))}
        <div class="skills">
          <div class="rv">${bars.map(b => `<div class="bar"><div class="top"><span>${todo(b.name)}</span><span>${b.years} yrs</span></div><div class="track"><i style="--w:${b.level * 20}%"></i></div></div>`).join("")}</div>
          <div class="rv">${S.skills.map(g => `<div class="skill-cat">${g.cat}</div><div class="tags">${g.items.map(i => `<span class="tag">${todo(i.name)}</span>`).join("")}</div>`).join("")}</div>
        </div>
      </div>
    </section>`;
  };

  const workCard = (w, i) => `
    <a class="work" href="${R}works/detail.html?id=${w.id}" data-tech="${w.tech.join("|")}">
      <div class="thumb"><div class="img" style="background:${workGrad(i)}">${img(R + "assets/images/works/" + w.image, "")}</div><span class="no">${w.id}</span><span class="view">→</span></div>
      <div class="body"><div class="meta"><span>${period(w)}</span><b>${todo(w.role)}</b></div><h3>${todo(w.title)}</h3><div class="tags">${tags(w.tech)}</div></div>
    </a>`;

  const worksPinned = () => {
    const list = S.works.slice(0, 6);
    return `
    <section class="works-pin" id="works"><div class="works-sticky">
      ${head("WORKS", "主な実績", more("works/", "実績一覧", "color:var(--hi)"))}
      <div class="htrack" id="htrack">
        ${list.map(workCard).join("")}
        <a class="work all" href="${R}works/"><div><small>VIEW ALL</small>実績一覧を見る →</div></a>
      </div>
      <div class="hprogress"><span id="hnum">01</span><div class="t"><i id="hbar"></i></div><span>${String(list.length + 1).padStart(2, "0")}</span></div>
    </div></section>`;
  };

  const careerSec = (full) => `
    <section class="sec" id="career">
      <div class="ghost" data-speed="0.3" style="left:-30%">CAREER — CAREER — CAREER —</div>
      <div class="wrap">
        ${full ? "" : head("CAREER", "経歴・資格", more("career/", "詳しく見る"))}
        <div class="career">
          <div>
            ${full ? `<div class="sec-head" style="margin-bottom:40px"><div><div class="en">HISTORY</div><h2><span class="ln"><span>学歴・職歴</span></span></h2></div></div>` : ""}
            <div class="timeline rv"><div class="rail"><i></i></div>
              ${S.career.map(c => `<div class="tl"><div class="d">${todo(c.date)}</div><h4>${todo(c.title)}</h4><p>${todo(c.text)}</p></div>`).join("")}
            </div>
          </div>
          <div>
            ${full ? `<div class="sec-head" style="margin-bottom:40px"><div><div class="en">LICENSE</div><h2><span class="ln"><span>資格</span></span></h2></div></div>` : ""}
            <div class="certs stagger">${S.certs.map(c => `<div class="cert"><span class="y">${todo(full ? ym(c.date) : String(c.date).slice(0, 4))}</span><h4>${todo(c.name)}</h4></div>`).join("")}</div>
          </div>
        </div>
      </div>
    </section>`;

  const contactSec = () => `
    <section class="contact" id="contact"><div class="wrap">
      <div class="big">LET'S <span class="o">WORK</span><br>TOGETHER</div>
      <h2>お仕事のご相談はこちら</h2>
      <p>${todo(S.contact.message)}</p>
      <a class="btn btn-grad mag" href="${R}contact/">お問い合わせ <span class="arw">→</span></a>
    </div></section>`;

  const pageHero = (en, title, crumbs, chips = []) => `
    <section class="page-hero">
      <div class="orb o1" style="right:-5%;top:-40%"></div><div class="orb o2" style="right:25%;bottom:-50%"></div>
      <div class="big-bg" aria-hidden="true">${en.split(" ")[0]}</div>
      <div class="wrap">
        <nav class="crumb" aria-label="パンくずリスト"><a href="${R || "./"}">ホーム</a>${crumbs.map(c => c.href ? `<span>／</span><a href="${R}${c.href}">${c.t}</a>` : `<span>／</span><span>${c.t}</span>`).join("")}</nav>
        <div class="en-t fx d4">${en}</div>
        <h1 id="heroTitle"><span class="ln">${title}</span></h1>
        ${chips.length ? `<div class="chips fx d1">${chips.map(c => `<span>${c}</span>`).join("")}</div>` : ""}
      </div>
    </section>`;

  /* ---------- pages ---------- */
  const pages = {
    home: () => hero() + marquee() + stats() + profileSec() + strengthsSec() + skillsSec() + worksPinned() + careerSec(false) + contactSec(),

    profile: () => pageHero("PROFILE", "プロフィール", [{ t: "プロフィール" }]) + `
      <section class="sec"><div class="wrap">
        <div class="two-col block rv"><h3><small>SUMMARY</small>職務要約</h3><div class="prose">${S.profile.summary.map(p => `<p>${todo(p)}</p>`).join("")}</div></div>
        <div class="two-col block rv"><h3><small>APPEAL</small>アピールポイント</h3><div class="prose">${S.profile.appeal.map(p => `<p>${todo(p)}</p>`).join("")}</div></div>
        <div class="two-col block rv"><h3><small>DETAILS</small>基本情報・希望条件</h3><dl class="kv">${S.profile.details.map(d => `<dt>${d.k}</dt><dd>${todo(d.v)}</dd>`).join("")}</dl></div>
      </div></section>` + strengthsSec() + contactSec(),

    skills: () => pageHero("SKILLS", "スキル", [{ t: "スキル" }]) + `
      <section class="sec"><div class="wrap">
        ${head("SKILL SHEET", "スキル一覧")}
        <div class="table-wrap rv"><table class="sheet">
          <thead><tr><th>分類</th><th>スキル</th><th>経験年数</th><th>レベル</th></tr></thead>
          <tbody>${S.skills.map(g => g.items.map((it, i) => `<tr>${i === 0 ? `<td class="cat" rowspan="${g.items.length}">${g.label}</td>` : ""}<td class="name">${todo(it.name)}</td><td class="en">${it.years}年</td><td><div class="lv">${[1, 2, 3, 4, 5].map(n => `<i class="${n <= it.level ? "on" : ""}"></i>`).join("")}</div></td></tr>`).join("")).join("")}</tbody>
        </table></div>
        <p style="font-size:12px;color:var(--sub);margin-top:14px">レベル：5＝設計・技術選定を主導できる ／ 4＝独力で設計・実装できる ／ 3＝実務で問題なく開発できる ／ 2＝補助があれば対応可能 ／ 1＝学習・検証レベル</p>
      </div></section>
      <section class="sec bg"><div class="wrap">
        ${head("PROJECT × PHASE", "プロジェクト別 担当工程")}
        <div class="table-wrap rv"><table class="sheet">
          <thead><tr><th>No</th><th>期間</th><th>プロジェクト</th><th>役割</th><th style="min-width:220px">担当工程</th></tr></thead>
          <tbody>${S.works.map(w => `<tr><td class="en">${w.id}</td><td class="en" style="white-space:nowrap">${period(w)}</td><td class="name"><a href="${R}works/detail.html?id=${w.id}">${todo(w.title)}</a></td><td>${todo(w.role)}</td><td>${phases(w.phases)}</td></tr>`).join("")}</tbody>
        </table></div>
      </div></section>` + contactSec(),

    works: () => {
      const techs = [...new Set(S.works.flatMap(w => w.tech))];
      return pageHero("WORKS", "実績一覧", [{ t: "実績一覧" }], [`全${S.works.length}件`]) + `
      <section class="works-list"><div class="wrap">
        <div class="filters" id="filters"><button class="on" data-f="">すべて</button>${techs.map(t => `<button data-f="${t}">${t}</button>`).join("")}</div>
        <div class="works-grid stagger" id="worksGrid">${S.works.map(workCard).join("")}</div>
      </div></section>` + contactSec();
    },

    work: () => {
      const id = new URLSearchParams(location.search).get("id");
      const idx = Math.max(0, S.works.findIndex(w => w.id === id));
      const w = S.works[idx], prev = S.works[idx - 1], next = S.works[idx + 1];
      document.title = `${w.title.replace(/【要入力】/g, "")} | 実績 | ${S.name}`;
      return pageHero(`PROJECT ${w.id}`, todo(w.title), [{ t: "実績一覧", href: "works/" }, { t: `PROJECT ${w.id}` }], [period(w), w.role, `${w.team}体制`].map(todo)) + `
      <div class="wrap"><div class="detail">
        <div class="rv">
          <section><h2>概要</h2><p>${todo(w.summary)}</p></section>
          <section><h2>担当業務</h2><ul class="check">${w.tasks.map(t => `<li>${todo(t)}</li>`).join("")}</ul></section>
          <section><h2>課題と対応</h2><p>${todo(w.challenge)}</p></section>
          <section><h2>成果</h2><p>${todo(w.result)}</p></section>
          <div class="pager">
            ${prev ? `<a href="${R}works/detail.html?id=${prev.id}"><small>← PREV</small><b>${todo(prev.title)}</b></a>` : `<a href="${R}works/"><small>← BACK</small><b>実績一覧へ戻る</b></a>`}
            ${next ? `<a class="next" href="${R}works/detail.html?id=${next.id}"><small>NEXT →</small><b>${todo(next.title)}</b></a>` : `<a class="next" href="${R}works/"><small>BACK →</small><b>実績一覧へ戻る</b></a>`}
          </div>
        </div>
        <aside class="side rv"><dl>
          <dt>期間</dt><dd>${ymJa(w.from)} 〜 ${w.to ? ymJa(w.to) : "現在"}${duration(w)}</dd>
          <dt>役割／規模</dt><dd>${todo(w.role)} ／ ${todo(w.team)}</dd>
          <dt>担当工程</dt><dd>${phases(w.phases)}</dd>
          <dt>環境</dt><dd>${todo(w.env)}</dd>
          <dt>技術</dt><dd><div class="tags" style="gap:6px;margin-top:8px">${tags(w.tech)}</div></dd>
        </dl></aside>
      </div></div>` + contactSec();
    },

    career: () => pageHero("CAREER", "経歴・資格", [{ t: "経歴・資格" }]) + careerSec(true) + contactSec(),

    contact: () => {
      const c = S.contact, cards = [];
      if (c.email) cards.push(`<a class="ccard" href="mailto:${c.email}"><div class="ico">✉</div><h3>メールで相談する</h3><p>${c.email}</p><span class="go">→</span></a>`);
      if (c.formUrl) cards.push(`<a class="ccard" href="${c.formUrl}" target="_blank" rel="noopener"><div class="ico">📝</div><h3>フォームから相談する</h3><p>外部フォームが開きます</p><span class="go">↗</span></a>`);
      if (c.github) cards.push(`<a class="ccard" href="${c.github}" target="_blank" rel="noopener"><div class="ico">⌘</div><h3>GitHub</h3><p>${c.github.replace(/^https?:\/\//, "")}</p><span class="go">↗</span></a>`);
      return pageHero("CONTACT", "お問い合わせ", [{ t: "お問い合わせ" }]) + `
      <section class="sec"><div class="wrap">
        <div class="two-col">
          <h3 class="rv"><small>GET IN TOUCH</small>お仕事のご相談</h3>
          <div class="rv"><div class="prose"><p>${todo(c.message)}</p></div>
            <div class="contact-cards stagger" style="margin-top:32px">${cards.join("") || `<p class="todo" style="padding:12px 16px">要入力：data.js の contact に email / formUrl / github を設定してください</p>`}</div>
          </div>
        </div>
      </div></section>`;
    },
  };

  /* ---------- mount ---------- */
  $("#app").innerHTML = header() + `<main>${(pages[page] || pages.home)()}</main>` + footer();

  /* ---------- effects ---------- */
  // split title into chars
  $$("#heroTitle .ln").forEach(ln => {
    const walk = node => [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const f = document.createDocumentFragment();
        const g = n.parentElement.classList.contains("grad-text");
        [...n.textContent].forEach(ch => { const s = document.createElement("span"); s.className = g ? "ch grad-text" : "ch"; s.textContent = ch; f.appendChild(s); });
        n.replaceWith(f);
      } else if (!n.classList?.contains("todo")) walk(n);
    });
    walk(ln);
  });
  $$("#heroTitle .ch").forEach((c, i) => c.style.transitionDelay = (0.15 + i * 0.03) + "s");

  // loader (top page, first visit in the session only)
  const ready = () => { body.classList.remove("loading"); body.classList.add("ready"); };
  if (page === "home" && !sessionStorage.getItem("seen") && !reduce) {
    sessionStorage.setItem("seen", "1");
    const L = document.createElement("div");
    L.className = "loader";
    L.innerHTML = `<div class="bar"></div><div class="name">${S.nameEn} — PORTFOLIO</div><div class="pct">0</div>`;
    body.prepend(L); body.classList.add("loading");
    const t0 = performance.now();
    (function load(t) {
      const p = Math.min(1, (t - t0) / 1400);
      $(".pct", L).textContent = Math.round(p * 100); $(".bar", L).style.width = p * 100 + "%";
      if (p < 1) return requestAnimationFrame(load);
      setTimeout(() => { L.classList.add("done"); ready(); setTimeout(() => L.remove(), 1200); }, 150);
    })(t0);
  } else requestAnimationFrame(() => requestAnimationFrame(ready));

  // drawer
  const dr = $("#drawer");
  $("#burger").onclick = () => { dr.classList.add("open"); dr.setAttribute("aria-hidden", "false"); };
  $("#drawerClose").onclick = () => { dr.classList.remove("open"); dr.setAttribute("aria-hidden", "true"); };
  $$("a", dr).forEach(a => a.addEventListener("click", () => dr.classList.remove("open")));

  // works filter
  const fl = $("#filters");
  if (fl) fl.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    $$("button", fl).forEach(x => x.classList.toggle("on", x === b));
    $$("#worksGrid .work").forEach(w => w.classList.toggle("hidden", !!b.dataset.f && !w.dataset.tech.split("|").includes(b.dataset.f)));
  });

  // cursor / magnetic / tilt / hero parallax
  if (fine && !reduce) {
    const cur = document.createElement("div"), dot = document.createElement("div");
    cur.className = "cursor"; dot.className = "cursor-dot"; body.append(cur, dot);
    let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; dot.style.translate = `${mx}px ${my}px`; });
    (function f() { cx += (mx - cx) * .16; cy += (my - cy) * .16; cur.style.translate = `${cx}px ${cy}px`; requestAnimationFrame(f); })();
    document.addEventListener("pointerover", e => cur.classList.toggle("hover", !!e.target.closest("a,button,.tile")));
    $$(".mag").forEach(el => {
      el.addEventListener("pointermove", e => { const b = el.getBoundingClientRect(); el.style.transform = `translate(${(e.clientX - b.left - b.width / 2) * .3}px,${(e.clientY - b.top - b.height / 2) * .4}px)`; });
      el.addEventListener("pointerleave", () => { el.style.transition = "transform .6s cubic-bezier(.22,1,.36,1)"; el.style.transform = ""; setTimeout(() => el.style.transition = "", 600); });
    });
    $$(".tilt").forEach(t => {
      t.addEventListener("pointermove", e => { const b = t.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        t.style.transform = `rotateY(${x * 12}deg) rotateX(${-y * 12}deg)`; t.style.setProperty("--mx", (e.clientX - b.left) + "px"); t.style.setProperty("--my", (e.clientY - b.top) + "px"); });
      t.addEventListener("pointerleave", () => t.style.transform = "");
    });
    const H = $("#hero");
    if (H) H.addEventListener("pointermove", e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      $$("[data-depth]", H).forEach(l => l.style.transform = `translate(${x * +l.dataset.depth}px,${y * +l.dataset.depth}px)`);
    });
  }

  // reveal & count-up
  const countUp = el => { const to = +el.dataset.to, t0 = performance.now(), d = reduce ? 1 : 1600;
    (function s(t) { const p = Math.min(1, (t - t0) / d); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(s); })(t0); };
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); $$(".count", e.target).forEach(countUp); io.unobserve(e.target);
  }), { threshold: .15 });
  $$(".rv,.stagger,.sec-head,.about-img,.contact,.timeline").forEach(el => io.observe(el));

  // typing roles
  const ty = $("#typed");
  if (ty && !reduce && S.roles.length > 1) {
    let r = 0, i = S.roles[0].length, del = true;
    setTimeout(function tick() {
      i += del ? -1 : 1; ty.textContent = S.roles[r].slice(0, i);
      if (del && !i) { del = false; r = (r + 1) % S.roles.length; }
      else if (!del && i === S.roles[r].length) { del = true; return setTimeout(tick, 2000); }
      setTimeout(tick, del ? 38 : 78);
    }, 3200);
  }

  // scroll-driven
  const hdr = $("#hdr"), pin = $("#works.works-pin"), track = $("#htrack"), marq = $("#marq");
  const heroInner = $("#heroInner"), heroBig = $("#heroBig"), ghosts = $$(".ghost"), pars = $$("[data-par]");
  let lastY = scrollY, vel = 0, mxq = 0;
  (function frame() {
    const y = scrollY, Hh = document.documentElement.scrollHeight - innerHeight;
    $("#progress").style.width = (Hh > 0 ? y / Hh * 100 : 0) + "%";
    hdr.classList.toggle("scrolled", y > 40);
    if (y > 600 && y > lastY + 2) hdr.classList.add("hide"); else if (y < lastY - 2 || y < 600) hdr.classList.remove("hide");
    $("#totop").classList.toggle("show", y > 700);
    if (!reduce) {
      if (heroInner) { const extra = Math.max(0, heroInner.closest(".hero").offsetHeight - innerHeight); const hp = Math.min(1, Math.max(0, y - extra) / innerHeight); heroInner.style.transform = `translateY(${hp * 120}px) scale(${1 - hp * .08})`; heroInner.style.opacity = 1 - hp * 1.1; heroBig.style.transform = `translateX(${-hp * 25}%)`; }
      ghosts.forEach(g => g.style.transform = `translateX(${g.parentElement.getBoundingClientRect().top * +g.dataset.speed}px)`);
      pars.forEach(p => { const b = p.parentElement.getBoundingClientRect(); p.style.transform = `translateY(${(b.top + b.height / 2 - innerHeight / 2) * -p.dataset.par}px)`; });
      if (marq) {
        vel += ((y - lastY) - vel) * .1; mxq -= 1 + Math.abs(vel) * .6;
        const half = marq.scrollWidth / 2; if (-mxq > half) mxq += half;
        marq.style.transform = `translateX(${mxq}px) skewX(${Math.max(-12, Math.min(12, -vel * .4))}deg)`;
      }
    }
    if (pin && innerWidth > 900) {
      const b = pin.getBoundingClientRect(), total = pin.offsetHeight - innerHeight, p = Math.min(1, Math.max(0, -b.top / total));
      track.style.transform = `translateX(${-p * Math.max(0, track.scrollWidth - innerWidth + 120)}px)`;
      const n = track.children.length;
      $("#hbar").style.width = p * 100 + "%"; $("#hnum").textContent = String(Math.min(n, 1 + Math.floor(p * n))).padStart(2, "0");
    }
    lastY = y; requestAnimationFrame(frame);
  })();

  // hero network canvas
  const c = $("#net");
  if (c) {
    const ctx = c.getContext("2d"); let W, Hc, pts, mouse = { x: -999, y: -999 };
    const init = () => { const d = devicePixelRatio; W = c.width = c.offsetWidth * d; Hc = c.height = c.offsetHeight * d;
      pts = Array.from({ length: Math.min(90, Math.floor(W / 20)) }, () => ({ x: Math.random() * W, y: Math.random() * Hc, vx: (Math.random() - .5) * .4, vy: (Math.random() - .5) * .4 })); };
    c.parentElement.addEventListener("pointermove", e => { const b = c.getBoundingClientRect(); mouse.x = (e.clientX - b.left) * devicePixelRatio; mouse.y = (e.clientY - b.top) * devicePixelRatio; });
    const draw = () => {
      const d = devicePixelRatio, D = 150 * d; ctx.clearRect(0, 0, W, Hc);
      for (const p of pts) {
        const dx = p.x - mouse.x, dy = p.y - mouse.y, dm = Math.hypot(dx, dy);
        if (dm < 160 * d) { p.x += dx / dm * 1.5; p.y += dy / dm * 1.5; }
        p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > W) p.vx *= -1; if (p.y < 0 || p.y > Hc) p.vy *= -1;
        ctx.fillStyle = "rgba(141,184,255,.85)"; ctx.beginPath(); ctx.arc(p.x, p.y, 1.7 * d, 0, 7); ctx.fill();
      }
      for (let a = 0; a < pts.length; a++) for (let b = a + 1; b < pts.length; b++) {
        const dd = Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y);
        if (dd < D) { ctx.strokeStyle = `rgba(120,170,255,${(1 - dd / D) * .35})`; ctx.lineWidth = d; ctx.beginPath(); ctx.moveTo(pts[a].x, pts[a].y); ctx.lineTo(pts[b].x, pts[b].y); ctx.stroke(); }
      }
      if (!reduce) requestAnimationFrame(draw);
    };
    init(); draw(); addEventListener("resize", init);
  }
})();
