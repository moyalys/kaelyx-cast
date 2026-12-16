{
const SOC=[['Twitch','kaelyx_esport'],['X','@kaelyxesport'],['YouTube','@KaelyxEsport'],['TikTok','@kaelyx_esport'],['Discord','discord.gg/jqdKguhnqK']];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const col=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#9933cc';
const img=u=>/^data:image\//.test(u||'')?u:'';
const mmss=ms=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(x).padStart(2,'0')};
let S=null;

function placeMap(){const m={};String(S.fn.place).split(',').forEach(x=>{const[a,b]=x.split(':').map(Number);if(a)m[a]=b||0});return m}
function fnRank(){const pm=placeMap(),k=Number(S.fn.kill)||0;
  return S.fn.teams.map((t,i)=>{let pts=0,kills=0,wins=0;(t.res||[]).slice(0,S.fn.games).forEach(r=>{const p=Number(r.p)||0,kk=Number(r.k)||0;if(p)pts+=pm[p]||0;if(p===1)wins++;pts+=kk*k;kills+=kk});return{i,name:t.name,pts,kills,wins}})
  .sort((a,b)=>b.pts-a.pts||b.wins-a.wins||b.kills-a.kills)}
function fnPlayed(){let g=0;S.fn.teams.forEach(t=>(t.res||[]).forEach((r,j)=>{if(Number(r.p)&&j+1>g)g=j+1}));return Math.min(g,S.fn.games)}

function logo(t,px){const u=img(t.logo);return u?`<div class="lg im" style="width:${px}px;height:${px}px"><img src="${u}" alt=""></div>`:`<div class="lg" style="--c:${col(t.color)};width:${px*1.15}px;height:${px}px;font-size:${Math.round(px*.38)}px">${esc(t.tag)}</div>`}
function brandMark(){const u=img(S.brand.logo)||'/img/logo.png';return`<div class="bm"><img src="${u}" alt="Kaelyx"><span>KAELYX ESPORT</span></div>`}
const cdT=k=>Number(((S.cd||{})[k]||{}).t)||0;
const cdL=k=>((S.cd||{})[k]||{}).label||'';
const cd=k=>`<span class="cd" data-t="${cdT(k)}">00:00</span>`;

