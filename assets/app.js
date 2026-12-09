/*!
 * app.js — Mend 화면. 셈은 mend.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, toMarkdown, MATERIALS, DAMAGES, VERSION, RULE_DATE } from "./mend.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");

let state = null;
let filter = "all";

const AXES = [
  { key: "severity", max: 30 },
  { key: "extent", max: 20 },
  { key: "activity", max: 25 },
  { key: "care", max: 25 },
];

const t = EN ? EN_T() : KO_T();

function KO_T() {
  return {
    ready: (s) => `${NF.format(s.items)}건 · 진행 중 ${NF.format(s.active)}건 · 심도 4 ${NF.format(s.severe)}건 · 긴급 ${NF.format(s.urgent)}건`,
    empty: "대장을 기다리는 중입니다.",
    noDoc: "판정할 대장이 없습니다.",
    badHeader: (h) => `머리글에서 손상유형이나 재질 열을 찾지 못했습니다. 지금 머리글: ${h || "없음"}`,
    emptyTable: "표에 읽을 행이 없습니다.",
    band: {
      ready: "안정 — 격리할 것은 아래 목록만",
      partial: "주의 — 격리·보수를 이번 달 안에",
      poor: "위험 — 격리와 환경 교정부터",
    },
    scoreNote: (v) => `기준 ${v}`,
    axesNote: (p) => `${p} / 4 축`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "대장에서 걸리는 자리를 찾지 못했습니다. 남은 것은 서고 환경과 확산 경로를 사람이 확인하는 몫입니다.",
    axes: { severity: "손상 심도", extent: "범위", activity: "활성 위험", care: "조치·이용" },
    code: {
      active_mould: {
        title: (d) => `진행 중인 곰팡이 ${NF.format(d.count)}건`,
        text: () => "지금 번지고 있습니다. 다른 자료와 떼어 격리하고 습도를 낮춘 뒤, 표면을 마른 천으로 닦는 정도부터 시작하세요. 보수를 먼저 하면 같은 서고가 함께 상합니다.",
      },
      active_pest: {
        title: (d) => `진행 중인 충해 ${NF.format(d.count)}건`,
        text: () => "알·애벌레가 남아 있으면 보수한 뒤에도 다시 먹습니다. 격리와 훈증(또는 냉동) 검토를 먼저 하고, 주변 목재와 직물을 함께 확인하세요.",
      },
      active_other: {
        title: (d) => `진행 중으로 표시된 손상 ${NF.format(d.count)}건`,
        text: () => "수침·산화 등도 진행 중이면 상태가 계속 나빠집니다. 원인(누수·산성 재질·습기)을 먼저 끊어야 보수가 유지됩니다.",
      },
      severe: {
        title: (d) => `심도 4가 ${NF.format(d.count)}건`,
        text: () => "정보가 사라지고 있는 상태입니다. 보수보다 먼저 고해상도 촬영으로 내용을 남기고, 그다음 물리적 처리를 결정하세요.",
      },
      wide: {
        title: (d) => `면적이 ${d.limit}%를 넘는 손상 ${NF.format(d.count)}건`,
        text: (d) => `${d.limit}%를 넘으면 국부 보수로는 원형을 살리기 어렵습니다. 전면 처리·대체 사본·디지털화 우선을 함께 검토하세요.`,
      },
      water: {
        title: (d) => `수침 ${NF.format(d.count)}건`,
        text: () => "젖은 종이는 마르는 동안 곰팡이가 먼저 옵니다. 48시간 안에 건조·동결건조 여부를 정하고, 층별로 종이를 끼워 두세요.",
      },
      acid: {
        title: (d) => `산화(산성) 손상 ${NF.format(d.count)}건`,
        text: () => "종이와 직물의 산성화는 이웃으로 옮습니다. 중성 재질로 분리 보관하고, 탈산 처리 여부를 정하세요.",
      },
      repeat: {
        title: (d) => `보수한 자리가 다시 상한 ${NF.format(d.count)}건`,
        text: () => "같은 자리를 두 번 보수했다면 원인(하중·습기·곰팡이)이 남아 있습니다. 세 번째 보수 전에 원인을 먼저 없애세요.",
      },
      use_pressure: {
        title: (d) => `이용이 많은데 손상이 깊은 ${NF.format(d.count)}건`,
        text: () => "이용을 멈추지 않으면 보수가 유지되지 않습니다. 디지털 사본으로 열람을 돌리고 원본은 격리하세요.",
      },
      no_damage: {
        title: (d) => `손상 유형이 비어 있는 ${NF.format(d.count)}건`,
        text: () => "유형이 없으면 조치를 정할 수 없습니다. 조사자가 본 것을 한 낱말로 적어 주세요.",
      },
      no_depth: {
        title: (d) => `심도가 비어 있는 ${NF.format(d.count)}건`,
        text: () => "심도가 없으면 긴급도를 매길 수 없습니다. 네 단계 가운데 하나로 적어 주세요.",
      },
      no_area: {
        title: (d) => `면적이 비어 있는 ${NF.format(d.count)}건`,
        text: () => "면적이 없으면 범위 점수가 0.6으로만 계산됩니다. 대략이라도 %로 적어 주세요.",
      },
    },
    next: {
      severity: "심도 4는 촬영으로 내용을 먼저 남기고, 3은 보수 목록에 올리세요.",
      extent: "넓은 손상은 국부 보수 대신 전면 처리·대체 사본을 검토하세요.",
      activity: "활성 표시가 있는 것을 먼저 격리하고, 원인(습기·누수·온도)을 끊으세요.",
      care: "보수가 반복되는 자리는 원인을, 이용이 많은 자료는 디지털 사본을 먼저 마련하세요.",
    },
    depthNote: (n) => `${NF.format(n)}건`,
    matrixNote: (n) => `${NF.format(n)}칸`,
    priorityNote: (n) => `${NF.format(n)}건`,
    noPrio: "우선순위를 매길 건이 없습니다.",
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 직접 선택해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    savedPrio: "우선순위 CSV를 저장했습니다.",
    fileBig: "파일이 5MB보다 큽니다. 필요한 부분만 잘라 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    cards: {
      isolate: "지금 격리",
      isolateText: "진행 중인 손상을 다른 자료와 떼고, 원인을 끊습니다.",
      repair: "보수 목록",
      repairText: "심도가 깊지만 멈춘 손상입니다. 순서대로 보수하고 처리 전후를 촬영합니다.",
      watch: "환경·재검사",
      watchText: "지금은 국부 손상입니다. 서고 환경을 맞추고 다음 조사에서 다시 봅니다.",
    },
    cardNote: (n) => `${NF.format(n)}건`,
    more: (n) => `외 ${NF.format(n)}건`,
    none: "해당 없음",
    rank: "순위",
  };
}

function EN_T() {
  return {
    ready: (s) => `${NF.format(s.items)} items · ${NF.format(s.active)} active · ${NF.format(s.severe)} at depth 4 · ${NF.format(s.urgent)} urgent`,
    empty: "Waiting for a survey.",
    noDoc: "No survey to judge.",
    badHeader: (h) => `No damage or material column in the header. Header now: ${h || "none"}`,
    emptyTable: "The table has no rows to read.",
    band: {
      ready: "Stable — only the list below needs isolating",
      partial: "Watch — isolate and treat this month",
      poor: "At risk — isolation and environment first",
    },
    scoreNote: (v) => `rules ${v}`,
    axesNote: (p) => `${p} / 4 axes`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "Nothing was caught in the survey. What remains is checking the store environment and how damage spreads.",
    axes: { severity: "Severity", extent: "Extent", activity: "Active risk", care: "Care & use" },
    code: {
      active_mould: {
        title: (d) => `${NF.format(d.count)} items with mould still active`,
        text: () => "It is spreading now. Separate the item from the rest, lower the humidity, and start by wiping the surface with a dry cloth. Treating before isolating puts the whole store at risk.",
      },
      active_pest: {
        title: (d) => `${NF.format(d.count)} items with active pest damage`,
        text: () => "Eggs and larvae survive treatment. Consider isolation and freezing or fumigation first, and check the wood and textiles nearby.",
      },
      active_other: {
        title: (d) => `${NF.format(d.count)} items marked active`,
        text: () => "Water and acid damage keep getting worse while active. Stop the cause — a leak, acidic material, damp — before repairing.",
      },
      severe: {
        title: (d) => `${NF.format(d.count)} items at depth 4`,
        text: () => "Information is disappearing. Capture the content at high resolution before physical treatment, then decide what to do with the object.",
      },
      wide: {
        title: (d) => `${NF.format(d.count)} items with damage over ${d.limit}%`,
        text: (d) => `Beyond ${d.limit}% local repair rarely keeps the original. Consider full treatment, a surrogate copy, or digitisation first.`,
      },
      water: {
        title: (d) => `${NF.format(d.count)} items with water damage`,
        text: () => "Mould arrives before wet paper dries. Decide drying or freeze-drying within 48 hours and interleave the leaves.",
      },
      acid: {
        title: (d) => `${NF.format(d.count)} items with acid damage`,
        text: () => "Acidity migrates to neighbours. Store separately in neutral material and decide whether to deacidify.",
      },
      repeat: {
        title: (d) => `${NF.format(d.count)} items repaired before and damaged again`,
        text: () => "A second repair in the same place means the cause — load, damp, mould — is still there. Remove it before a third.",
      },
      use_pressure: {
        title: (d) => `${NF.format(d.count)} items heavily used and deeply damaged`,
        text: () => "Treatment will not hold while use continues. Move consultation to a digital copy and isolate the original.",
      },
      no_damage: {
        title: (d) => `${NF.format(d.count)} items with no damage type`,
        text: () => "Without a type no action can be set. Ask the surveyor for one word.",
      },
      no_depth: {
        title: (d) => `${NF.format(d.count)} items with no depth`,
        text: () => "Without depth urgency cannot be ranked. Record one of the four levels.",
      },
      no_area: {
        title: (d) => `${NF.format(d.count)} items with no area`,
        text: () => "Without area the extent score is counted at 0.6. Record a rough percentage.",
      },
    },
    next: {
      severity: "Capture depth-4 items first, then put depth-3 on the treatment list.",
      extent: "For wide damage, consider full treatment or a surrogate instead of local repair.",
      activity: "Isolate what is marked active first, then stop the cause — damp, leaks, temperature.",
      care: "Where repair repeats, find the cause; where use is heavy, make a digital copy first.",
    },
    depthNote: (n) => `${NF.format(n)} items`,
    matrixNote: (n) => `${NF.format(n)} cells`,
    priorityNote: (n) => `${NF.format(n)} items`,
    noPrio: "Nothing to rank.",
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedCsv: "CSV saved.",
    savedPrio: "Priority CSV saved.",
    fileBig: "The file is over 5 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    cards: {
      isolate: "Isolate now",
      isolateText: "Separate active damage from the rest and stop the cause.",
      repair: "Treatment list",
      repairText: "Deep but no longer active. Treat in order, photographing before and after.",
      watch: "Environment & recheck",
      watchText: "Local damage for now. Set the store environment and look again at the next survey.",
    },
    cardNote: (n) => `${NF.format(n)} items`,
    more: (n) => `+${NF.format(n)}`,
    none: "None",
    rank: "Rank",
  };
}

const sevCount = (r, sev) => r.findings.filter((f) => f.severity === sev).length;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "\u2014";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#depth-chart", "#action-cards", "#report-body"]) $(id).innerHTML = "";
  $("#prio-table tbody").innerHTML = "";
  $("#heat-head").innerHTML = "<th>\u2014</th>";
  $("#heat-body").innerHTML = "";
  for (const id of ["#k-items", "#k-active", "#k-severe"]) $(id).textContent = "0";
  $("#k-area").textContent = "\u2014";
  for (const id of ["#depth-note", "#matrix-note", "#priority-note"]) $(id).textContent = "\u2014";
}

function options() {
  return {
    deep: Number($("#deep-input").value) || 3,
    wide: Number($("#wide-input").value) || 50,
    busyUse: Number($("#use-input").value) || 20,
  };
}

function run() {
  state = analyze($("#doc-text").value, options());
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader(r.header ? r.header.join(", ") : "");
    else if (r && (r.error === "empty" || r.error === "norows")) $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r.stats);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const passed = AXES.filter((a) => r.axes[a.key] >= a.max * 0.9).length;
  $("#axes-note").textContent = t.axesNote(passed);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(sevCount(r, "high"));
  $("#c-med").textContent = String(sevCount(r, "med"));
  $("#c-low").textContent = String(sevCount(r, "low"));

  renderAxes(r);
  renderFindings(r);
  renderDepth(r);
  renderMatrix(r);
  renderPriority(r);
  renderActions(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const a of AXES) {
    const v = r.axes[a.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= a.max * 0.9 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = t.axes[a.key];
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / a.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${a.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const c = t.code[f.code] || { title: () => f.code, text: () => "" };
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = c.title(f.data);
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      const head8 = f.rows.slice(0, 8).join(", ");
      where.textContent = EN
        ? `row ${head8}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${head8}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}행` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = c.text(f.data);
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderDepth(r) {
  const box = $("#depth-chart");
  box.innerHTML = "";
  $("#k-items").textContent = NF.format(r.stats.items);
  $("#k-active").textContent = NF.format(r.stats.active);
  $("#k-severe").textContent = NF.format(r.stats.severe);
  $("#k-area").textContent = r.stats.avgArea == null ? "\u2014" : `${NF.format(r.stats.avgArea)}%`;
  $("#depth-note").textContent = t.depthNote(r.stats.items);

  const levels = [0, 1, 2, 3, 4];
  const counts = levels.map((d) => r.rows.filter((x) => x.depth === d).length);
  const max = Math.max(1, ...counts);
  levels.forEach((d, i) => {
    const row = document.createElement("div");
    row.className = "drow";
    row.dataset.k = d <= 1 ? "ok" : d === 2 ? "watch" : d === 3 ? "bad" : "worst";
    const name = document.createElement("span");
    name.className = "drow__name";
    name.textContent = EN ? `Depth ${d}` : `심도 ${d}`;
    const track = document.createElement("span");
    track.className = "drow__track";
    const fill = document.createElement("i");
    fill.style.width = `${(counts[i] / max) * 100}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "drow__val";
    val.textContent = `${counts[i]}`;
    row.append(name, track, val);
    box.appendChild(row);
  });
}

function renderMatrix(r) {
  const head = $("#heat-head");
  const body = $("#heat-body");
  head.innerHTML = "";
  body.innerHTML = "";

  const dmgs = Object.keys(DAMAGES).filter((d) => d !== "none");
  const mats = Object.keys(MATERIALS);
  const th0 = document.createElement("th");
  th0.textContent = EN ? "Material" : "재질";
  head.appendChild(th0);
  for (const d of dmgs) {
    const th = document.createElement("th");
    th.textContent = DAMAGES[d][EN ? "en" : "ko"];
    head.appendChild(th);
  }

  let filled = 0;
  for (const m of mats) {
    const tr = document.createElement("tr");
    const th = document.createElement("th");
    th.scope = "row";
    th.textContent = MATERIALS[m][EN ? "en" : "ko"];
    tr.appendChild(th);
    for (const d of dmgs) {
      const rows = r.rows.filter((x) => x.material === m && x.damage === d);
      const td = document.createElement("td");
      if (!rows.length) {
        td.textContent = "\u00b7";
        td.className = "heat-cell heat-cell--empty";
      } else {
        filled += 1;
        const avg = rows.reduce((a, b) => a + (b.depth || 0), 0) / rows.length;
        td.className = "heat-cell";
        td.dataset.level = avg >= 3.5 ? "3" : avg >= 2.5 ? "2" : "1";
        td.textContent = String(rows.length);
        const title = document.createElement("span");
        title.className = "visually-hidden";
        title.textContent = EN ? `${rows.length} items, mean depth ${avg.toFixed(1)}` : `${rows.length}건, 평균 심도 ${avg.toFixed(1)}`;
        td.appendChild(title);
      }
      tr.appendChild(td);
    }
    body.appendChild(tr);
  }
  $("#matrix-note").textContent = t.matrixNote(filled);
}

function renderPriority(r) {
  const body = $("#prio-table tbody");
  body.innerHTML = "";
  const list = (r.priorities || []).slice(0, 8);
  $("#priority-note").textContent = t.priorityNote(r.stats.items);
  if (!list.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 8;
    td.className = "empty-cell";
    td.textContent = t.noPrio;
    tr.appendChild(td);
    body.appendChild(tr);
    return;
  }
  list.forEach((row, i) => {
    const tr = document.createElement("tr");
    const cells = [
      String(i + 1),
      row.id,
      row.name || "\u2014",
      MATERIALS[row.material][EN ? "en" : "ko"],
      row.damage ? DAMAGES[row.damage][EN ? "en" : "ko"] : "\u2014",
      row.depth == null ? "\u2014" : String(row.depth),
      row.area == null ? "\u2014" : `${row.area}%`,
      String(row.urgency),
    ];
    cells.forEach((v, j) => {
      const td = document.createElement("td");
      if (j === 0 || j === 5 || j === 6 || j === 7) td.className = "num";
      if (j === 1) td.className = "name";
      td.textContent = v;
      tr.appendChild(td);
    });
    if (row.active === true) tr.dataset.active = "1";
    body.appendChild(tr);
  });
}

function renderActions(r) {
  const box = $("#action-cards");
  box.innerHTML = "";
  const deep = r.options.deep;
  const iso = r.rows.filter((x) => x.active === true);
  const repair = r.rows.filter((x) => x.active !== true && (x.depth || 0) >= deep);
  const watch = r.rows.filter((x) => (x.depth || 0) < deep);

  const defs = [
    { key: "isolate", rows: iso },
    { key: "repair", rows: repair },
    { key: "watch", rows: watch },
  ];
  for (const d of defs) {
    const card = document.createElement("div");
    card.className = "fixcard";
    card.dataset.k = d.key;
    const h = document.createElement("h3");
    h.textContent = t.cards[d.key];
    const n = document.createElement("span");
    n.className = "fixcard__n";
    n.textContent = t.cardNote(d.rows.length);
    const p = document.createElement("p");
    p.textContent = t.cards[`${d.key}Text`];
    const ids = document.createElement("p");
    ids.className = "fixcard__ids";
    const head = d.rows.slice(0, 6).map((x) => x.id).join(", ");
    ids.textContent = d.rows.length ? head + (d.rows.length > 6 ? ` ${t.more(d.rows.length - 6)}` : "") : t.none;
    card.append(n, h, p, ids);
    box.appendChild(card);
  }
}

function reportLines(r) {
  const rows = r.rows;
  const L = [];
  if (EN) {
    L.push(`${r.stats.items} items were judged with severity ${r.options.deep}+ as deep, damage over ${r.options.wide}% as wide, and ${r.options.busyUse} uses as pressure.`);
    L.push(`${r.stats.active} items carry active damage and ${r.stats.severe} are at depth 4; the mean depth is ${r.stats.avgDepth ?? "—"}.`);
    L.push(`Damage covers ${NF.format(r.stats.totalArea)}% in total, a mean of ${r.stats.avgArea ?? "—"}% per item.`);
    L.push(`${r.stats.repairs} items have been treated before.`);
    const top = (r.priorities || []).slice(0, 3).map((x) => x.id).join(", ");
    L.push(`The first three in line are ${top || "—"}.`);
    L.push(`The condition is ${r.score.toFixed(1)} ${r.grade}: severity ${r.axes.severity}/30, extent ${r.axes.extent}/20, active risk ${r.axes.activity}/25, care and use ${r.axes.care}/25.`);
    L.push(`${r.stats.urgent} items need isolating now.`);
    L.push("This report does not judge the store environment, how the damage spread, the condition after treatment, or the acidity of the material. Damage levels are the surveyor's own grading; align grading between surveyors separately.");
  } else {
    L.push(`${r.stats.items}건을 심각 기준 심도 ${r.options.deep} 이상 · 넓은 손상 ${r.options.wide}% · 이용 압력 ${r.options.busyUse}회로 판정했습니다.`);
    L.push(`진행 중인 손상은 ${r.stats.active}건, 심도 4는 ${r.stats.severe}건이며 평균 심도는 ${r.stats.avgDepth ?? "—"}입니다.`);
    L.push(`손상 면적은 모두 ${NF.format(r.stats.totalArea)}%, 한 건 평균 ${r.stats.avgArea ?? "—"}%입니다.`);
    L.push(`이전에 보수한 적이 있는 건이 ${r.stats.repairs}건입니다.`);
    const top = (r.priorities || []).slice(0, 3).map((x) => x.id).join(", ");
    L.push(`먼저 손댈 세 건은 ${top || "—"}입니다.`);
    L.push(`상태는 ${r.score.toFixed(1)}점 ${r.grade}이며, 손상 심도 ${r.axes.severity}/30 · 범위 ${r.axes.extent}/20 · 활성 위험 ${r.axes.activity}/25 · 조치·이용 ${r.axes.care}/25입니다.`);
    L.push(`지금 격리할 것이 ${r.stats.urgent}건입니다.`);
    L.push("이 조서는 서고 환경, 손상이 번진 경로, 보수 뒤의 상태, 재질의 산성도를 보지 못합니다. 손상 등급은 조사자가 매긴 값이므로 조사자 사이의 등급 차이는 따로 맞춰 두세요.");
  }
  return L;
}

function renderReport(r) {
  const box = $("#report-body");
  box.innerHTML = "";
  for (const line of reportLines(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    box.appendChild(li);
  }
}

/* ── 입력·내보내기 ─────────────────────────────────────────── */
function setDoc(text) {
  $("#doc-text").value = text;
  run();
}

