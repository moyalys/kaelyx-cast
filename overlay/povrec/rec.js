/* Relais des POV — fenêtre cachée de l'application (src/povrelay.js).
   Capture chaque fenêtre de POV (image + son) et l'envoie en direct (WebRTC local, sans Internet) aux sources POV qui la demandent. */
const recs = new Map();   // id joueur -> { stream, vt, at, out }
const cons = new Map();   // n° de source -> { pc, id, at }
const MAX_CONS = 4;       // sources servies par POV (Streamlabs, OBS, navigateur…) : au-delà, la plus ancienne est fermée

function stopRec(r) { try { r.stream.getTracks().forEach(t => t.stop()); } catch (e) {} }
async function start(id, cfg) {
  const old = recs.get(id); if (old) stopRec(old);
  const stream = await navigator.mediaDevices.getDisplayMedia({
    video: { width: cfg.width, height: cfg.height, frameRate: cfg.fps },
    audio: { channelCount: 2, echoCancellation: false, noiseSuppression: false, autoGainControl: false, suppressLocalAudioPlayback: true }
  });
  const vt = stream.getVideoTracks()[0], at = stream.getAudioTracks()[0];
  try { vt.contentHint = 'motion'; } catch (e) {} // jeu vidéo : fluidité avant tout
  const r = { id, stream, vt, at, out: new MediaStream(at ? [vt, at] : [vt]) };
  recs.set(id, r);
  for (const c of cons.values()) if (c.id === id) bindTracks(c, r); // sources déjà branchées : nouvelle image, sans renégocier
  return { audio: !!at };
}
function stop(id) { const r = recs.get(id); if (r) { stopRec(r); recs.delete(id); } for (const [cid, c] of cons) if (c.id === id) closeCons(cid); }

const sdpStereo = sdp => sdp.replace(/a=fmtp:(\d+) ([^\r\n]*)/g, (m, pt, p) => new RegExp('a=rtpmap:' + pt + ' opus/', 'i').test(sdp) && !/stereo=1/.test(p)
  ? `a=fmtp:${pt} ${p};stereo=1;sprop-stereo=1;maxaveragebitrate=256000` : m);
function sdpStartRate(sdp, kbps) { // démarre directement à un bon débit (sinon quelques secondes d'image floue)
  const start = Math.min(kbps, 4000);
  return sdp.replace(/a=rtpmap:(\d+) (H264|VP8|VP9|AV1)\/90000\r\n/gi, (m, pt) => new RegExp('a=fmtp:' + pt + ' ').test(sdp) ? m
    : m + `a=fmtp:${pt} x-google-start-bitrate=${start};x-google-max-bitrate=${kbps}\r\n`).replace(/a=fmtp:(\d+) ([^\r\n]*)/g, (m, pt, p) => new RegExp('a=rtpmap:' + pt + ' (H264|VP8|VP9|AV1)/', 'i').test(sdp) && !/x-google-start-bitrate/.test(p)
    ? `a=fmtp:${pt} ${p};x-google-start-bitrate=${start};x-google-max-bitrate=${kbps}` : m);
}
const iceDone = (pc, ms) => new Promise(ok => {
  if (pc.iceGatheringState === 'complete') return ok();
  const f = () => { if (pc.iceGatheringState === 'complete') { pc.removeEventListener('icegatheringstatechange', f); ok(); } };
  pc.addEventListener('icegatheringstatechange', f); setTimeout(ok, ms);
});
function bindTracks(c, r) { for (const t of c.pc.getTransceivers()) { const tr = t.receiver.track.kind === 'video' ? r.vt : r.at; if (tr) t.sender.replaceTrack(tr).catch(() => {}); } }
function closeCons(cid) { const c = cons.get(cid); if (!c) return; cons.delete(cid); try { c.pc.close(); } catch (e) {} }
async function answer(id, cid, sdp, cfg) {
  const r = recs.get(id);
  if (!r || r.vt.readyState !== 'live') throw new Error('POV pas encore prête');
  closeCons(cid);
  const mine = [...cons.entries()].filter(([, c]) => c.id === id).sort((a, b) => a[1].at - b[1].at);
  while (mine.length >= MAX_CONS) closeCons(mine.shift()[0]);
  const pc = new RTCPeerConnection({ iceServers: [], bundlePolicy: 'max-bundle' }); // pas de serveur : tout reste sur ce PC
  const c = { pc, id, at: Date.now() }; cons.set(cid, c);
  pc.addEventListener('connectionstatechange', () => {
    if (pc.connectionState === 'failed' || pc.connectionState === 'closed') { if (cons.get(cid) === c) closeCons(cid); }
    if (pc.connectionState === 'disconnected') setTimeout(() => { if (cons.get(cid) === c && pc.connectionState === 'disconnected') closeCons(cid); }, 8000);
  });
  try { await pc.setRemoteDescription({ type: 'offer', sdp: sdpStartRate(sdpStereo(sdp), cfg.kbps) }); }
  catch (e) { await pc.setRemoteDescription({ type: 'offer', sdp }); }
  for (const t of pc.getTransceivers()) {
    const tr = t.receiver.track.kind === 'video' ? r.vt : r.at; if (!tr) continue;
    t.direction = 'sendonly'; await t.sender.replaceTrack(tr); t.sender.setStreams(r.out);
  }
  const ans = await pc.createAnswer(); ans.sdp = sdpStereo(ans.sdp);
  await pc.setLocalDescription(ans); await iceDone(pc, 2500);
  for (const s of pc.getSenders()) {
    if (!s.track || s.track.kind !== 'video') continue;
    const p = s.getParameters(); if (!p.encodings || !p.encodings.length) p.encodings = [{}];
    p.encodings[0].maxBitrate = cfg.kbps * 1000; p.encodings[0].maxFramerate = cfg.fps;
    p.degradationPreference = 'balanced'; // PC chargé : baisse un peu la netteté ET les images plutôt que de saccader
    await s.setParameters(p).catch(() => {});
  }
  return pc.localDescription.sdp;
}
window.KXR = { start, stop, close: closeCons,
  answer: (id, cid, sdp, cfg) => answer(id, cid, sdp, cfg).then(s => ({ sdp: s }), e => ({ error: (e && e.message) || String(e) })) };
