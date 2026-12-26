'use strict';
const { app, BrowserWindow, WebContentsView, ipcMain, session } = require('electron');
const path = require('node:path');
const { HOME_URL, isWebUrl, resolveAddress } = require('./nav');
const { TabRegistry } = require('./tabs');
const TOOLBAR_HEIGHT = 150;
const registry = new TabRegistry();
const views = new Map();
let win = null;
let attached = null;
let status = 'Ready. Enter a website or search.';
const snapshot = () => {
  const wc = views.get(registry.activeId)?.webContents;
  return { ...registry.snapshot(), status,
    canBack: Boolean(wc?.navigationHistory?.canGoBack()),
    canForward: Boolean(wc?.navigationHistory?.canGoForward()) };
};
function publish() {
  if (win && !win.isDestroyed() && !win.webContents.isDestroyed()) win.webContents.send('demo:state', snapshot());
}
function layout() {
  if (!win || win.isDestroyed() || !attached) return;
  const [width, height] = win.getContentSize();
  attached.setBounds({ x: 0, y: TOOLBAR_HEIGHT, width, height: Math.max(1, height - TOOLBAR_HEIGHT) });
}
function showActive() {
  if (!win || win.isDestroyed()) return;
  if (attached) win.contentView.removeChildView(attached);
  attached = views.get(registry.activeId) || null;
  if (attached) win.contentView.addChildView(attached);
  layout();
  publish();
}
function navigate(tab, input) {
  const wc = views.get(tab.id)?.webContents;
  if (!wc || wc.isDestroyed()) return;
  let url;
  try { url = resolveAddress(input); }
  catch (err) { status = err.message; publish(); return; }
  tab.url = url;
  status = 'Loading…';
  publish();
  const loading = url === HOME_URL
    ? wc.loadFile(path.join(__dirname, 'ui', 'home.html'))
    : wc.loadURL(url);
  loading.catch(() => {
    if (registry.activeId === tab.id) { status = 'Page could not be loaded. Check the address and your network.'; publish(); }
  });
}
function allowedNavigation(event, details) {
  const url = typeof details === 'string' ? details : details?.url;
  if (!isWebUrl(url)) event.preventDefault();
}
function newTab(privateMode = false) {
  const tab = registry.add(privateMode);
  if (!tab) { status = 'Tab limit reached (12).'; publish(); return; }
  // All demo sessions are isolated, in-memory partitions; no production accounts.
  const ses = session.fromPartition('portfolio-demo-' + tab.id, { cache: false });
  ses.setPermissionRequestHandler((_wc, _permission, callback) => callback(false));
  ses.setPermissionCheckHandler(() => false);
  ses.on('will-download', event => event.preventDefault());
  const view = new WebContentsView({ webPreferences: {
    session: ses, sandbox: true, contextIsolation: true, nodeIntegration: false,
    webSecurity: true, allowRunningInsecureContent: false
  }});
  views.set(tab.id, view);
  const wc = view.webContents;
  wc.setWindowOpenHandler(() => ({ action: 'deny' }));
  wc.on('will-navigate', allowedNavigation);
  wc.on('will-redirect', allowedNavigation);
  wc.on('page-title-updated', (_event, title) => {
    tab.title = String(title || 'New tab').slice(0, 120);
    publish();
  });
  const update = (_event, url) => {
    if (isWebUrl(url)) tab.url = url;
    else tab.url = HOME_URL;
    publish();
  };
  wc.on('did-navigate', update);
  wc.on('did-navigate-in-page', update);
  wc.on('did-stop-loading', () => { if (registry.activeId === tab.id) { status = 'Ready.'; publish(); } });
  showActive();
  navigate(tab, HOME_URL);
}
function closeTab(id) {
  const view = views.get(id);
  if (!view || !registry.close(id)) return;
  if (attached === view) { win.contentView.removeChildView(view); attached = null; }
  views.delete(id);
  view.webContents.close();
  if (!registry.active) newTab();
  else showActive();
}
function command(event, action, value) {
  if (!win || event.sender !== win.webContents || event.senderFrame !== win.webContents.mainFrame) throw new Error('Untrusted sender');
  if (typeof action !== 'string') return;
  const active = registry.active;
  const wc = views.get(registry.activeId)?.webContents;
  switch (action) {
    case 'new': newTab(false); break;
    case 'private': newTab(true); break;
    case 'select': if (Number.isSafeInteger(value) && registry.select(value)) showActive(); break;
    case 'close': if (Number.isSafeInteger(value)) closeTab(value); break;
    case 'navigate': if (active && typeof value === 'string') navigate(active, value); break;
    case 'home': if (active) navigate(active, HOME_URL); break;
    case 'back': if (wc?.navigationHistory?.canGoBack()) wc.navigationHistory.goBack(); break;
    case 'forward': if (wc?.navigationHistory?.canGoForward()) wc.navigationHistory.goForward(); break;
    case 'reload': if (wc) wc.reload(); break;
    default: break;
  }
  return snapshot();
}
app.whenReady().then(() => {
  ipcMain.handle('demo:command', command);
  win = new BrowserWindow({
    width: 1120, height: 800, minWidth: 720, minHeight: 420,
    title: 'ARKTECH Desktop Browser Demo',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), sandbox: true, contextIsolation: true, nodeIntegration: false, webSecurity: true }
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => event.preventDefault());
  win.loadFile(path.join(__dirname, 'ui', 'toolbar.html'));
  win.webContents.once('did-finish-load', () => { newTab(); });
  win.on('resize', layout);
  win.on('closed', () => {
    for (const view of views.values()) if (!view.webContents.isDestroyed()) view.webContents.close();
    views.clear(); attached = null; win = null;
  });
});
app.on('window-all-closed', () => app.quit());
