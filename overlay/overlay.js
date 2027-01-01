{
const SOC=[['Twitch','kaelyx_esport'],['X','@kaelyxesport'],['YouTube','@KaelyxEsport'],['TikTok','@kaelyx_esport'],['Discord','discord.gg/jqdKguhnqK']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const col=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#9933cc';
const img=u=>/^data:image\//.test(u||'')?u:'';
const mmss=ms=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(x).padStart(2,'0')};
let S=null;

function placeMap(){const m={};String(S.fn.place).split(',').forEach(x=>{const[a,b]=x.split(':').map(Number);if(a)m[a]=b||0});return m}
function fnRank(){return(S.fn.rows||[]).map((r,i)=>({i,name:r.name||'',pts:Number(r.points)||0,kills:Number(r.elims)||0,wins:0})).sort((a,b)=>b.pts-a.pts||b.kills-a.kills)}
function fnPlayed(){return Math.min(Number(S.match.gameNo)||0,Number(S.fn.games)||0)}

function logo(t,px){const u=img(t.logo);return u?`<div class="lg im" style="width:${px}px;height:${px}px"><img src="${u}" alt=""></div>`:`<div class="lg" style="--c:${col(t.color)};width:${px*1.15}px;height:${px}px;font-size:${Math.round(px*.38)}px">${esc(t.tag)}</div>`}
function brandMark(){const u=img(S.brand.logo)||'/img/logo.png';return`<div class="bm"><img src="${u}" alt="Kaelyx"><span>KAELYX ESPORT</span></div>`}
const cdT=k=>Number(((S.cd||{})[k]||{}).t)||0;
const cdL=k=>((S.cd||{})[k]||{}).label||'';
const cd=k=>`<span class="cd" data-t="${cdT(k)}">00:00</span>`;

function lBg(sc){
  const m=S.match,[a,b]=m.teams;
  if(SCN_KEYS.includes(sc)||sc==='leaderboard')return'';
  if(sc==='starting')return`<div class="full">${brandMark()}<div class="kick">${esc(cdL('starting'))}</div><div class="big">${cd('starting')}</div>
    <div class="evt">${esc(m.event)}<small>${esc(m.round)}</small></div>
    ${m.game==='fortnite'?'':`<div class="vs"><div class="t">${logo(a,110)}${esc(a.tag)}</div><em>VS</em><div class="t">${esc(b.tag)}${logo(b,110)}</div></div>`}
    <div class="csr">${S.casters.filter(c=>c.name).map(c=>`<div><b>${esc(c.name)}</b><span>${esc(c.handle)}</span></div>`).join('')}</div></div>`;
  if(sc==='pause')return`<div class="full">${brandMark()}<div class="big" style="margin-top:40px">PAUSE</div><div class="kick">${esc(cdL('pause'))} ${cd('pause')}</div><div class="evt">${esc(m.event)}<small>${esc(m.round)}</small></div></div>`;
  if(sc==='leaderboard'){const r=fnRank().slice(0,10),pl=fnPlayed();
    return`<div class="full" style="justify-content:flex-start;padding-top:60px"><div class="big" style="font-size:110px">CLASSEMENT</div><div class="kick" style="margin-top:14px">${esc(m.event)} · Game ${pl}/${S.fn.games}</div>
    <div class="lb"><div class="h"><span>#</span><span>Équipe</span><em>Kills</em><em>Points</em></div>${r.map((t,n)=>`<div><i>${n+1}</i><span>${esc(t.name)}</span><em>${t.kills}</em><b>${t.pts}</b></div>`).join('')}</div></div>`}
  if(sc==='winner'){
    if(m.game==='fortnite'){const t=fnRank()[0];return`<div class="full"><div class="kick" style="margin:0">Vainqueur</div><div class="big">VICTOIRE</div><div class="wn" style="--c:#c98af0">${esc(t?t.name:'')}</div><div class="kick">${t?t.pts+' points · '+t.kills+' kills':''}</div></div>`}
    const w=m.teams[S.winner]||a,o=m.teams[S.winner===0?1:0];
    return`<div class="full win" style="--c:${col(w.color)}">${logo(w,300)}<div class="wn">${esc(w.name)}</div><div class="kick">Remporte le match ${w.score} – ${o.score} · ${esc(m.round)}</div></div>`}
  if(sc==='ending')return`<div class="full">${brandMark()}<div class="big" style="font-size:150px;margin-top:50px">MERCI D'AVOIR SUIVI</div><div class="kick" style="margin-top:20px">${cdT('ending')?esc(cdL('ending'))+' '+cd('ending'):esc(m.event)}</div>
    <div class="soc">${SOC.map(([n,h])=>`<div><span>${n}</span>${esc(h)}</div>`).join('')}</div></div>`;
  return'';
}
function lSc(){const m=S.match;if(!S.layers.score||m.game==='fortnite')return'';
  const need=Math.ceil(m.format/2),pips=s=>m.format>1?`<div class="pips">${Array.from({length:need},(_,i)=>`<i class="${i<s?'on':''}"></i>`).join('')}</div>`:'';
  const side=t=>m.game==='lol'?`<small class="${t.side}">${t.side==='blue'?'Côté bleu':'Côté rouge'}</small>`:`<small>${esc(t.name)}</small>`;
  const T=(t,c)=>`<div class="sb-t ${c}" style="--c:${col(t.color)}">${logo(t,60)}<div class="sb-n"><b>${esc(t.tag)}</b>${side(t)}</div><div class="sb-s">${t.score}${pips(t.score)}</div></div>`;
  return`<div class="sb">${T(m.teams[0],'a')}<div class="sb-m"><span>${esc(m.event)}</span><b>Game ${m.gameNo} · BO${m.format}</b></div>${T(m.teams[1],'b')}</div>`}
function lFn(){if(!S.layers.score||S.match.game!=='fortnite')return'';return'<div data-fnb></div>'}
function lLt(){return'<div data-lth></div>'}
function lCs(){if(!S.layers.casters)return'';return`<div class="cs">${S.casters.filter(c=>c.name).map(c=>`<div><b>${esc(c.name)}</b><span>${esc(c.handle)}</span></div>`).join('')}</div>`}
function lTk(){const it=S.ticker.items.filter(Boolean);if(!S.layers.ticker||!it.length)return'';
  const w=it.join('').length*16+it.length*95,dur=Math.max(8,w/(Number(S.ticker.speed)||100));
  const row=it.map(t=>`<span>${esc(t)}</span>`).join('');
  return`<div class="tk"><div class="tk-l"><img src="/img/logo-sm.png" alt="" style="height:38px;margin-right:14px">KAELYX</div><div class="tk-m"><div class="tk-t" style="animation-duration:${dur.toFixed(1)}s">${row}${row}</div></div></div>`}

/* effets */
const now=()=>Date.now();
const LOGO=()=>{const u=img(S.brand.logo)||'/img/logo.png';return`<div class="bm"><img src="${u}" alt="Kaelyx" style="max-width:760px;max-height:420px"><span style="font-size:34px;margin-top:10px">KAELYX ESPORT</span></div>`};
function lSt(){const d=(Number(S.fx&&S.fx.stingerDur)||1.6)*1000,t=Number(S.fx&&S.fx.stinger)||0;if(!t||now()-t>d+300)return'';
  return`<div class="sg" data-t="${t}" style="--d:${d}ms"><i></i><i></i><i></i><div class="m">${LOGO()}</div></div>`}
function lLa(){const d=(Number(S.fx&&S.fx.logoDur)||1.6)*1000,t=Number(S.fx&&S.fx.logo)||0;if(!t||now()-t>d+300)return'';
  return`<div class="la" data-t="${t}" style="--d:${d}ms"><span class="fl"></span><div class="m">${LOGO()}</div></div>`}
const ALT={follow:a=>'Nouveau follow',sub:a=>'Nouvel abonné'+(a?' · '+a:''),gift:a=>(a||1)+' subs offerts',bits:a=>(a||'')+' bits',raid:a=>'Raid · '+(a||'')+' viewers',don:a=>'Don'+(a?' · '+a:'')};
function lAl(){const a=S.fx&&S.fx.alert;if(!a)return'';const d=(Number(S.fx.alertDur)||6)*1000;if(now()-a.at>d)return'';
  const u=img(S.brand.logo)||'/img/logo.png';
  const sp=Array.from({length:18},(_,i)=>{const g=i/18*Math.PI*2,r=170+(i%3)*60;return`<span class="sp" style="--i:${i};--x:${Math.round(Math.cos(g)*r*2.1)}px;--y:${Math.round(Math.sin(g)*r)}px"></span>`}).join('');
  return`<div class="al" data-t="${a.at}" style="--d:${d}ms"><div class="alw"><div class="alc"><span class="alk"><img src="${u}" alt=""></span><div><small>${esc((ALT[a.type]||ALT.follow)(a.amount))}</small><b>${esc(a.name)}</b><span>Merci pour le soutien !</span></div></div></div>${sp}</div>`}
function lSp(){const sp=S.sponsors;if(!sp)return'';
  const sh=sp.shot,one=sh&&Number(sh.until)>now()&&sp.items[sh.i]&&img(sp.items[sh.i].logo)?sp.items[sh.i]:null;
  if(one)return`<div class="spn shot" data-k="${sh.t}"><small>Partenaire</small><div><img src="${img(one.logo)}" alt="${esc(one.name)}"></div><i style="animation-duration:${(Number(sh.until)-Number(sh.t))/1000}s"></i></div>`;
  if(!sp.visible)return'';const it=sp.items.filter(x=>img(x.logo));if(!it.length)return'';
  const i=Math.floor(now()/((Number(sp.interval)||8)*1000))%it.length;
  return`<div class="spn"><small>Partenaire</small><div><img src="${img(it[i].logo)}" alt="${esc(it[i].name)}" data-i="${i}"></div></div>`}
function lGo(){const g=S.goal;if(!g||!g.visible)return'';const c=Number(g.cur)||0,m=Math.max(1,Number(g.max)||1),p=Math.min(100,c/m*100);
  return`<div class="goal"><div><small>${esc(g.label)}</small><b>${c} / ${m}</b></div><span><i style="width:${p.toFixed(1)}%"></i></span></div>`}

/* POV : lecteur Twitch officiel affiché directement (aucune capture, aucun réencodage = image fluide)
   - démarrage automatique, relance si pause ou arrêt (vérifié toutes les 5 s)
   - POV principale en qualité source, petites POV en 480p (réglable)
   - son coupé / rétabli sans recharger la vidéo
   - joueur hors ligne : carte Kaelyx, la POV repart seule quand il lance son live
   Les publicités Twitch ne sont ni bloquées ni contournées. */
let povBox=null;const povEls={};let twReady=null;
const chan=c=>{c=String(c||'').trim().replace(/^@/,'').replace(/^https?:\/\/(www\.)?twitch\.tv\//i,'').split(/[/?#]/)[0];return/^[a-zA-Z0-9_]{2,25}$/.test(c)?c.toLowerCase():''};
function loadTwitch(){if(twReady)return twReady;twReady=new Promise(res=>{const s=document.createElement('script');s.src='https://player.twitch.tv/js/embed/v1.js';s.onload=()=>res(!!(window.Twitch&&Twitch.Player));s.onerror=()=>{twReady=null;res(false)};document.head.appendChild(s)});return twReady}
function povAudio(el){/* qui on entend + volume du joueur, sans recharger */
  const P=S.pov||{},p=el._p||{},who=P.audio||'main';
  const heard=!PREVIEW&&!el._park&&!el._blocked&&(who==='all'||(who==='main'&&el._main));
  const vol=Math.max(0,Math.min(1,(p.vol==null?100:Number(p.vol))/100));
  try{if(el._pl){el._pl.setMuted(!heard||p.mute===true);el._pl.setVolume(vol)}}catch(e){}
  const v=el._rv;if(v){v.volume=vol;const m=!heard||p.mute===true||el._rvMute;if(v.muted!==m)v.muted=m}
}
function povQuality(el){const P=S.pov||{},want=el._park?'160p30':el._main?(P.qMain||'chunked'):(P.qSmall||'480p30');
  try{const pl=el._pl;if(!pl)return;const qs=pl.getQualities()||[];if(!qs.length)return;
    let q=qs.find(x=>x.group===want||x.name===want);
    if(!q&&want!=='auto'){const h=parseInt(want)||1080;q=qs.filter(x=>x.group!=='auto'&&parseInt(x.name)<=h).sort((a,b)=>parseInt(b.name)-parseInt(a.name))[0]}
    if(q&&pl.getQuality()!==q.group)pl.setQuality(q.group)}catch(e){}}
function povCard(el,txt){let c=el.querySelector('.pvo');if(!txt){if(c)c.remove();return}
  if(!c){c=document.createElement('div');c.className='pvo';el.insertBefore(c,el.querySelector('.pvn'))}
  const u=img(S.brand.logo)||'/img/logo.png';c.innerHTML=`<img src="${u}" alt=""><b></b><span></span>`;c.querySelector('b').textContent=(el._p||{}).name||'';c.querySelector('span').textContent=txt}
const MV=new URLSearchParams(location.search).has('mv');
async function povMount(el,c){
  rlStop(el);el.innerHTML='<div class="pvp"></div><span class="pvn"></span>';el._pl=null;el._off=false;el._t0=Date.now();
  if(MV){el.querySelector('.pvp').innerHTML=`<div class="pve">twitch.tv/${esc(c)}</div>`;return}
  if(RELAY.on&&(S.pov||{}).relay!==false){rlStart(el);return}
  povDirect(el,c);
}
/* secours : lecteur Twitch directement dans la source (si le relais de l'appli ne répond pas) */
async function povDirect(el,c){
  const ok=await loadTwitch();if(el._ch!==c)return;
  if(!ok){el.querySelector('.pvp').innerHTML=`<iframe src="https://player.twitch.tv/?channel=${c}&parent=${location.hostname}&parent=localhost&parent=127.0.0.1&muted=true&autoplay=true" allow="autoplay; fullscreen"></iframe>`;return}
  povPlayer(el,c);
}
/* (re)crée le lecteur Twitch dans la POV sans toucher à la carte « hors ligne » : sert aussi à rattraper un live qui démarre */
function povPlayer(el,c){
  const old=el.querySelector('.pvp');const box=document.createElement('div');box.className='pvp';old.replaceWith(box);box.id='tw'+Math.random().toString(36).slice(2);
  el._retry=Date.now();
  const P=Twitch.Player,par=[...new Set([location.hostname,'localhost','127.0.0.1'].filter(Boolean))];
  const pl=new P(box.id,{channel:c,width:'100%',height:'100%',parent:par,autoplay:true,muted:true});el._pl=pl;let offEv=false;
  const on=(ev,f)=>ev&&pl.addEventListener(ev,()=>{if(el._pl===pl)f()});
  /* prêt sans « hors ligne » de Twitch = la chaîne est en live : on retire la carte pour que le lecteur soit visible (Twitch ne lance pas un lecteur caché, ni sa pub) */
  on(P.READY,()=>{povAudio(el);try{pl.play()}catch(e){}setTimeout(()=>{if(el._pl===pl&&!offEv){el._off=false;povCard(el,'')}},4000)});
  on(P.PLAYING,()=>{el._off=false;el._play=Date.now();povCard(el,'');povAudio(el);setTimeout(()=>povQuality(el),1500)});
  on(P.PAUSE,()=>{el._play=Date.now()});
  on(P.OFFLINE,()=>{offEv=true;el._off=true;el._play=0;povCard(el,OFF_TXT)});
  on(P.ONLINE,()=>{offEv=false;el._off=false;povCard(el,'');try{pl.play()}catch(e){}});
  on(P.ENDED,()=>{try{pl.play()}catch(e){}});
  /* le navigateur refuse la lecture avec le son : on repart en muet (le son revient au premier clic ou touche dans la page) */
  on(P.PLAYBACK_BLOCKED,()=>{el._blocked=true;try{pl.setMuted(true);pl.play()}catch(e){}});
}
/* ---------- Relais de l'appli (comme la V1) : l'appli lit le live dans une fenêtre cachée et envoie l'image ici.
   La source reçoit une simple vidéo : elle démarre toute seule, sans clic, même dans Streamlabs. ---------- */
const RELAY={on:!MV,fails:0};
const rlCid=()=>'c'+Math.random().toString(36).slice(2,12);
const rlPost=(u,b)=>fetch(u,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(b)});
function rlStop(el){if(el._pc){try{el._pc.close()}catch(e){}if(el._cid)rlPost('/relay/close',{cid:el._cid}).catch(()=>{})}el._pc=null;el._rv=null;el._rl=false;el._rlBusy=false}
function rlStart(el){el._rl=true;el._rlAt=0;el._roff=false;const v=document.createElement('video');v.className='rlv';v.autoplay=true;v.playsInline=true;v.muted=true;
  el.querySelector('.pvp').appendChild(v);el._rv=v;el._rvMute=false;povAudio(el);rlConnect(el)}
const rlIce=pc=>new Promise(ok=>{if(pc.iceGatheringState==='complete')return ok();pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete')ok()});setTimeout(ok,1500)});
async function rlConnect(el){
  if(!el._rl||el._rlBusy||el._park||!el._p)return;el._rlBusy=true;el._rlAt=Date.now();
  const ch=el._ch,cid=el._cid=rlCid();let pc=null;
  try{if(el._pc){try{el._pc.close()}catch(e){}}
    pc=el._pc=new RTCPeerConnection({iceServers:[]});
    pc.addTransceiver('video',{direction:'recvonly'});pc.addTransceiver('audio',{direction:'recvonly'});
    pc.ontrack=ev=>{const v=el._rv;if(!v||el._pc!==pc)return;if(v.srcObject!==ev.streams[0])v.srcObject=ev.streams[0];rlPlay(el)};
    pc.onconnectionstatechange=()=>{if(el._pc===pc&&/failed|closed/.test(pc.connectionState)){el._pc=null;setTimeout(()=>rlConnect(el),1500)}};
    await pc.setLocalDescription(await pc.createOffer());await rlIce(pc);
    const r=await rlPost('/relay/offer',{id:el._p.id,cid,sdp:pc.localDescription.sdp});
    if(el._ch!==ch||el._pc!==pc)return;
    if(r.status===403||r.status===503||r.status===405){RELAY.on=false;throw new Error('off')}
    if(!r.ok){el._pc=null;try{pc.close()}catch(e){}setTimeout(()=>{el._rlBusy=false;rlConnect(el)},2000);return}
    const j=await r.json();await pc.setRemoteDescription({type:'answer',sdp:j.sdp});RELAY.fails=0;
  }catch(e){try{pc&&pc.close()}catch(x){}if(el._pc===pc)el._pc=null;
    if(!RELAY.on||++RELAY.fails>=4){RELAY.on=false;for(const k in povEls){const x=povEls[k];if(x._rl){rlStop(x);x.querySelector('.pvp').innerHTML='';povDirect(x,x._ch)}}}
    else setTimeout(()=>{el._rlBusy=false;rlConnect(el)},2000);return}
  el._rlBusy=false}
function rlPlay(el){const v=el._rv;if(!v||!v.paused)return;v.play().catch(()=>{el._rvMute=true;v.muted=true;v.play().catch(()=>{})})}
/* état des POV relayées toutes les 3 s : « Hors ligne » seulement si Twitch le dit, lecture relancée si besoin */
setInterval(async()=>{if(!RELAY.on)return;const ids=[],now=Date.now();
  for(const k in povEls){const el=povEls[k];if(!el._rl||!el._p)continue;
    if(el._park){if(el._pc&&now-(el._parkAt||now)>20000){try{el._pc.close()}catch(e){}el._pc=null;rlPost('/relay/close',{cid:el._cid}).catch(()=>{})}continue}
    ids.push(el._p.id);rlPlay(el);
    if(!el._pc&&!el._rlBusy)rlConnect(el)}
  if(!ids.length)return;
  try{const r=await rlPost('/relay/ping',{ids});if(!r.ok)return;const st=await r.json();
    for(const k in povEls){const el=povEls[k];if(!el._rl||!el._p||!(el._p.id in st))continue;
      const off=st[el._p.id]==='offline';if(off!==!!el._roff){el._roff=off;povCard(el,off?OFF_TXT:'')}}}catch(e){}},3000);
/* premier clic ou touche dans la page : le navigateur autorise le son, on le remet */
for(const ev of['pointerdown','keydown'])addEventListener(ev,()=>{for(const k in povEls){const el=povEls[k];if(el._rvMute){el._rvMute=false;povAudio(el)}if(!el._blocked)continue;el._blocked=false;povAudio(el);try{el._pl&&el._pl.play()}catch(e){}}},true);
/* surveillance : relance automatique, et carte « hors ligne » si le live ne démarre pas */
const OFF_TXT='Hors ligne · la POV revient dès le début du live';
setInterval(()=>{const now=Date.now();for(const k in povEls){const el=povEls[k],pl=el._pl;if(!el._ch)continue;
  const playing=pl&&el._play&&(()=>{try{return!pl.isPaused()&&!pl.getEnded()}catch(e){return false}})();
  /* hors ligne : Twitch ne prévient pas toujours quand le live démarre → on recharge le lecteur en douce (sous la carte) toutes les 30 s */
  if(el._off&&!MV&&window.Twitch&&Twitch.Player&&now-(el._retry||0)>30000){try{pl&&pl.pause()}catch(e){}povPlayer(el,el._ch);continue}
  if(!pl)continue;try{if(pl.isPaused()||pl.getEnded()){
    /* en pause depuis plus de 3 s (bouton lecture au milieu) : lecture refusée avec le son → on relance en muet */
    if(!el._pz)el._pz=now;else if(now-el._pz>3000&&!el._off){el._blocked=true;pl.setMuted(true);el._pz=now}
    pl.play()}else el._pz=0}catch(e){}if(!el._off)povQuality(el)}},2000);
/* mises en page (éditeur repris du Streampack V1) : POV, plaques, cams, logos, fond animé, transitions */
const QLAYOUT=new URLSearchParams(location.search).get('layout');
const byId=id=>(S.players||[]).find(p=>p.id===id&&p.povOn!==false);
let povBg=null,povDeco=null,shownId=null,shownSlots=null,trT=null,povVid=null,lastLogo=null;
/* transition : la vidéo WebM Kaelyx (2,65 s, fond transparent), accélérée ou ralentie selon la durée réglée ;
   la mise en page change au moment où le logo couvre l'écran (1,2 s sur 2,65 s) */
const VID_LEN=2.65,VID_COVER=1.2;
function playSting(dur){if(!povVid)return 0;const d=Math.max(.5,Math.min(8,Number(dur)||VID_LEN));
  try{povVid.pause();povVid.currentTime=0;povVid.playbackRate=VID_LEN/d;povVid.classList.add('on');povVid.play().catch(()=>{})}catch(e){}
  return d*1000*VID_COVER/VID_LEN}
function starfield(canvas,count){const ctx=canvas.getContext('2d'),W=canvas.width=1920,H=canvas.height=1080;
  const stars=Array.from({length:count},()=>({x:Math.random()*W,y:Math.random()*H,r:Math.random()*1.6+.3,a:Math.random()*.6+.2,s:Math.random()*.02+.004,p:Math.random()*6.28,c:Math.random()<.2?'201,204,209':'243,241,241',v:Math.random()*.08+.01}));
  (function loop(t){ctx.clearRect(0,0,W,H);for(const s of stars){s.x-=s.v;if(s.x<-2)s.x=W+2;const a=s.a*(.55+.45*Math.sin(t*s.s*.06+s.p));ctx.beginPath();ctx.arc(s.x,s.y,s.r,0,6.283);ctx.fillStyle=`rgba(${s.c},${a})`;ctx.fill()}requestAnimationFrame(loop)})(0)}
function povTarget(){const P=S.pov||{},ls=P.layouts||[];return ls.find(l=>l.id===(QLAYOUT||P.layout))||ls[0]}
function povTransition(){const P=S.pov||{},t=P.transition||'logo';if(t==='none')return 0;
  const fx=document.createElement('div');fx.className='ptr';fx.style.zIndex=20;
  if(t==='logo')return playSting(P.stingDur);
  if(t==='sweep'){fx.innerHTML='<div class="psw"><i></i><i></i></div>';povBox.appendChild(fx);setTimeout(()=>fx.remove(),1100);return 450}
  povBox.classList.add('pfade');setTimeout(()=>povBox.classList.remove('pfade'),520);return 260}
function plateHTML(i,p){const k=i.h/72,u=img(p.photo)||img(S.brand.logo)||'/img/logo.png',meta=[p.role||'Joueur',S.org].filter(Boolean).map(esc).join('<i></i>');
  return`<div class="pp" style="left:${i.x}px;top:${i.y}px;width:${i.w}px;height:${i.h}px;z-index:4"><div class="plate ${i.h<56?'slim':''}" style="width:${i.w/k}px;transform:scale(${k})">
   <div class="pl-logo ${img(p.photo)?'ph':''}"><img src="${u}" alt=""></div><div class="pl-main"><b class="pl-name">${esc(p.name)}</b><span class="pl-meta">${meta}</span></div><div class="pl-cap"><i></i><i></i><i></i></div></div></div>`}
function paintPov(){
  if(!povBox){povBox=document.createElement('div');povBox.className='povb';povBg=document.createElement('div');povBg.className='pbg off';
    povBg.innerHTML=` <canvas class="silk" data-silk></canvas> <div class="halo a"></div><div class="halo b"></div> <div class="grid-bg"></div> <canvas data-stars></canvas> <div class="ghost" data-ghost></div> <svg class="dial" viewBox="0 0 760 760" aria-hidden="true"> <circle cx="380" cy="380" r="374" stroke="rgba(201,204,209,.10)" stroke-width="1"/> <circle cx="380" cy="380" r="366" stroke="rgba(201,204,209,.16)" stroke-width="9" stroke-dasharray="1.5 16.5"/> <circle cx="380" cy="380" r="366" stroke="rgba(153,51,204,.55)" stroke-width="9" stroke-dasharray="1.5 113.5"/> <circle cx="380" cy="380" r="300" stroke="rgba(201,204,209,.08)" stroke-width="1" stroke-dasharray="4 10"/> </svg> <div class="mark" data-mark></div> <div class="band" style="left:1730px"></div><div class="band thin" style="left:1670px"></div><div class="band hair" style="left:1622px"></div> <div class="band l" style="left:20px;top:-500px"></div><div class="band thin l" style="left:220px;top:-500px"></div> <div class="vignette"></div>`;
    povDeco=document.createElement('div');povDeco.className='pdeco';
    povVid=document.createElement('video');povVid.className='pvid';povVid.src='/img/kaelyx-stinger.webm';povVid.muted=true;povVid.playsInline=true;povVid.preload='auto';
    povVid.addEventListener('ended',()=>povVid.classList.remove('on'));
    povBox.append(povBg,povDeco,povVid);st.prepend(povBox);
    starfield(povBg.querySelector('[data-stars]'),110);
    try{if(typeof KXFX!=='undefined'&&!MV)KXFX.silk(povBg.querySelector('[data-silk]'),{focus:[.5,.5],strength:.85})}catch(e){}
    lastLogo=Number(S.fx&&S.fx.logo)||0}
  /* « Animation logo (POV) » de la régie : la même vidéo */
  const lg=Number(S.fx&&S.fx.logo)||0;if(lg!==lastLogo){lastLogo=lg;if(Date.now()-lg<3000)playSting(S.fx.logoDur)}
  const P=S.pov||{},tgt=povTarget();if(!tgt)return;
  /* relais activé / désactivé dans l'appli : les POV sont relancées dans le bon mode */
  const rw=P.relay!==false;if(RELAY.want!==undefined&&RELAY.want!==rw){for(const k in povEls){const el=povEls[k];if(el._ch){const c=el._ch;el._pl=null;povMount(el,c)}}}RELAY.want=rw;
  povBox.style.display=P.visible===false?'none':'';
  /* ce qui est visible à l'écran : la mise en page + les joueurs de ses emplacements */
  const visKey=(lid,sl)=>{const L0=(P.layouts||[]).find(l=>l.id===lid);const n=L0?Math.max(0,...(L0.items||[]).filter(i=>i.kind==='pov'||i.kind==='plate').map(i=>i.slot+1)):0;return lid+'|'+(sl||[]).slice(0,n).join(',')};
  const cur=(P.slots||[]).slice();
  if(shownId===null||QLAYOUT||!(P.layouts||[]).some(l=>l.id===shownId)){shownId=tgt.id;shownSlots=cur}
  else if(visKey(tgt.id,cur)!==visKey(shownId,shownSlots)){
    if(!trT){const mid=povTransition();if(!mid){shownId=tgt.id;shownSlots=cur}
      else trT=setTimeout(()=>{trT=null;shownId=povTarget().id;shownSlots=(S.pov.slots||[]).slice();paint()},mid)}}
  else shownSlots=cur;
  const L=(P.layouts||[]).find(l=>l.id===shownId)||tgt,items=L.items||[],slots=shownSlots||[],used=new Set();
  /* fond animé, percé sur les cadres Cam */
  const bgOn=items.length>0&&L.bg!==false;povBg.classList.toggle('off',!bgOn);
  if(bgOn){const holes=items.filter(i=>i.kind==='cam').map(i=>`<rect x="${i.x}" y="${i.y}" width="${i.w}" height="${i.h}" fill="black"/>`).join('');
    const mask=holes?`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs><mask id="m" maskUnits="userSpaceOnUse" x="0" y="0" width="1920" height="1080"><rect width="1920" height="1080" fill="white"/>${holes}</mask></defs><rect width="1920" height="1080" mask="url(#m)"/></svg>`)}")`:'';
    if(povBg._m!==mask){povBg._m=mask;povBg.style.webkitMaskImage=povBg.style.maskImage=mask;povBg.style.webkitMaskSize=povBg.style.maskSize=mask?'1920px 1080px':''}
    const word=esc(S.org||'KAELYX ESPORT'),gh=povBg.querySelector('[data-ghost]');if(gh._w!==word){gh._w=word;const half=Array.from({length:4},()=>`<span>${word}</span>`).join('');gh.innerHTML=half+half}
    const mk=povBg.querySelector('[data-mark]'),lu=img(S.brand.logo)||'/img/logo.png';if(mk._u!==lu){mk._u=lu;mk.innerHTML=`<img src="${lu}" alt="">`}}
  /* POV : un lecteur par joueur, gardé quand il change de place (pas de rechargement) */
  items.forEach((i,j)=>{if(i.kind!=='pov')return;const p=byId(slots[i.slot]);if(!p)return;const key='p'+p.id;if(used.has(key))return;used.add(key);
    const c=chan(p.twitch);let el=povEls[key];if(!el){el=document.createElement('div');el.className='pvw';povEls[key]=el;povBox.insertBefore(el,povDeco)}
    el._p=p;const wasMain=el._main,wasPark=el._park;el._main=i.slot===0;el._park=false;el.classList.remove('park');
    if(el._ch!==c){el._ch=c;if(c)povMount(el,c);else{el.innerHTML='<div class="pve">Chaîne Twitch non renseignée</div><span class="pvn"></span>';el._pl=null}}
    const full=i.w>=1920&&i.h>=1080;Object.assign(el.style,{left:i.x+'px',top:i.y+'px',width:i.w+'px',height:i.h+'px',zIndex:full?1:3});
    el.classList.toggle('framed',!full);el.classList.toggle('main',el._main);
    povAudio(el);if(wasMain!==el._main||wasPark)setTimeout(()=>povQuality(el),300)});
  /* préchargement des autres joueurs (6 au total) */
  if(P.preload!==false&&!MV){let n=used.size;(S.players||[]).forEach(p=>{const key='p'+p.id,c=chan(p.twitch);if(p.povOn===false||used.has(key)||!c||n>=6)return;n++;used.add(key);
    let el=povEls[key];if(!el){el=document.createElement('div');el.className='pvw';povEls[key]=el;povBox.insertBefore(el,povDeco)}
    el._p=p;el._main=false;if(el._ch!==c){el._ch=c;povMount(el,c)}
    if(!el._park){el._park=true;el._parkAt=Date.now();el.classList.add('park');el.classList.remove('main');povAudio(el);setTimeout(()=>povQuality(el),300)}})}
  for(const k in povEls)if(!used.has(k)){povEls[k].remove();delete povEls[k]}
  /* habillage : plaques, logos, cadres cam */
  const u=img(S.brand.logo)||'/img/logo.png';
  const deco=items.map(i=>{const s=`left:${i.x}px;top:${i.y}px;width:${i.w}px;height:${i.h}px`;
    if(i.kind==='plate'){const p=byId(slots[i.slot]);return p?plateHTML(i,p):''}
    if(i.kind==='logo')return`<div class="plg" style="${s};z-index:5"><img src="${u}" alt=""></div>`;
    if(i.kind==='cam')return`<div class="pcam" style="${s};z-index:3"></div>`;return''}).join('');
  if(povDeco._h!==deco){povDeco._h=deco;povDeco.innerHTML=deco}
}

/* ---------- overlay joueur /p/<id> (repris du Streampack V1) ---------- */
const SOCIAL_ICONS={x:'<path d="M4 4l16 16M20 4L4 20"/>',twitch:'<path d="M5 3h15v10l-4 4h-4l-3 3H7v-3H4V6zM11 8v4M15 8v4"/>'};
const icon=(n,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SOCIAL_ICONS[n]||''}</svg>`;
function kxFrame(w,h){const c=Math.round(Math.min(w,h)*.07),b=3,L=Math.round(Math.min(w,h)*.16),o=b/2,id='kxg'+w+'x'+h;
  const poly=`${c},${o} ${w-o},${o} ${w-o},${h-c} ${w-c},${h-o} ${o},${h-o} ${o},${c}`;
  const dur=Math.max(4,Math.min(16,2*(w+h)/260)).toFixed(2),delay=(-((w*7+h*13)%Number(dur))).toFixed(2);
  return`<svg class="kx-frame" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible" aria-hidden="true">
   <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9933CC"/><stop offset="1" stop-color="#561C73"/></linearGradient></defs>
   <polygon points="${poly}" fill="none" stroke="#2A2B2C" stroke-opacity=".6" stroke-width="${b+6}"/><polygon points="${poly}" fill="none" stroke="url(#${id})" stroke-width="${b}"/>
   <g class="kx-neon-run" style="--nd:${dur}s;--nl:${delay}s"><polygon class="halo" points="${poly}" pathLength="1000" stroke-width="${b+8}"/><polygon class="core" points="${poly}" pathLength="1000" stroke-width="${b}"/>
   <polygon class="halo b" points="${poly}" pathLength="1000" stroke-width="${b+8}"/><polygon class="core b" points="${poly}" pathLength="1000" stroke-width="${b}"/></g>
   <polygon points="0,0 ${c+o},0 0,${c+o}" fill="url(#${id})"/><polygon points="${w},${h} ${w-c-o},${h} ${w},${h-c-o}" fill="url(#${id})"/>
   <path d="M${w-L} -5 H${w+5} V${L}" fill="none" stroke="#F3F1F1" stroke-width="4"/><path d="M-5 ${h-L} V${h+5} H${L}" fill="none" stroke="#F3F1F1" stroke-width="4"/></svg>`}
function kxPlate(o){const lg=img(S.brand.logo)||'/img/logo.png',ph=img(o.photo);
  return`<div class="kxp ${o.right?'right':''} ${o.cls||''}" style="${o.style||''}"><div class="kxp-sq ${ph?'has-ph':''}">${ph?`<img class="ph" src="${ph}" alt="">`:''}<img src="${lg}" alt=""></div>
   <div class="kxp-main kx-neon-line bottom"><b class="kxp-name t-title">${esc(o.name)}</b>${o.meta?`<span class="kxp-meta t-label">${o.meta}</span>`:''}</div>
   ${o.handle?`<div class="kxp-hd">${o.handle}</div>`:''}<div class="kxp-cap" aria-hidden="true"><i></i><i></i><i></i></div></div>`}
const CAM_SIZES={s:[400,225],m:[480,270],l:[576,324],xl:[720,405]};
let plyKey='';
function lPlayer(){const id=decodeURIComponent(route.slice(2)),p=(S.players||[]).find(x=>x.id===id);if(!p)return'';
  const M=40,PLATE=72,GAP=12,[w,hh]=CAM_SIZES[p.camSize]||CAM_SIZES.m,pos=p.camPos||'bl',right=pos.endsWith('r'),top=pos.startsWith('t');
  const tk=p.showTicker&&S.layers.ticker&&(S.ticker.items||[]).some(Boolean)?66:0;
  const camX=right?1920-M-w:M,camY=top?M:1080-M-tk-PLATE-GAP-hh,plateY=p.camVisible?camY+hh+GAP:(top?M:1080-M-tk-PLATE),side=right?`right:${M}px`:`left:${M}px`;
  const tw=chan(p.twitch),handle=!p.showSocial?'':tw?icon('twitch',18)+esc(tw):p.x?icon('x',15)+esc(String(p.x).replace(/^@?/,'@')):'';
  const meta=[p.role||'Joueur',p.game].filter(Boolean).map(esc).join('<i></i>');
  const org=String(S.org||'KAELYX ESPORT').trim(),sp=org.indexOf(' '),tn=sp>0?org.slice(0,sp):org,ts=sp>0?org.slice(sp+1):'';
  return`<div class="ply" data-k="${esc(p.name+pos+p.camVisible+p.camSize)}">
   ${p.camVisible?`<div class="cam" style="left:${camX}px;top:${camY}px;width:${w}px;height:${hh}px">${kxFrame(w,hh)}</div>`:''}
   ${kxPlate({name:p.name,meta,photo:p.photo,handle,right,cls:'plate kxp-in',style:`${side};top:${plateY}px;${p.camVisible?`width:${w}px`:'min-width:420px'};--d:.15s`})}
   ${p.showTag?`<div class="tag" style="${right?`left:${M}px`:`right:${M}px`};top:${M}px"><div class="tag-logo"><img src="${img(S.brand.logo)||'/img/logo.png'}" alt=""></div>
    <div class="tag-txt"><b>${esc(tn)}</b>${ts?`<small>${esc(ts)}</small>`:''}</div>${p.game?`<span class="kx-tag">${esc(p.game)}</span>`:''}</div>`:''}</div>`}
function lPlayerTk(){const id=decodeURIComponent(route.slice(2)),p=(S.players||[]).find(x=>x.id===id);return p&&p.showTicker?lTk():''}

/* une URL = une source OBS */
/* son des alertes : joué par une seule source OBS, jamais dans l'aperçu de l'appli */
const PREVIEW=new URLSearchParams(location.search).has('apercu');
let lastAlert=null,audio=null,fadeT=null;
/* fondu : le son s'arrête en douceur quand l'alerte quitte l'écran */
function fadeOut(au,after){clearTimeout(fadeT);fadeT=setTimeout(()=>{const v0=au.volume,t0=Date.now();
  const st=setInterval(()=>{const k=Math.min(1,(Date.now()-t0)/700);au.volume=v0*(1-k);if(k>=1){clearInterval(st);au.pause()}},40)},after)}
function alertSound(){const a=S.fx&&S.fx.alert,so=S.sound;if(!a||!so)return;
  if(lastAlert===null){lastAlert=a.at;return}
  if(a.at===lastAlert)return;lastAlert=a.at;
  if(PREVIEW||route!==(so.src||'alertes')||so.on===false)return;
  const t=so.types&&so.types[a.type]||{};if(t.on===false)return;
  if(Date.now()-a.at>3000)return;
  try{if(audio)audio.pause();audio=new Audio('/sons/'+a.type+'?v='+(t.v||0));audio.volume=Math.max(0,Math.min(1,(Number(so.master)||0)/100*(t.vol==null?1:Number(t.vol)/100)));audio.play().catch(()=>{});if(so.cut!==false)fadeOut(audio,Math.max(500,(Number(S.fx.alertDur)||6)*1000-700))}catch(e){}}
const route=(location.pathname.replace(/^\/+|\/+$/g,'')||'tout');
const FIXED={starting:'starting',pause:'pause',victoire:'winner',fin:'ending',classement:'leaderboard',technique:'tech',chatting:'chatting'};
function layersFor(){
  const sc=S.program;
  if(FIXED[route])return[['bg',()=>lBg(FIXED[route])]];
  if(route.startsWith('p/'))return[['pl',lPlayer],['tk',lPlayerTk]];
  switch(route){
    case'pov':case'replay':return[];
    case'alertes':return[['al',lAl]];
    case'stinger':return[['sg',lSt]];
    case'sponsors':return[['sp',lSp]];
    case'objectif':return[['go',lGo]];
    case'scenes':return[['bg',()=>lBg(sc)]];
    case'scoreboard':return[['sc',lSc],['fn',lFn]];
    case'lower-third':return[['lt',lLt]];
    case'ticker':return[['tk',lTk]];
    case'casters':return[['tk',lTk]];
    case'casters-pip':case'cam':return[];
    default:{const live=sc==='live',side=['live','pause'].includes(sc);
      return[['bg',()=>lBg(sc)],['fn',()=>live?lFn():''],['sc',()=>live?lSc():''],['cs',()=>side?lCs():''],['lt',()=>['live','starting','pause'].includes(sc)?lLt():''],['tk',()=>sc==='winner'?'':lTk()],['sp',()=>side?lSp():''],['go',()=>side?lGo():''],['al',lAl],['sg',lSt]]}
  }
}
/* ---------- Scènes plein écran façon V1 (Starting soon, Pause, Fin, Problème technique, Just chatting) ---------- */
const SCN_KEYS=['starting','pause','ending','tech','chatting'];
const SCN_DEF={starting:{kicker:'Le live commence',title:'Starting soon'},pause:{kicker:'Petite pause',title:'On revient'},ending:{kicker:"Merci d'avoir suivi",title:'Stream terminé'},tech:{kicker:'Problème technique',title:'On règle ça'},chatting:{kicker:'En direct',title:'Just chatting',chat:true}};
const SCN_DONE={starting:"C'est parti !",pause:'On revient !',tech:'On revient !',ending:'À bientôt !'};
const SCN_CAM={x:64,y:168,w:1200,h:675},SCN_CHAT={x:1328,y:168,w:528,h:840};
const SCN_ICON={x:'<path d="M4 4l16 16M20 4L4 20"/>',twitch:'<path d="M5 3h15v10l-4 4h-4l-3 3H7v-3H4V6zM11 8v4M15 8v4"/>',tiktok:'<path d="M14 3v11a4 4 0 1 1-4-4M14 3c0 3 2 5 5 5"/>',youtube:'<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9l5 3-5 3z"/>',discord:'<path d="M7 7c3-1.4 7-1.4 10 0l2 9c-2 1.6-4 2.3-5 2.5L13 17h-2l-1 1.5C9 18.3 7 17.6 5 16zM9.5 12.5h.01M14.5 12.5h.01"/>'};
const scnIcon=(k,s)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SCN_ICON[k]||''}</svg>`;
let scnGid=0;
function scnFrame(w,h,c,o={}){const id='scg'+(++scnGid),b=o.border||3,L=Math.round(Math.min(w,h)*.16),q=b/2;
  const poly=`${c},${q} ${w-q},${q} ${w-q},${h-c} ${w-c},${h-q} ${q},${h-q} ${q},${c}`;
  const br=o.brackets===false?'':`<path d="M${w-L} -5 H${w+5} V${L}" fill="none" stroke="#F3F1F1" stroke-width="4"/><path d="M-5 ${h-L} V${h+5} H${L}" fill="none" stroke="#F3F1F1" stroke-width="4"/>`;
  const dur=Math.max(4,Math.min(16,2*(w+h)/260)).toFixed(2);
  return`<svg class="kx-frame" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" style="position:absolute;left:0;top:0;overflow:visible" aria-hidden="true">
   <defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9933CC"/><stop offset="1" stop-color="#561C73"/></linearGradient></defs>
   <polygon points="${poly}" fill="none" stroke="#2A2B2C" stroke-opacity=".6" stroke-width="${b+6}"/><polygon points="${poly}" fill="none" stroke="url(#${id})" stroke-width="${b}"/>
   <g class="kx-neon-run" style="--nd:${dur}s"><polygon class="halo" points="${poly}" pathLength="1000" stroke-width="${b+8}"/><polygon class="core" points="${poly}" pathLength="1000" stroke-width="${b}"/><polygon class="halo b" points="${poly}" pathLength="1000" stroke-width="${b+8}"/><polygon class="core b" points="${poly}" pathLength="1000" stroke-width="${b}"/></g>
   <polygon points="0,0 ${c+q},0 0,${c+q}" fill="url(#${id})"/><polygon points="${w},${h} ${w-c-q},${h} ${w},${h-c-q}" fill="url(#${id})"/>${br}</svg>`}
function scnHoles(el,polys){if(!polys.length){el.style.webkitMaskImage=el.style.maskImage='';return}
  const d='M0 0H1920V1080H0Z '+polys.map(p=>'M'+p.map(x=>x.join(' ')).join(' L')+'Z').join(' ');
  const u=`url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><path fill-rule="evenodd" d="${d}"/></svg>`)}")`;
  el.style.webkitMaskImage=el.style.maskImage=u;el.style.webkitMaskSize=el.style.maskSize='100% 100%'}