function download(name, text, mime) {
  const blob = new Blob(["\ufeff" + text], { type: `${mime};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function init() {
  setDoc(sample(document.documentElement.lang, "busy"));

  $("#sample-busy").addEventListener("click", () => {
    setDoc(sample(document.documentElement.lang, "busy"));
    document.getElementById("scorecard").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("#sample-busy-2").addEventListener("click", () => setDoc(sample(document.documentElement.lang, "busy")));
  $("#sample-clean").addEventListener("click", () => setDoc(sample(document.documentElement.lang, "clean")));
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    $("#input-status").textContent = t.empty;
    renderEmpty();
  });

  for (const id of ["#deep-input", "#wide-input", "#use-input"]) {
    $(id).addEventListener("change", () => { if ($("#doc-text").value.trim()) run(); });
  }

  $("#file-input").addEventListener("change", async (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      setDoc(text);
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter(Boolean).length - 1);
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $("#doc-text").addEventListener("change", run);

  $$(".seg").forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.sev;
      $$(".seg").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      if (state && state.ok) renderFindings(state);
    });
  });

  $("#export-prio").addEventListener("click", () => {
    if (!state || !state.ok) return;
    const head = EN ? "rank,id,title,material,damage,depth,area,urgency\n" : "순위,등록번호,명칭,재질,손상,심도,면적,긴급도\n";
    const lines = state.priorities.map((r, i) => [
      i + 1, r.id, r.name, MATERIALS[r.material].ko, r.damage ? DAMAGES[r.damage].ko : "", r.depth ?? "", r.area ?? "", r.urgency,
    ].map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(","));
    download("mend-priority.csv", head + lines.join("\n") + "\n", "text/csv");
    $("#prio-status").textContent = t.savedPrio;
  });

  $("#copy-report").addEventListener("click", async () => {
    if (!state || !state.ok) return;
    try {
      await navigator.clipboard.writeText(reportLines(state).join("\n"));
      $("#report-status").textContent = t.copied;
    } catch (e) {
      $("#report-status").textContent = t.copyFail;
    }
  });

  $("#export-md").addEventListener("click", () => {
    if (!state || !state.ok) return;
    download("mend-survey.md", toMarkdown(state, EN ? "en" : "ko"), "text/markdown");
    $("#report-status").textContent = t.savedMd;
  });

  $("#export-csv").addEventListener("click", () => {
    if (!state || !state.ok) return;
    download("mend-survey.csv", toCsv(state), "text/csv");
    $("#report-status").textContent = t.savedCsv;
  });

  $("#print-report").addEventListener("click", () => window.print());
}

init();
