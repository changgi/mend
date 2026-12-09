#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Mend 아이콘·공유 카드(og.png 1200×630)를 만든다. 화면과 같은 팔레트, Pillow 만 사용."""
from __future__ import annotations

import pathlib

from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parents[1]
ASSETS = ROOT / "assets"

FONT_SANS = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothic.ttf"]
FONT_SANS_B = ["/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSansCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumGothicBold.ttf"]
FONT_SERIF_B = ["/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Bold.otf", "/usr/share/fonts/pickle-hwp/NotoSerifCJKkr-Regular.otf", "/usr/share/fonts/truetype/nanum/NanumMyeongjoBold.ttf"]
FONT_MONO = ["/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"]

PAPER = (243, 241, 234)
CARD = (255, 253, 248)
INK = (26, 34, 48)
MUT = (76, 85, 100)
FAINT = (92, 90, 76)
RULE = (213, 211, 198)
INDIGO = (59, 74, 107)
SIGNAL = (138, 90, 31)
OK = (47, 107, 87)


def _font(paths, size):
    for p in paths:
        if pathlib.Path(p).exists():
            try:
                return ImageFont.truetype(p, size)
            except OSError:
                continue
    return ImageFont.load_default()


sans = lambda s: _font(FONT_SANS, s)
sans_b = lambda s: _font(FONT_SANS_B, s)
serif_b = lambda s: _font(FONT_SERIF_B, s)
mono = lambda s: _font(FONT_MONO, s)


def rounded(draw, box, radius, fill, outline=None, width=1):
    draw.rounded_rectangle(box, radius=radius, fill=fill, outline=outline, width=width)


def icon(size, path):
    """남색 바탕 위 흰 낱장과 주홍 꿰맨 자리 — 상한 자리를 기워 다시 읽히게 한다."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    rounded(d, (0, 0, size - 1, size - 1), max(6, size // 7), INDIGO)
    x0, y0 = size * 0.26, size * 0.19
    x1, y1 = size * 0.74, size * 0.81
    rounded(d, (x0, y0, x1, y1), max(2, size * 0.03), (236, 241, 249))
    for i in range(3):
        yy = y0 + size * (0.13 + i * 0.12)
        d.rectangle((x0 + size * 0.07, yy, x1 - size * 0.07, yy + max(1.5, size * 0.026)), fill=(150, 163, 186))
    # 꿰맨 자리 — 지그재그 실
    w = max(2, size * 0.045)
    pts = []
    for i in range(5):
        px = size * (0.36 + i * 0.07)
        py = size * (0.60 if i % 2 == 0 else 0.68)
        pts.append((px, py))
    d.line(pts, fill=(216, 160, 122), width=int(w), joint="curve")
    img.save(path)
    return img


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    icon(512, ASSETS / "icon-512.png")
    icon(192, ASSETS / "icon-192.png")
    icon(180, ASSETS / "apple-touch-icon.png")
    icon(32, ASSETS / "favicon-32.png")
    svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Mend">
  <rect width="64" height="64" rx="13" fill="#3b4a6b"/>
  <rect x="17" y="12" width="30" height="40" rx="3" fill="#ecf1f9"/>
  <rect x="22" y="20" width="20" height="2.6" fill="#96a3ba"/>
  <rect x="22" y="27" width="16" height="2.6" fill="#96a3ba"/>
  <rect x="22" y="34" width="20" height="2.6" fill="#96a3ba"/>
  <path d="M23 43l4 5 4-5 4 5 4-5" fill="none" stroke="#d8a07a" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
"""
    (ASSETS / "favicon.svg").write_text(svg, encoding="utf-8")

    W, H = 1200, 630
    img = Image.new("RGB", (W, H), PAPER)
    d = ImageDraw.Draw(img)
    for y in range(H):
        if y % 4 == 0:
            d.line((0, y, W, y), fill=(238, 235, 226), width=1)
    d.rectangle((0, 0, W, 78), fill=(249, 247, 240))
    d.line((0, 78, W, 78), fill=RULE, width=2)
    d.text((64, 26), "Mend", font=serif_b(30), fill=INK)
    d.text((176, 34), "보존 상태 조사 판정", font=sans(17), fill=FAINT)
    d.text((W - 64, 38), "changgi.github.io/mend", font=mono(15), fill=FAINT, anchor="ra")

    d.text((64, 140), "손상은", font=serif_b(58), fill=INK)
    d.text((64, 210), "등급으로 말한다", font=serif_b(58), fill=INDIGO)
    d.text((66, 300), "심도·면적·활성 위험·이용 압력을 견주어 등급을 매기고,", font=sans(22), fill=MUT)
    d.text((66, 336), "격리·보수·환경 순서를 행 번호와 함께 남깁니다.", font=sans(22), fill=MUT)

    x0, y0, x1, y1 = 700, 120, 1136, 518
    rounded(d, (x0, y0, x1, y1), 18, CARD, RULE, 2)
    d.rectangle((x0, y0, x1, y0 + 46), fill=(238, 235, 226))
    d.text((x0 + 20, y0 + 15), "표본 · 한빛기록원 2026 상태 조사", font=sans_b(15), fill=INK)
    d.text((x0 + 20, y0 + 62), "D", font=serif_b(56), fill=SIGNAL)
    d.text((x0 + 74, y0 + 76), "69.5", font=serif_b(44), fill=INDIGO)
    d.text((x0 + 178, y0 + 84), "/ 100", font=mono(18), fill=FAINT)
    rows = [("진행 중", "3건", SIGNAL), ("심도 4", "3건", SIGNAL), ("평균 심도", "2.5", SIGNAL), ("면적 합", "373%", OK)]
    for i, (k, v, col) in enumerate(rows):
        ry = y0 + 172 + i * 56
        d.text((x0 + 24, ry), k, font=sans(18), fill=MUT)
        d.text((x1 - 24, ry - 3), v, font=sans_b(21), fill=col, anchor="ra")
        d.line((x0 + 24, ry + 36, x1 - 24, ry + 36), fill=(231, 228, 216), width=1)

    d.text((64, 470), "1–4", font=serif_b(40), fill=INDIGO)
    d.text((64, 520), "심도 등급", font=sans(16), fill=MUT)
    d.text((196, 470), "50%", font=serif_b(40), fill=INDIGO)
    d.text((196, 520), "넓은 손상", font=sans(16), fill=MUT)
    d.text((348, 470), "3", font=serif_b(40), fill=INDIGO)
    d.text((348, 520), "조치 묶음", font=sans(16), fill=MUT)

    d.line((64, 580, W - 64, 580), fill=RULE, width=2)
    d.text((64, 592), "긴급도 = 심도 40 + 면적 30 + 활성 25 + 이용 8 + 보수 5 · 격리 → 보수 → 환경", font=sans(15), fill=FAINT)
    img.save(ROOT / "og.png")
    print("icons + og.png")


if __name__ == "__main__":
    main()