const scnCham=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
function scnTitle(t){const ws=String(t||'').split(' ').filter(Boolean);let i=0;
  const w=x=>`<span class="w">${[...x].map(c=>`<span class="ch" style="--i:${i++}">${esc(c)}</span>`).join('')}</span>`;
  if(ws.length<2)return ws.map(w).join(' ');const last=ws.pop();return ws.map(w).join(' ')+'<br><span class="last">'+w(last)+'</span>'}
let scnBox=null,scnBg=null,scnC=null,scnSilk=null,scnKey='',scnCur='';
function scnBuild(){scnBox=document.createElement('div');scnBox.className='scn';
  scnBox.innerHTML=`<div class="bg"><canvas class="silk" data-silk></canvas><div class="halo"></div><div class="grid-bg"></div><canvas data-stars></canvas><div class="ghost" data-ghost></div>
   <div class="band" style="left:1720px"></div><div class="band thin" style="left:1660px"></div><div class="band hair" style="left:1610px"></div><div class="vignette"></div><i class="shine"></i>
   <i class="corner tl"></i><i class="corner tr"></i><i class="corner bl"></i><i class="corner br"></i></div><div class="scnc"></div>`;
  st.prepend(scnBox);scnBg=scnBox.querySelector('.bg');scnC=scnBox.querySelector('.scnc');
  starfield(scnBox.querySelector('[data-stars]'),120);
  try{if(typeof KXFX!=='undefined'&&!MV)scnSilk=KXFX.silk(scnBox.querySelector('[data-silk]'),{focus:[1340/1920,.5],strength:1})}catch(e){}
  if(!scnSilk)scnSilk={speed(){},strength(){},focus(){}}}
