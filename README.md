# ARKTECH Desktop Browser — portfolio edition

An independent desktop engineering sample based on ARKTECH SOLUTIONS' own browser project. It demonstrates URL validation, tab lifecycle, a small Electron IPC bridge and separate in-memory browsing sessions.

## Features

- Address/search resolution (HTTPS-first for ordinary hostnames).
- Tabs, a separate private-labelled tab mode, back/forward, reload and home navigation.
- Node.js unit tests for URL handling and tab state.
- Electron sandboxing, context isolation and disabled Node integration in remote content.
- Download, popup and special-permission requests denied by design.

All tabs are ephemeral, including normal tabs. The private label is a UI demonstration, **not a guarantee of anonymity**. Website requests are visible to the site and network. This is an educational preview, not a security-hardened general-purpose browser.

## Architecture

```text
Local toolbar (renderer) -> narrow preload bridge -> main-process controller
                                                    |-- TabRegistry
                                                    |-- address validator
                                                    |-- isolated WebContentsView per tab
```

## Run locally (Windows, macOS or Linux)

Use Node.js 24 and npm. The exact Electron dependency is recorded in package.json.

```bash
npm run check
npm test
npm ci
npm start
```

The first two commands need no external dependencies. Installing Electron requires network access. Windows runtime smoke-tested with Node.js 24.24.0, npm 11.21.3 and Electron 45.4.1. Manual verification covered the homepage, external navigation, multiple tabs, tab switching, tab closing and private-labelled tabs. No installer or signed release is included.

## Review scope

The URL resolver and its original tests are extracted from the private ARKTECH desktop-browser source at the audited baseline. The standalone shell, tab registry and added tests are portfolio-specific. Production endpoints, account authentication, cloud synchronization, commercial service integrations, credentials, release signing and prior repository history are excluded.

No license grant is implied. Confirm ownership, dependency licenses and publication rights before releasing this sample. No commercial application code beyond the selected navigation module is included.

Selected source baseline: 8f1abb02896ebd149654308c08400d0f7d62c52a.
