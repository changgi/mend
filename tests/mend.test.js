import { describe, it, expect } from "vitest";
import {
  analyze, num, yes, materialOf, damageOf, matrix, toCsv, toMarkdown,
  MATERIALS, DAMAGES, VERSION, RULE_DATE,
} from "../assets/mend.js";
import { SAMPLE_BUSY_KO, SAMPLE_CLEAN_KO, SAMPLE_BUSY_EN, SAMPLE_CLEAN_EN, sample } from "../data/samples.js";

const codes = (r) => r.findings.map((f) => f.code);

describe("셀 읽기", () => {
  it("숫자와 Y/N", () => {
    expect(num("35%")).toBe(35);
    expect(num("")).toBe(null);
    expect(yes("Y")).toBe(true);
    expect(yes("n")).toBe(false);
    expect(yes("예")).toBe(true);
    expect(yes("")).toBe(null);
  });

  it("재질·손상 낱말", () => {
    expect(materialOf("종이")).toBe("paper");
    expect(materialOf("Photograph")).toBe("photo");
    expect(materialOf("목재")).toBe("wood");
    expect(damageOf("곰팡이")).toBe("mould");
    expect(damageOf("Water")).toBe("water");
    expect(damageOf("산화")).toBe("acid");
    expect(damageOf("없음")).toBe("none");
    expect(damageOf("")).toBe("");
  });
});

describe("상태 판정", () => {
  const busy = analyze(SAMPLE_BUSY_KO, {});
  const clean = analyze(SAMPLE_CLEAN_KO, {});
  const en = analyze(SAMPLE_BUSY_EN, {});

  it("표본을 읽는다", () => {
    expect(busy.ok).toBe(true);
    expect(busy.stats.items).toBe(14);
    expect(busy.rows[0].id).toBe("규2201");
    expect(busy.rows[0].material).toBe("paper");
    expect(busy.rows[0].damage).toBe("mould");
  });

  it("점수·등급·축", () => {
    expect(busy.score).toBe(69.5);
    expect(busy.grade).toBe("D");
    expect(busy.axes.severity).toBe(19);
    expect(busy.axes.extent).toBe(11.5);
    expect(busy.axes.activity).toBe(17.3);
    expect(busy.axes.care).toBe(21.7);
  });

  it("지적 코드와 심각도", () => {
    expect(codes(busy)).toEqual([
      "severe", "active_pest", "active_mould", "wide", "water", "repeat", "acid", "no_damage", "no_depth", "no_area",
    ]);
    expect(busy.findings.filter((f) => f.severity === "high").length).toBe(3);
    expect(busy.findings.filter((f) => f.severity === "med").length).toBe(4);
    expect(busy.findings.filter((f) => f.severity === "low").length).toBe(3);
  });

  it("진행 중과 긴급", () => {
    expect(busy.stats.active).toBe(3);
    expect(busy.stats.severe).toBe(3);
    expect(busy.stats.urgent).toBe(3);
    const top = busy.rows.slice().sort((a, b) => b.urgency - a.urgency)[0];
    expect(top.id).toBe("규2209");
    expect(top.urgency).toBe(94);
  });

  it("우선순위는 긴급도 순", () => {
    const p = busy.priorities;
    expect(p[0].id).toBe("규2209");
    expect(p.length).toBe(8);
    for (let i = 1; i < p.length; i += 1) expect(p[i - 1].urgency).toBeGreaterThanOrEqual(p[i].urgency);
  });

  it("잘 관리된 조사는 98점 A+", () => {
    expect(clean.score).toBe(98);
    expect(clean.grade).toBe("A+");
    expect(clean.findings.length).toBe(0);
    expect(clean.band).toBe("ready");
    expect(clean.stats.active).toBe(0);
  });

  it("영문 대장도 같은 점수·코드", () => {
    expect(en.score).toBe(busy.score);
    expect(en.findings.map((f) => f.code)).toEqual(busy.findings.map((f) => f.code));
    expect(en.rows[0].id).toBe("HB-2201");
    expect(analyze(SAMPLE_CLEAN_EN, {}).score).toBe(98);
  });

  it("심각 기준을 낮추면 더 많이 걸린다", () => {
    const strict = analyze(SAMPLE_BUSY_KO, { deep: 2 });
    expect(strict.findings.find((f) => f.code === "repeat").rows.length).toBeGreaterThanOrEqual(2);
    expect(analyze(SAMPLE_BUSY_KO, { wide: 30 }).findings.find((f) => f.code === "wide").rows.length).toBeGreaterThan(2);
  });

  it("재질 × 손상 격자", () => {
    const m = matrix(busy.rows);
    expect(m.mats.length).toBe(6);
    expect(m.dmgs.length).toBe(7);
    expect(m.grid.paper.mould.count).toBe(1);
    expect(m.grid.wood.pest.sum).toBe(4);
  });
});

describe("오류 처리", () => {
  it("머리글이 없으면 header", () => {
    expect(analyze("등록번호,면적\n규1,10").error).toBe("header");
  });
  it("빈 입력은 empty", () => {
    expect(analyze("  ").error).toBe("empty");
  });
  it("행이 없으면 norows", () => {
    expect(analyze("재질,손상유형\n").error).toBe("norows");
  });
});

describe("내보내기", () => {
  const busy = analyze(SAMPLE_BUSY_KO, {});

  it("CSV 머리글과 행 수", () => {
    const lines = toCsv(busy).trim().split("\n");
    expect(lines[0]).toContain("긴급도");
    expect(lines.length).toBe(busy.rows.length + 1);
    expect(toCsv(busy)).toContain("규2209");
  });

  it("Markdown 은 점수와 우선순위를 담는다", () => {
    const md = toMarkdown(busy, "ko");
    expect(md).toContain("69.5");
    expect(md).toContain("먼저 손댈 것");
    expect(toMarkdown(busy, "en")).toContain("Condition survey and treatment order");
  });

  it("표본 고르기", () => {
    expect(sample("ko", "busy")).toBe(SAMPLE_BUSY_KO);
    expect(sample("en", "clean")).toBe(SAMPLE_CLEAN_EN);
  });

  it("버전·기준일·사전", () => {
    expect(VERSION).toBe("1.0.0");
    expect(RULE_DATE).toBe("2026-12-09");
    expect(Object.keys(MATERIALS).length).toBe(6);
    expect(Object.keys(DAMAGES).length).toBe(8);
  });
});