const scnData=k=>Object.assign({},SCN_DEF[k],((S.scenes||{})[k])||{});
function scnSocials(){const so=S.socials||{};return[['twitch',so.twitch],['x',so.x],['youtube',so.youtube],['tiktok',so.tiktok],['discord',so.discord]].filter(x=>x[1])}
function paintScene(k){
  const on=SCN_KEYS.includes(k)||k==='leaderboard';
  if(!on){if(scnBox){scnBox.classList.remove('on');scnCur=''}return}
  if(!scnBox)scnBuild();scnBox.classList.add('on');
  const d=scnData(k),logoU=img(S.brand&&S.brand.logo)||'/img/logo.png',ch=((S.twitch||{}).channel||'').trim().toLowerCase(),org=S.org||'KAELYX ESPORT';
  const key=JSON.stringify([k,d,logoU,ch,org,scnSocials()]);
  if(key===scnKey)return;const enter=scnCur!==k||!scnKey;scnKey=key;scnCur=k;
  const gh=scnBox.querySelector('[data-ghost]'),half=Array.from({length:4},()=>`<span>${esc(org)}</span>`).join('');gh.innerHTML=half+half;
  const [o1,...o2]=org.split(' '),clock=`<span class="clock"><i></i><span data-clock></span></span>`;
  const soc=scnSocials().map(([n,h])=>`<div class="ssoc">${scnIcon(n,20)}${esc(h)}</div>`).join('');
  scnBox.classList.toggle('chatting',k==='chatting');
  const hx=k==='chatting'?1600:k==='leaderboard'?960:1340;scnBox.querySelector('.bg > .halo').style.setProperty('--hx',hx+'px');scnSilk.focus&&scnSilk.focus(hx/1920,.5);
  if(k==='chatting'){const live=d.chat!==false,C=SCN_CAM,H=SCN_CHAT;
    scnHoles(scnBg,[scnCham(C.x,C.y,C.w,C.h),...(live?[]:[scnCham(H.x,H.y,H.w,H.h)])]);
    const chat=!live?'':ch?`<div class="panel"></div><iframe class="tw" src="https://www.twitch.tv/embed/${encodeURIComponent(ch)}/chat?parent=localhost&darkpopout" title="Chat"></iframe>`:`<div class="panel"></div><div class="chat-empty">Renseigne ta chaîne dans l'onglet Twitch pour afficher le chat ici.</div>`;
    scnC.innerHTML=`<div class="chat-head"><img src="${logoU}" alt=""><div class="claws" style="--h:44px"><i></i><i></i><i></i></div><div><div class="t-label">${esc(d.kicker)}</div><h1 class="t-title">${esc(d.title)}</h1></div></div>
     <div class="chat-top">${clock}</div>
     <div class="chat-cam" style="left:${C.x}px;top:${C.y}px;width:${C.w}px;height:${C.h}px">${scnFrame(C.w,C.h,56,{border:4})}<span class="tab" style="right:28px;bottom:-17px"><i></i>En direct</span></div>
     <div class="chat-box" style="left:${H.x}px;top:${H.y}px;width:${H.w}px;height:${H.h}px">${chat}${scnFrame(H.w,H.h,32,{brackets:false})}<span class="tab" style="left:22px;top:-17px">${scnIcon('twitch',16)}Chat</span></div>
     <div class="ssocials" style="position:absolute;left:${C.x}px;top:${C.y+C.h+44}px">${soc}</div>`;
  }else if(k==='leaderboard'){scnHoles(scnBg,[]);
    scnC.innerHTML=`<div class="top"><div class="claws"><i></i><i></i><i></i></div><span class="t-label">${esc(o1)} <em>${esc(o2.join(' '))}</em></span><i class="top-line"></i>${clock}</div><div class="fnbig"><div data-fnb></div></div>`;
  }else{scnHoles(scnBg,[]);
    scnC.innerHTML=`<div class="top"><div class="claws"><i></i><i></i><i></i></div><span class="t-label">${esc(o1)} <em>${esc(o2.join(' '))}</em></span><i class="top-line"></i>${clock}</div>
     <div class="mark"><div class="glow"></div>
      <svg class="dial" viewBox="0 0 820 820" aria-hidden="true"><circle cx="410" cy="410" r="404" stroke="rgba(201,204,209,.12)" stroke-width="1"/><circle cx="410" cy="410" r="396" stroke="rgba(201,204,209,.22)" stroke-width="10" stroke-dasharray="1.5 18.24"/><circle cx="410" cy="410" r="396" stroke="rgba(153,51,204,.75)" stroke-width="10" stroke-dasharray="1.5 98.66" stroke-dashoffset="-6"/></svg>
      <div class="inner"><i></i><i></i><i></i><i></i></div><div class="spin"><div class="ring"></div></div>
      <svg class="neon-ring" viewBox="0 0 620 620" aria-hidden="true"><g class="kx-neon-run"><circle class="halo" cx="310" cy="310" r="309" pathLength="1000" stroke-width="8"/><circle class="core" cx="310" cy="310" r="309" pathLength="1000" stroke-width="2"/><circle class="halo b" cx="310" cy="310" r="309" pathLength="1000" stroke-width="8"/><circle class="core b" cx="310" cy="310" r="309" pathLength="1000" stroke-width="2"/></g></svg>
      <div class="lg"><img class="logo" src="${logoU}" alt=""><div class="glint" style="-webkit-mask-image:url(&quot;${logoU}&quot;);mask-image:url(&quot;${logoU}&quot;)"></div></div></div>
     <div class="copy"><div class="kicker"><div class="claws"><i></i><i></i><i></i></div><span class="t-label">${esc(d.kicker)}</span></div>
      <h1 class="title t-title">${scnTitle(d.title)}</h1>
      ${d.subtitle?`<p class="sub">${esc(d.subtitle)}</p>`:'<div></div>'}
      <div class="count" data-count></div>
      <div>${d.next?`<div class="next"><b>À suivre<em>»</em></b><span>${esc(d.next)}</span></div>`:''}<div class="ssocials">${soc}</div></div></div>`;
    scnCount(true)}
  scnC.classList.remove('enter');if(enter&&!MV){void scnC.offsetWidth;scnC.classList.add('enter')}
  scnClock()}
