const { app, BrowserWindow, ipcMain, shell, clipboard, dialog, safeStorage, globalShortcut } = require('electron');
/* les lecteurs (POV, vidéos) démarrent seuls, même avec le son, comme dans Streamlabs */
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
const crypto = require('crypto');
const http = require('http');
const fs = require('fs');
const path = require('path');
let autoUpdater = null;
try { autoUpdater = require('electron-updater').autoUpdater; } catch (e) {}
const APP_NAME = 'KAELYX CAST STUDIO';
const ICON = path.join(__dirname, 'build', 'icon.png');
let quitting = false;
let booting = true; // pendant la fenêtre de mise à jour : ne pas quitter quand elle se ferme

let win = null;
let relay = null; // relais des POV (src/povrelay.js), créé au démarrage
let state = null;
let port = 3100; // 3000 reste libre pour le Streampack Kaelyx
const clients = new Set();
const srcs = new Map(); // sources ouvertes dans Streamlabs / OBS (hors aperçus de l'appli)
const dataFile = () => path.join(app.getPath('userData'), 'cast-studio.json');

function loadState() {
  try { state = JSON.parse(fs.readFileSync(dataFile(), 'utf8')); } catch (e) { state = null; }
}
let saveT = null;
function saveState() {
  clearTimeout(saveT);
  saveT = setTimeout(() => { try { fs.writeFileSync(dataFile(), JSON.stringify(state)); } catch (e) {} }, 400);
}
function broadcast() {
  const msg = 'data: ' + JSON.stringify(state || {}) + '\n\n';
  for (const res of clients) { try { res.write(msg); } catch (e) { clients.delete(res); } }
}

/* ---------- serveur local des overlays ---------- */
const OV = path.join(__dirname, 'overlay');
const SOUND_TYPES = ['follow', 'sub', 'gift', 'bits', 'raid', 'don'];
const SOUND_EXT = ['.mp3', '.wav', '.ogg'];
const soundDir = () => path.join(app.getPath('userData'), 'sons');
function customSound(t) { for (const e of SOUND_EXT) { const f = path.join(soundDir(), t + e); if (fs.existsSync(f)) return f; } return null; }
const TYPES = { '.webm': 'video/webm', '.mp3': 'audio/mpeg', '.wav': 'audio/wav', '.ogg': 'audio/ogg', '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png' };
const ROUTES = ['twitch-auth', 'pov', 'alertes', 'stinger', 'sponsors', 'objectif', 'tout', 'scenes', 'scoreboard', 'lower-third', 'ticker', 'casters', 'casters-pip', 'cam', 'replay', 'classement', 'starting', 'pause', 'victoire', 'fin', 'technique', 'chatting'];

