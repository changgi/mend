/*!
 * mend.js — 보존 상태 조사 대장의 손상 등급·보수 우선순위 판정 엔진 (DOM 없음 · 순수 함수)
 *
 *   import { analyze, priorityList, toCsv, toMarkdown, VERSION, RULE_DATE } from "./mend.js";
 *
 * 한 행이 한 건(또는 한 묶음)이다. 손상 유형·심도·면적·활성 여부·이전 보수·이용 압력을
 * 견주어 100점으로 판정하고, 먼저 손댈 순서와 조치 계획을 남긴다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-09";

export const MATERIALS = {
  paper: { ko: "종이", en: "Paper" },
  photo: { ko: "사진", en: "Photograph" },
  textile: { ko: "직물", en: "Textile" },
  metal: { ko: "금속", en: "Metal" },
  wood: { ko: "목재", en: "Wood" },
  ceramic: { ko: "도자", en: "Ceramic" },
};

export const DAMAGES = {
  mould: { ko: "곰팡이", en: "Mould", active: true },
  pest: { ko: "충해", en: "Pest", active: true },
  water: { ko: "수침", en: "Water", active: false },
  acid: { ko: "산화", en: "Acid", active: false },
  tear: { ko: "찢김", en: "Tear", active: false },
  fade: { ko: "변색", en: "Fade", active: false },
  brittle: { ko: "열화", en: "Embrittled", active: false },
  none: { ko: "없음", en: "None", active: false },
};

const WEIGHTS = { severity: 30, extent: 20, activity: 25, care: 25 };

const GRADE = [
  [95, "A+"], [90, "A"], [85, "B+"], [80, "B"], [70, "C"], [60, "D"], [-1, "F"],
];

const ALIASES = {
  id: ["등록번호", "번호", "청구기호", "id", "call", "callno", "callnumber", "ref"],
  name: ["명칭", "제목", "자료명", "title", "name", "item"],
  material: ["재질", "매체", "material", "medium", "support"],
  damage: ["손상유형", "손상", "유형", "damage", "damagetype", "type", "condition"],
  area: ["면적", "범위", "비율", "area", "extent", "percent", "pct"],
  depth: ["심도", "정도", "등급", "depth", "severity", "grade", "level"],
  active: ["활성", "진행", "활동", "active", "live", "ongoing"],
  repair: ["보수", "이전보수", "수리", "repair", "repaired", "treatment"],
  use: ["이용", "열람", "대출", "이용횟수", "use", "uses", "loans", "requests"],
};

const MAT_WORDS = [
  ["paper", ["종이", "paper", "지", "문서", "document", "book"]],
  ["photo", ["사진", "photo", "photograph", "필름", "film", "image"]],
  ["textile", ["직물", "textile", "천", "fabric", "flag", "의복"]],
  ["metal", ["금속", "metal", "철", "bronze", "구리"]],
  ["wood", ["목재", "wood", "나무", "목판", "woodblock"]],
  ["ceramic", ["도자", "ceramic", "자기", "porcelain", "유리", "glass"]],
];

const DMG_WORDS = [
  ["mould", ["곰팡이", "mould", "mold", "fungus", "균"]],
  ["pest", ["충해", "pest", "곤충", "insect", "벌레", "worm"]],
  ["water", ["수침", "물", "water", "flood", "침수", "습"]],
  ["acid", ["산화", "acid", "산성", "brittle paper", "황변"]],
  ["tear", ["찢", "열상", "tear", "rip", "찢김"]],
  ["fade", ["변색", "퇴색", "fade", "discolor", "stain", "얼룩"]],
  ["brittle", ["열화", "embrittl", "취화", "fragile", "박락", "flake"]],
  ["none", ["없음", "none", "no damage", "건전", "양호"]],
];

export function num(v) {
  if (v == null) return null;
  const s = String(v).replace(/,/g, "").replace(/[^\d.+-]/g, "");
  if (s === "" || s === "-" || s === ".") return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

export function yes(v) {
  const s = String(v || "").trim().toLowerCase();
  if (!s) return null;
  if (/^(y|yes|o|true|1|예|유|있음|활성|진행)/.test(s)) return true;
  if (/^(n|no|x|false|0|아니오|무|없음|없)/.test(s)) return false;
  return null;
}

function normKey(s) {
  return String(s || "").toLowerCase().replace(/[\s()[\]{}_.·/\\-]/g, "");
}

function pickHeader(header) {
  const map = {};
  header.forEach((h, i) => {
    const k = normKey(h);
    for (const [field, words] of Object.entries(ALIASES)) {
      if (map[field] != null) continue;
      if (words.some((w) => normKey(w) === k)) map[field] = i;
    }
  });
  return map;
}

export function splitCsv(line, delim) {
  const out = [];
  let cur = "";
  let q = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (q) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i += 1; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((s) => s.trim());
}

export function detectDelimiter(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  const semis = (line.match(/;/g) || []).length;
  if (tabs >= commas && tabs >= semis && tabs > 0) return "\t";
  if (semis > commas) return ";";
  return ",";
}

function normalize(list, value, fallback) {
  const k = String(value || "").toLowerCase().trim();
  if (!k) return "";
  for (const [key, words] of list) {
    if (words.some((w) => k.includes(w.toLowerCase()))) return key;
  }
  return fallback && fallback.includes(k) ? k : "";
}

export const materialOf = (v) => normalize(MAT_WORDS, v, Object.keys(MATERIALS));
export const damageOf = (v) => normalize(DMG_WORDS, v, Object.keys(DAMAGES));

export function gradeOf(score) {
  for (const [min, g] of GRADE) if (score >= min) return g;
  return "F";
}

/**
 * analyze(text, opts)
 *   opts.deep       이 심도 이상을 '심각'으로 본다 (기본 3)
 *   opts.wide       이 면적(%) 이상을 '넓다'로 본다 (기본 50)
 *   opts.busyUse    이 이용 횟수 이상을 '이용 압력'으로 본다 (기본 20)
 *   opts.areaLimit  면적 상한(%), 넘으면 잘라 센다 (기본 100)
 */
