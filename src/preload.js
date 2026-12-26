'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('browserDemo', {
  command: (action, value) => ipcRenderer.invoke('demo:command', action, value),
  onState: callback => {
    const listener = (_event, state) => callback(state);
    ipcRenderer.on('demo:state', listener);
    return () => ipcRenderer.removeListener('demo:state', listener);
  }
});
