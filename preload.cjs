// The only door between the menus and the computer: the version number, the update row in the start menu, and progress on all devices.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('updates', {
  version: ipcRenderer.sendSync('version'), check: () => ipcRenderer.invoke('update:check'), download: () => ipcRenderer.invoke('update:download'), install: () => ipcRenderer.invoke('update:install'),
  onPart: f => ipcRenderer.on('update:part', (e, p) => f(p)),
});
contextBridge.exposeInMainWorld('progress', { call: m => ipcRenderer.invoke('progress', m) }); // progress on all devices
