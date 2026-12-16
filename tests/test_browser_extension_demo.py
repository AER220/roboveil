"""Load the unpacked extension on the local demo page and check both panes."""
import os
import sys
import time
from pathlib import Path

import pytest

pytest.importorskip("playwright.sync_api")

if sys.platform.startswith("linux") and not os.environ.get("DISPLAY") and not os.environ.get("WAYLAND_DISPLAY"):
    pytest.skip("unpacked extension load needs a display on Linux", allow_module_level=True)

from playwright.sync_api import sync_playwright  # noqa: E402

from adapters.browser_extension.bridge import start_server  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent
EXT = ROOT / "adapters" / "browser_extension" / "extension"
SHOTS = Path(os.environ.get("ROBOVEIL_SHOTS", "/tmp/roboveil-shots"))


def _extension_id(context):
    deadline = time.time() + 20
    while time.time() < deadline:
        workers = context.service_workers
        if workers:
            return workers[0].url.split("/")[2]
        time.sleep(0.2)
    raise AssertionError("extension service worker did not start")


def test_demo_page_shows_redacted_send_and_local_unmask(tmp_path):
    SHOTS.mkdir(parents=True, exist_ok=True)
    httpd, _state = start_server("127.0.0.1", 8787, tmp_path)
    user_data = tmp_path / "chrome-profile"
    user_data.mkdir()
    ext = str(EXT)
    context = None
    try:
        with sync_playwright() as playwright:
            context = playwright.chromium.launch_persistent_context(
                str(user_data),
                headless=False,
                viewport={"width": 1100, "height": 820},
                args=[
                    f"--disable-extensions-except={ext}",
                    f"--load-extension={ext}",
                    "--no-first-run",
                    "--no-default-browser-check",
                    "--disable-features=DisableLoadExtensionCommandLineSwitch",
                ],
                ignore_default_args=["--disable-extensions"],
            )
            page = context.pages[0] if context.pages else context.new_page()
            page.goto("http://127.0.0.1:8787/demo/", wait_until="domcontentloaded")
            page.wait_for_function(
                """() => {
                  const host = document.getElementById('roboveil-root');
                  const el = host && host.shadowRoot && host.shadowRoot.getElementById('roboveil-badge');
                  const label = el.getAttribute('aria-label') || '';
                  return /roboveil/i.test(el.textContent) && /built-in|core|off/i.test(label);
                }""",
                timeout=20000,
            )
            page.wait_for_selector("[aria-label='RoboVeil on']", timeout=10000)
            page.wait_for_function(
                """() => {
                  const host = document.getElementById('roboveil-root');
                  const badge = host && host.shadowRoot && host.shadowRoot.getElementById('roboveil-badge');
                  if (!badge) return false;
                  const label = badge.textContent || '';
                  if (!/RoboVeil/.test(label) || !/Built-in|Core|Off/.test(label)) return false;
                  if (badge.scrollWidth > badge.clientWidth + 1) return false;
                  const shield = document.querySelector('.rv-shield');
                  const prompt = document.getElementById('prompt');
                  if (!shield || shield.style.display === 'none' || !prompt) return false;
                  const s = shield.getBoundingClientRect();
                  const p = prompt.getBoundingClientRect();
                  const b = badge.getBoundingClientRect();
                  const inside = s.left >= p.left - 1 && s.right <= p.right + 1 && s.top >= p.top - 1 && s.bottom <= p.bottom + 1;
                  const hitsBadge = s.left < b.right && b.left < s.right && s.top < b.bottom && b.top < s.bottom;
                  return inside && !hitsBadge && s.width >= 16;
                }""",
                timeout=10000,
            )
            page.screenshot(path=str(SHOTS / "screenshot_demo_before_redaction.png"))
            page.click("#send")
            page.wait_for_function(
                """() => {
                  const sent = document.getElementById('outbound').textContent || '';
                  return sent.indexOf('Jane Doe') < 0 && sent.indexOf('315-555-0100') < 0
                    && (sent.indexOf('[Person_') >= 0 || sent.indexOf('[Email_') >= 0 || sent.indexOf('@example.com') >= 0);
                }""",
                timeout=20000,
            )
            outbound = page.inner_text("#outbound")
            wire = page.inner_text("#reply-wire")
            screen = page.inner_text("#screen")
            for raw in ("Jane Doe", "jane@example.com", "315-555-0100", "12 Main St"):
                assert raw not in outbound
                assert raw not in wire
                assert raw in screen
            assert "roboveil" in page.inner_text("#roboveil-badge").lower()
            page.screenshot(path=str(SHOTS / "screenshot_demo_after_redaction.png"))
            page.locator("#roboveil-badge").click()
            card = page.inner_text("#roboveil-card").lower()
            assert "built-in" in card or "core" in card
            assert "hidden in this chat" in card
            badge_text = page.inner_text("#roboveil-badge")
            assert "RoboVeil" in badge_text
            assert "Built-in" in badge_text or "Core" in badge_text
            page.wait_for_function(
                """() => {
                  const host = document.getElementById('roboveil-root');
                  const root = host && host.shadowRoot;
                  const badge = root && root.getElementById('roboveil-badge');
                  const card = root && root.getElementById('roboveil-card');
                  if (!badge || badge.scrollWidth > badge.clientWidth + 1) return false;
                  const shield = document.querySelector('.rv-shield');
                  if (!shield || shield.style.display === 'none') return true;
                  const s = shield.getBoundingClientRect();
                  function hits(node) {
                    if (!node || node.hidden) return false;
                    const b = node.getBoundingClientRect();
                    if (b.width < 2 || b.height < 2) return false;
                    return s.left < b.right && b.left < s.right && s.top < b.bottom && b.top < s.bottom;
                  }
                  const show = Array.from(root.querySelectorAll('button')).find(function (btn) {
                    return /show values/i.test(btn.textContent || '');
                  });
                  return !hits(card) && !hits(badge) && !hits(show);
                }""",
                timeout=8000,
            )
            page.locator("#rv-swap").click()
            page.wait_for_selector("#screen button.rv-chip", timeout=8000)
            chip = page.locator("#screen button.rv-chip").first
            assert "Jane Doe" not in chip.inner_text()
            chip.click()
            page.wait_for_function(
                """() => {
                  const el = document.querySelector('#screen button.rv-chip');
                  return el && el.textContent.indexOf('Jane Doe') >= 0;
                }"""
            )
            page.screenshot(path=str(SHOTS / "screenshot_chip_flipped.png"))
            chip.click()
            page.wait_for_function(
                """() => {
                  const el = document.querySelector('#screen button.rv-chip');
                  return el && el.textContent.indexOf('Jane Doe') < 0;
                }"""
            )
            page.locator("#rv-flip").click()
            page.wait_for_function(
                """() => {
                  const el = document.querySelector('#screen button.rv-chip');
                  return el && el.textContent.indexOf('Jane Doe') >= 0;
                }"""
            )
            page.goto("http://127.0.0.1:8787/demo/chatgpt_thread.html", wait_until="domcontentloaded")
            page.wait_for_selector("[data-message-author-role='assistant'] button.rv-chip", timeout=8000)
            assert "Jane Doe" not in page.inner_text("[data-message-id='assistant-1']")
            page.locator("[data-message-id='assistant-1'] button.rv-chip").first.click()
            page.wait_for_function(
                """() => {
                  const el = document.querySelector("[data-message-id='assistant-1'] button.rv-chip");
                  return el && el.textContent.indexOf('Jane Doe') >= 0;
                }"""
            )
            page.locator("#roboveil-badge").click()
            page.locator("#rv-swap").click()
            page.wait_for_function(
                """() => {
                  const text = document.querySelector("[data-message-id='assistant-1']").innerText;
                  return text.indexOf('Jane Doe') >= 0 && text.indexOf('jane@example.com') >= 0
                    && text.indexOf('315-555-0100') >= 0 && text.indexOf('12 Main St') >= 0
                    && text.indexOf('[Person_1') < 0;
                }""",
                timeout=8000,
            )
            page.locator("#roboveil-badge").click()
            note = page.inner_text("#rv-missing")
            assert "Person_9" in note
            assert "another tab" in note

            ext_id = _extension_id(context)
            popup = context.new_page()
            popup.set_viewport_size({"width": 380, "height": 480})
            popup.goto(f"chrome-extension://{ext_id}/popup.html", wait_until="domcontentloaded")
            popup.wait_for_function(
                """() => {
                  const mode = document.getElementById('mode');
                  const count = document.getElementById('count');
                  return mode && /Built-in|Core/.test(mode.textContent) && count && count.textContent !== '0';
                }""",
                timeout=15000,
            )
            popup.screenshot(path=str(SHOTS / "screenshot_popup_core_mode.png"))
            assert "Built-in" in popup.inner_text("#mode") or "Core" in popup.inner_text("#mode")
            assert int(popup.inner_text("#count")) >= 4
            context.close()
            context = None
    finally:
        if context is not None:
            context.close()
        httpd.shutdown()
        httpd.server_close()