export function analyze(text, opts = {}) {
  const o = {
    deep: Number(opts.deep) || 3,
    wide: Number(opts.wide) || 50,
    busyUse: Number(opts.busyUse) || 20,
    areaLimit: Number(opts.areaLimit) || 100,
  };

  const lines = String(text || "").replace(/\r/g, "").split("\n").map((l) => l.trim()).filter((l) => l !== "");
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelimiter(lines[0]);
  const header = splitCsv(lines[0], delim);
  const map = pickHeader(header);
  if (map.damage == null && map.material == null) return { ok: false, error: "header", header };

  const rows = [];
  for (let i = 1; i < lines.length; i += 1) {
    const cells = splitCsv(lines[i], delim);
    if (!cells.some((c) => c !== "")) continue;
    const g = (f) => (map[f] == null ? "" : (cells[map[f]] ?? "").trim());
    const material = materialOf(g("material")) || "paper";
    const damage = damageOf(g("damage"));
    const depth = num(g("depth"));
    const area = num(g("area"));
    rows.push({
      row: i,
      id: g("id") || `#${i}`,
      name: g("name"),
      material,
      damage,
      area: area == null ? null : Math.max(0, Math.min(o.areaLimit, area)),
      depth: depth == null ? null : Math.max(0, Math.min(4, depth)),
      active: yes(g("active")),
      repair: yes(g("repair")),
      use: num(g("use")),
    });
  }
  if (!rows.length) return { ok: false, error: "norows" };

  /* ── 행별 성분(0~1) ───────────────────────────────────────────── */
  for (const r of rows) {
    if (r.depth == null) r.sev = 0.5;
    else r.sev = [1, 1, 0.85, 0.55, 0.2][r.depth];

    if (r.area == null) r.ext = 0.6;
    else if (r.area <= 10) r.ext = 0.9;
    else if (r.area <= 25) r.ext = 0.7;
    else if (r.area <= 50) r.ext = 0.4;
    else if (r.area <= 75) r.ext = 0.15;
    else r.ext = 0;

    const fung = r.damage === "mould" || r.damage === "pest";
    const wet = r.damage === "water";
    const acidPaper = r.damage === "acid" && (r.material === "paper" || r.material === "textile");
    if (r.active === true && fung) r.act = 0;
    else if (r.active === true) r.act = 0.25;
    else if (r.active === null && fung) r.act = 0.45;
    else if (fung) r.act = 0.65;
    else if (wet) r.act = 0.65;
    else if (acidPaper) r.act = 0.75;
    else r.act = 1;

    let care = 1;
    const deep = r.depth != null && r.depth >= o.deep;
    const busy = r.use != null && r.use >= o.busyUse;
    if (r.repair === true && deep) care = 0.4;
    else if (busy && deep) care = 0.4;
    else if (r.repair === true) care = 0.8;
    else if (busy && r.depth === 2) care = 0.75;
    else if (r.use == null) care = 0.8;
    r.care = care;

    r.urgent = r.act <= 0.25 && (deep || r.area > 25);
    r.urgency = Math.round(
      ((r.depth == null ? 2 : r.depth) / 4) * 40 +
        Math.min(30, (r.area || 0) * 0.6) +
        (r.active === true ? 25 : 0) +
        (busy ? 8 : 0) +
        (r.repair === true ? 5 : 0)
    );
  }

  const mean = (arr) => (arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : 0);
  const axes = {
    severity: WEIGHTS.severity * mean(rows.map((r) => r.sev)),
    extent: WEIGHTS.extent * mean(rows.map((r) => r.ext)),
    activity: WEIGHTS.activity * mean(rows.map((r) => r.act)),
    care: WEIGHTS.care * mean(rows.map((r) => r.care)),
  };
  for (const k of Object.keys(axes)) axes[k] = Math.round(axes[k] * 10) / 10;
  const score = Math.round((axes.severity + axes.extent + axes.activity + axes.care) * 10) / 10;

  /* ── 지적 사항 ───────────────────────────────────────────────── */
  const findings = [];
  const where = (fn) => rows.filter(fn).map((r) => r.row);
  const push = (code, severity, rowList, data = {}) => {
    if (!rowList.length) return;
    findings.push({ code, severity, rows: rowList, data: { ...data, count: rowList.length } });
  };

  push("active_mould", "high", where((r) => r.damage === "mould" && r.active === true));
  push("active_pest", "high", where((r) => r.damage === "pest" && r.active === true));
  push("active_other", "med", where((r) => r.active === true && r.damage !== "mould" && r.damage !== "pest"));
  push("severe", rows.some((r) => r.depth === 4 && (r.area || 0) > 25) ? "high" : "med", where((r) => r.depth === 4));
  push("wide", "med", where((r) => (r.area || 0) > o.wide), { limit: o.wide });
  push("water", rows.some((r) => r.damage === "water" && r.active === true) ? "high" : "med", where((r) => r.damage === "water"));
  push("acid", "med", where((r) => r.damage === "acid" && (r.material === "paper" || r.material === "textile")));
  push("repeat", "med", where((r) => r.repair === true && (r.depth || 0) >= o.deep));
  push("use_pressure", "med", where((r) => (r.use || 0) >= o.busyUse && (r.depth || 0) >= o.deep));
  push("no_damage", "low", where((r) => !r.damage));
  push("no_depth", "low", where((r) => r.depth == null));
  push("no_area", "low", where((r) => r.area == null));

  findings.sort((a, b) => {
    const rank = { high: 0, med: 1, low: 2 };
    return rank[a.severity] - rank[b.severity] || b.rows.length - a.rows.length;
  });

  const depths = rows.map((r) => r.depth).filter((n) => n != null);
  const areas = rows.map((r) => r.area).filter((n) => n != null);
  const stats = {
    items: rows.length,
    active: rows.filter((r) => r.active === true).length,
    severe: rows.filter((r) => r.depth === 4).length,
    damaged: rows.filter((r) => r.damage && r.damage !== "none" && (r.depth || 0) > 0).length,
    avgDepth: depths.length ? Math.round(mean(depths) * 10) / 10 : null,
    avgArea: areas.length ? Math.round(mean(areas)) : null,
    totalArea: Math.round(areas.reduce((a, b) => a + b, 0)),
    repairs: rows.filter((r) => r.repair === true).length,
    materials: [...new Set(rows.map((r) => r.material))],
    urgent: rows.filter((r) => r.urgent).length,
  };

  const priorities = [...rows].sort((a, b) => b.urgency - a.urgency || a.row - b.row).slice(0, 8);

  const band = score >= 90 && !findings.some((f) => f.severity === "high") ? "ready" : score >= 70 ? "partial" : "poor";

  return {
    ok: true,
    score,
    grade: gradeOf(score),
    band,
    axes,
    weights: WEIGHTS,
    findings,
    rows,
    priorities,
    stats,
    ruleDate: RULE_DATE,
    version: VERSION,
    options: o,
  };
}