function scnClock(){if(!scnBox)return;scnBox.querySelectorAll('[data-clock]').forEach(e=>e.innerHTML=`<b>${new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</b>`)}
const scnDigit=v=>`<div class="digit" data-v="${v}"><span class="h up"><b>${v}</b></span><span class="h dn"><b>${v}</b></span><span class="h fu"><b>${v}</b></span><span class="h fd"><b>${v}</b></span></div>`;
function scnSetDigit(el,v){const old=el.dataset.v;if(old===v)return;el.dataset.v=v;const q=c=>el.querySelector(c+' b');
  q('.up').textContent=v;q('.dn').textContent=old;q('.fu').textContent=old;q('.fd').textContent=v;
  el.classList.remove('flip');void el.offsetWidth;el.classList.add('flip');
  clearTimeout(el._t);el._t=setTimeout(()=>{q('.dn').textContent=v;q('.fu').textContent=v;el.classList.remove('flip')},660)}
let scnCdKey='';
function scnCount(force){const box=scnBox&&scnBox.querySelector('[data-count]');if(!box)return;
  const c=(S.cd||{})[scnCur]||{},end=Number(c.t)||0,left=Math.max(0,Math.round((end-Date.now())/1000));
  const ck=end+':'+(c.s||0);if(ck!==scnCdKey){scnCdKey=ck;force=true}
  if(!end){box.innerHTML='';box.style.display='none';box.classList.remove('final');scnSilk.speed(1);scnSilk.strength(1);return}
  box.style.display='flex';
  if(!left){if(!box.dataset.done){box.dataset.done='1';box.classList.remove('final');box.innerHTML=`<div class="done t-title">${SCN_DONE[scnCur]||'On arrive !'}</div>`;
    scnSilk.speed(1.4);scnSilk.strength(1.25);setTimeout(()=>{scnSilk.speed(1);scnSilk.strength(1)},6000)}return}
  const mm=String(Math.min(99,Math.floor(left/60))).padStart(2,'0'),ss=String(left%60).padStart(2,'0');
  const charge=Math.max(0,Math.min(1,(60-left)/60));scnSilk.speed(1+charge*2.2);scnSilk.strength(1+charge*.5);
  box.classList.toggle('final',left<=10);
  const total=Math.max(1,(end-(Number(c.s)||end-left*1000))/1000),pct=Math.max(0,Math.min(100,left/total*100));
  if(force||box.dataset.done||!box.querySelector('.scd')){delete box.dataset.done;
    const grp=(a,l)=>`<div class="cd-grp"><div class="digits">${scnDigit(a[0])}${scnDigit(a[1])}</div><span class="cd-l">${l}</span></div>`;
    box.innerHTML=`<div class="scd">${grp(mm,'MIN')}<span class="colon"><i></i><i></i></span>${grp(ss,'SEC')}</div><div class="cd-bar"><i style="width:${pct}%"></i></div>`;return}
  const now=mm+ss;box.querySelectorAll('.digit').forEach((d,i)=>scnSetDigit(d,now[i]));box.querySelector('.cd-bar i').style.width=pct+'%'}
