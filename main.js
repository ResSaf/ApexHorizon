import { app, BrowserWindow, Menu, ipcMain, net, shell } from 'electron';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { appendFileSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { HOME, updater } from './update.js';
const mac = process.platform === 'darwin';
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
if (!mac) app.commandLine.appendSwitch('force_high_performance_gpu'); // a laptop with two graphics chips must use the fast one
const API = 'https://apex-horizon.proximiti.workers.dev/api/progress'; // progress on all devices
const debug = process.argv.includes('--recorder');
const logs = mac ? join(app.getPath('home'), 'Library/Logs/Apex Horizon') : join(app.getPath('userData'), 'recordings');
app.whenReady().then(() => {
  Menu.setApplicationMenu(!mac ? null : Menu.buildFromTemplate([{ role: 'appMenu' }, { label: 'View', submenu: [{ role: 'togglefullscreen' }] }]));
  const w = new BrowserWindow({ fullscreen: true, backgroundColor: '#0b0d12', title: 'Apex Horizon', webPreferences: { backgroundThrottling: false, preload: fileURLToPath(new URL('preload.cjs', import.meta.url)) } });
  w.webContents.setWindowOpenHandler(({ url }) => { if (url.startsWith('https://github.com/ResSaf/')) shell.openExternal(url); return { action: 'deny' }; });
  updates(w);
  if (!mac) w.webContents.on('before-input-event', (e, k) => { // no menu bar on Windows, so its full screen keys live here
    if (k.type === 'keyDown' && !k.isAutoRepeat && (k.key === 'F11' || k.alt && k.key === 'Enter')) { e.preventDefault(); w.setFullScreen(!w.isFullScreen()); }
  });
  if (debug) { // the recorder's lines and pictures: ~/Library/Logs/Apex Horizon/<start time>/
    const dir = join(logs, new Date().toISOString().slice(0, 19).replace(/:/g, '-')), file = join(dir, 'log.jsonl'); mkdirSync(dir, { recursive: true });
    const flag = join(logs, 'record'); rmSync(flag, { force: true }); let was = false; // filming follows this file: there = on, gone = paused
    setInterval(() => { const want = existsSync(flag); if (want !== was) { was = want; w.webContents.executeJavaScript(`window.__record?.(${want})`).catch(() => {}); } }, 500);
    w.webContents.session.on('will-download', (e, item) => { if (item.getFilename().startsWith('film-')) item.setSavePath(join(dir, item.getFilename())); });
    w.webContents.on('console-message', e => {
      if (!e.message.startsWith('DBG ')) { if (e.level === 'error') appendFileSync(file, JSON.stringify({ kind: 'ERROR', text: e.message }) + '\n'); return; }
      const line = e.message.slice(4); appendFileSync(file, line + '\n'); const shot = JSON.parse(line).shot; if (shot) w.webContents.capturePage().then(i => writeFileSync(join(dir, shot + '.jpg'), i.resize({ width: 1440 }).toJPEG(80))).catch(() => {});
    });
  }
  w.loadFile(fileURLToPath(new URL('index.html', import.meta.url)), debug ? { query: { debug: '1' } } : {});
});
// A new version: Windows fetches the installer and lets it replace the game and start it again; a Mac is shown the download page, since only a signed app may replace itself.
function updates(w) {
  const news = updater({ version: app.getVersion(), dir: join(app.getPath('temp'), 'apex-horizon-update'), fetch: (...a) => net.fetch(...a) }), self = process.platform === 'win32'; let file = null;
  ipcMain.on('version', e => { e.returnValue = app.getVersion(); });
  ipcMain.handle('update:check', async () => { const q = app.isPackaged ? await news.check() : null; return q && { ...q, self }; });
  ipcMain.handle('update:download', async () => { if (!self) { await shell.openExternal(HOME + '/latest'); return false; } file = await news.download(p => { if (!w.isDestroyed()) w.webContents.send('update:part', p); }).catch(() => null); return !!file; });
  ipcMain.handle('update:install', () => { if (!file) return false; const run = spawn(file, [], { detached: true, stdio: 'ignore' }); return new Promise(ok => { run.on('error', () => ok(false)); run.on('spawn', () => { run.unref(); ok(true); app.quit(); }); }); });
  ipcMain.handle('progress', async (e, m) => { try { const r = await net.fetch(API, { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) }); return { ...await r.json().catch(() => ({})), status: r.status }; } catch { return { status: 0 }; } }); // only this address, and only when the player has asked for a code
  setTimeout(() => { if (!news.busy && !file) news.clear(); }, 60e3); // the installer that brought this version
}
app.on('window-all-closed', () => app.quit());
