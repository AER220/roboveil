"""Chrome extension adapter: local bridge plus the unpacked extension.

Load adapters/browser_extension/extension in Chrome. This package folder
holds the Python bridge. Chrome rejects file names that start with "_".

Run the bridge with:  python -m adapters.browser_extension

The bridge calls Layer 1 (PIIEngine, ChainLog, receipt). It binds to
127.0.0.1 only. The placeholder-to-value map stays in the browser.
"""
