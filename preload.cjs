// The only door between the menus and the computer: the version number, and the update row in the start menu.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('updates', {
  version: ipcRenderer.sendSync('version'), check: () => ipcRenderer.invoke('update:check'), download: () => ipcRenderer.invoke('update:download'), install: () => ipcRenderer.invoke('update:install'),
  onPart: f => ipcRenderer.on('update:part', (e, p) => f(p)),
});
