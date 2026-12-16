# Install RoboVeil in the browser

RoboVeil helps meet privacy and IRB requirements. It does not make a site or a study compliant. The extension runs on this computer. Names, emails, phone numbers, and keys stay in an encrypted identity book in the browser. That book is written before a send is released. It survives a reload, a window switch, and a browser restart. It is not uploaded.

Download the latest package from [https://github.com/AER220/roboveil/releases/latest](https://github.com/AER220/roboveil/releases/latest).

- [roboveil-chromium.zip](https://github.com/AER220/roboveil/releases/latest/download/roboveil-chromium.zip) for Chrome, Edge, Brave, and Comet
- [roboveil-firefox.xpi](https://github.com/AER220/roboveil/releases/latest/download/roboveil-firefox.xpi) for Firefox

Those links work after a version tag is published. Until that tag exists, load the `adapters/browser_extension/extension` folder from a git checkout instead. Do not select the whole repository. Chrome rejects a folder whose name starts with an underscore.

## Chrome, Edge, Brave, or Comet

1. Download `roboveil-chromium.zip`.
2. Unzip it. Open the folder that contains `manifest.json`.
3. Open the extensions page: `chrome://extensions`, `edge://extensions`, or `brave://extensions`.
4. Turn on Developer mode.
5. Click Load unpacked and choose that folder.
6. Pin RoboVeil from the puzzle-piece menu so the shield stays on the toolbar.

## Firefox

1. Download `roboveil-firefox.xpi`.
2. Open `about:debugging#/runtime/this-firefox`.
3. Click Load Temporary Add-on and choose the `.xpi` file.

A temporary add-on is removed when Firefox closes. The same `.xpi` path is what you use until an add-ons store listing exists.

## Try it with a fake sentence

1. Open [https://chatgpt.com](https://chatgpt.com/). A signed-in account is optional.
2. Leave Protect what I send on. Leave Show real values in chat on.
3. Send: `My name is Jane Doe, email jane@example.com, call 315-555-0100, I live at 12 Main St.`
4. Open the RoboVeil panel. What the AI sees uses tags such as `[Person_1: me]`. The real values are listed as staying on this computer. The pill count matches the identity book.
5. The reply shows Jane Doe while Show real values in chat is on. Turn that off and the same spots become chips. Click a chip to reveal that one value.
6. Switch to another window, or reload the page. The pill count and the book stay. The same name keeps the same tag.

Use fake data like the sentence above when you are trying the extension. Do not type a real Social Security number, password, or live API key to test it.

## Update

1. Download the newest `roboveil-chromium.zip` or `roboveil-firefox.xpi` from [https://github.com/AER220/roboveil/releases/latest](https://github.com/AER220/roboveil/releases/latest).
2. Unzip the Chromium package into a new folder, or replace the old folder.
3. On `chrome://extensions`, `edge://extensions`, or `brave://extensions`, click Reload on the RoboVeil card. If you moved the folder, click Remove, then Load unpacked on the new folder.
4. On Firefox, open `about:debugging#/runtime/this-firefox` and load the new `.xpi` again. A temporary add-on does not update by itself.

Your identity book stays in the browser profile when you reload the extension. Removing the extension from the browser can delete its local storage, including the book.
