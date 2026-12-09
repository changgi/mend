#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Mend 영문 사전을 만든다(키 = 화면에 보이는 한국어 그대로).

  python3 scripts/build_dict.py     → data/i18n-ko-en.json
"""
from __future__ import annotations

import json
import pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]

DICT = {
    "__title_en": "Mend — damage speaks in grades",
    "__meta": {
        "og:locale": "en_US",
        "og:title": "Damage speaks in grades",
        "og:description": "Compare damage type, depth, extent, active risk and use pressure, then leave the grade, the treatment order and the report. The survey never leaves the browser.",
        "twitter:title": "Mend — damage speaks in grades",
        "twitter:description": "Depth, extent, active mould and pests, treatment history on one screen. In the browser only.",
        "description": "Review a preservation condition survey: for every item compare damage type, depth, extent, active mould or pests, earlier treatment and use pressure, score the collection out of 100, and set the order to isolate, treat and recheck. The survey never leaves the browser.",
    },
    "__css": "",
    # ── 머리말 · 내비 ─────────────────────────────────────────────
    "Mend 홈": "Mend home",
    "보존 상태 조사 판정": "Condition survey verdict",
    "주요 섹션": "Main sections",
    "대장": "Survey",
    "판정": "Verdict",
    "심도": "Depth",
    "격자": "Grid",
    "순서": "Order",
    "조서": "Report",
    "규칙": "Rules",
    "상태 조사 대장 넣기로 바로 가기": "Skip to the survey input",
    # ── 히어로 ───────────────────────────────────────────────────
    "손상은": "Damage",
    "등급으로 말한다": "speaks in grades",
    "보존 상태 조사 대장을 그대로 넣으면, 건마다 손상 유형과 심도·면적, 아직 진행 중인 곰팡이와 충해, 이전 보수 이력과 이용 압력을 견주어 100점으로 판정합니다. 먼저 격리할 것, 보수할 것, 환경을 손볼 것을 나누어 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the condition survey as it is: for every item Mend compares the damage type with its depth and extent, the mould and pests that are still active, earlier treatment and the pressure of use, and scores the survey out of 100. It splits what to isolate now, what to treat and what needs a change of environment, and leaves the order. The survey is neither stored nor sent.",
    "바로 판정하기": "Judge the sample",
    "내 대장 넣기": "Use my own survey",
    "판정 기준": "Grading rules",
    "심도 등급": "Depth grades",
    "넓은 손상": "Wide damage",
    "조치 묶음": "Action groups",
    "전송": "sent",
    "표본 상태 조사 판정 요약": "Sample condition survey summary",
    "표본 · 한빛기록원 2026 상태 조사": "Sample · Hanbit Archives condition survey, 2026",
    "14건 · 6재질": "14 items · 6 materials",
    "즉시 격리 3건": "3 to isolate now",
    "네 축": "Four axes",
    "손상 심도": "Severity",
    "범위": "Extent",
    "활성 위험": "Active risk",
    "조치·이용": "Care & use",
    "등록번호": "ID",
    "재질": "Material",
    "손상": "Damage",
    "규2201": "HB-2201",
    "종이": "Paper",
    "곰팡이": "Mould",
    "규2209": "HB-2209",
    "목재": "Wood",
    "충해": "Pest",
    "규2212": "HB-2212",
    "수침": "Water",
    "진행 중": "Active",
    "3건": "3 items",
    "평균 심도": "Mean depth",
    "면적 합": "Total area",
    # ── 01 대장 ──────────────────────────────────────────────────
    "01 — 대장": "01 — Survey",
    "상태 조사 대장을 그대로 넣으세요": "Paste the condition survey as it is",
    "한 행이 한 건(또는 한 묶음)입니다. 등록번호·재질·손상유형·면적·심도·활성·보수·이용 열만 있으면 되고, 쉼표와 탭을 모두 받습니다. 엑셀에서 복사한 표를 붙여넣어도 됩니다.": "One row is one item (or one bundle). All it needs is id, material, damage type, area, depth, active, treatment and use; commas and tabs both work, and a table copied from a spreadsheet can be pasted as is.",
    "보존 상태 조사 대장": "Condition survey",
    "대장 파일 고르기": "Choose a survey file",
    "표본 — 손볼 곳이 많은 조사": "Sample — a survey to work on",
    "표본 — 잘 관리된 조사": "Sample — a well-kept survey",
    "판정하기": "Judge",
    "비우기": "Clear",
    "심각 기준(심도)": "Deep from (depth)",
    "2 이상": "2 or more",
    "3 이상": "3 or more",
    "4만": "4 only",
    "넓은 손상(%)": "Wide damage (%)",
    "이용 압력(회)": "Use pressure (uses)",
    "머리글": "Header",
    "등록번호, 명칭, 재질, 손상유형, 면적, 심도, 활성, 보수, 이용": "id, title, material, damage, area, depth, active, repair, uses",
    "— 재질은 종이·사진·직물·금속·목재·도자, 손상은 곰팡이·충해·수침·산화·찢김·변색·열화·없음입니다. 활성·보수는 Y/N입니다.": "— Material is paper, photograph, textile, metal, wood or ceramic; damage is mould, pest, water, acid, tear, fade, embrittled or none. Active and repair take Y/N.",
    # ── 02 판정 ──────────────────────────────────────────────────
    "02 — 판정": "02 — Verdict",
    "이 조사로 무엇을 먼저 하나": "What does this survey ask for first?",
    "점수는 네 축의 합입니다. 점수와 별도로, 이 대장으로는 알 수 없는 것(서고 환경, 생물 피해의 확산 경로, 보수 뒤 상태)을 늘 함께 적습니다.": "The score is the sum of four axes. Apart from the score, the page always says what this survey cannot tell — the store environment, how the damage spread, and the condition after treatment.",
    "상태 점수": "Condition score",
    "높음": "High",
    "보통": "Medium",
    "낮음": "Low",
    "발견한 것": "What was found",
    "심각도 필터": "Filter by severity",
    "전체": "All",
    # ── 03 심도 ──────────────────────────────────────────────────
    "03 — 심도": "03 — Depth",
    "어디가 가장 깊은가": "Where is it deepest?",
    "막대는 심도별 건수입니다. 심도 3부터는 손대지 않으면 더 나빠지고, 4는 이미 정보가 사라지고 있는 상태입니다. 면적은 그 손상이 자료의 얼마를 덮는지를 봅니다.": "Each bar is the number of items at that depth. From depth 3 the damage worsens if left alone, and at 4 information is already disappearing. Extent looks at how much of the item the damage covers.",
    "조사한 건": "Items surveyed",
    "심도 4": "At depth 4",
    "평균 면적": "Mean extent",
    "심도 분포": "Depth distribution",
    # ── 04 격자 ──────────────────────────────────────────────────
    "04 — 격자": "04 — Grid",
    "재질마다 다른 손상": "Every material has its own damage",
    "가로는 손상 유형, 세로는 재질입니다. 칸의 숫자는 건수이고, 색이 진할수록 그 칸의 평균 심도가 깊습니다. 곰팡이는 종이에, 충해는 목재와 직물에 몰리는 식으로 재질의 약점이 드러납니다.": "The horizontal axis is damage type and the vertical axis material. The number in a cell is how many items, and the darker the colour the deeper the mean depth. Mould gathers on paper, pests on wood and textile — the material's weak point shows.",
    "재질 × 손상 유형": "Material × damage type",
    "없음": "None",
    "심도 1–2": "Depth 1–2",
    "심도 3": "Depth 3",
    # ── 05 순서 ──────────────────────────────────────────────────
    "05 — 순서": "05 — Order",
    "먼저 손댈 세 묶음": "Three groups to work through",
    "진행 중인 손상은 격리, 심도 3 이상은 보수, 나머지는 환경과 재검사로 나눕니다. 긴급도는 심도·면적·활성 여부·이용 압력·보수 이력을 합쳐 매기며, 순서는 사람이 다시 정할 수 있습니다.": "Active damage is isolated, depth 3 and above is treated, and the rest goes to environment and recheck. Urgency combines depth, extent, active damage, use pressure and treatment history; a person can re-order it.",
    "우선순위": "Priority",
    "순위": "Rank",
    "명칭": "Title",
    "면적": "Area",
    "긴급도": "Urgency",
    "우선순위 CSV": "Priority CSV",
    # ── 06 조서 ──────────────────────────────────────────────────
    "06 — 조서": "06 — Report",
    "숫자에 조건을 붙여": "Put the conditions next to the numbers",
    "문장마다 그 숫자가 나온 조건(심각 기준·넓은 손상 기준·이용 압력 기준)을 함께 적습니다. 이 조서는 서고 환경과 생물 피해의 확산 경로, 보수 뒤의 상태를 판정하지 않습니다.": "Every sentence carries the conditions that produced the number — the deep limit, the wide limit and the use-pressure limit. The report does not judge the store environment, how the damage spread, or the condition after treatment.",
    "문장 복사": "Copy sentences",
    "Markdown 저장": "Save Markdown",
    "CSV 저장": "Save CSV",
    "인쇄 · PDF": "Print · PDF",
    # ── 07 규칙 ──────────────────────────────────────────────────
    "07 — 규칙": "07 — Rules",
    "무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
    "심도는 네 단계로 센다": "Depth is counted in four steps",
    "1은 겉의 변색, 2는 국부의 찢김과 얼룩, 3은 정보 일부가 가려진 상태, 4는 정보가 사라지고 있는 상태입니다. 등급은 기관이 쓰는 이름으로 바꿔 읽어도 되지만, 네 단계의 간격은 유지하세요.": "1 is surface discolouration, 2 local tears and stains, 3 information partly obscured, 4 information disappearing. An institution may name the steps differently, but keep the four intervals.",
    "진행 중인 것을 먼저 본다": "What is still active comes first",
    "곰팡이와 충해는 멈춘 것과 진행 중인 것이 다릅니다. 활성 표시가 Y면 심도가 낮아도 격리를 먼저 하고, 수침·산화는 재질과 만나면 활성에 준해 봅니다. 격리 없이 보수하면 같은 서고의 이웃이 함께 상합니다.": "Mould and pests differ between stopped and active. If active is Y, isolate first even at a low depth; water and acid count as active when they meet a vulnerable material. Treating without isolating takes the neighbouring shelf with it.",
    "대장은 남지 않는다": "The survey does not stay",
    "붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 조서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 표본은 모두 가상 기관의 가상 수치입니다.": "A pasted survey is read in the browser only, and nothing is kept once the verdict is done. The report and CSV are made only when the user saves them. Every sample is invented, from an invented institution.",
    "이 도구는 서고의 온·습도와 빛, 생물 피해가 어디서 번졌는지, 보수 뒤의 상태, 재질의 산성도 같은 것을 보지 못합니다. 손상은 사람이 눈으로 등급을 매긴 값을 그대로 받으므로, 조사자 사이의 등급 차이는 따로 맞춰 두세요.": "This tool does not see the temperature, humidity and light of the store, where the damage spread from, the condition after treatment, or the acidity of the material. Damage grades are the surveyor's own eye; align grading between surveyors separately.",
    # ── 바닥글 ───────────────────────────────────────────────────
    "보존 상태 조사 대장에서 손상 심도·범위·활성 위험·조치 이력을 견주어 상태 점수와 보수 우선순위, 조서를 만드는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that reads a condition survey for severity, extent, active risk and treatment history, and turns them into a condition score, a treatment order and a report. It neither stores nor sends the survey.",
    "바닥글 링크": "Footer links",
    "GitHub 저장소": "GitHub repository",
    "사용 안내": "User guide",
    "MIT 라이선스": "MIT licence",
    "만든 사람": "Made by",
    "© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
    "버전": "Version",
    "· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
    "이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the survey in your browser. Please turn on JavaScript.",
}


def main() -> None:
    (ROOT / "data" / "i18n-ko-en.json").write_text(
        json.dumps(DICT, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    keys = [k for k in DICT if not k.startswith("__")]
    print(f"{len(keys)} keys written")


if __name__ == "__main__":
    main()