/* 재질 × 손상유형 격자 — 화면이 그대로 그린다. */
export function matrix(rows) {
  const mats = Object.keys(MATERIALS);
  const dmgs = Object.keys(DAMAGES).filter((d) => d !== "none");
  const grid = {};
  for (const m of mats) {
    grid[m] = {};
    for (const d of dmgs) grid[m][d] = { count: 0, sum: 0 };
  }
  for (const r of rows || []) {
    if (!grid[r.material] || !grid[r.material][r.damage]) continue;
    grid[r.material][r.damage].count += 1;
    grid[r.material][r.damage].sum += r.depth || 0;
  }
  return { mats, dmgs, grid };
}

export function toCsv(result) {
  const head = ["행", "등록번호", "명칭", "재질", "손상유형", "면적", "심도", "활성", "보수", "이용", "긴급도"];
  const lines = [head.join(",")];
  for (const r of result.rows || []) {
    lines.push([
      r.row, r.id, r.name, MATERIALS[r.material].ko, r.damage ? DAMAGES[r.damage].ko : "",
      r.area ?? "", r.depth ?? "", r.active === true ? "Y" : r.active === false ? "N" : "",
      r.repair === true ? "Y" : r.repair === false ? "N" : "", r.use ?? "", r.urgency,
    ].map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(","));
  }
  return lines.join("\n") + "\n";
}

