const { contextBridge, ipcRenderer } = require('electron');

const call = channel => arg => ipcRenderer.invoke(channel, arg);
const send = channel => arg => ipcRenderer.send(channel, arg);
const on = channel => fn => ipcRenderer.on(channel, (_e, value) => fn(value));

contextBridge.exposeInMainWorld('api', {
  init: call('init'),
  saveSettings: call('save-settings'),
  prepare: call('prepare'),
  begin: call('begin'),
  chunk: call('chunk'),
  finish: call('finish'),
  openFolder: call('open-folder'),
  openLast: call('open-last'),
  backdrop: call('backdrop'),
  mouse: send('mouse'),
  log: send('log'),
  minimize: send('minimize'),
  reveal: send('reveal'),
  anchor: send('anchor'),
  onGeometry: on('geometry'),
  onShown: on('shown'),
  onBlurred: on('blurred'),
  onFocused: on('focused'),
});
