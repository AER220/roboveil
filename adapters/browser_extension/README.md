# RoboVeil browser extension

Works on ChatGPT, Gemini, and Claude, and on the AI prompt boxes in Gmail (Gemini side panel and Help me write) and Outlook on the web (Copilot). Built-in mode needs no Python and no terminal. A shield sits on each supported prompt box while protection is on. The pill shows what the model would see and what stayed on this computer.

Gmail and Outlook already have the mailbox on their servers. RoboVeil protects what you type into the AI prompt. It does not remove mail that is already stored there. Selectors for those prompt boxes are best-effort. The sites change them, and this release was not checked against a signed-in mailbox. If the shield is missing, or a send is blocked, the prompt was not confirmed as redacted.

RoboVeil helps meet privacy and IRB requirements. It does not make a site or a study compliant. A receipt is a note of what the optional local bridge logged, not an IRB approval.

## Download

This package is extension version 1.2.0. Chrome shows that on `chrome://extensions` and in the popup. The packed files are also named `roboveil-1.2.0-chromium.zip` and `roboveil-1.2.0-firefox.xpi`. Latest release (after a version tag such as `v1.2.0` is published):

- [roboveil-chromium.zip](https://github.com/AER220/roboveil/releases/latest/download/roboveil-chromium.zip) for Chrome, Edge, Brave, and Comet
- [roboveil-firefox.xpi](https://github.com/AER220/roboveil/releases/latest/download/roboveil-firefox.xpi) for Firefox

`python adapters/browser_extension/pack.py` builds the same two files under `release/`. Pushing a `v*` tag runs `.github/workflows/release-extension.yml`, which builds them and attaches them to the GitHub Release.

One-click install needs a Chrome Web Store or Firefox Add-ons listing. The text for that listing is in `store/LISTING.md`. Safari is not built here. It needs Xcode on a Mac (`safari-web-extension-converter`) and is planned.

### Chromium (Chrome, Edge, Brave, Comet)

1. Download `roboveil-chromium.zip` and unzip it.
2. Open the extensions page: `chrome://extensions`, `edge://extensions`, or `brave://extensions`.
3. Turn on Developer mode.
4. Click Load unpacked and select the unzipped folder, the one that contains `manifest.json`.

From a git checkout, that folder is `adapters/browser_extension/extension`. Do not select the parent folder. Chrome rejects any file or folder whose name starts with `_`, including `__init__.py` and `__pycache__`. Those stay next to the extension, not inside it.

### Firefox

1. Download `roboveil-firefox.xpi`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click Load Temporary Add-on and choose the `.xpi` file.

A temporary add-on is removed when Firefox closes. A store listing is what makes it stay installed.

Redaction runs when you send, not while you type. The default is Smart tags, such as `[Person_1: cousin]`. The hint is built on this computer from words already in the message. It does not include the real name, the street, a card number, or a work email domain. Hints can be off. Stand-ins are optional consistent fakes. A stand-in can change an answer that depends on age or location a little, because the model sees the fake. Detection catches common formats, not every one. The optional local app is stronger. If a chip is red, treat it as a real key and rotate it.

The identity book keeps one number for each real detail, for every chat and every site, on this computer only. It is encrypted at rest and is not uploaded. Copy real details puts the real text on this computer's clipboard and nowhere else.

The pill is about 160px and sits at the top so it does not cover Send. Click it for a panel about 320px wide. Drag the header to move it. Dock parks it as a tab on the right edge. Ctrl+Shift+Y (Command+Shift+Y on Mac) shows or hides the panel. Custom words, plus company, client, and project names, are saved only in this browser. They match whole words.

Swap on screen puts the real value back in the chat, including streamed replies, as long as the placeholder is one this browser stored. Forms such as `[NAME_1]`, `NAME_1`, `[name_1]`, and `**[NAME_1]**` are recognized. Swap off leaves a colored chip. Click a chip to flip that one value. Flip all is in the panel. Those values stay in this browser session and are not sent anywhere by the chip. The text box you type in is not rewritten by the swap. Only the send path redacts what leaves.

## What you should see

On a chat page, with the extension on:

1. You type a prompt that contains a name, email, phone number, street address, or an ID or card-like number.
2. The request that leaves the browser has placeholders such as `[NAME_1]` and `[EMAIL_1]`.
3. The pill turns green after a send that was verified. The panel says Built-in or Local app.
4. If the reply contains a placeholder, the page shows the original value. That swap happens in this browser. The model still has the placeholder.
5. The popup shows the on/off switch, the mode, how many items were redacted this session, and the latest receipt lines (entity types and counts).

The identity book is encrypted in `chrome.storage.local` on this computer. It is written before a send is released, and it stays across a reload, a window switch, and a browser restart. The receipt stores counts and entity types only, never the raw values. The book is not sent to the chat site.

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