setInterval(()=>{if(scnCur&&S){scnCount();scnClock()}},1000);

/* ---------- Classement Fortnite (comme la V1) ---------- */
const FRH=48;let fnBox=null,fnEls=new Map(),fnPrevP={},fnPrevR={};
const restartC=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
function roll(el,to,ms=900){if(!el)return;to=Number(to)||0;const from=Number(el.dataset.v??0);el.dataset.v=to;cancelAnimationFrame(el._roll);
  if(from===to){el.textContent=to;return}const t0=performance.now(),step=n=>{const k=Math.min(1,(n-t0)/ms),e=1-Math.pow(1-k,3);el.textContent=Math.round(from+(to-from)*e);if(k<1)el._roll=requestAnimationFrame(step)};el._roll=requestAnimationFrame(step)}
function paintBoard(){const host=st.querySelector('[data-fnb]');
  if(!host){fnBox=null;return}
  if(host.firstElementChild!==fnBox||!fnBox){host.innerHTML=`<div class="fnboard kx-neon-box in" style="--nd:9s"><div class="b-head"><div class="b-ev"><img src="${img(S.brand&&S.brand.logo)||'/img/logo.png'}" alt=""><b data-ev></b></div>
     <div class="b-game"><small>GAME</small><span><i data-g style="font-style:normal"></i>/<i data-gs style="font-style:normal"></i></span></div></div>
     <div class="b-cols"><span style="text-align:center">#</span><span>Équipe</span><span>Élim</span><span>Pts</span></div><div class="rows" data-rows></div><div class="b-foot"></div></div>`;
    fnBox=host.firstElementChild;fnEls=new Map();fnPrevP={};fnPrevR={}}
  fnBox.querySelector('[data-ev]').textContent=S.match.event||'';
  roll(fnBox.querySelector('[data-g]'),S.match.gameNo,500);fnBox.querySelector('[data-gs]').textContent=Number(S.fn.games)||0;
  const rows=fnRank(),box=fnBox.querySelector('[data-rows]');box.style.setProperty('--n',rows.length);const seen=new Set();
  rows.forEach((r,k)=>{let el=fnEls.get(r.i);
    if(!el){el=document.createElement('div');el.className='row';el.innerHTML='<span class="rk"></span><span class="nm"></span><span class="el"></span><span class="pt"></span><i class="plus"></i><i class="ar"></i>';el.style.transform=`translateY(${k*FRH}px)`;box.appendChild(el);fnEls.set(r.i,el)}
    seen.add(r.i);el.style.setProperty('--k',k);el.style.transform=`translateY(${k*FRH}px)`;
    el.classList.toggle('lead',k===0);el.classList.toggle('podium',k<3);el.classList.toggle('odd',k%2===1);
    el.querySelector('.rk').textContent=k+1;el.querySelector('.nm').textContent=r.name;
    roll(el.querySelector('.el'),r.kills,600);roll(el.querySelector('.pt'),r.pts,900);
    const bf=fnPrevP[r.i];if(bf!==undefined&&r.pts>bf){el.querySelector('.plus').textContent='+'+(r.pts-bf);restartC(el,'gain')}
    const pr=fnPrevR[r.i];if(pr!==undefined&&pr!==k){el.classList.remove('up','down');void el.offsetWidth;el.classList.add(pr>k?'up':'down')}});
  for(const[i,el]of fnEls)if(!seen.has(i)){el.remove();fnEls.delete(i)}
  const big=host.closest('.fnbig');if(big)big.style.setProperty('--sc',Math.min(2.1,820/(94+rows.length*FRH+4)).toFixed(3));
  fnPrevP=Object.fromEntries(rows.map(r=>[r.i,r.pts]));fnPrevR=Object.fromEntries(rows.map((r,k)=>[r.i,k]))}
