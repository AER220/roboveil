# RoboVeil browser extension

Chrome extension (Manifest V3) for the ChatGPT, Gemini, and Claude websites. It is a thin adapter: detection, the hash-chained log, and the receipt stay in the RoboVeil core. The extension only inserts placeholders and puts the real values back on screen.

RoboVeil helps meet privacy and IRB requirements. It does not make a site or a study compliant. A receipt is a note of what this program did, not an IRB approval.

## What you should see

On a chat page, with the extension on:

1. You type a prompt that contains a name, email, phone number, street address, or an ID or card-like number.
2. The request that leaves the browser has placeholders such as `[NAME_1]` and `[EMAIL_1]`.
3. The on-page badge says `RoboVeil: core` when the local bridge is running, or `RoboVeil: fallback regex` when it is not.
4. If the reply contains a placeholder, the page shows the original value. That swap happens in this browser. The model still has the placeholder.
5. The popup shows the on/off switch, the mode, how many items were redacted this session, and the latest receipt lines (entity types and counts).

The placeholder map is kept in `chrome.storage.session` for this browser session. It is not written to the receipt and it is not sent to the chat site by the extension on purpose. Closing the browser clears it.

## Load unpacked in Chrome on Windows

1. Install Python 3.11 or newer and clone this repository.
2. Open Chrome.
3. Go to `chrome://extensions`.
4. Turn on Developer mode (the switch at the top right).
5. Click Load unpacked.
6. Select the `adapters\browser_extension\extension` folder. That is the folder that contains `manifest.json`. Do not select `adapters\browser_extension` itself, and do not select the whole repo.
7. Pin RoboVeil if you want the popup one click away. The toolbar badge reads `CORE`, `REGEX`, or `OFF`.

The same Load unpacked steps work on macOS and Linux. Choose the `adapters/browser_extension/extension` folder.

Chrome refuses the load if any file or folder in that directory starts with `_`. The error looks like: `Cannot load extension with file or directory name __init__.py. Filenames starting with "_" are reserved for use by the system.` `__pycache__` fails the same way. The Python bridge (`bridge.py`, `__init__.py`, `__main__.py`) stays in `adapters\browser_extension`, one level up. Running `python -m adapters.browser_extension` can create `adapters\browser_extension\__pycache__`. That cache is outside the folder you load. If a `__pycache__` folder ever shows up inside `extension`, delete it, then click Load unpacked again.

## Try the demo page

The demo is a local chat box. You do not need a ChatGPT, Gemini, or Claude account.

From the repo root:

```bat
python -m adapters.browser_extension
```

Leave that window open. It listens on `127.0.0.1:8787` only. Then open:

http://127.0.0.1:8787/demo/

The box starts with a made-up sentence: Jane Doe, jane@example.com, 315-555-0100, and 12 Main St. Press Send.

- **What would be sent** shows the placeholders. That is the text that would leave the machine.
- **Reply as the model would write it** shows a fake reply that still contains the placeholders.
- **What you see** shows the original words, filled back in on this page only.

The popup mode should say Core, the session count should go up, and a receipt line should list types such as `PERSON` and `EMAIL_ADDRESS` with counts. The receipt does not list the raw words.

Stop the bridge (Ctrl+C) and press Send again. The badge should switch to fallback regex. The same sample sentence still redacts. Receipt lines are written only while the bridge is running, because the hash-chained log lives with the core. Session logs go under `outputs/browser_extension/`.

You can also open `adapters\browser_extension\extension\demo\test_page.html` as a file. In `chrome://extensions`, open RoboVeil details and turn on Allow access to file URLs. The bridge URL above is the path the tests use.

## How the two modes differ

| | Core | Fallback regex |
| --- | --- | --- |
| When | `python -m adapters.browser_extension` is running | The bridge is down or not reachable |
| Detection | `PIIEngine` in `roboveil/pii.py` (regex, spoken forms, contextual rules, and spaCy when that model is installed) | A short detector in `redact.js` for names after a cue, emails, phones, street addresses, SSNs, Luhn card numbers, and long ID numbers |
| Receipt | Counts and entity types appended to the hash-chained log | Session count in the popup only |

Check a log the same way as the rest of RoboVeil:

```bat
python verify_log.py outputs\browser_extension\<session>\roboveil_log.jsonl
```

## Limits

- Live voice is not covered. If the site sends microphone audio, this extension does not clean that audio.
- Images and files chosen with the site's own picker are not covered. The hook only rewrites text it can read in the request body.
- The three sites change their pages often. The extension rewrites JSON and form bodies it can parse, and it also watches `fetch`, `XMLHttpRequest`, and text WebSocket frames on those hosts. If it cannot read a body, the badge says the request was not rewritten. It does not claim the send was redacted.
- A page script can remove the hook. This extension is a local safeguard, not a control over the website's own code.
- On-screen unmasking edits visible text. The next outgoing request is redacted again when the extension can read the body.
- Placeholder offsets from the core assume normal letters and digits. Emoji in the same prompt can make a core span line up wrong. If that check fails, the extension uses the fallback regex for that prompt.
- The fallback regex is smaller than the core. Names without a cue such as "my name is" are easy to miss in fallback mode. The core path is the one to use when the receipt matters.
- The bridge refuses to bind to anything except loopback. Do not put it on a LAN address.
- `raw_media_bytes_sent` on other RoboVeil paths is a separate check. This adapter does not forward the prompt itself. The chat site still receives the redacted text.

## Tests

From the repo root, with the project dependencies installed (`pip install -r requirements.txt`):

```bat
python -m pytest
```

That includes the bridge tests and the JavaScript tests (`node --test adapters/browser_extension/redact.test.js`). Node.js 18 or newer is required for the JavaScript tests. They skip if `node` is missing.

The browser test loads the unpacked extension on the demo page. It needs Playwright and a Chromium build:

```bat
python -m pip install playwright
python -m playwright install chromium
python -m pytest tests/test_browser_extension_demo.py
```

## Files

Chrome loads `extension/` only:

- `extension/manifest.json`: Manifest V3. ChatGPT, Gemini, Claude, and the local demo.
- `extension/background.js`: service worker. Calls the bridge, or the fallback, and stores the map in session memory.
- `extension/redact.js`: placeholder tokens, fallback detection, unmasking, and request-body rewrite.
- `extension/content.js`: demo page behavior, the on-page badge, and visible unmasking.
- `extension/page_hook.js`: page-world hook for `fetch`, XHR, and WebSocket text frames.
- `extension/popup.html`: on/off, mode, session count, receipt lines.
- `extension/demo/test_page.html`: local chat box used to see a redacted send next to the unmasked screen.

Python stays in this folder, next to `extension/`:

- `bridge.py`: loopback HTTP server. `GET /health`, `POST /api/redact`, `POST /api/event`, `GET /api/receipt`, `GET /demo/`. It serves the demo page from `extension/demo/`.
- `__main__.py`: `python -m adapters.browser_extension`.
