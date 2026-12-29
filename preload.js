const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('kcs', {
  get: () => ipcRenderer.invoke('state:get'),
  set: s => ipcRenderer.send('state:set', s),
  win: a => ipcRenderer.send('win', a),
  onWin: f => ipcRenderer.on('win:state', (e, m) => f(m)),
  open: u => ipcRenderer.send('open', u),
  copy: t => ipcRenderer.send('copy', t),
  exportCfg: () => ipcRenderer.invoke('cfg:export'),
  importCfg: () => ipcRenderer.invoke('cfg:import'),
  updGet: () => ipcRenderer.invoke('update:get'),
  srcGet: () => ipcRenderer.invoke('sources:get'),
  updCheck: () => ipcRenderer.send('update:check'),
  updInstall: () => ipcRenderer.send('update:install'),
  onUpd: f => ipcRenderer.on('update:state', (e, u) => f(u)),
  soundPick: t => ipcRenderer.invoke('sound:pick', t),
  soundReset: t => ipcRenderer.invoke('sound:reset', t),
  twGet: () => ipcRenderer.invoke('twitch:get'),
  twAuth: id => ipcRenderer.invoke('twitch:auth', id),
  twClear: () => ipcRenderer.send('twitch:clear'),
  onTwToken: f => ipcRenderer.on('twitch:token', (e, t) => f(t))
});