/* ---------- Casters (comme la V1) : desk plein écran, petites cams sur le jeu, cadre webcam ---------- */
const DESK={1:{w:1152,h:648,gap:0,y:210},2:{w:860,h:484,gap:72,y:250},3:{w:576,h:324,gap:32,y:320}};
const PIP_SIZES={s:[320,180],m:[384,216],l:[480,270]};
let dkBox=null,dkBg=null,dkRoot=null,dkKey='',dkLay='',dkPrev=null;
function dkBuild(){dkBox=document.createElement('div');dkBox.className='desk';
  dkBox.innerHTML=`<div class="dbg"><canvas class="silk"></canvas><div class="halo"></div><div class="grid-bg"></div><div class="band" style="left:1780px"></div><div class="band thin" style="left:1730px"></div><div class="band hair" style="left:1686px"></div></div><div class="droot"></div>`;
  st.prepend(dkBox);dkBg=dkBox.querySelector('.dbg');dkRoot=dkBox.querySelector('.droot');
  try{if(typeof KXFX!=='undefined'&&!MV)KXFX.silk(dkBox.querySelector('.silk'),{focus:[.5,.5],strength:.85})}catch(e){}}
const dkChars=t=>{let i=0;return String(t??'').split(' ').map(w=>`<span class="kx-w">${[...w].map(c=>`<span class="kx-ch" style="--i:${i++}">${esc(c)}</span>`).join('')}</span>`).join(' ')};
const TW_ICO=s=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 3h15v10l-4 4h-4l-3 3H7v-3H4V6zM11 8v4M15 8v4"/></svg>`;
function paintDesk(){
  const mode=route==='casters'?'desk':route==='casters-pip'?'pip':route==='cam'?'cam':'';
  if(!mode){if(dkBox)dkBox.style.display='none';return}
  if(!dkBox)dkBuild();dkBox.style.display='';dkBg.style.display=mode==='desk'?'':'none';
  const D=S.desk||{},list=(S.casters||[]).slice(0,3),n=Math.min(3,Math.max(1,list.length||2));
  const items=list.length?list.map((c,i)=>({...c,name:c.name||'Caster '+(i+1)})):Array.from({length:n},(_,i)=>({name:'Caster '+(i+1),role:'Caster'}));
  const m=S.match||{},[A,B]=m.teams||[{},{}],cf=S.camframe||{},lg=img(S.brand&&S.brand.logo)||'/img/logo.png';
  const key=JSON.stringify([mode,items,D,A.name,A.logo,B.name,B.logo,m.format,cf,lg]);
  const lay=mode+n+D.pipPos+D.pipSize+(mode==='cam'?cf.w+'x'+cf.h:'');
  if(key!==dkKey){const enter=lay!==dkLay;dkKey=key;dkLay=lay;let html='',boxes=[];
    if(mode==='cam'){const nm=v=>{const x=Number(v);return x>=80&&x<=1920?x:0},w=nm(cf.w)||640,h=nm(cf.h)||360,fw=w-12,fh=h-12,nh=Math.round(Math.max(34,Math.min(64,fh*.15)));
      html=`<div class="dcam" style="left:6px;top:6px;width:${fw}px;height:${fh}px">${kxFrame(fw,fh)}${cf.name?kxPlate({name:cf.name,meta:cf.sub?esc(cf.sub):'',cls:'dname kxp-in',style:`--ph:${nh}px;--d:.2s`}):''}</div>`}
    else{if(mode==='pip'){const[w,h]=PIP_SIZES[D.pipSize]||PIP_SIZES.m,ph=48,gap=16,M=40,pos=D.pipPos||'tr',total=n*w+(n-1)*gap,x0=pos.endsWith('r')?1920-M-total:M,y=pos.startsWith('t')?M:1080-M-ph-10-h;
        items.forEach((c,i)=>boxes.push({c,x:x0+i*(w+gap),y,w,h,ph}))}
      else{const L=DESK[n],total=n*L.w+(n-1)*L.gap,x0=Math.round((1920-total)/2);items.forEach((c,i)=>boxes.push({c,x:x0+i*(L.w+L.gap),y:L.y,w:L.w,h:L.h,ph:72}));
        html+=`<div class="dhead"><img src="${lg}" alt=""><div class="claws" style="--h:44px"><i></i><i></i><i></i></div><div><div class="t-label">${esc(D.kicker)}</div><div class="mask"><h1 class="t-title">${dkChars(D.title)}</h1></div></div></div>`;
        if(D.showScore!==false&&A.name&&B.name)html+=`<div class="dscore"><div class="dtm a">${img(A.logo)?`<img src="${img(A.logo)}" alt="">`:''}${esc(A.name)}</div><div class="dsc a" data-sa>${dkPrev?dkPrev.a:0}</div><div class="dlb">${'BO'+(Number(m.format)||1)}</div><div class="dsc" data-sb>${dkPrev?dkPrev.b:0}</div><div class="dtm b">${esc(B.name)}${img(B.logo)?`<img src="${img(B.logo)}" alt="">`:''}</div></div>`;
        scnHoles(dkBg,boxes.map(b=>scnCham(b.x,b.y,b.w,b.h)))}
      html+=boxes.map((b,k)=>`<div class="dcam" style="left:${b.x}px;top:${b.y}px;width:${b.w}px;height:${b.h}px">${kxFrame(b.w,b.h)}</div>`+
        kxPlate({name:b.c.name,meta:b.c.role?esc(b.c.role):'',handle:b.c.handle?TW_ICO(Math.round(b.ph*.26))+esc(String(b.c.handle).replace(/^@/,'')):'',cls:'dplate'+(enter?' kxp-in':''),style:`left:${b.x}px;top:${b.y+b.h+(mode==='pip'?10:14)}px;width:${b.w}px;--ph:${b.ph}px;--d:${(.15+k*.1).toFixed(2)}s`})).join('')}
    dkRoot.innerHTML=html;dkRoot.classList.remove('enter');if(enter){void dkRoot.offsetWidth;dkRoot.classList.add('enter')}}
  const a=Number(A.score)||0,b=Number(B.score)||0,sA=dkRoot.querySelector('[data-sa]'),sB=dkRoot.querySelector('[data-sb]');
  if(sA&&sB){roll(sA,a,600);roll(sB,b,600);if(dkPrev&&a>dkPrev.a)restartC(sA,'hit');if(dkPrev&&b>dkPrev.b)restartC(sB,'hit')}
  dkPrev={a,b}}