function serve(req, res) {
  const url = new URL(req.url, 'http://localhost');
  const p = url.pathname.replace(/\/+$/, '') || '/';
  if (p === '/events') {
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache', Connection: 'keep-alive', 'Access-Control-Allow-Origin': '*' });
    res.write('retry: 1000\n');
    res.write('data: ' + JSON.stringify(state || {}) + '\n\n');
    clients.add(res);
    const r = String(url.searchParams.get('r') || '').slice(0, 40);
    if (r && !url.searchParams.has('ap')) srcs.set(res, r);
    const ka = setInterval(() => { try { res.write(': ka\n\n'); } catch (e) {} }, 15000);
    req.on('close', () => { clearInterval(ka); clients.delete(res); srcs.delete(res); });
    return;
  }
  if (p === '/api/twitch/token' && req.method === 'POST') {
    let body = '';
    req.on('data', c => { body += c; if (body.length > 1e5) req.destroy(); });
    req.on('end', () => {
      let b = {}; try { b = JSON.parse(body); } catch (e) {}
      const ok = twAuth && b.state === twAuth.value && Date.now() < twAuth.until && typeof b.token === 'string' && b.token.length < 200;
      if (ok) { twAuth = null; writeToken(b.token); if (win && !win.isDestroyed()) win.webContents.send('twitch:token', b.token); }
      res.writeHead(ok ? 200 : 403, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify(ok ? { ok: true } : { error: 'Lien expiré : relance la connexion depuis KAELYX CAST STUDIO.' }));
    });
    return;
  }
  if (p.startsWith('/relay/')) return serveRelay(req, res, p);
  const rv = p.match(/^\/rpfile\/([^/]+)$/);
  if (rv) return serveReplay(req, res, decodeURIComponent(rv[1]));
  if (p === '/state') { res.writeHead(200, { 'Content-Type': 'application/json' }); return res.end(JSON.stringify(state || {})); }
  let file = null;
  const sm = p.match(/^\/sons\/([a-z]+)(\.mp3)?$/);
  if (sm && SOUND_TYPES.includes(sm[1])) file = customSound(sm[1]) || path.join(OV, 'sons', sm[1] + '.mp3');
  else if (p === '/twitch-auth') file = path.join(OV, 'twitch-auth.html');
  else if (p === '/' || ROUTES.includes(p.slice(1)) || /^\/p\/[\w-]+$/.test(p)) file = path.join(OV, 'overlay.html');
  else {
    const f = path.normalize(path.join(OV, p));
    if (f.startsWith(OV) && fs.existsSync(f) && fs.statSync(f).isFile()) file = f;
  }
  if (!file) { res.writeHead(404); return res.end('Introuvable'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
  fs.createReadStream(file).pipe(res);
}

function startServer(p, tries = 0) {
  return new Promise(resolve => {
    const srv = http.createServer(serve);
    srv.once('error', () => { if (tries < 10) resolve(startServer(p + 1, tries + 1)); else resolve(null); });
    srv.listen(p, '0.0.0.0', () => { port = p; resolve(srv); });
  });
}

/* ---------- relais des POV : les sources POV demandent l'image de l'appli (WebRTC local, ce PC seulement) ---------- */
function serveRelay(req, res, p) {
  const ip = String(req.socket.remoteAddress || '');
  const json = (code, o) => { res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(o)); };
  if (!/^(::1|127\.|::ffff:127\.)/.test(ip)) return json(403, { error: 'ce PC seulement' });
  if (!relay) return json(503, { error: 'relais indisponible' });
  if (req.method !== 'POST') return json(405, {});
  let body = '';
  req.on('data', c => { body += c; if (body.length > 2e5) req.destroy(); });
  req.on('end', async () => {
    let b = {}; try { b = JSON.parse(body); } catch (e) {}
    const id = String(b.id || ''), cid = String(b.cid || '');
    if (p === '/relay/ping') return json(200, relay.ping((Array.isArray(b.ids) ? b.ids : []).map(String).filter(x => /^[\w-]{1,40}$/.test(x)).slice(0, 12)));
    if (!/^[\w-]{1,40}$/.test(cid)) return json(400, { error: 'source' });
    if (p === '/relay/close') { relay.close(cid); return json(200, { ok: true }); }
    if (p === '/relay/offer') {
      if (!/^[\w-]{1,40}$/.test(id) || typeof b.sdp !== 'string') return json(400, { error: 'offre' });
      try { return json(200, { sdp: await relay.offer(id, cid, b.sdp) }); }
      catch (e) { return json(e.code || 500, { error: e.message }); }
    }
    json(404, {});
  });
}

/* ---------- fenêtre ---------- */
function createWindow() {
  win = new BrowserWindow({
    width: 1600, height: 960, minWidth: 1100, minHeight: 680,
    frame: false, backgroundColor: '#1b1b1f', title: 'KAELYX CAST STUDIO',
    icon: ICON,
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, nodeIntegration: false }
  });
  win.loadFile(path.join(__dirname, 'src', 'index.html'));
  win.on('maximize', () => win.webContents.send('win:state', true));
  win.on('unmaximize', () => win.webContents.send('win:state', false));
  // les fenêtres cachées des POV ne gardent pas l'appli ouverte : fermer la fenêtre principale quitte tout
  win.on('closed', () => { win = null; try { relay && relay.destroy(); } catch (e) {} if (!booting) app.quit(); });
}