function lBg(sc){
  const m=S.match,[a,b]=m.teams;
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
function lFn(){if(!S.layers.score||S.match.game!=='fortnite')return'';
  return`<div class="fm"><h4>Classement<small>Game ${S.match.gameNo}/${S.fn.games}</small></h4>${fnRank().slice(0,5).map((t,n)=>`<div><i>${n+1}</i><span>${esc(t.name)}</span><b>${t.pts}</b></div>`).join('')}</div>`}
function lLt(){if(!S.layers.lower)return'';return`<div class="lt" data-k="${S.lower.n||0}"><i></i><div><b>${esc(S.lower.title)}</b>${S.lower.sub?`<span>${esc(S.lower.sub)}</span>`:''}</div></div>`}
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
function lSp(){const sp=S.sponsors;if(!sp||!sp.visible)return'';const it=sp.items.filter(x=>img(x.logo));if(!it.length)return'';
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
function povRects(l){
  if(l==='solo')return[[0,0,1920,1080]];
  if(l==='cote')return[[0,270,960,540],[960,270,960,540]];
  if(l==='quatuor')return[[0,0,960,540],[960,0,960,540],[0,540,960,540],[960,540,960,540]];
  return[[24,118,1476,830],...[0,1,2,3].map(i=>[1524,118+i*212,372,209])];
}
function povAudio(el){/* qui on entend + volume du joueur, sans recharger */
  const P=S.pov||{},p=el._p||{},who=P.audio||'main';
  const heard=!PREVIEW&&!el._park&&(who==='all'||(who==='main'&&el._main));
  const vol=Math.max(0,Math.min(1,(p.vol==null?100:Number(p.vol))/100));
  try{if(el._pl){el._pl.setMuted(!heard||p.mute===true);el._pl.setVolume(vol)}}catch(e){}
}
function povQuality(el){const P=S.pov||{},want=el._park?'160p30':el._main?(P.qMain||'chunked'):(P.qSmall||'480p30');
  try{const pl=el._pl;if(!pl)return;const qs=pl.getQualities()||[];if(!qs.length)return;
    let q=qs.find(x=>x.group===want||x.name===want);
    if(!q&&want!=='auto'){const h=parseInt(want)||1080;q=qs.filter(x=>x.group!=='auto'&&parseInt(x.name)<=h).sort((a,b)=>parseInt(b.name)-parseInt(a.name))[0]}
    if(q&&pl.getQuality()!==q.group)pl.setQuality(q.group)}catch(e){}}
function povCard(el,txt){let c=el.querySelector('.pvo');if(!txt){if(c)c.remove();return}
  if(!c){c=document.createElement('div');c.className='pvo';el.insertBefore(c,el.querySelector('.pvn'))}
  const u=img(S.brand.logo)||'/img/logo.png';c.innerHTML=`<img src="${u}" alt=""><b></b><span></span>`;c.querySelector('b').textContent=(el._p||{}).name||'';c.querySelector('span').textContent=txt}
async function povMount(el,c){
  el.innerHTML='<div class="pvp"></div><span class="pvn"></span>';el._pl=null;el._off=false;el._t0=Date.now();
  const ok=await loadTwitch();if(el._ch!==c)return;
  if(!ok){el.querySelector('.pvp').innerHTML=`<iframe src="https://player.twitch.tv/?channel=${c}&parent=localhost&parent=127.0.0.1&muted=true&autoplay=true" allow="autoplay; fullscreen"></iframe>`;return}
  const box=el.querySelector('.pvp');box.id='tw'+Math.random().toString(36).slice(2);
  const P=Twitch.Player,pl=new P(box.id,{channel:c,width:'100%',height:'100%',parent:['localhost','127.0.0.1'],autoplay:true,muted:true});el._pl=pl;
  const on=(ev,f)=>ev&&pl.addEventListener(ev,()=>{if(el._pl===pl)f()});
  on(P.READY,()=>{povAudio(el);try{pl.play()}catch(e){}});
  on(P.PLAYING,()=>{el._off=false;el._play=Date.now();povCard(el,'');povAudio(el);setTimeout(()=>povQuality(el),1500)});
  on(P.OFFLINE,()=>{el._off=true;povCard(el,'Hors ligne · la POV revient dès le début du live')});
  on(P.ONLINE,()=>{el._off=false;povCard(el,'');try{pl.play()}catch(e){}});
  on(P.ENDED,()=>{try{pl.play()}catch(e){}});
  on(P.PLAYBACK_BLOCKED,()=>{try{pl.setMuted(true);pl.play()}catch(e){}setTimeout(()=>povAudio(el),800)});
}
/* surveillance : relance automatique */
setInterval(()=>{for(const k in povEls){const el=povEls[k],pl=el._pl;if(!pl||el._off)continue;
  try{if(pl.isPaused()||pl.getEnded())pl.play()}catch(e){}povQuality(el)}},5000);
function paintPov(){
  if(!povBox){povBox=document.createElement('div');povBox.className='povb';st.prepend(povBox)}
  const P=S.pov||{},pl=S.players||[];povBox.style.display=P.visible===false?'none':'';
  if(!pl.length){for(const k in povEls){povEls[k].remove();delete povEls[k]}return}
  const main=Math.min(Math.max(0,Number(P.main)||0),pl.length-1),order=[main,...pl.map((_,i)=>i).filter(i=>i!==main)];
  const R=povRects(P.layout||'solo'),used=new Set();
  order.slice(0,R.length).forEach((pi,n)=>{const p=pl[pi];if(!p)return;const c=chan(p.twitch),key='p'+pi;used.add(key);
    let el=povEls[key];if(!el){el=document.createElement('div');el.className='pvw';povEls[key]=el;povBox.appendChild(el)}
    el._p=p;const wasMain=el._main,wasPark=el._park;el._main=n===0;el._park=false;el.classList.remove('park');
    if(el._ch!==c){el._ch=c;if(c)povMount(el,c);else{el.innerHTML='<div class="pve">Chaîne Twitch non renseignée</div><span class="pvn"></span>';el._pl=null}}
    el.querySelector('.pvn').textContent=p.name;
    const[x,y,w,h]=R[n];Object.assign(el.style,{left:x+'px',top:y+'px',width:w+'px',height:h+'px'});el.classList.toggle('main',n===0);
    povAudio(el);if(wasMain!==el._main||wasPark)setTimeout(()=>povQuality(el),300)});
  /* préchargement : jusqu'à 6 joueurs au total restent chargés (160p, muets, invisibles) pour un passage en grand instantané */
  if(P.preload!==false){let n=used.size;pl.forEach((p,pi)=>{const key='p'+pi,c=chan(p.twitch);if(used.has(key)||!c||n>=6)return;n++;used.add(key);
    let el=povEls[key];if(!el){el=document.createElement('div');el.className='pvw';povEls[key]=el;povBox.appendChild(el)}
    el._p=p;el._main=false;if(el._ch!==c){el._ch=c;povMount(el,c)}
    if(!el._park){el._park=true;el.classList.add('park');el.classList.remove('main');povAudio(el);setTimeout(()=>povQuality(el),300)}})}
  for(const k in povEls)if(!used.has(k)){povEls[k].remove();delete povEls[k]}
}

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
const FIXED={starting:'starting',pause:'pause',victoire:'winner',fin:'ending',classement:'leaderboard'};
function layersFor(){
  const sc=S.program;
  if(FIXED[route])return[['bg',()=>lBg(FIXED[route])]];
  switch(route){
    case'pov':return[['la',lLa]];
    case'alertes':return[['al',lAl]];
    case'stinger':return[['sg',lSt]];
    case'sponsors':return[['sp',lSp]];
    case'objectif':return[['go',lGo]];
    case'scenes':return[['bg',()=>lBg(sc)]];
    case'scoreboard':return[['sc',lSc],['fn',lFn]];
    case'lower-third':return[['lt',lLt]];
    case'ticker':return[['tk',lTk]];
    case'casters':return[['cs',lCs]];
    default:{const live=sc==='live',side=['live','pause'].includes(sc);
      return[['bg',()=>lBg(sc)],['fn',()=>live?lFn():''],['sc',()=>live?lSc():''],['cs',()=>side?lCs():''],['lt',()=>['live','starting','pause'].includes(sc)?lLt():''],['tk',()=>sc==='winner'?'':lTk()],['sp',()=>side?lSp():''],['go',()=>side?lGo():''],['al',lAl],['sg',lSt]]}
  }
}
const st=document.getElementById('st');
function paint(){
  if(!S||!S.match)return;
  if(route==='pov')paintPov();
  alertSound();
  const L=layersFor();
  L.forEach(([k,f])=>{let el=st.querySelector(`[data-l="${k}"]`);if(!el){el=document.createElement('div');el.dataset.l=k;st.appendChild(el)}
    let h='';try{h=f()}catch(e){h=''}if(el._h!==h){el._h=h;el.innerHTML=h}});
  tick();
}
function tick(){const now=Date.now();st.querySelectorAll('.cd').forEach(e=>{const t=Number(e.dataset.t);e.textContent=t?mmss(t-now):'00:00'})}
function fit(){const w=innerWidth,h=innerHeight,s=Math.min(w/1920,h/1080);st.style.setProperty('--s',s);st.style.setProperty('--x',(w-1920*s)/2+'px');st.style.setProperty('--y',(h-1080*s)/2+'px')}
addEventListener('resize',fit);fit();
const es=new EventSource('/events');
es.onmessage=e=>{try{S=JSON.parse(e.data)}catch(x){return}paint()};
setInterval(tick,250);
setInterval(()=>{if(S&&S.match)paint()},300);
}
