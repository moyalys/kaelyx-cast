/* Relais des POV (repris du Streampack Kaelyx V1)
   - une fenêtre cachée par POV (/povrec/src.html) lit le live Twitch du joueur, son coupé sur le PC ;
   - une fenêtre cachée (/povrec/rec.html) capture ces fenêtres (image + son) et les envoie en direct (WebRTC local)
     aux sources POV de Streamlabs / OBS : elles reçoivent une simple vidéo, qui démarre toute seule, sans clic ;
   - la lecture est relancée toutes les 5 s si elle se met en pause ou s'arrête.
   Seules les POV demandées par une source à l'écran (il y a moins de 90 s) tournent : rien ne tourne pour rien. */
const { BrowserWindow, session } = require('electron');

const QUALITY = {
  720: { width: 1280, height: 720, fps: 30, kbps: 6000 }, '720-60': { width: 1280, height: 720, fps: 60, kbps: 8000 },
  1080: { width: 1920, height: 1080, fps: 30, kbps: 9000 }, '1080-60': { width: 1920, height: 1080, fps: 60, kbps: 12000 }
};
const MAX = 8, DEMAND_MS = 90000;
const J = v => JSON.stringify(v);
const chan = c => { c = String(c || '').trim().replace(/^@/, '').replace(/^https?:\/\/(www\.)?twitch\.tv\//i, '').split(/[/?#]/)[0]; return /^[a-zA-Z0-9_]{2,25}$/.test(c) ? c.toLowerCase() : ''; };

module.exports = function createRelay({ getState, getPort }) {
  const base = () => `http://127.0.0.1:${getPort()}`;
  const recSes = session.fromPartition('kcs-povrec'), srcSes = session.fromPartition('kcs-povsrc');
  let rec = null, recReady = null, pendingSrc = null, lock = Promise.resolve(), destroyed = false, cfgKey = '';
  const srcs = new Map();   // id joueur -> { win, key, kick, ready, live }
  const demand = new Map(); // id joueur -> dernière demande d'une source POV

  // La capture ne peut viser que la fenêtre de POV en attente, rien d'autre
  recSes.setDisplayMediaRequestHandler((req, cb) => {
    const w = pendingSrc; pendingSrc = null;
    if (!w || w.isDestroyed() || !rec || rec.isDestroyed()) return cb({});
    cb({ video: w.webContents.mainFrame, audio: w.webContents.mainFrame });
  });
  recSes.setPermissionRequestHandler((wc, perm, cb) => cb(!!rec && !rec.isDestroyed() && wc === rec.webContents && (perm === 'media' || perm === 'display-capture')));
  srcSes.setPermissionRequestHandler((wc, perm, cb) => cb(false));

  const cfg = () => { const st = getState() || {}, q = String((st.pov && st.pov.relayQ) || '720'); const k = QUALITY[q] ? q : '720'; return { ...QUALITY[k], key: k }; };

  function ensureRec() {
    if (rec && !rec.isDestroyed()) return recReady;
    rec = new BrowserWindow({ show: false, width: 320, height: 240, title: 'Kaelyx · relais des POV',
      webPreferences: { partition: 'kcs-povrec', sandbox: true, contextIsolation: true, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } });
    rec.webContents.setAudioMuted(true);
    rec.on('closed', () => { rec = null; });
    rec.webContents.on('render-process-gone', () => { if (destroyed) return; try { rec.destroy(); } catch (e) {} rec = null; for (const id of [...srcs.keys()]) stopSrc(id); sync(); });
    recReady = rec.loadURL(base() + '/povrec/rec.html').catch(() => {});
    return recReady;
  }
  const recJs = (code, gesture = true) => ensureRec().then(() => rec && !rec.isDestroyed() ? rec.webContents.executeJavaScript(code, gesture) : null);
  const serial = fn => (lock = lock.then(fn, fn));

  /* Pubs et vidéos en pause dans le lecteur Twitch : relancées par le code (jamais de clic sur une pub) */
  async function resumeVideos(win) {
    if (win.isDestroyed()) return;
    const walk = f => [f, ...f.frames.flatMap(walk)];
    for (const f of walk(win.webContents.mainFrame)) {
      if (f === win.webContents.mainFrame) continue;
      await f.executeJavaScript(`(() => { for (const v of document.querySelectorAll('video')) if (v.offsetWidth && !v.ended && v.paused && v.readyState >= 2) v.play().catch(() => {}); })()`, true).catch(() => {});
    }
  }
  /* Avertissement Twitch « contenu destiné à certains publics » : l'appli clique « Commencer à regarder » à la place du caster */
  const GATE = ['content-classification-gate-overlay-start-watching-button', 'player-overlay-mature-accept'].map(t => `[data-a-target="${t}"]`).join(',');
  async function passGate(win) {
    if (win.isDestroyed()) return false;
    const walk = f => [f, ...f.frames.flatMap(walk)];
    for (const f of walk(win.webContents.mainFrame)) {
      if (f === win.webContents.mainFrame || !/^https:\/\/(player|www|embed)\.twitch\.tv\//.test(f.url || '')) continue;
      const hit = await f.executeJavaScript(`(() => { const b = document.querySelector(${J(GATE)}); if (!b || !b.offsetWidth) return false; b.click(); return true; })()`, true).catch(() => false);
      if (hit) return true;
    }
    return false;
  }

  function startSrc(id, ch) {
    const c = cfg();
    const win = new BrowserWindow({ show: false, width: c.width, height: c.height, useContentSize: true, title: 'Kaelyx · POV ' + ch,
      webPreferences: { partition: 'kcs-povsrc', sandbox: true, contextIsolation: true, backgroundThrottling: false, autoplayPolicy: 'no-user-gesture-required' } });
    win.webContents.setAudioMuted(true); // jamais de son sur le PC : seule la capture l'entend
    win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
    // Fenêtre cachée mais considérée comme visible : sinon Chromium ne redessine plus la vidéo et Twitch refuse la lecture automatique
    try { win.webContents.incrementCapturerCount({ width: c.width, height: c.height }, false, true); } catch (e) {}
    const entry = { win, key: ch + '|' + c.key, kick: null, ready: false, live: 'starting' };
    srcs.set(id, entry);
    win.on('closed', () => { if (srcs.get(id) === entry) srcs.delete(id); });
    win.webContents.on('render-process-gone', () => { if (srcs.get(id) === entry) { stopSrc(id); setTimeout(sync, 2000); } });
    const demo = process.env.KCS_RELAY_DEMO ? '&demo=1' : '';
    win.loadURL(`${base()}/povrec/src.html?c=${encodeURIComponent(ch)}&h=${c.height}${demo}`).catch(() => {});
    win.webContents.once('did-finish-load', () => serial(async () => {
      if (srcs.get(id) !== entry || win.isDestroyed()) return;
      pendingSrc = win;
      let r;
      try { r = await recJs(`KXR.start(${J(id)}, ${J(c)}).then(() => '', e => (e && (e.name + ' : ' + e.message)) || String(e))`); }
      catch (e) { r = String((e && e.message) || e); }
      pendingSrc = null;
      if (r) { entry.error = r; console.error('[relais POV]', ch, r); } else entry.ready = true;
    }));
    const kick = async () => {
      if (win.isDestroyed() || srcs.get(id) !== entry) return;
      if (await passGate(win)) return;
      await resumeVideos(win);
      const r = await win.webContents.executeJavaScript('window.kxKick ? kxKick() : ""', true).catch(() => '');
      entry.live = r === 'offline' ? 'offline' : r === 'ok' ? 'live' : entry.live === 'live' ? 'live' : 'starting';
    };
    entry.kick = setInterval(kick, 5000);
    win.webContents.once('did-finish-load', () => setTimeout(kick, 2500));
  }
  function stopSrc(id) {
    const e = srcs.get(id); if (!e) return;
    srcs.delete(id); clearInterval(e.kick);
    if (rec && !rec.isDestroyed()) rec.webContents.executeJavaScript(`KXR.stop(${J(id)})`).catch(() => {});
    if (!e.win.isDestroyed()) e.win.destroy();
  }

  // POV lues : joueurs visibles dans les POV, demandés par une source à l'écran depuis moins de 90 s
  function wanted() {
    const st = getState() || {}, players = st.players || [], now = Date.now();
    if (st.pov && st.pov.relay === false) return [];
    return players.filter(p => p.povOn !== false && chan(p.twitch) && now - (demand.get(p.id) || 0) < DEMAND_MS).slice(0, MAX);
  }
  function sync() {
    if (destroyed) return;
    const c = cfg();
    if (c.key !== cfgKey) { if (cfgKey) for (const id of [...srcs.keys()]) stopSrc(id); cfgKey = c.key; }
    const want = wanted(), ids = new Set(want.map(p => p.id));
    for (const id of [...srcs.keys()]) if (!ids.has(id)) stopSrc(id);
    for (const p of want) {
      const e = srcs.get(p.id), ch = chan(p.twitch);
      if (e && e.key !== ch + '|' + c.key) stopSrc(p.id);
      if (!srcs.get(p.id)) startSrc(p.id, ch);
    }
    if (!srcs.size && rec && !rec.isDestroyed()) { rec.destroy(); rec = null; } // plus rien à relayer : on libère tout
  }
  let syncT;
  const onState = () => { clearTimeout(syncT); syncT = setTimeout(sync, 150); };
  setInterval(sync, 15000);

  // Réponse WebRTC à l'offre d'une source POV (cid : n° de la source)
  async function offer(id, cid, sdp) {
    demand.set(id, Date.now());
    let e = srcs.get(id);
    if (!e) { sync(); e = srcs.get(id); }
    if (!e) throw Object.assign(new Error('POV non relayée'), { code: 404 });
    if (e.error) { const m = e.error; stopSrc(id); setTimeout(sync, 3000); throw Object.assign(new Error(m), { code: 500 }); }
    if (!e.ready) throw Object.assign(new Error('POV en cours de démarrage'), { code: 409 });
    const r = await recJs(`KXR.answer(${J(id)}, ${J(cid)}, ${J(sdp)}, ${J(cfg())})`, false);
    if (!r || r.error) throw Object.assign(new Error((r && r.error) || 'relais indisponible'), { code: 409 });
    return r.sdp;
  }
  const close = cid => { if (rec && !rec.isDestroyed()) rec.webContents.executeJavaScript(`KXR.close(${J(cid)})`, false).catch(() => {}); };
  // État des POV (live / hors ligne / démarrage) : la source affiche la carte « hors ligne » seulement si Twitch le dit
  const ping = ids => { const out = {}; for (const id of ids) { demand.set(id, Date.now()); const e = srcs.get(id); out[id] = e ? e.live : 'starting'; } if ([...ids].some(id => !srcs.has(id))) onState(); return out; };
  function destroy() { destroyed = true; for (const id of [...srcs.keys()]) stopSrc(id); if (rec && !rec.isDestroyed()) rec.destroy(); }
  return { onState, offer, close, ping, destroy };
};