/* ---------- Lower third (comme la V1) ---------- */
let ltEl=null,ltShown=false,ltOutT=0,ltN=-1,ltMarkK='',ltName=null;
function ltChars(t){let i=0;return String(t??'').split(' ').map(w=>`<span class="kx-w">${[...w].map(c=>`<span class="kx-ch" style="--i:${i++}">${esc(c)}</span>`).join('')}</span>`).join(' ')}
function paintLt(){const host=st.querySelector('[data-lth]');
  if(!host){ltEl=null;return}
  if(!ltEl||ltEl.parentNode!==host){host.innerHTML=`<div class="vlt"><div class="lt-mark"><div class="lt-mk"></div></div><div class="lt-body"><div class="lt-name"><div class="mask"><span class="t-title"></span></div><i class="lt-edge"></i></div><div class="lt-title kx-neon-line"><span></span></div></div><div class="lt-cap" aria-hidden="true"><i></i><i></i><i></i></div></div>`;
    ltEl=host.firstElementChild;ltShown=false;ltN=-1;ltMarkK='';ltName=null}
  const L=S.lower||{},name=String(L.title||''),pl=(S.players||[]).find(p=>img(p.photo)&&p.name&&p.name.trim().toLowerCase()===name.trim().toLowerCase());
  const mk=(pl?img(pl.photo):'')+'|'+(img(S.brand&&S.brand.logo)||'');
  if(mk!==ltMarkK){ltMarkK=mk;const m=ltEl.querySelector('.lt-mk');m.classList.toggle('has-ph',!!pl);m.innerHTML=(pl?`<img class="ph" src="${img(pl.photo)}" alt="">`:'')+`<img src="${img(S.brand&&S.brand.logo)||'/img/logo.png'}" alt="">`}
  if(name!==ltName){ltName=name;ltEl.querySelector('.lt-name .t-title').innerHTML=ltChars(name)}
  ltEl.querySelector('.lt-title span').textContent=L.sub||'';ltEl.querySelector('.lt-title').style.display=L.sub?'':'none';
  const on=!!(S.layers&&S.layers.lower),n=Number(L.n)||0;
  if(on&&(!ltShown||n!==ltN)){clearTimeout(ltOutT);ltEl.classList.remove('out','in');void ltEl.offsetWidth;ltEl.classList.add('in');ltShown=true}
  else if(!on&&ltShown){ltEl.classList.remove('in');ltEl.classList.add('out');ltShown=false;ltOutT=setTimeout(()=>ltEl&&ltEl.classList.remove('out'),900)}
  ltN=n}