export function toMarkdown(result, lang = "ko") {
  const en = lang === "en";
  const L = [];
  L.push(en ? "# Condition survey and treatment order" : "# 보존 상태 조사 · 보수 우선순위");
  L.push("");
  L.push(en
    ? `${result.stats.items} items — ${result.score.toFixed(1)} ${result.grade} (${RULE_DATE}).`
    : `${result.stats.items}건 — ${result.score.toFixed(1)}점 ${result.grade} (기준 ${RULE_DATE}).`);
  L.push("");
  const names = en
    ? { severity: "Severity", extent: "Extent", activity: "Active risk", care: "Care & use" }
    : { severity: "손상 심도", extent: "범위", activity: "활성 위험", care: "조치·이용" };
  L.push(en ? "| Axis | Score |" : "| 축 | 점수 |");
  L.push("| --- | ---: |");
  for (const [k, v] of Object.entries(result.axes)) L.push(`| ${names[k]} | ${v} / ${WEIGHTS[k]} |`);
  L.push("");
  L.push(en ? "## First in line" : "## 먼저 손댈 것");
  L.push("");
  L.push(en ? "| Item | Material | Damage | Depth | Area | Urgency |" : "| 등록번호 | 재질 | 손상 | 심도 | 면적 | 긴급도 |");
  L.push("| --- | --- | --- | ---: | ---: | ---: |");
  for (const r of result.priorities || []) {
    L.push(`| ${r.id} | ${MATERIALS[r.material][en ? "en" : "ko"]} | ${r.damage ? DAMAGES[r.damage][en ? "en" : "ko"] : "—"} | ${r.depth ?? "—"} | ${r.area ?? "—"}% | ${r.urgency} |`);
  }
  L.push("");
  return L.join("\n");
}
