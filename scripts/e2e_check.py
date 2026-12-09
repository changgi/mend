#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""화면 실조작 검증 (Playwright) — 표본 → 점수 → 필터 → 기준 변경 → 잘 관리된 조사 → 내보내기 → 영문판 → 모바일.

정적 서버를 이 프로세스 안에서 띄우고 실제 브라우저로 눌러 확인한다. 실패하면 종료코드 1.

사용법: python3 scripts/e2e_check.py [--shots snapshots]
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import pathlib
import re
import socketserver
import sys
import threading

ROOT = pathlib.Path(__file__).resolve().parents[1]
for cand in (pathlib.Path("/workspace/pwlibs"), pathlib.Path.home() / "pwlibs"):
    if cand.exists():
        os.environ["LD_LIBRARY_PATH"] = str(cand) + ":" + os.environ.get("LD_LIBRARY_PATH", "")
sys.path.insert(0, str(ROOT / "scripts"))

import sandbox_browser as sb  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

HANGUL = re.compile(r"[\uac00-\ud7af]")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(directory: pathlib.Path, port: int = 0):
    handler = functools.partial(Quiet, directory=str(directory))
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    httpd = socketserver.ThreadingTCPServer(("127.0.0.1", port), handler)
    httpd.daemon_threads = True
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    return httpd


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--shots", default="")
    args = ap.parse_args()

    shots = pathlib.Path(args.shots) if args.shots else None
    if shots:
        shots.mkdir(parents=True, exist_ok=True)

    httpd = serve(ROOT)
    port = httpd.server_address[1]
    url = f"http://127.0.0.1:{port}/index.html"

    results: list[tuple[str, bool, str]] = []
    errors: list[str] = []

    def check(name: str, ok: bool, detail: str = "") -> None:
        results.append((name, bool(ok), detail))
        print(("  ✓ " if ok else "  ✗ ") + name + (f" — {detail}" if detail else ""))

    with sync_playwright() as p:
        browser = sb.launch(p, attempts=5, retry_wait=(0.5, 1.0, 2.0, 3.0))
        ctx = browser.new_context(viewport={"width": 1920, "height": 1080}, accept_downloads=True)
        page = ctx.new_page()
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: errors.append(str(e)))

        sb.goto(page, url, attempts=4)
        page.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)

        check("응답 200", page.title().startswith("Mend"), page.title())
        check("h1 하나", page.locator("h1").count() == 1)
        check("대장 자동 판정 — 입력 상태", "건" in page.inner_text("#input-status"), page.inner_text("#input-status"))
        check("표본 점수 69.5", abs(float(page.inner_text("#score")) - 69.5) < 0.05, page.inner_text("#score"))
        check("등급 D", page.inner_text("#grade") == "D", page.inner_text("#grade"))
        check("발견 10건", page.locator("#findings li").count() == 10, str(page.locator("#findings li").count()))
        check("높음 3건", page.inner_text("#c-high") == "3", page.inner_text("#c-high"))
        check("보통 4건", page.inner_text("#c-med") == "4", page.inner_text("#c-med"))
        check("낮음 3건", page.inner_text("#c-low") == "3", page.inner_text("#c-low"))
        check("네 축 막대", page.locator("#axis-bars .axis").count() == 4, str(page.locator("#axis-bars .axis").count()))
        check("심도 막대 5줄", page.locator("#depth-chart .drow").count() == 5, str(page.locator("#depth-chart .drow").count()))
        check("재질 6행", page.locator("#heat-body tr").count() == 6, str(page.locator("#heat-body tr").count()))
        check("격자 42칸", page.locator("#heat-body td").count() == 42, str(page.locator("#heat-body td").count()))
        check("우선순위 8행", page.locator("#prio-table tbody tr").count() == 8, str(page.locator("#prio-table tbody tr").count()))
        check("첫 순위 규2209", "규2209" in page.inner_text("#prio-table tbody tr:first-child"), page.inner_text("#prio-table tbody tr:first-child")[:40])
        check("조치 카드 3장", page.locator("#action-cards .fixcard").count() == 3, str(page.locator("#action-cards .fixcard").count()))
        check("조서 문장 8개", page.locator("#report-body li").count() == 8, str(page.locator("#report-body li").count()))
        check("조사 14건", page.inner_text("#k-items") == "14", page.inner_text("#k-items"))
        check("진행 중 3건", page.inner_text("#k-active") == "3", page.inner_text("#k-active"))
        check("평균 면적 29%", page.inner_text("#k-area") == "29%", page.inner_text("#k-area"))
        check("행 번호 표시", "행" in page.inner_text("#findings .finding__line"), page.inner_text("#findings .finding__line")[:30])

        if shots:
            page.screenshot(path=str(shots / "mend-01-busy-1920.png"), full_page=True)

        page.click('.seg[data-sev="high"]')
        check("높음 필터 3건", page.locator("#findings li").count() == 3, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="low"]')
        check("낮음 필터 3건", page.locator("#findings li").count() == 3, str(page.locator("#findings li").count()))
        page.click('.seg[data-sev="all"]')

        # 심각 기준을 낮추면 점수가 내려간다
        page.select_option("#deep-input", "2")
        page.wait_for_timeout(600)
        check("심각 2 이상 — 점수 하락", float(page.inner_text("#score")) < 69.5, page.inner_text("#score"))
        page.select_option("#deep-input", "3")
        page.wait_for_timeout(500)

        # 넓은 손상 기준을 낮추면 그 지적이 늘어난다
        def wide_count() -> int:
            m = re.search(r"면적이 \d+%를 넘는 손상 (\d+)건", page.inner_text("#findings"))
            return int(m.group(1)) if m else -1

        before = wide_count()
        page.fill("#wide-input", "30")
        page.dispatch_event("#wide-input", "change")
        page.wait_for_timeout(500)
        after = wide_count()
        check("넓은 손상 30% — 지적 증가", after > before > 0, f"{before} → {after}")
        page.fill("#wide-input", "50")
        page.dispatch_event("#wide-input", "change")
        page.wait_for_timeout(400)

        page.click("#sample-clean")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '98.0'", timeout=15000)
        page.wait_for_selector("#findings .finding--empty", timeout=10000)
        check("잘 관리된 조사 98.0", page.inner_text("#score") == "98.0", page.inner_text("#score"))
        check("A+ 등급", page.inner_text("#grade") == "A+", page.inner_text("#grade"))
        check("발견 없음 문장", "찾지 못했습니다" in page.inner_text("#findings"), page.inner_text("#findings")[:40])
        check("진행 중 0건", page.inner_text("#k-active") == "0", page.inner_text("#k-active"))

        page.click("#sample-busy-2")
        page.wait_for_function("document.querySelector('#score').textContent.trim() === '69.5'", timeout=15000)
        with page.expect_download() as dl:
            page.click("#export-csv")
        csv = pathlib.Path(dl.value.path())
        text = csv.read_text(encoding="utf-8-sig")
        check("CSV 내려받기", "긴급도" in text.splitlines()[0] and text.count("\n") >= 15, text.splitlines()[0][:40])
        with page.expect_download() as dl2:
            page.click("#export-md")
        md = pathlib.Path(dl2.value.path()).read_text(encoding="utf-8")
        check("Markdown 내려받기", "보존 상태 조사" in md, md[:40])
        with page.expect_download() as dl3:
            page.click("#export-prio")
        check("우선순위 CSV 내려받기", dl3.value.suggested_filename.endswith(".csv"), dl3.value.suggested_filename)
        page.click("#copy-report")
        page.wait_for_timeout(300)

        # 영문판
        en = ctx.new_page()
        en.on("console", lambda m: errors.append("en:" + m.text) if m.type == "error" else None)
        en.goto(url + "?lang=en", wait_until="load")
        en.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        en.click("#sample-busy-2")
        en.wait_for_function("document.querySelector('#score').textContent.trim() === '69.5'", timeout=15000)
        check("영문 html lang", en.evaluate("document.documentElement.lang") == "en", en.evaluate("document.documentElement.lang"))
        en_txt = en.inner_text("body")
        ratio = len(HANGUL.findall(en_txt)) / max(1, len(re.findall(r"[A-Za-z\uac00-\ud7af]", en_txt)))
        check("영문판 한글 0.1% 미만", ratio < 0.001, f"{ratio:.4f}")
        check("영문 표본 점수 69.5", en.inner_text("#score") == "69.5", en.inner_text("#score"))
        check("영문 h1", "Damage" in en.inner_text("h1"), en.inner_text("h1")[:40])
        check("영문 우선순위 8행", en.locator("#prio-table tbody tr").count() == 8, str(en.locator("#prio-table tbody tr").count()))
        check("영문 격자 42칸", en.locator("#heat-body td").count() == 42, str(en.locator("#heat-body td").count()))
        if shots:
            en.screenshot(path=str(shots / "mend-06-en-1920.png"), full_page=True)
        en.close()

        # 모바일
        mob = browser.new_context(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
        mp = mob.new_page()
        mp.on("console", lambda m: errors.append("m:" + m.text) if m.type == "error" else None)
        mp.goto(url, wait_until="load")
        mp.wait_for_function("document.querySelector('#score').textContent.trim() !== '—'", timeout=25000)
        ow = mp.evaluate("Math.max(document.documentElement.scrollWidth, document.body.scrollWidth) - window.innerWidth")
        check("390 가로 넘침 0", ow <= 1, f"{ow}px")
        small = mp.evaluate("""() => [...document.querySelectorAll('a,button,input,select,textarea,summary')]
            .filter(el => el.offsetParent !== null)
            .filter(el => Number(getComputedStyle(el).opacity) > 0.05)
            .filter(el => { const r = el.getBoundingClientRect(); return r.width > 2 && r.height > 2 && (r.height < 44 || r.width < 24); }).length""")
        check("390 터치 타겟 44px", small == 0, f"{small} small")
        if shots:
            mp.screenshot(path=str(shots / "mend-07-390.png"), full_page=True)
        mob.close()

        check("콘솔 오류 0", len(errors) == 0, "; ".join(errors[:3]))
        ctx.close()
        browser.close()

    passed = sum(1 for _, ok, _ in results if ok)
    print(f"\n{passed}/{len(results)} 통과")
    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