/* ---------- Twitch : jeton chiffré par Windows (DPAPI) ---------- */
/* ---------- Replay Streamlabs : fichiers du tampon de relecture ---------- */
const RP_EXT = { '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.mkv': 'video/x-matroska', '.webm': 'video/webm' };
const rpDir = () => { const d = state && state.rp && state.rp.dir; return typeof d === 'string' && d && fs.existsSync(d) ? d : ''; };
function serveReplay(req, res, name) {
  const dir = rpDir(), base = path.basename(name), ext = path.extname(base).toLowerCase();
  const f = dir && path.join(dir, base);
  if (!f || base !== name || !RP_EXT[ext] || !fs.existsSync(f)) { res.writeHead(404); return res.end('Introuvable'); }
  const size = fs.statSync(f).size, m = /bytes=(\d*)-(\d*)/.exec(req.headers.range || '');
  if (m) {
    const start = m[1] ? +m[1] : Math.max(0, size - (+m[2] || 0)), end = m[1] && m[2] ? Math.min(+m[2], size - 1) : size - 1;
    if (start >= size || start > end) { res.writeHead(416, { 'Content-Range': 'bytes */' + size }); return res.end(); }
    res.writeHead(206, { 'Content-Type': RP_EXT[ext], 'Content-Range': `bytes ${start}-${end}/${size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - start + 1, 'Cache-Control': 'no-store' });
    return fs.createReadStream(f, { start, end }).pipe(res);
  }
  res.writeHead(200, { 'Content-Type': RP_EXT[ext], 'Content-Length': size, 'Accept-Ranges': 'bytes', 'Cache-Control': 'no-store' });
  fs.createReadStream(f).pipe(res);
}
// Le dernier fichier vidéo écrit dans le dossier après « since » (taille stable = fini d'écrire)
async function rpLatest(since) {
  const dir = rpDir(); if (!dir) return { err: 'dir' };
  const t0 = Date.now();
  while (Date.now() - t0 < 25000) {
    let best = null;
    try { for (const n of fs.readdirSync(dir)) { if (!RP_EXT[path.extname(n).toLowerCase()]) continue; const s = fs.statSync(path.join(dir, n)); if (s.isFile() && s.mtimeMs >= since - 3000 && (!best || s.mtimeMs > best.t)) best = { n, t: s.mtimeMs, size: s.size }; } } catch (e) { return { err: 'read' }; }
    if (best) { await new Promise(r => setTimeout(r, 800)); try { const s2 = fs.statSync(path.join(dir, best.n)).size; if (s2 === best.size && s2 > 0) return { name: best.n, size: s2 }; } catch (e) {} }
    else await new Promise(r => setTimeout(r, 700));
  }
  return { err: 'timeout' };
}
const SL_FILE = () => path.join(app.getPath('userData'), 'streamlabs-token.json');
function slRead() { try { const f = JSON.parse(fs.readFileSync(SL_FILE(), 'utf8')); return f.enc && safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(Buffer.from(f.enc, 'base64')) : (f.token || ''); } catch (e) { return ''; } }
function slWrite(t) { if (!t) { try { fs.unlinkSync(SL_FILE()); } catch (e) {} return; } const b = safeStorage.isEncryptionAvailable() ? { enc: safeStorage.encryptString(t).toString('base64') } : { token: t }; try { fs.writeFileSync(SL_FILE(), JSON.stringify(b), { mode: 0o600 }); } catch (e) {} }
const TOKEN_FILE = () => path.join(app.getPath('userData'), 'twitch-token.json');
let twAuth = null; // code à usage unique pour le retour de l'autorisation
function readToken() {
  try {
    const f = JSON.parse(fs.readFileSync(TOKEN_FILE(), 'utf8'));
    if (f.enc) return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(Buffer.from(f.enc, 'base64')) : '';
    return f.token || '';
  } catch (e) { return ''; }
}
function writeToken(t) {
  if (!t) { try { fs.unlinkSync(TOKEN_FILE()); } catch (e) {} return; }
  const body = safeStorage.isEncryptionAvailable() ? { enc: safeStorage.encryptString(t).toString('base64') } : { token: t };
  try { fs.writeFileSync(TOKEN_FILE(), JSON.stringify(body), { mode: 0o600 }); } catch (e) {}
}
ipcMain.handle('twitch:get', () => unlocked ? readToken() : '');
ipcMain.on('twitch:clear', () => writeToken(''));
ipcMain.handle('twitch:auth', (e, clientId) => { if (!unlocked) return false;
  if (!/^[a-z0-9]{10,40}$/i.test(String(clientId || ''))) return false;
  twAuth = { value: crypto.randomBytes(16).toString('hex'), until: Date.now() + 10 * 60000 };
  const u = new URL('https://id.twitch.tv/oauth2/authorize');
  u.search = new URLSearchParams({ client_id: clientId, redirect_uri: `http://localhost:${port}/twitch-auth`, response_type: 'token',
    scope: 'moderator:read:followers', state: twAuth.value, force_verify: 'true' });
  shell.openExternal(u.href);
  return true;
});
/* ---------- sons des alertes personnalisés ---------- */
ipcMain.handle('sound:pick', async (e, t) => { if (!unlocked) return false;
  if (!SOUND_TYPES.includes(t)) return false;
  const r = await dialog.showOpenDialog(win, { title: 'Choisir un son', filters: [{ name: 'Sons', extensions: ['mp3', 'wav', 'ogg'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths[0]) return false;
  const src = r.filePaths[0], ext = path.extname(src).toLowerCase();
  if (!SOUND_EXT.includes(ext)) return false;
  if (fs.statSync(src).size > 5 * 1024 * 1024) return 'big';
  fs.mkdirSync(soundDir(), { recursive: true });
  for (const x of SOUND_EXT) { try { fs.unlinkSync(path.join(soundDir(), t + x)); } catch (err) {} }
  fs.copyFileSync(src, path.join(soundDir(), t + ext));
  return path.basename(src);
});
ipcMain.handle('sound:reset', (e, t) => { if (!unlocked) return false;
  if (!SOUND_TYPES.includes(t)) return false;
  for (const x of SOUND_EXT) { try { fs.unlinkSync(path.join(soundDir(), t + x)); } catch (err) {} }
  return true;
});
/* ---------- Mot de passe au lancement ---------- */
const AUTH_FILE = () => path.join(app.getPath('userData'), 'auth.json');
let unlocked = false, fails = 0, waitUntil = 0;
// Mot de passe unique défini par MoyaLys (DEFINIR-MOT-DE-PASSE.bat) : il est livré avec l'appli et passe avant tout mot de passe local.
const readMaster = () => { try { const a = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'master-pass.json'), 'utf8')); return a && a.hash && a.salt ? a : null; } catch (e) { return null; } };
const readLocal = () => { try { const a = JSON.parse(fs.readFileSync(AUTH_FILE(), 'utf8')); return a && a.hash && a.salt ? a : null; } catch (e) { return null; } };
const readAuth = () => readMaster() || readLocal();
const hashPw = (pw, salt, a) => { const N = (a && a.N) || 16384, r = (a && a.r) || 8, p = (a && a.p) || 1; return crypto.scryptSync(String(pw), Buffer.from(salt, 'base64'), 32, { N, r, p, maxmem: 128 * N * r * 2 }).toString('base64'); };
const pwOk = pw => { const a = readAuth(); if (!a) return false; const x = Buffer.from(hashPw(pw, a.salt, a), 'base64'), y = Buffer.from(a.hash, 'base64'); return x.length === y.length && crypto.timingSafeEqual(x, y); };
const savePw = pw => { const salt = crypto.randomBytes(16).toString('base64'); fs.writeFileSync(AUTH_FILE(), JSON.stringify({ salt, hash: hashPw(pw, salt) })); };
const pwValid = pw => typeof pw === 'string' && pw.length >= 6 && pw.length <= 200;
ipcMain.handle('auth:status', () => ({ set: !!readAuth(), master: !!readMaster(), unlocked, wait: Math.max(0, waitUntil - Date.now()) }));
ipcMain.handle('auth:create', (e, pw) => { if (readAuth()) return { ok: false, err: 'exists' }; if (!pwValid(pw)) return { ok: false, err: 'short' }; savePw(pw); unlocked = true; return { ok: true }; });
ipcMain.handle('auth:unlock', (e, pw) => {
  const now = Date.now(); if (now < waitUntil) return { ok: false, wait: waitUntil - now };
  if (pwOk(pw)) { unlocked = true; fails = 0; return { ok: true }; }
  fails++; if (fails >= 3) waitUntil = now + Math.min(60000, 5000 * 2 ** (fails - 3));
  return { ok: false, wait: Math.max(0, waitUntil - now), fails };
});
ipcMain.handle('auth:change', (e, oldPw, newPw) => { if (readMaster()) return { ok: false, err: 'master' }; if (!unlocked || !pwOk(oldPw)) return { ok: false, err: 'old' }; if (!pwValid(newPw)) return { ok: false, err: 'short' }; savePw(newPw); return { ok: true }; });
ipcMain.handle('auth:verify', (e, pw) => { const now = Date.now(); if (now < waitUntil) return { ok: false, wait: waitUntil - now }; if (unlocked && pwOk(pw)) { fails = 0; return { ok: true }; } fails++; if (fails >= 3) waitUntil = now + Math.min(60000, 5000 * 2 ** (fails - 3)); return { ok: false, wait: Math.max(0, waitUntil - now) }; });
ipcMain.handle('state:get', () => unlocked ? ({ state, port, version: app.getVersion() }) : null);
ipcMain.handle('update:get', () => upd);
ipcMain.handle('sources:get', () => [...srcs.values()]);
/* Raccourcis globaux (marchent même quand Streamlabs ou le jeu est au premier plan) */
const HK_IDS = ['replay', 'replay-slow', 'replay-stop'];
const HK_RE = /^((Control|Alt|Shift|Super)\+){0,3}(F([1-9]|1[0-9]|2[0-4])|[A-Z]|[0-9]|num[0-9]|numadd|numsub|nummult|numdiv|numdec|Space|Tab|Insert|Delete|Home|End|PageUp|PageDown|Up|Down|Left|Right|Plus|Minus|Pause)$/;
ipcMain.handle('hotkeys:set', (e, on, map) => {
  globalShortcut.unregisterAll();
  if (!unlocked || !on) return { ok: true, list: [] };
  const fail = [], seen = new Set();
  for (const [id, acc] of Object.entries(map || { replay: 'F1', 'replay-slow': 'Shift+F1' })) {
    if (!HK_IDS.includes(id) || typeof acc !== 'string' || !HK_RE.test(acc) || seen.has(acc)) continue; seen.add(acc);
    const ok = globalShortcut.register(acc, () => { if (win && !win.isDestroyed()) win.webContents.send('hotkey', id); });
    if (!ok) fail.push(acc);
  }
  return { ok: !fail.length, fail };
});
app.on('will-quit', () => { try { globalShortcut.unregisterAll(); } catch (e) {} try { relay && relay.destroy(); } catch (e) {} });
ipcMain.handle('sl:get', () => unlocked ? slRead() : '');
ipcMain.handle('sl:set', (e, t) => { if (!unlocked) return false; slWrite(typeof t === 'string' ? t.trim().slice(0, 200) : ''); return true; });
ipcMain.handle('rp:pickDir', async () => { if (!unlocked) return ''; const r = await dialog.showOpenDialog(win, { title: 'Dossier où Streamlabs enregistre les replays', properties: ['openDirectory'], defaultPath: (state && state.rp && state.rp.dir) || app.getPath('videos') }); return r.canceled || !r.filePaths[0] ? '' : r.filePaths[0]; });
ipcMain.handle('rp:latest', (e, since) => unlocked ? rpLatest(Number(since) || Date.now()) : { err: 'lock' });
ipcMain.handle('rp:reveal', (e, name) => { const d = rpDir(); if (!unlocked || !d) return false; const f = name ? path.join(d, path.basename(String(name))) : d; if (name && fs.existsSync(f)) shell.showItemInFolder(f); else shell.openPath(d); return true; });
ipcMain.handle('stinger:save', async () => {
  if (!unlocked) return false;
  const r = await dialog.showSaveDialog(win, { title: 'Enregistrer la vidéo du stinger', defaultPath: path.join(app.getPath('downloads'), 'kaelyx-stinger.webm'), filters: [{ name: 'Vidéo WebM', extensions: ['webm'] }] });
  if (r.canceled || !r.filePath) return false;
  try { fs.writeFileSync(r.filePath, fs.readFileSync(path.join(__dirname, 'overlay', 'img', 'kaelyx-stinger.webm'))); shell.showItemInFolder(r.filePath); return r.filePath; } catch (e) { return 'err'; }
});
ipcMain.on('update:check', () => checkUpdates(true));
ipcMain.on('update:install', () => installUpdate());
ipcMain.on('state:set', (e, s) => { if (!unlocked) return; state = s; broadcast(); saveState(); if (relay) relay.onState(); });
ipcMain.on('win', (e, a) => {
  if (!win) return;
  if (a === 'min') win.minimize();
  else if (a === 'max') win.isMaximized() ? win.unmaximize() : win.maximize();
  else if (a === 'close') win.close();
});
ipcMain.on('open', (e, u) => { if (/^https?:\/\//.test(u)) shell.openExternal(u); });
ipcMain.on('copy', (e, t) => clipboard.writeText(String(t)));
ipcMain.handle('cfg:export', async () => { if (!unlocked) return false;
  const r = await dialog.showSaveDialog(win, { title: 'Exporter la configuration', defaultPath: 'kaelyx-cast.json', filters: [{ name: 'JSON', extensions: ['json'] }] });
  if (r.canceled || !r.filePath) return false;
  fs.writeFileSync(r.filePath, JSON.stringify(state, null, 2)); return true;
});
ipcMain.handle('cfg:import', async () => { if (!unlocked) return false;
  const r = await dialog.showOpenDialog(win, { title: 'Importer une configuration', filters: [{ name: 'JSON', extensions: ['json'] }], properties: ['openFile'] });
  if (r.canceled || !r.filePaths[0]) return null;
  try { return JSON.parse(fs.readFileSync(r.filePaths[0], 'utf8')); } catch (e) { return 'bad'; }
});

/* ---------- mises à jour automatiques (GitHub Releases) ----------
   Au lancement : petite fenêtre « Recherche de mises à jour… », installation et relance si une version existe.
   Ensuite : vérification toutes les 30 min ; on propose d'installer, jamais de redémarrage forcé en plein cast. */
const upd = { supported: app.isPackaged && !!autoUpdater, current: app.getVersion(), state: 'idle', next: '', percent: 0, error: '' };
let manualCheck = false, asked = '';
function setUpd(patch) {
  Object.assign(upd, patch);
  if (win && !win.isDestroyed()) win.webContents.send('update:state', upd);
}
function checkUpdates(manual = false) {
  if (!upd.supported) { setUpd({ state: 'error', error: 'Mises à jour disponibles uniquement dans la version installée.' }); return; }
  if (['checking', 'downloading', 'ready'].includes(upd.state)) return;
  manualCheck = manual;
  setUpd({ state: 'checking', error: '' });
  autoUpdater.checkForUpdates().catch(err => setUpd({ state: 'error', error: String(err && err.message || err).split('\n')[0] }));
}
function installUpdate() {
  if (upd.state !== 'ready') return;
  quitting = true;
  setImmediate(() => autoUpdater.quitAndInstall(true, true)); // installation silencieuse puis relance
}
async function askInstall() {
  if (asked === upd.next) return;
  asked = upd.next;
  const { response } = await dialog.showMessageBox(win, {
    type: 'info', title: APP_NAME, buttons: ['Installer maintenant', 'Plus tard'], defaultId: 0, cancelId: 1,
    message: `La version ${upd.next} est prête.`,
    detail: 'L\'application redémarre toute seule (environ 10 secondes de coupure des overlays).\n\n« Plus tard » : elle s\'installera quand tu fermeras l\'application, ou depuis Réglages.'
  });
  if (response === 0) installUpdate();
}
function setupUpdates() {
  if (!upd.supported) return;
  autoUpdater.removeAllListeners();
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', info => setUpd({ state: 'downloading', next: info.version, percent: 0 }));
  autoUpdater.on('download-progress', p => { const percent = Math.round(p.percent || 0); if (percent !== upd.percent) setUpd({ percent }); });
  autoUpdater.on('update-not-available', () => {
    setUpd({ state: 'none' });
    if (manualCheck) dialog.showMessageBox(win, { type: 'info', title: APP_NAME, message: `Tu as déjà la dernière version (${app.getVersion()}).` });
  });
  autoUpdater.on('error', err => setUpd({ state: 'error', error: String(err && err.message || err).split('\n')[0] }));
  autoUpdater.on('update-downloaded', info => { setUpd({ state: 'ready', next: info.version, percent: 100 }); askInstall(); });
  checkUpdates();
  setInterval(() => { if (upd.state !== 'ready') checkUpdates(); }, 30 * 60 * 1000);
}

function splashHtml() {
  let logo = '';
  try { logo = 'data:image/png;base64,' + fs.readFileSync(path.join(__dirname, 'overlay', 'img', 'logo.png')).toString('base64'); } catch (e) {}
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
  html,body{margin:0;height:100%;overflow:hidden;user-select:none;-webkit-app-region:drag}
  body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;font:600 14px/1.3 'Segoe UI',system-ui,sans-serif;color:#F3F1F1;
    background:radial-gradient(420px 300px at 50% 30%,rgba(153,51,204,.45),rgba(86,28,115,.2) 50%,transparent 75%),#1b1b1f}
  body::before{content:'';position:absolute;inset:0;border:1px solid rgba(201,204,209,.18);pointer-events:none}
  img{width:170px;height:auto;animation:float 2.4s ease-in-out infinite;filter:drop-shadow(0 0 24px rgba(153,51,204,.6))}
  @keyframes float{50%{transform:translateY(-6px) scale(1.03)}}
  h1{margin:0;font:italic 800 21px/1 'Segoe UI',sans-serif;letter-spacing:.08em;text-transform:uppercase}
  #s{color:#C9CCD1;min-height:18px;text-align:center;padding:0 20px}
  .bar{width:220px;height:6px;background:rgba(243,241,241,.1);overflow:hidden;clip-path:polygon(3px 0,100% 0,calc(100% - 3px) 100%,0 100%)}
  .bar i{display:block;height:100%;width:30%;background:linear-gradient(90deg,#561C73,#9933CC);box-shadow:0 0 10px #9933CC;animation:indet 1.1s ease-in-out infinite}
  .bar.det i{animation:none;transition:width .3s}
  @keyframes indet{0%{transform:translateX(-100%)}100%{transform:translateX(340%)}}
  #k{display:none;-webkit-app-region:no-drag;background:none;border:0;color:#C9CCD1;font:600 12px 'Segoe UI',sans-serif;text-decoration:underline;cursor:pointer}
  @media (prefers-reduced-motion:reduce){*{animation:none!important}}
  </style></head><body><img src="${logo}" alt=""><h1>${APP_NAME}</h1><div id="s">Recherche de mises à jour…</div>
  <div class="bar" id="b"><i id="p"></i></div><button id="k" onclick="document.title='skip'">Lancer sans mettre à jour</button></body></html>`;
}
function updateAtLaunch() {
  if (!upd.supported) return Promise.resolve();
  return new Promise(done => {
    const splash = new BrowserWindow({ width: 360, height: 400, frame: false, resizable: false, show: false, center: true,
      backgroundColor: '#1b1b1f', icon: ICON, title: APP_NAME, webPreferences: { sandbox: true, contextIsolation: true } });
    splash.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(splashHtml()));
    splash.once('ready-to-show', () => splash.show());
    const say = (text, percent) => splash.isDestroyed() ? null : splash.webContents.executeJavaScript(
      `document.getElementById('s').textContent=${JSON.stringify(text)};` +
      (percent === undefined ? '' : `document.getElementById('b').classList.add('det');document.getElementById('p').style.width='${percent}%';`)).catch(() => {});
    let finished = false, installing = false;
    const timers = [];
    const off = () => { autoUpdater.removeAllListeners(); timers.forEach(clearTimeout); };
    const finish = () => { if (finished || installing) return; finished = true; off(); if (!splash.isDestroyed()) splash.destroy(); done(); };
    const checkTimeout = setTimeout(finish, 10000); // pas de réponse en 10 s : on lance quand même
    timers.push(checkTimeout);
    autoUpdater.autoDownload = true;
    autoUpdater.on('update-not-available', () => { say('À jour ✓'); timers.push(setTimeout(finish, 450)); });
    autoUpdater.on('error', () => finish()); // hors ligne ou GitHub injoignable
    autoUpdater.on('update-available', info => {
      clearTimeout(checkTimeout);
      say(`Téléchargement de la version ${info.version}…`, 0);
      timers.push(setTimeout(() => !splash.isDestroyed() && splash.webContents.executeJavaScript(`document.getElementById('k').style.display='block'`).catch(() => {}), 20000));
    });
    autoUpdater.on('download-progress', p => say(`Téléchargement de la mise à jour… ${Math.round(p.percent || 0)} %`, Math.round(p.percent || 0)));
    autoUpdater.on('update-downloaded', info => {
      installing = true; off();
      say(`Installation de la version ${info.version}…`, 100);
      quitting = true;
      setTimeout(() => autoUpdater.quitAndInstall(true, true), 900);
    });
    splash.on('page-title-updated', (e, t) => { if (t === 'skip') finish(); });
    splash.on('closed', () => { if (!installing) finish(); });
    autoUpdater.checkForUpdates().catch(() => finish());
  });
}

if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
  app.whenReady().then(async () => {
    app.setAppUserModelId('com.kaelyx.caststudio');
    await updateAtLaunch();
    if (quitting) return; // une mise à jour s'installe : l'application va redémarrer
    loadState();
    const srv = await startServer(3100);
    if (!srv) dialog.showErrorBox(APP_NAME, 'Impossible de démarrer le serveur des overlays (ports 3100 à 3110 occupés).');
    try { relay = require('./src/povrelay.js')({ getState: () => state, getPort: () => port }); } catch (e) { console.error('[relais POV]', e); }
    createWindow();
    booting = false;
    win.webContents.once('did-finish-load', () => setupUpdates());
  });
  app.on('window-all-closed', () => { if (!booting && !quitting) app.quit(); });
}