/* ---------- Replay : tampon de relecture Streamlabs, rejoué dans la POV ---------- */
const RP_COVER=1200;let rpBox=null,rpVid=null,rpMv=null,rpBand=null,rpCur='',rpInDone='',rpOutDone='',rpPlayed='';
function rpBuild(){rpBox=document.createElement('div');rpBox.className='rpb';
  rpBox.innerHTML=`<div class="rp-fr"><video class="rp-mv" playsinline preload="auto"></video></div><div class="rp-band"><span class="rp-tag"><i></i>Replay</span><b class="rp-nm"></b><span class="rp-slow">Ralenti</span><span class="rp-cap"><i></i><i></i><i></i></span></div><video class="rp-vid" src="/img/kaelyx-stinger.webm" muted playsinline preload="auto"></video>`;
  st.appendChild(rpBox);rpVid=rpBox.querySelector('.rp-vid');rpMv=rpBox.querySelector('.rp-mv');rpBand=rpBox.querySelector('.rp-band');
  rpVid.addEventListener('ended',()=>rpVid.classList.remove('on'))}
function rpSting(){if(!rpVid)return;try{rpVid.currentTime=0;rpVid.classList.add('on');rpVid.play().catch(()=>rpVid.classList.remove('on'))}catch(e){}}
function paintReplay(){
  if(!['replay','pov','tout'].includes(route)||MV){if(rpBox)rpBox.style.display='none';return}
  const R=S.replay||{},at=Number(R.at)||0,rate=Math.max(.25,Math.min(1,Number(R.rate)||1)),dur=(Number(R.dur)||0)/rate*1000,stop=Number(R.stop)||0;
  const end=stop&&stop>at?Math.min(stop,at+RP_COVER+dur):at+RP_COVER+dur,t=Date.now();
  if(!(at&&R.src&&t<end+400)){if(rpBox){rpBox.style.display='none';if(rpCur){try{rpMv.pause();rpMv.removeAttribute('src');rpMv.load()}catch(e){}rpCur=''}}return}
  if(!rpBox)rpBuild();rpBox.style.display='';
  const key=at+'|'+R.src;
  if(rpCur!==key){rpCur=key;rpInDone='';rpOutDone='';rpPlayed='';rpBox.querySelector('.rp-fr').classList.remove('on');rpBand.classList.remove('on');
    rpMv.src=R.src;rpMv.muted=PREVIEW||R.sound===false;rpMv.volume=Math.max(0,Math.min(1,(Number(R.vol)??80)/100));rpMv.playbackRate=rate;
    rpBox.querySelector('.rp-nm').textContent=R.name||'';rpBand.classList.toggle('slow',rate<1)}
  if(rpInDone!==key&&t>=at&&t<at+RP_COVER){rpInDone=key;rpSting()}
  const covered=rpPlayed===key||!rpVid.classList.contains('on')||rpVid.currentTime>=RP_COVER/1000-.05||t>=at+RP_COVER+1500;
  const shown=t>=at+RP_COVER&&t<end&&covered;rpBox.querySelector('.rp-fr').classList.toggle('on',shown);rpBand.classList.toggle('on',shown);
  if(shown&&rpPlayed!==key){rpPlayed=key;try{rpMv.currentTime=0;rpMv.playbackRate=rate;rpMv.play().catch(()=>{rpMv.muted=true;rpMv.play().catch(()=>{})})}catch(e){}}
  if(rpOutDone!==key&&t>=end-RP_COVER&&t<end){rpOutDone=key;rpSting()}
  if(t>=end){try{rpMv.pause()}catch(e){}}}
const st=document.getElementById('st');
function paint(){
  if(!S||!S.match)return;
  if(route==='pov')paintPov();
  paintScene(FIXED[route]||((route==='tout'||route==='scenes')?S.program:''));
  paintBoard();
  paintDesk();
  paintLt();
  paintReplay();
  alertSound();
  const L=layersFor();
  L.forEach(([k,f])=>{let el=st.querySelector(`[data-l="${k}"]`);if(!el){el=document.createElement('div');el.dataset.l=k;st.appendChild(el)}
    let h='';try{h=f()}catch(e){h=''}if(el._h!==h){el._h=h;el.innerHTML=h;
      if(k==='pl'){const d=el.querySelector('.ply');const key=d?d.dataset.k:'';if(key!==plyKey){plyKey=key;if(d)d.classList.add('enter')}else if(d)d.querySelectorAll('.kxp-in').forEach(n=>n.classList.remove('kxp-in'))}}});
  tick();
}
function tick(){const now=Date.now();st.querySelectorAll('.cd').forEach(e=>{const t=Number(e.dataset.t);e.textContent=t?mmss(t-now):'00:00'})}
function fit(){const w=innerWidth,h=innerHeight,s=Math.min(w/1920,h/1080);st.style.setProperty('--s',s);st.style.setProperty('--x',(w-1920*s)/2+'px');st.style.setProperty('--y',(h-1080*s)/2+'px')}
addEventListener('resize',fit);fit();
if(MV&&document.fonts)document.fonts.ready.then(()=>setTimeout(()=>{scnKey='';if(S&&S.match)paint()},100));
/* Multivue de l'application : l'état arrive de la fenêtre parente (pas de connexion au serveur, limitée à 6 par navigateur) */
if(MV&&window.parent!==window)addEventListener('message',e=>{if(e.source!==window.parent||!e.data||!e.data.kcsState)return;try{S=JSON.parse(e.data.kcsState)}catch(x){return}paint()});
else{const es=new EventSource('/events?r='+encodeURIComponent(route)+(PREVIEW?'&ap':''));es.onmessage=e=>{try{S=JSON.parse(e.data)}catch(x){return}paint()}}
setInterval(tick,250);
setInterval(()=>{if(S&&S.match)paint()},300);
}
