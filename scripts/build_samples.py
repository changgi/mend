#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""표본 상태 조사 대장을 만든다 — data/sample-*.csv 와 data/samples.js.

표본은 모두 가상 기관(한빛기록원)의 가상 수치다. 실제 기록물·기관과 무관하다.
"""
from __future__ import annotations

import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
DATA = ROOT / "data"

KO = ["등록번호", "명칭", "재질", "손상유형", "면적", "심도", "활성", "보수", "이용"]
EN = ["id", "title", "material", "damage", "area", "depth", "active", "repair", "uses"]

MAT_KO = {"paper": "종이", "photo": "사진", "textile": "직물", "metal": "금속", "wood": "목재", "ceramic": "도자"}
MAT_EN = {"paper": "Paper", "photo": "Photograph", "textile": "Textile", "metal": "Metal", "wood": "Wood", "ceramic": "Ceramic"}
DMG_KO = {"mould": "곰팡이", "pest": "충해", "water": "수침", "acid": "산화", "tear": "찢김", "fade": "변색", "brittle": "열화", "none": "없음"}
DMG_EN = {"mould": "Mould", "pest": "Pest", "water": "Water", "acid": "Acid", "tear": "Tear", "fade": "Fade", "brittle": "Embrittled", "none": "None"}
NAME_KO = {
    "규2201": "총무과 문서철", "규2202": "민원 접수 철", "규2203": "공문 발송 대장", "규2204": "행사 사진 앨범",
    "규2205": "인물 사진 원판", "규2206": "현판 천", "규2207": "기증 직물 편", "규2208": "동제 휘장",
    "규2209": "목판 인쇄본", "규2210": "도자 명패", "규2211": "업무 편람", "규2212": "수해 문서 상자",
    "규2213": "미상 사진 묶음", "규2214": "연도별 보고서",
}
NAME_EN = {
    "규2201": "General affairs file", "규2202": "Request register", "규2203": "Outgoing mail ledger", "규2204": "Event photo album",
    "규2205": "Portrait negatives", "규2206": "Ceremonial cloth", "규2207": "Donated textile", "규2208": "Bronze badge",
    "규2209": "Woodblock print", "규2210": "Ceramic plaque", "규2211": "Staff handbook", "규2212": "Flood-damaged box",
    "규2213": "Unidentified photographs", "규2214": "Annual reports",
}


def r(rid, mat, dmg, area, depth, active, repair, use):
    return [rid, NAME_KO[rid], mat, dmg, area, depth, active, repair, use]


BUSY = [
    r("규2201", "paper", "mould", 35, 3, "Y", "N", 12),
    r("규2202", "paper", "pest", 20, 3, "Y", "N", 4),
    r("규2203", "paper", "acid", 45, 3, "N", "N", 8),
    r("규2204", "photo", "fade", 60, 2, "N", "N", 3),
    r("규2205", "photo", "water", 30, 3, "N", "N", 2),
    r("규2206", "textile", "tear", 15, 2, "N", "Y", 1),
    r("규2207", "textile", "mould", 25, 4, "N", "N", 0),
    r("규2208", "metal", "acid", 10, 1, "N", "N", 0),
    r("규2209", "wood", "pest", 40, 4, "Y", "Y", 6),
    r("규2210", "ceramic", "brittle", 5, 1, "N", "N", 0),
    r("규2211", "paper", "none", 0, 0, "N", "N", 30),
    r("규2212", "paper", "water", 80, 4, "N", "Y", 15),
    r("규2213", "photo", "", "", "", "", "", ""),
    r("규2214", "paper", "fade", 8, 2, "N", "N", 22),
]

CLEAN = [
    r("규2201", "paper", "none", 0, 0, "N", "N", 3),
    r("규2202", "paper", "fade", 4, 1, "N", "N", 2),
    r("규2203", "paper", "none", 0, 0, "N", "N", 5),
    r("규2204", "photo", "fade", 8, 1, "N", "N", 1),
    r("규2205", "photo", "none", 0, 0, "N", "N", 0),
    r("규2206", "textile", "fade", 10, 1, "N", "N", 0),
    r("규2207", "textile", "none", 0, 0, "N", "N", 2),
    r("규2208", "metal", "fade", 5, 1, "N", "N", 0),
    r("규2209", "wood", "none", 0, 0, "N", "N", 4),
    r("규2210", "ceramic", "tear", 3, 1, "N", "N", 0),
]


ID_EN = {f"규{n}": f"HB-{n}" for n in range(2201, 2215)}


def csv_text(rows, header, matmap, dmgmap, namemap, ids=None) -> str:
    ids = ids or {}
    lines = [",".join(header)]
    for cells in rows:
        c = list(cells)
        c[0] = ids.get(c[0], c[0])
        c[1] = namemap[cells[0]]
        c[2] = matmap[c[2]]
        c[3] = dmgmap.get(c[3], c[3])
        lines.append(",".join("" if v is None else str(v) for v in c))
    return "\n".join(lines) + "\n"


def main() -> None:
    DATA.mkdir(exist_ok=True)
    busy_ko = csv_text(BUSY, KO, MAT_KO, DMG_KO, NAME_KO)
    clean_ko = csv_text(CLEAN, KO, MAT_KO, DMG_KO, NAME_KO)
    busy_en = csv_text(BUSY, EN, MAT_EN, DMG_EN, NAME_EN, ID_EN)
    clean_en = csv_text(CLEAN, EN, MAT_EN, DMG_EN, NAME_EN, ID_EN)
    (DATA / "sample-busy-ko.csv").write_text(busy_ko, encoding="utf-8")
    (DATA / "sample-clean-ko.csv").write_text(clean_ko, encoding="utf-8")
    (DATA / "sample-busy-en.csv").write_text(busy_en, encoding="utf-8")
    (DATA / "sample-clean-en.csv").write_text(clean_en, encoding="utf-8")

    js = [
        "/* 표본 상태 조사 대장 — 가상 기관(한빛기록원)의 가상 수치. scripts/build_samples.py 가 만든다. */",
        "export const SAMPLE_BUSY_KO = `" + busy_ko + "`;",
        "",
        "export const SAMPLE_CLEAN_KO = `" + clean_ko + "`;",
        "",
        "export const SAMPLE_BUSY_EN = `" + busy_en + "`;",
        "",
        "export const SAMPLE_CLEAN_EN = `" + clean_en + "`;",
        "",
        "export function sample(lang, kind) {",
        '  const ko = lang !== "en";',
        '  if (kind === "clean") return ko ? SAMPLE_CLEAN_KO : SAMPLE_CLEAN_EN;',
        "  return ko ? SAMPLE_BUSY_KO : SAMPLE_BUSY_EN;",
        "}",
        "",
    ]
    (DATA / "samples.js").write_text("\n".join(js), encoding="utf-8")
    print(f"busy {len(BUSY)}건 · clean {len(CLEAN)}건 → data/")


if __name__ == "__main__":
    main()
