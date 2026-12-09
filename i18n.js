/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Survey",
"02 — 판정": "02 — Verdict",
"03 — 심도": "03 — Depth",
"04 — 격자": "04 — Grid",
"05 — 순서": "05 — Order",
"06 — 조서": "06 — Report",
"07 — 규칙": "07 — Rules",
"14건 · 6재질": "14 items · 6 materials",
"1은 겉의 변색, 2는 국부의 찢김과 얼룩, 3은 정보 일부가 가려진 상태, 4는 정보가 사라지고 있는 상태입니다. 등급은 기관이 쓰는 이름으로 바꿔 읽어도 되지만, 네 단계의 간격은 유지하세요.": "1 is surface discolouration, 2 local tears and stains, 3 information partly obscured, 4 information disappearing. An institution may name the steps differently, but keep the four intervals.",
"2 이상": "2 or more",
"3 이상": "3 or more",
"3건": "3 items",
"4만": "4 only",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"Mend 홈": "Mend home",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"— 재질은 종이·사진·직물·금속·목재·도자, 손상은 곰팡이·충해·수침·산화·찢김·변색·열화·없음입니다. 활성·보수는 Y/N입니다.": "— Material is paper, photograph, textile, metal, wood or ceramic; damage is mould, pest, water, acid, tear, fade, embrittled or none. Active and repair take Y/N.",
"가로는 손상 유형, 세로는 재질입니다. 칸의 숫자는 건수이고, 색이 진할수록 그 칸의 평균 심도가 깊습니다. 곰팡이는 종이에, 충해는 목재와 직물에 몰리는 식으로 재질의 약점이 드러납니다.": "The horizontal axis is damage type and the vertical axis material. The number in a cell is how many items, and the darker the colour the deeper the mean depth. Mould gathers on paper, pests on wood and textile — the material's weak point shows.",
"격자": "Grid",
"곰팡이": "Mould",
"곰팡이와 충해는 멈춘 것과 진행 중인 것이 다릅니다. 활성 표시가 Y면 심도가 낮아도 격리를 먼저 하고, 수침·산화는 재질과 만나면 활성에 준해 봅니다. 격리 없이 보수하면 같은 서고의 이웃이 함께 상합니다.": "Mould and pests differ between stopped and active. If active is Y, isolate first even at a low depth; water and acid count as active when they meet a vulnerable material. Treating without isolating takes the neighbouring shelf with it.",
"규2201": "HB-2201",
"규2209": "HB-2209",
"규2212": "HB-2212",
"규칙": "Rules",
"긴급도": "Urgency",
"낮음": "Low",
"내 대장 넣기": "Use my own survey",
"넓은 손상": "Wide damage",
"넓은 손상(%)": "Wide damage (%)",
"네 축": "Four axes",
"높음": "High",
"대장": "Survey",
"대장 파일 고르기": "Choose a survey file",
"대장은 남지 않는다": "The survey does not stay",
"등급으로 말한다": "speaks in grades",
"등록번호": "ID",
"등록번호, 명칭, 재질, 손상유형, 면적, 심도, 활성, 보수, 이용": "id, title, material, damage, area, depth, active, repair, uses",
"막대는 심도별 건수입니다. 심도 3부터는 손대지 않으면 더 나빠지고, 4는 이미 정보가 사라지고 있는 상태입니다. 면적은 그 손상이 자료의 얼마를 덮는지를 봅니다.": "Each bar is the number of items at that depth. From depth 3 the damage worsens if left alone, and at 4 information is already disappearing. Extent looks at how much of the item the damage covers.",
"만든 사람": "Made by",
"머리글": "Header",
"먼저 손댈 세 묶음": "Three groups to work through",
"면적": "Area",
"면적 합": "Total area",
"명칭": "Title",
"목재": "Wood",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(심각 기준·넓은 손상 기준·이용 압력 기준)을 함께 적습니다. 이 조서는 서고 환경과 생물 피해의 확산 경로, 보수 뒤의 상태를 판정하지 않습니다.": "Every sentence carries the conditions that produced the number — the deep limit, the wide limit and the use-pressure limit. The report does not judge the store environment, how the damage spread, or the condition after treatment.",
"바닥글 링크": "Footer links",
"바로 판정하기": "Judge the sample",
"발견한 것": "What was found",
"버전": "Version",
"범위": "Extent",
"보존 상태 조사 대장": "Condition survey",
"보존 상태 조사 대장에서 손상 심도·범위·활성 위험·조치 이력을 견주어 상태 점수와 보수 우선순위, 조서를 만드는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that reads a condition survey for severity, extent, active risk and treatment history, and turns them into a condition score, a treatment order and a report. It neither stores nor sends the survey.",
"보존 상태 조사 대장을 그대로 넣으면, 건마다 손상 유형과 심도·면적, 아직 진행 중인 곰팡이와 충해, 이전 보수 이력과 이용 압력을 견주어 100점으로 판정합니다. 먼저 격리할 것, 보수할 것, 환경을 손볼 것을 나누어 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the condition survey as it is: for every item Mend compares the damage type with its depth and extent, the mould and pests that are still active, earlier treatment and the pressure of use, and scores the survey out of 100. It splits what to isolate now, what to treat and what needs a change of environment, and leaves the order. The survey is neither stored nor sent.",
"보존 상태 조사 판정": "Condition survey verdict",
"보통": "Medium",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 조서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 수치입니다.": "A pasted survey is read in the browser only, and nothing is kept once the verdict is done. The report and CSV are made only when the user saves them. Every sample is invented, from an invented institution.",
"비우기": "Clear",
"사용 안내": "User guide",
"상태 점수": "Condition score",
"상태 조사 대장 넣기로 바로 가기": "Skip to the survey input",
"상태 조사 대장을 그대로 넣으세요": "Paste the condition survey as it is",
"손상": "Damage",
"손상 심도": "Severity",
"손상은": "Damage",
"수침": "Water",
"순서": "Order",
"순위": "Rank",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"심각 기준(심도)": "Deep from (depth)",
"심각도 필터": "Filter by severity",
"심도": "Depth",
"심도 1–2": "Depth 1–2",
"심도 3": "Depth 3",
"심도 4": "At depth 4",
"심도 등급": "Depth grades",
"심도 분포": "Depth distribution",
"심도는 네 단계로 센다": "Depth is counted in four steps",
"어디가 가장 깊은가": "Where is it deepest?",
"없음": "None",
"우선순위": "Priority",
"우선순위 CSV": "Priority CSV",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the survey in your browser. Please turn on JavaScript.",
"이 도구는 서고의 온·습도와 빛, 생물 피해가 어디서 번졌는지, 보수 뒤의 상태, 재질의 산성도 같은 것을 보지 못합니다. 손상은 사람이 눈으로 등급을 매긴 값을 그대로 받으므로, 조사자 사이의 등급 차이는 따로 맞춰 두세요.": "This tool does not see the temperature, humidity and light of the store, where the damage spread from, the condition after treatment, or the acidity of the material. Damage grades are the surveyor's own eye; align grading between surveyors separately.",
"이 조사로 무엇을 먼저 하나": "What does this survey ask for first?",
"이용 압력(회)": "Use pressure (uses)",
"인쇄 · PDF": "Print · PDF",
"재질": "Material",
"재질 × 손상 유형": "Material × damage type",
"재질마다 다른 손상": "Every material has its own damage",
"전송": "sent",
"전체": "All",
"점수는 네 축의 합입니다. 점수와 별도로, 이 대장으로는 알 수 없는 것(서고 환경, 생물 피해의 확산 경로, 보수 뒤 상태)을 늘 함께 적습니다.": "The score is the sum of four axes. Apart from the score, the page always says what this survey cannot tell — the store environment, how the damage spread, and the condition after treatment.",
"조사한 건": "Items surveyed",
"조서": "Report",
"조치 묶음": "Action groups",
"조치·이용": "Care & use",
"종이": "Paper",
"주요 섹션": "Main sections",
"즉시 격리 3건": "3 to isolate now",
"진행 중": "Active",
"진행 중인 것을 먼저 본다": "What is still active comes first",
"진행 중인 손상은 격리, 심도 3 이상은 보수, 나머지는 환경과 재검사로 나눕니다. 긴급도는 심도·면적·활성 여부·이용 압력·보수 이력을 합쳐 매기며, 순서는 사람이 다시 정할 수 있습니다.": "Active damage is isolated, depth 3 and above is treated, and the rest goes to environment and recheck. Urgency combines depth, extent, active damage, use pressure and treatment history; a person can re-order it.",
"충해": "Pest",
"판정": "Verdict",
"판정 기준": "Grading rules",
"판정하기": "Judge",
"평균 면적": "Mean extent",
"평균 심도": "Mean depth",
"표본 · 한빛기록원 2026 상태 조사": "Sample · Hanbit Archives condition survey, 2026",
"표본 — 손볼 곳이 많은 조사": "Sample — a survey to work on",
"표본 — 잘 관리된 조사": "Sample — a well-kept survey",
"표본 상태 조사 판정 요약": "Sample condition survey summary",
"한 행이 한 건(또는 한 묶음)입니다. 등록번호·재질·손상유형·면적·심도·활성·보수·이용 열만 있으면 되고, 쉼표와 탭을 모두 받습니다. 엑셀에서 복사한 표를 붙여넣어도 됩니다.": "One row is one item (or one bundle). All it needs is id, material, damage type, area, depth, active, treatment and use; commas and tabs both work, and a table copied from a spreadsheet can be pasted as is.",
"활성 위험": "Active risk"
};
  var RULES = [];
  var TITLE_EN = "Mend — damage speaks in grades";
  var META_EN = {"og:locale": "en_US", "og:title": "Damage speaks in grades", "og:description": "Compare damage type, depth, extent, active risk and use pressure, then leave the grade, the treatment order and the report. The survey never leaves the browser.", "twitter:title": "Mend — damage speaks in grades", "twitter:description": "Depth, extent, active mould and pests, treatment history on one screen. In the browser only.", "description": "Review a preservation condition survey: for every item compare damage type, depth, extent, active mould or pests, earlier treatment and use pressure, score the collection out of 100, and set the order to isolate, treat and recheck. The survey never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
