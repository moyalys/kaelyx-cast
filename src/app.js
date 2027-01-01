{
/* =========================================================
   KAELYX CAST STUDIO — interface de régie
   ========================================================= */
const api = Object.assign({soundPick:async()=>false,soundReset:async()=>false,twGet:async()=>'',twAuth:async()=>false,twClear(){},onTwToken(){},get:async()=>({state:null,port:3100,version:'dev'}),set(){},win(){},onWin(){},open(){},copy(){},exportCfg:async()=>false,importCfg:async()=>null,updGet:async()=>({supported:false,state:'idle'}),updCheck(){},updInstall(){},onUpd(){}},window.kcs||{});

const SCENES=[['starting','Starting soon','Attente + compte à rebours','starting'],['live','En jeu','Overlay transparent','tout'],['pause','Pause','Retour dans…','pause'],['tech','Problème technique','On règle ça','technique'],['chatting','Just chatting','Cam + chat Twitch','chatting'],['leaderboard','Classement','Points Fortnite','classement'],['winner','Victoire','Équipe gagnante','victoire'],['ending','Fin de live','Merci + réseaux','fin']];
const fnSample=[['Kaelyx',[[1,8],[4,5],[2,6]]],['Équipe Nova',[[3,6],[1,9],[5,3]]],['Équipe Orion',[[2,7],[6,2],[1,7]]],['Équipe Vortex',[[5,4],[2,6],[8,1]]],['Équipe Helix',[[7,2],[3,5],[3,4]]],['Équipe Zenith',[[4,3],[9,1],[4,2]]],['Équipe Atlas',[[10,1],[5,3],[6,3]]],['Équipe Lumen',[[6,2],[8,2],[12,0]]]];
const DEF={
  match:{game:'lol',event:'Kaelyx Cup · Saison 1',round:'Demi-finale',format:3,gameNo:1,
    teams:[{name:'Kaelyx Esport',tag:'KLX',color:'#9933cc',logo:'',score:0,side:'blue'},{name:'Team Adverse',tag:'ADV',color:'#2f7bff',logo:'',score:0,side:'red'}]},
  winner:0,program:'starting',
  layers:{score:true,lower:false,ticker:true,casters:false},
  lower:{title:'Bienvenue sur la WebTV Kaelyx',sub:'Kaelyx Cup · Demi-finale',auto:8,n:0},
  presets:[{title:'Caster 1',sub:'Commentaire principal'},{title:'Caster 2',sub:'Analyse & stats'},{title:'Rejoignez le Discord',sub:'discord.gg/jqdKguhnqK'}],
  casters:[{name:'Caster 1',handle:'caster1',role:'Caster'},{name:'Caster 2',handle:'caster2',role:'Analyste'}],
  hk:{replay:'F1',slow:'Shift+F1',stop:''},
  rp:{dir:'',dirManual:false,auto:true,autoBuf:true,sound:true,vol:80,slow:.5,label:'main',slOn:true,hk:true},replays:[],replay:{},
  desk:{kicker:'Desk',title:'Analyse',showScore:true,pipPos:'tr',pipSize:'m'},
  camframe:{w:640,h:360,name:'',sub:''},
  ticker:{speed:110,items:['Bienvenue sur la WebTV Kaelyx Esport','Suivez-nous sur Twitch : kaelyx_esport','Rejoignez notre Discord : discord.gg/jqdKguhnqK']},
  cd:{starting:{t:0,s:0,label:'Le live commence dans'},pause:{t:0,s:0,label:'On revient dans'},tech:{t:0,s:0,label:''},ending:{t:0,s:0,label:'Fin du stream dans'}},
  scenes:{starting:{kicker:'Le live commence',title:'Starting soon',subtitle:'',next:''},pause:{kicker:'Petite pause',title:'On revient',subtitle:'',next:''},tech:{kicker:'Problème technique',title:'On règle ça',subtitle:'',next:''},ending:{kicker:"Merci d'avoir suivi",title:'Stream terminé',subtitle:'',next:''},chatting:{kicker:'En direct',title:'Just chatting',chat:true}},
  socials:{twitch:'kaelyx_esport',x:'@kaelyxesport',youtube:'@KaelyxEsport',tiktok:'@kaelyx_esport',discord:'discord.gg/jqdKguhnqK'},
  org:'KAELYX ESPORT',
  players:[{id:'p1',name:'Yayaz',role:'Joueur',twitch:''},{id:'p2',name:'Cherot',role:'Joueur',twitch:''},{id:'p3',name:'Haku',role:'Joueur',twitch:''}],
  pov:{visible:true,layout:'duo',main:0,slots:[],layouts:[],transition:'logo',stingDur:2.65,audio:'main',qMain:'chunked',qSmall:'480p30',preload:true,relay:true,relayQ:'720'},
  fx:{stinger:0,logo:0,stingerDur:1.6,logoDur:2.65,alertDur:6,alert:null,stingerObs:''},
  sponsors:{visible:false,interval:8,items:[],shotDur:8,shot:null},
  goal:{visible:false,label:'Objectif subs',cur:0,max:50,kind:'subs'},
  sound:{on:true,master:80,src:'alertes',app:false,cut:true,types:Object.fromEntries(['follow','sub','gift','bits','raid','don'].map(k=>[k,{on:true,vol:100,v:0,name:''}]))},
  twitch:{channel:'',clientId:'',alerts:{follow:true,sub:true,gift:true,bits:true,raid:true}},
  check:{items:[{t:'Sources navigateur ajoutées dans OBS et visibles',d:false},{t:'Micros et retours des casters testés',d:false},{t:'Équipes, joueurs et chaînes Twitch des POV renseignés',d:false}]},
  brand:{logo:''},
  fn:{rows:[{name:'Kaelyx Esport',elims:12,points:48},{name:'Équipe Nova',elims:9,points:41},{name:'Équipe Orion',elims:7,points:35},{name:'Équipe Vortex',elims:5,points:30},{name:'Équipe Helix',elims:4,points:22}],games:6,kill:1,place:'1:10,2:7,3:5,4:4,5:3,6:2,7:1,8:1',games:3,teams:fnSample.map(([n,r])=>({name:n,res:r.map(([p,k])=>({p,k}))}))},
  ros:{items:[{t:'Ouverture & présentation',d:5},{t:'Draft game 1',d:8},{t:'Game 1',d:35},{t:'Pause & analyse',d:10},{t:'Game 2',d:35},{t:'Interview & clôture',d:7}],idx:-1,start:0},
  notes:{a:'',b:'',g:''},
  obs:{host:'127.0.0.1',port:4455,pass:'',auto:true,map:{}},
  ui:{page:'regie'}
};
const clone=o=>JSON.parse(JSON.stringify(o));
function merge(d,s){
  if(Array.isArray(d))return Array.isArray(s)?s:clone(d);
  if(d&&typeof d==='object'){if(!s||typeof s!=='object'||Array.isArray(s))return clone(d);const o={};for(const k in d)o[k]=merge(d[k],s[k]);
    if(Object.keys(d).length===0)return s;return o}
  return s===undefined||s===null?d:s;
}
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const col=c=>/^#[0-9a-f]{6}$/i.test(c||'')?c:'#9933cc';
const img=u=>/^data:image\//.test(u||'')?u:'';
const $=id=>document.getElementById(id);
function setP(o,p,v){const a=p.split('.');let x=o;for(let i=0;i<a.length-1;i++)x=x[a[i]];x[a[a.length-1]]=v}
function getP(o,p){return p.split('.').reduce((x,k)=>x==null?x:x[k],o)}
const mmss=ms=>{ms=Math.max(0,ms);const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+String(m).padStart(2,'0'):String(m).padStart(2,'0'))+':'+String(x).padStart(2,'0')};
const sceneName=id=>(SCENES.find(s=>s[0]===id)||['',id])[1];

let S=clone(DEF),PORT=3100,UPD={supported:false,state:'idle',current:'',next:'',percent:0,error:''};
let mvT=0;const mvPost=()=>{const j=JSON.stringify(S);for(const r in MVF){try{MVF[r].contentWindow&&MVF[r].contentWindow.postMessage({kcsState:j},'*')}catch(e){}}};
const push=()=>{api.set(S);if(typeof hkApply==='function'&&ready)hkApply();clearTimeout(mvT);mvT=setTimeout(mvPost,60)};
const U=[];function snap(){U.push(JSON.stringify(S));if(U.length>50)U.shift()}
function commit(fn,rb){snap();fn(S);push();rb?render():refresh()}
let tT;function toast(t){const e=$('toast');e.textContent=t;e.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>e.classList.remove('on'),2300)}

/* ---------- Fortnite ---------- */
function placeMap(){const m={};String(S.fn.place).split(',').forEach(x=>{const[a,b]=x.split(':').map(Number);if(a)m[a]=b||0});return m}
function fnRank(){return(S.fn.rows||[]).map((r,i)=>({i,name:r.name||'',pts:Number(r.points)||0,kills:Number(r.elims)||0,wins:0})).sort((a,b)=>b.pts-a.pts||b.kills-a.kills)}
function fnRankOld(){const pm=placeMap(),k=Number(S.fn.kill)||0;
  return S.fn.teams.map((t,i)=>{let pts=0,kills=0,wins=0;(t.res||[]).slice(0,S.fn.games).forEach(r=>{const p=Number(r.p)||0,kk=Number(r.k)||0;if(p)pts+=pm[p]||0;if(p===1)wins++;pts+=kk*k;kills+=kk});return{i,name:t.name,pts,kills,wins}})
  .sort((a,b)=>b.pts-a.pts||b.wins-a.wins||b.kills-a.kills)}

/* ---------- OBS WebSocket (v5) ---------- */
const OBS={ws:null,ok:false,scenes:[],cur:'',live:false,rq:{},id:0,err:''};
async function sha(s){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return btoa(String.fromCharCode(...new Uint8Array(b)))}
function obsReq(type,data){return new Promise((res,rej)=>{if(!OBS.ok)return rej('off');const id='r'+(++OBS.id);OBS.rq[id]={res,rej};OBS.ws.send(JSON.stringify({op:6,d:{requestType:type,requestId:id,requestData:data||{}}}));setTimeout(()=>{if(OBS.rq[id]){delete OBS.rq[id];rej('timeout')}},5000)})}
async function obsScenes(){try{const r=await obsReq('GetSceneList');OBS.scenes=(r.scenes||[]).map(s=>s.sceneName).reverse();OBS.cur=r.currentProgramSceneName||'';const st=await obsReq('GetStreamStatus').catch(()=>null);OBS.live=!!(st&&st.outputActive)}catch(e){}render()}
function obsConnect(){
  obsClose(true);OBS.err='';
  let ws;try{ws=new WebSocket(`ws://${S.obs.host||'127.0.0.1'}:${Number(S.obs.port)||4455}`)}catch(e){OBS.err='Adresse invalide';return render()}
  OBS.ws=ws;
  ws.onmessage=async e=>{const m=JSON.parse(e.data);
    if(m.op===0){let auth;if(m.d.authentication){const sec=await sha((S.obs.pass||'')+m.d.authentication.salt);auth=await sha(sec+m.d.authentication.challenge)}
      ws.send(JSON.stringify({op:1,d:{rpcVersion:1,authentication:auth,eventSubscriptions:4|64}}))}
    else if(m.op===2){OBS.ok=true;toast('OBS connecté');obsScenes()}
    else if(m.op===5){const t=m.d.eventType,d=m.d.eventData||{};
      if(t==='CurrentProgramSceneChanged'){OBS.cur=d.sceneName;refresh()}
      else if(/Scene(Created|Removed|NameChanged|ListChanged)/.test(t))obsScenes();
      else if(t==='StreamStateChanged'){OBS.live=!!d.outputActive;refresh()}}
    else if(m.op===7){const r=OBS.rq[m.d.requestId];if(r){delete OBS.rq[m.d.requestId];m.d.requestStatus&&m.d.requestStatus.result?r.res(m.d.responseData||{}):r.rej(m.d.requestStatus&&m.d.requestStatus.comment)}}};
  ws.onclose=e=>{const was=OBS.ok;OBS.ok=false;OBS.ws=null;if(e.code===4009)OBS.err='Mot de passe OBS incorrect';else if(!was&&!OBS.err)OBS.err='OBS injoignable : vérifiez qu\'OBS est ouvert et le serveur WebSocket activé';if(was)toast('OBS déconnecté');render()};
  ws.onerror=()=>{};
}
function obsClose(silent){if(OBS.ws){OBS.ws.onclose=null;try{OBS.ws.close()}catch(e){}}OBS.ws=null;OBS.ok=false;if(!silent)render()}
function obsScene(name){if(!name)return;obsReq('SetCurrentProgramScene',{sceneName:name}).then(()=>{OBS.cur=name;refresh()}).catch(()=>toast('Scène OBS introuvable : '+name))}

/* ---------- POV : mises en page et éditeur (repris du Streampack Kaelyx V1) ---------- */
const uid=p=>p+Math.random().toString(36).slice(2,8);
const itm=(kind,slot,x,y,w,h)=>({id:uid('i'),kind,slot,x,y,w,h});
const POV_PRESETS=()=>[
  {id:'solo',name:'Solo',bg:true,items:[itm('pov',0,0,0,1920,1080),itm('plate',0,48,960,620,72),itm('logo',0,1792,32,96,96)]},
  {id:'duo',name:'Duo (grande + petite)',bg:true,items:[itm('pov',0,0,0,1920,1080),itm('pov',1,1392,48,480,270),itm('plate',1,1392,318,480,48),itm('plate',0,48,960,620,72),itm('logo',0,48,48,96,96)]},
  {id:'cote',name:'Côte à côte',bg:true,items:[itm('pov',0,0,270,960,540),itm('pov',1,960,270,960,540),itm('plate',0,24,834,560,64),itm('plate',1,1336,834,560,64),itm('logo',0,912,120,96,96)]},
  {id:'quatuor',name:'Quatuor (2 × 2)',bg:true,items:[itm('pov',0,0,0,960,540),itm('pov',1,960,0,960,540),itm('pov',2,0,540,960,540),itm('pov',3,960,540,960,540),
    itm('plate',0,16,468,460,56),itm('plate',1,976,468,460,56),itm('plate',2,16,1008,460,56),itm('plate',3,976,1008,460,56),itm('logo',0,912,492,96,96)]}];
const POV_KINDS={pov:'POV',plate:'Plaque',cam:'Cam',logo:'Logo'};
const POV_NEW={pov:[480,270],plate:[480,56],cam:[400,225],logo:[96,96]};
let povEdit=null,povSel=null,povDrag=null,povSaveT=null;
const pLs=()=>S.pov.layouts;
const povLi=()=>Math.max(0,pLs().findIndex(l=>l.id===povEdit));
const povL=()=>pLs()[povLi()];
const povLive=()=>pLs().find(l=>l.id===S.pov.layout)||pLs()[0];
const povSlotCount=l=>Math.max(1,...((l&&l.items)||[]).filter(i=>i.kind==='pov').map(i=>i.slot+1));
const pById=id=>S.players.find(p=>p.id===id);
const povPl=()=>S.players.filter(p=>p.povOn!==false);
const povPlayer=slot=>pById(S.pov.slots[slot]);
function povLabel(i){if(i.kind==='cam'||i.kind==='logo')return POV_KINDS[i.kind];const p=povPlayer(i.slot);return`${POV_KINDS[i.kind]} ${i.slot+1}${p?' · '+p.name:''}`}
const pct=(v,t)=>(v/t*100)+'%';
const povBoxS=i=>`left:${pct(i.x,1920)};top:${pct(i.y,1080)};width:${pct(i.w,1920)};height:${pct(i.h,1080)}`;
const povSaveSoon=()=>{clearTimeout(povSaveT);povSaveT=setTimeout(push,120)};
/* remet l'état des POV d'aplomb (joueurs identifiés, emplacements, mise en page en direct) */
function fnNormalize(){const f=S.fn;if(!Array.isArray(f.rows)){f.rows=(f.teams||[]).length?fnRankOld().map(t=>({name:t.name,elims:t.kills,points:t.pts})):[]}}
function povNormalize(){fnNormalize();
  S.players.forEach(p=>{if(!p.id)p.id=uid('p');const d={povOn:true,cat:'esport',lane:'top',role:'Joueur',game:'Fortnite',twitch:'',x:'',photo:'',camPos:'bl',camSize:'m',camVisible:true,showTag:true,showSocial:true,showTicker:false};for(const k in d)if(p[k]===undefined)p[k]=d[k]});
  if(!Array.isArray(S.pov.layouts)||!S.pov.layouts.length)S.pov.layouts=POV_PRESETS();
  S.pov.layouts.forEach(l=>{l.items=(l.items||[]).filter(Boolean);l.items.forEach(i=>{if(!i.id)i.id=uid('i')})});
  if(!S.pov.layouts.some(l=>l.id===S.pov.layout))S.pov.layout=S.pov.layouts[0].id;
  let s=(S.pov.slots||[]).map(x=>String(x??'')).map(x=>x&&pById(x)&&pById(x).povOn!==false?x:'');
  if(!s.filter(Boolean).length){const L=povPl(),m=L[0];s=L.map(p=>p.id)}
  S.pov.slots=s.slice(0,8);
}
function povSync(){const L=povL(),c=$('povCanvas');if(!c||!L)return;
  c.querySelectorAll('.pov-item').forEach(el=>{const i=L.items[+el.dataset.j];if(!i)return;el.setAttribute('style',povBoxS(i));el.querySelector('span').textContent=povLabel(i)})}
function povSyncProps(){const L=povL(),sel=L.items.find(i=>i.id===povSel);if(!sel)return;
  const j=L.items.indexOf(sel),base=`pov.layouts.${povLi()}.items.${j}.`;
  for(const k of['x','y','w','h']){const el=document.querySelector(`[data-b="${base+k}"]`);if(el&&el!==document.activeElement)el.value=sel[k]}}
const SNAP=14;
function povSnapTargets(items){const xs=[0,960,1920],ys=[0,540,1080];for(const i of items){xs.push(i.x,i.x+i.w/2,i.x+i.w);ys.push(i.y,i.y+i.h/2,i.y+i.h)}return{xs,ys}}
function povSnap(edges,targets){let best=null;for(const e of edges)for(const t of targets){const d=t-e;if(Math.abs(d)<=SNAP&&(best===null||Math.abs(d)<Math.abs(best)))best=d}return best||0}
document.addEventListener('pointerdown',e=>{
  const el=e.target.closest('.pov-item');if(!el||e.button!==0)return;
  const L=povL(),i=L.items[+el.dataset.j];if(!i)return;
  e.preventDefault();snap();
  const canvas=$('povCanvas'),mode=e.target.dataset.h||'move';
  const touch=(a,b)=>a.x<=b.x+b.w+4&&b.x<=a.x+a.w+4&&a.y<=b.y+b.h+4&&b.y<=a.y+a.h+4;
  const followers=mode==='move'&&i.kind==='pov'&&!(i.w>=1920&&i.h>=1080)?L.items.filter(o=>o!==i&&o.kind==='plate'&&o.slot===i.slot&&touch(o,i)).map(o=>({o,x:o.x,y:o.y})):[];
  const skip=new Set([i,...followers.map(f=>f.o)]);
  povDrag={el,i,mode,sx:e.clientX,sy:e.clientY,k:canvas.clientWidth/1920,start:{...i},moved:false,followers,targets:povSnapTargets(L.items.filter(o=>!skip.has(o)))};
  try{el.setPointerCapture(e.pointerId)}catch(x){}
  if(povSel!==i.id){povSel=i.id;document.querySelectorAll('.pov-item.sel').forEach(n=>n.classList.remove('sel'));el.classList.add('sel')}
  el.focus({preventScroll:true});
});
document.addEventListener('pointermove',e=>{
  const d=povDrag;if(!d)return;
  const dx=(e.clientX-d.sx)/d.k,dy=(e.clientY-d.sy)/d.k;
  if(!d.moved&&Math.abs(dx)+Math.abs(dy)<3)return;
  d.moved=true;const s=d.start,i=d.i,free=e.altKey,{xs,ys}=d.targets;
  if(d.mode==='move'){let x=s.x+dx,y=s.y+dy;
    if(!free){x+=povSnap([x,x+s.w/2,x+s.w],xs);y+=povSnap([y,y+s.h/2,y+s.h],ys)}
    i.x=Math.round(x);i.y=Math.round(y);for(const f of d.followers){f.o.x=f.x+i.x-s.x;f.o.y=f.y+i.y-s.y}}
  else{const west=d.mode.includes('w'),north=d.mode.includes('n');let x1=s.x,y1=s.y,x2=s.x+s.w,y2=s.y+s.h;
    if(west)x1+=dx;else x2+=dx;if(north)y1+=dy;else y2+=dy;
    if(!free){if(west)x1+=povSnap([x1],xs);else x2+=povSnap([x2],xs);if(north)y1+=povSnap([y1],ys);else y2+=povSnap([y2],ys)}
    let w=Math.max(16,x2-x1),h=Math.max(16,y2-y1);
    if(i.kind!=='plate'&&!e.shiftKey){const r=s.w/s.h;if(Math.abs(dx)>=Math.abs(dy))h=w/r;else w=h*r}
    i.w=Math.round(w);i.h=Math.round(h);i.x=Math.round(west?s.x+s.w-w:s.x);i.y=Math.round(north?s.y+s.h-h:s.y)}
  povSync();povSyncProps();povSaveSoon();
});
document.addEventListener('pointerup',()=>{const d=povDrag;if(!d)return;povDrag=null;if(d.moved)push();else U.pop();render();
  const n=document.querySelector(`.pov-item[data-id="${CSS.escape(d.i.id)}"]`);if(n)n.focus({preventScroll:true})});
document.addEventListener('keydown',e=>{
  const el=e.target.closest&&e.target.closest('.pov-item');if(!el)return;
  const L=povL(),i=L.items[+el.dataset.j];if(!i)return;
  const step=e.shiftKey?10:1,mv={ArrowLeft:[-step,0],ArrowRight:[step,0],ArrowUp:[0,-step],ArrowDown:[0,step]}[e.key];
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  e.stopImmediatePropagation();
  if(mv){e.preventDefault();snap();i.x+=mv[0];i.y+=mv[1];povSel=i.id;povSync();povSyncProps();povSaveSoon();return}
  if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();ACT.povRm();return}
  if(e.key==='Enter'||e.key===' '){e.preventDefault();povSel=i.id;render();const n=document.querySelector(`.pov-item[data-id="${CSS.escape(i.id)}"]`);if(n)n.focus()}
},true);
document.addEventListener('change',e=>{if(!e.target.matches('[data-pov-edit]'))return;povEdit=e.target.value;povSel=null;render()});
function povEditor(){
  if(!pLs().some(l=>l.id===povEdit))povEdit=S.pov.layout;
  const L=povL(),li=povLi(),isLive=L.id===S.pov.layout,sel=L.items.find(i=>i.id===povSel),sj=sel?L.items.indexOf(sel):-1;
  return card('Éditeur de mise en page',`
   <div class="row pov-tools"><label class="fld"><span class="lbl">Mise en page</span><select data-pov-edit>${pLs().map(l=>`<option value="${esc(l.id)}" ${l.id===L.id?'selected':''}>${esc(l.name)}${l.id===S.pov.layout?' (direct)':''}</option>`).join('')}</select></label>
    ${F('Nom',`pov.layouts.${li}.name`,'data-rb')}</div>
   <div class="btns pov-tools">${SW(`pov.layouts.${li}.bg`,'Fond animé')}${B('Nouvelle','povNew','','o')}${B('Dupliquer','povDup','','o')}${B('Supprimer','povDel',pLs().length<2?'disabled':'','o')}</div>
   <div class="btns pov-tools"><span class="lbl" style="margin:0;align-self:center">Ajouter :</span>${Object.entries(POV_KINDS).map(([k,n])=>B('+ '+n,'povAdd',`data-kind="${k}"`,'v2 sm')).join('')}</div>
   <div class="pov-canvas" id="povCanvas" aria-label="Mise en page ${esc(L.name)} (1920 × 1080)">
    ${L.items.map((i,j)=>`<div class="pov-item k-${i.kind} ${i.id===povSel?'sel':''}" data-j="${j}" data-id="${esc(i.id)}" tabindex="0" style="${povBoxS(i)}" aria-label="${esc(povLabel(i))}"><span>${esc(povLabel(i))}</span>${['nw','ne','sw','se'].map(c=>`<i class="h ${c}" data-h="${c}"></i>`).join('')}</div>`).join('')}
   </div>
   <p class="hint" style="margin-top:12px">Glisse pour déplacer, tire un coin pour redimensionner. Aimantation aux bords, au centre et aux autres éléments (<kbd>Alt</kbd> : sans aimant). Les POV, cams et logos gardent leurs proportions (<kbd>Maj</kbd> : libre). Flèches : 1 px (<kbd>Maj</kbd> : 10 px), <kbd>Suppr</kbd> : retirer.</p>
   ${sel?`<div class="pov-props"><div class="row">
     ${SEL('Type',`pov.layouts.${li}.items.${sj}.kind`,Object.entries(POV_KINDS),'data-rb')}
     ${sel.kind==='pov'||sel.kind==='plate'?SEL('Emplacement',`pov.layouts.${li}.items.${sj}.slot`,Array.from({length:8},(_,s)=>[s,`POV ${s+1}${s?'':' (principale)'}`]),'data-rb data-num'):''}
     ${['x','y','w','h'].map(k=>F({x:'X',y:'Y',w:'Largeur',h:'Hauteur'}[k],`pov.layouts.${li}.items.${sj}.${k}`,`type="number" data-num ${k==='w'||k==='h'?'min="16"':''}`)).join('')}
    </div><div class="btns">${B('Premier plan','povZ','data-d="1"','o')}${B('Arrière-plan','povZ','data-d="-1"','o')}${B('Plein écran','povFit','data-f="full"','o')}${B('Centrer','povFit','data-f="center"','o')}${B('Retirer','povRm','','d')}</div></div>`
   :'<p class="hint">Clique sur un élément pour régler sa position au pixel près.</p>'}`,
   (isLive?'<span class="pov-live">● En direct : les changements sont visibles tout de suite</span>':B('Mettre en direct','povLayout',`data-k="${esc(L.id)}"`,'v sm'))+B('Réinitialiser','povReset','id="povRst"','o sm'));
}
const POV_ACT={
  povNew:()=>{snap();const id=uid('l');pLs().push({id,name:'Nouvelle mise en page',bg:true,items:[itm('pov',0,0,0,1920,1080)]});povEdit=id;povSel=null;push();render()},
  povDup:()=>{snap();const L=povL(),id=uid('l');pLs().push({id,name:L.name+' (copie)',bg:L.bg,items:L.items.map(i=>({...i,id:uid('i')}))});povEdit=id;povSel=null;push();render()},
  povDel:()=>{const L=povL();if(pLs().length<2)return;snap();S.pov.layouts=pLs().filter(l=>l!==L);if(S.pov.layout===L.id)S.pov.layout=S.pov.layouts[0].id;povEdit=S.pov.layout;povSel=null;push();render();toast(`« ${L.name} » supprimée · Ctrl+Z pour annuler`)},
  povAdd:d=>{snap();const L=povL(),[w,h]=POV_NEW[d.kind];const slot=d.kind==='pov'?povSlotCount(L)-(L.items.some(i=>i.kind==='pov')?0:1):0;
    const i={id:uid('i'),kind:d.kind,slot:Math.min(slot,7),x:Math.round((1920-w)/2),y:Math.round((1080-h)/2),w,h};L.items.push(i);povSel=i.id;push();render()},
  povRm:()=>{const L=povL(),at=L.items.findIndex(i=>i.id===povSel);if(at<0)return;snap();const[g]=L.items.splice(at,1);povSel=null;push();render();toast(`${POV_KINDS[g.kind]} retiré · Ctrl+Z pour annuler`)},
  povZ:d=>{const L=povL(),at=L.items.findIndex(i=>i.id===povSel);if(at<0)return;snap();const[i]=L.items.splice(at,1);if(+d.d>0)L.items.push(i);else L.items.unshift(i);push();render()},
  povFit:d=>{const i=povL().items.find(x=>x.id===povSel);if(!i)return;snap();if(d.f==='full')Object.assign(i,{x:0,y:0,w:1920,h:1080});else Object.assign(i,{x:Math.round((1920-i.w)/2),y:Math.round((1080-i.h)/2)});push();render()},
  povReset:()=>{const b=$('povRst');if(Date.now()-(b._t||0)>4000){b._t=Date.now();b.textContent='Confirmer';return}snap();S.pov.layouts=POV_PRESETS();S.pov.layout='duo';povEdit='duo';povSel=null;push();render();toast('Mises en page d\'origine remises · Ctrl+Z pour annuler')}
};

/* ---------- Twitch ----------
   Chat public (sans compte) : sub, resub, subs offerts, bits, raid.
   EventSub (compte autorisé) : follows. Même méthode que le Streampack Kaelyx. */
const TW={chat:'off',follows:'off',login:'',chatErr:'',folErr:'',token:'',channel:'',recent:[]};
let twIrc=null,twIrcT,twJoinT,twIrcRetry=0,twEs=null,twGen=0,twEsWatch,twEsT,twEsRetry=0,twMe=null,twCfgT;
const twChan=c=>String(c||'').trim().toLowerCase().replace(/^.*twitch\.tv\//,'').replace(/^#/,'').replace(/[^a-z0-9_]/g,'');
function twSet(p){Object.assign(TW,p);twPaint()}
function twAlert(t){
  if(S.twitch.alerts[t.type]===false)return;
  TW.recent.unshift({...t,at:Date.now()});TW.recent.length=Math.min(TW.recent.length,20);
  const g=S.goal,k=g.kind;
  if((k==='subs'&&(t.type==='sub'||t.type==='gift'))||(k==='follows'&&t.type==='follow')||(k==='bits'&&t.type==='bits')){
    g.cur=(Number(g.cur)||0)+(t.type==='gift'||t.type==='bits'?Number(t.amount)||1:1)}
  qAlert({type:t.type,name:t.user,amount:t.type==='sub'?(t.amount>1?t.amount+' mois':''):t.type==='don'?t.amount:String(t.amount||'')});
}
/* file d'attente : une alerte à la fois à l'écran */
const alertQ=[];let alertBusy=0;
function qAlert(a){alertQ.push(a);nextAlert()}
let appAudio=null;
function playSound(type,force){const so=S.sound,t=so.types[type]||{};if(!force&&(!so.on||!so.app||t.on===false))return;
  try{if(appAudio)appAudio.pause();appAudio=new Audio(`http://localhost:${PORT}/sons/${type}?v=${t.v||0}`);appAudio.volume=Math.max(0,Math.min(1,(Number(so.master)||0)/100*(t.vol==null?1:Number(t.vol)/100)));appAudio.play().catch(()=>toast('Lecture du son impossible'));const au=appAudio;
    if(!force&&so.cut!==false)setTimeout(()=>{const v0=au.volume,t0=Date.now(),st=setInterval(()=>{const k=Math.min(1,(Date.now()-t0)/700);au.volume=v0*(1-k);if(k>=1){clearInterval(st);au.pause()}},40)},Math.max(500,(Number(S.fx.alertDur)||6)*1000-700))}catch(e){}}
function nextAlert(){if(alertBusy>Date.now()||!alertQ.length)return;const a=alertQ.shift();S.fx.alert={...a,at:Date.now()};push();refresh();playSound(a.type);
  const d=(Number(S.fx.alertDur)||6)*1000+600;alertBusy=Date.now()+d;setTimeout(nextAlert,d+20)}
function twIrcConnect(){
  clearTimeout(twIrcT);clearTimeout(twJoinT);
  if(twIrc){const o=twIrc;twIrc=null;try{o.close()}catch(e){}}
  if(!TW.channel)return twSet({chat:'off',chatErr:''});
  twSet({chat:'connecting',chatErr:''});
  const ws=twIrc=new WebSocket('wss://irc-ws.chat.twitch.tv:443');
  ws.onopen=()=>{ws.send('CAP REQ :twitch.tv/tags twitch.tv/commands');ws.send('PASS SCHMOOPIIE');ws.send('NICK justinfan'+(10000+Math.floor(Math.random()*80000)));ws.send('JOIN #'+TW.channel);
    twJoinT=setTimeout(()=>{if(twIrc===ws)twSet({chat:'error',chatErr:'Chaîne introuvable'})},10000)};
  ws.onmessage=e=>String(e.data).split('\r\n').forEach(l=>{if(l)try{twOnIrc(ws,twParse(l))}catch(x){}});
  ws.onclose=()=>{if(twIrc!==ws)return;twIrc=null;clearTimeout(twJoinT);twSet({chat:'connecting'});twIrcT=setTimeout(twIrcConnect,Math.min(30000,1000*2**twIrcRetry++))};
  ws.onerror=()=>{};
}
const twUnesc=v=>v.replace(/\\(.)/g,(_,c)=>({s:' ',':':';','\\':'\\',r:'\r',n:'\n'}[c]??c));
function twParse(line){const tags={};let prefix='',rest=line,trailing=null;
  if(rest[0]==='@'){const i=rest.indexOf(' ');for(const kv of rest.slice(1,i).split(';')){const j=kv.indexOf('=');if(j>0)tags[kv.slice(0,j)]=twUnesc(kv.slice(j+1))}rest=rest.slice(i+1)}
  if(rest[0]===':'){const i=rest.indexOf(' ');prefix=rest.slice(1,i);rest=rest.slice(i+1)}
  const t=rest.indexOf(' :');if(t>=0){trailing=rest.slice(t+2);rest=rest.slice(0,t)}
  const params=rest.split(' ').filter(Boolean);return{tags,prefix,command:params.shift(),params,trailing}}
function twOnIrc(ws,m){const tg=m.tags;
  switch(m.command){
    case'PING':ws.send('PONG :'+(m.trailing||'tmi.twitch.tv'));break;
    case'RECONNECT':ws.close();break;
    case'ROOMSTATE':clearTimeout(twJoinT);twIrcRetry=0;if(TW.chat!=='connected')twSet({chat:'connected',chatErr:''});break;
    case'NOTICE':if(/suspend|does not exist|banned/i.test(m.trailing||''))twSet({chat:'error',chatErr:m.trailing});break;
    case'PRIVMSG':{const user=tg['display-name']||m.prefix.split('!')[0];if(Number(tg.bits)>0)twAlert({type:'bits',user,amount:Number(tg.bits)});break}
    case'USERNOTICE':{const id=tg['msg-id'],user=tg['display-name']||tg.login||'';
      if(id==='sub'||id==='resub')twAlert({type:'sub',user,amount:Number(tg['msg-param-cumulative-months'])||1});
      else if(id==='subgift'&&!tg['msg-param-community-gift-id'])twAlert({type:'gift',user,amount:1});
      else if(id==='submysterygift')twAlert({type:'gift',user,amount:Number(tg['msg-param-mass-gift-count'])||1});
      else if(id==='raid')twAlert({type:'raid',user:tg['msg-param-displayName']||user,amount:Number(tg['msg-param-viewerCount'])||0});
      break}
  }}
async function twHelix(url,opts={}){const r=await fetch('https://api.twitch.tv/helix'+url,{...opts,headers:{'Client-Id':twMe.clientId,Authorization:'Bearer '+TW.token,'Content-Type':'application/json'}});
  const b=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(b.message||'HTTP '+r.status);e.status=r.status;throw e}return b}
function twCloseEs(){twGen++;clearTimeout(twEsWatch);clearTimeout(twEsT);if(twEs){try{twEs.close()}catch(e){}twEs=null}}
async function twFollows(){
  twCloseEs();const gen=twGen;
  if(!TW.token)return twSet({follows:'off',login:'',folErr:''});
  if(!TW.channel)return twSet({follows:'waiting'});
  try{
    const v=await fetch('https://id.twitch.tv/oauth2/validate',{headers:{Authorization:'OAuth '+TW.token}});
    if(gen!==twGen)return;
    if(v.status===401){TW.token='';api.twClear();return twSet({follows:'expired',login:''})}
    const info=await v.json();
    TW.scopes=info.scopes||[];if(!(info.scopes||[]).includes('moderator:read:followers'))return twSet({follows:'error',folErr:'Autorisation incomplète : reconnecte Twitch'});
    twMe={clientId:info.client_id,userId:info.user_id,login:info.login};TW.scopes=info.scopes||[];
    let bid=twMe.userId;
    if(TW.channel!==twMe.login){const r=await twHelix('/users?login='+encodeURIComponent(TW.channel));bid=r&&r.data&&r.data[0]&&r.data[0].id;if(!bid)return twSet({follows:'error',login:twMe.login,folErr:'Chaîne introuvable'})}
    if(gen!==twGen)return;
    twSet({follows:'connecting',login:twMe.login});twOpenEs('wss://eventsub.wss.twitch.tv/ws',gen,bid,true);
  }catch(e){if(gen!==twGen)return;twSet({follows:'connecting'});twEsT=setTimeout(twFollows,Math.min(60000,2000*2**twEsRetry++))}
}
function twOpenEs(u,gen,bid,sub){const ws=new WebSocket(u);let ka=15;
  const watch=()=>{clearTimeout(twEsWatch);twEsWatch=setTimeout(()=>{if(gen===twGen)twFollows()},(ka+10)*1000)};
  ws.onmessage=async e=>{if(gen!==twGen)return ws.close();watch();let m;try{m=JSON.parse(e.data)}catch(x){return}
    const type=m.metadata&&m.metadata.message_type;
    if(type==='session_welcome'){ka=m.payload.session.keepalive_timeout_seconds||15;watch();const old=twEs;twEs=ws;if(old&&old!==ws)try{old.close()}catch(x){}
      if(!sub)return twSet({follows:'connected',folErr:''});
      try{await twHelix('/eventsub/subscriptions',{method:'POST',body:JSON.stringify({type:'channel.follow',version:'2',condition:{broadcaster_user_id:bid,moderator_user_id:twMe.userId},transport:{method:'websocket',session_id:m.payload.session.id}})});
        twEsRetry=0;twSet({follows:'connected',folErr:''})}
      catch(err){twSet({follows:'error',folErr:err.status===403?`Le compte ${twMe.login} doit être modérateur de ${TW.channel}`:err.message});twCloseEs()}}
    else if(type==='notification'&&m.payload.subscription&&m.payload.subscription.type==='channel.follow')twAlert({type:'follow',user:m.payload.event.user_name||m.payload.event.user_login});
    else if(type==='session_reconnect')twOpenEs(m.payload.session.reconnect_url,gen,bid,false);
    else if(type==='revocation'){twSet({follows:'error',folErr:'Accès retiré par Twitch : reconnecte Twitch'});twCloseEs()}};
  ws.onclose=()=>{if(gen!==twGen||twEs!==ws)return;twEs=null;twSet({follows:'connecting'});twEsT=setTimeout(twFollows,Math.min(60000,2000*2**twEsRetry++))};
  ws.onerror=()=>{};if(!twEs)twEs=ws}
function twConfigure(force){const c=twChan(S.twitch.channel);if(!force&&c===TW.channel)return;TW.channel=c;twIrcConnect();twFollows()}
function twLogout(){const t=TW.token,id=twMe&&twMe.clientId;TW.token='';twMe=null;api.twClear();twCloseEs();twSet({follows:'off',login:'',folErr:''});
  if(t&&id)fetch('https://id.twitch.tv/oauth2/revoke',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({client_id:id,token:t})}).catch(()=>{})}
const TWL={off:['Non configuré',''],connecting:['Connexion…','wait'],connected:['Connecté','on'],error:['Erreur','err'],waiting:['En attente de la chaîne','wait'],expired:['Autorisation expirée','err']};
function twChip(s){const[l,c]=TWL[s]||TWL.off;return`<span class="chip ${c==='on'?'on':''} ${c}"><i></i>${l}</span>`}
function twStatusHTML(){return`<div class="tws"><div><span class="lbl">Sub, gift, bits, raid</span>${twChip(TW.chat)}${TW.chatErr?`<small>${esc(TW.chatErr)}</small>`:''}</div>
  <div><span class="lbl">Follows</span>${twChip(TW.follows)}${TW.login?`<small>Compte : ${esc(TW.login)}</small>`:''}${TW.folErr?`<small class="e">${esc(TW.folErr)}</small>`:''}</div></div>`}
const TWN={follow:'Follow',sub:'Sub',gift:'Subs offerts',bits:'Bits',raid:'Raid',don:'Don'};
function twRecentHTML(){return TW.recent.length?TW.recent.map((a,i)=>`<div class="twr"><b>${TWN[a.type]||a.type}</b><span>${esc(a.user)}${a.amount&&a.type!=='follow'?' · '+esc(a.amount):''}</span><small>${new Date(a.at).toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'})}</small>${B('Rejouer','twReplay',`data-i="${i}"`,'sm')}</div>`).join(''):'<p class="hint" style="margin:0">Aucune alerte Twitch reçue depuis le lancement.</p>'}
function twPaint(){const a=$('twStatus');if(a)a.innerHTML=twStatusHTML();const r=$('twRecent');if(r)r.innerHTML=twRecentHTML();
  const c=$('twChip');if(c){const ok=TW.chat==='connected';c.classList.toggle('on',ok);c.querySelector('span').textContent=ok?'Twitch connecté':TW.channel?'Twitch : connexion…':'Twitch non configuré'}
  if(S.ui.page==='regie'){const g=document.querySelector('[data-goal]');if(g)g.textContent=`${S.goal.label} · ${S.goal.cur} / ${S.goal.max}`}}

/* ---------- navigation ---------- */
const IC={
 radio:'<circle cx="12" cy="12" r="2"/><path d="M8 8a5.6 5.6 0 0 0 0 8M16 8a5.6 5.6 0 0 1 0 8M5 5a10 10 0 0 0 0 14M19 5a10 10 0 0 1 0 14"/>',
 screen:'<rect x="3" y="4" width="18" height="12" rx="1"/><path d="M8 20h8M12 16v4"/>',
 lower:'<path d="M4 14h16M4 18h10M4 6h8"/>',arrow:'<path d="M4 12h15M14 7l5 5-5 5"/>',
 chart:'<path d="M4 20V4M4 20h16M8 16v-5M12 16V8M16 16v-3"/>',
 trophy:'<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 20h8"/>',
 list:'<path d="M9 6h11M9 12h11M9 18h11M4 6h1M4 12h1M4 18h1"/>',
 mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
 note:'<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/>',
 star:'<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
 link:'<path d="M10 14a4 4 0 0 0 5.6 0l3-3a4 4 0 0 0-5.6-5.6l-1 1M14 10a4 4 0 0 0-5.6 0l-3 3a4 4 0 0 0 5.6 5.6l1-1"/>',
 plug:'<path d="M9 3v5M15 3v5M6 8h12v3a6 6 0 0 1-12 0zM12 17v4"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2zM4 21V5"/>',
 twitch:'<path d="M4 3h16v11l-4 4h-4l-3 3H7v-3H4z"/><path d="M10 8v4M15 8v4"/>',
 pov:'<rect x="3" y="5" width="18" height="12" rx="1"/><rect x="12" y="10" width="6" height="5"/><path d="M8 21h8"/>',
 bolt:'<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',key:'<rect x="2.5" y="6.5" width="19" height="11" rx="2"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10"/>',users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
 badge:'<path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6z"/>',check:'<path d="M4 6h10M4 12h10M4 18h7M16 17l2 2 4-4"/>',
 search:'<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',reset:'<path d="M4 12a8 8 0 1 0 2.3-5.7M4 4v4h4"/>'
};
const ico=k=>`<svg viewBox="0 0 24 24">${IC[k]||''}</svg>`;
const NAV=[
 ['EN DIRECT',[['regie','Régie','radio'],['pov','POV','pov'],['replay','Replay','star'],['scenes','Scènes','screen'],['lower','Lower third','lower'],['ticker','Ticker','arrow'],['score','Scoreboard','chart'],['alertes','Alertes & stinger','bolt']]],
 ['HABILLAGE',[['joueurs','Joueurs','users'],['casters','Casters','mic'],['infos','Infos & sponsors','star'],['notes','Notes casters','note'],['identite','Identité Kaelyx','badge']]],
 ['CONFIGURATION',[['twitch','Twitch','twitch'],['liens','Liens OBS','link'],['obs','Connexion OBS','plug'],['reglages','Réglages','gear'],['checklist','Check-list','check'],['guide','Guide','book'],['raccourcis','Raccourcis','key']]]
];
const LINKS=[['pov','POV des joueurs','Les streams Twitch des joueurs, mise en page pilotée depuis la régie.'],['alertes','Alertes','Follow, sub, raid, don… en haut de l\'écran.'],['stinger','Stinger','Transition logo Kaelyx plein écran, à mettre au-dessus de tout.'],['sponsors','Sponsors','Logos des sponsors en rotation.'],['objectif','Objectif','Barre d\'objectif (subs, follows…).'],['tout','Overlay complet','Tout l\'habillage qui suit la régie (scène + couches). Une seule source suffit.'],['scenes','Scènes plein écran','Starting soon, pause, victoire… suit la scène choisie dans la régie.'],['scoreboard','Scoreboard','Score du match (ou top 5 Fortnite), seul.'],['lower-third','Lower third','Bandeau seul.'],['ticker','Ticker','Bandeau défilant seul.'],['casters','Casters','Barre des casters seule.'],['starting','Starting soon','Scène fixe, à mettre dans votre scène Streamlabs « Starting ».'],['pause','Pause','Scène fixe.'],['classement','Classement','Scène fixe du classement Fortnite.'],['victoire','Victoire','Scène fixe.'],['fin','Fin de live','Scène fixe avec vos réseaux.'],['technique','Problème technique','Scène fixe : difficultés techniques.'],['chatting','Just chatting','Scène fixe : cam + chat Twitch.'],['casters-pip','Casters (petites cams)','Les cams des casters en petit, par-dessus le jeu.'],['cam','Cadre webcam','Un cadre Kaelyx à poser sur une webcam.'],['replay','Replay','Le replay seul, en plein écran (déjà inclus dans /pov et /tout).']];
const url=r=>`http://localhost:${PORT}/${r}`;
const PAGES={
 regie:{k:'Pendant le live',t:'Régie',d:'Toutes les actions du stream au même endroit. <kbd>Ctrl</kbd> + <kbd>K</kbd> pour en lancer une au clavier.',r:'tout'},
 replay:{k:'En direct',t:'Replay',d:'Rejoue les dernières secondes du live dans la POV, comme la V1 : Streamlabs enregistre, l\'appli rejoue. Rien n\'est envoyé sur Twitch.',r:'pov'},
 pov:{k:'Joueurs en jeu',t:'POV',d:'Une seule source OBS : <b>/pov</b> (1920 × 1080). Cliquez un joueur pour le mettre en grand ; les autres passent sur les petites POV.',r:'pov'},
 alertes:{k:'En direct',t:'Alertes & stinger',d:'Transitions logo et alertes de la communauté (follow, sub, raid, don…).',r:'alertes'},
 joueurs:{k:'Overlays joueurs',t:'Joueurs',d:'Un overlay par joueur : pseudo, photo, cam et réseaux. Sa chaîne Twitch sert aussi à sa POV.',r:()=>S.players[0]?'p/'+S.players[0].id:'pov'},
 infos:{k:'Habillage',t:'Infos & sponsors',d:'Logos des sponsors en rotation et barre d\'objectif du stream.',r:'sponsors'},
 twitch:{k:'Configuration',t:'Twitch',d:'Les alertes de votre chaîne arrivent toutes seules à l\'écran : follow, sub, subs offerts, bits et raid.',r:'alertes'},
 checklist:{k:'Avant le live',t:'Check-list',d:'Tout ce qu\'il faut vérifier avant de lancer le stream. Mis à jour en direct.',r:'tout'},
 scenes:{k:'Écrans plein format',t:'Scènes',d:'',r:'starting'},
 lower:{k:'En direct',t:'Lower third',d:'Le bandeau en bas à gauche avec le nom d\'un joueur ou d\'un caster.',r:'lower-third'},
 ticker:{k:'En direct',t:'Ticker',d:'Le bandeau défilant en bas de l\'écran.',r:'ticker'},
 score:{k:'En direct',t:'Scoreboard',d:'Choisis le jeu : les réglages du match s\'adaptent (équipes et score pour League of Legends, classement par points pour Fortnite).',r:()=>S.match.game==='fortnite'?'classement':'scoreboard'},
 classement:{k:'En direct',t:'Classement Fortnite',d:'Saisissez place et kills par game : les points se calculent tout seuls selon votre barème.',r:'classement'},
 conducteur:{k:'En direct',t:'Conducteur',d:'Le déroulé du live segment par segment, avec chrono et alerte de dépassement.',r:'tout'},
 casters:{k:'Webcams',t:'Cam & casters',d:'',r:'casters'},
 notes:{k:'Habillage',t:'Notes casters',d:'Fiches de préparation pour le cast. Visibles uniquement dans l\'application.',r:'tout'},
 identite:{k:'Habillage',t:'Identité Kaelyx',d:'Le logo utilisé sur toutes les scènes plein écran.',r:'starting'},
 liens:{k:'Configuration',t:'Liens OBS',d:'Chaque lien est une source Navigateur OBS en 1920 × 1080. Fond transparent, mise à jour instantanée.',r:'tout'},
 obs:{k:'Configuration',t:'Connexion OBS',d:'Reliez l\'application à OBS pour changer de scène OBS directement depuis la régie.',r:'tout'},
 reglages:{k:'Configuration',t:'Réglages',d:'Sauvegarde, import et remise à zéro du studio.',r:'tout'},
 raccourcis:{k:'Configuration',t:'Raccourcis',d:'Les touches pour piloter le live. Les raccourcis globaux marchent même quand Streamlabs ou le jeu est au premier plan.',r:'tout'},
 guide:{k:'Aide',t:'Guide',d:'Tout pour installer les écrans dans Streamlabs et piloter le live. Ctrl + F1 ouvre ce guide depuis n\'importe quel onglet.',r:'tout'}
};
let pvRoute=null;

/* ---------- composants ---------- */
const card=(t,b,r='',c='')=>`<section class="card ${c}"><header><h2>${t}</h2><div class="cr">${r}</div></header>${b}</section>`;
const B=(l,a,x='',c='')=>`<button class="btn ${c}" data-act="${a}" ${x}>${l}</button>`;
const F=(l,p,o='')=>`<label class="fld"><span class="lbl">${l}</span><input data-b="${p}" value="${esc(getP(S,p))}" ${o}></label>`;
const opt=(cur,list)=>list.map(([v,l])=>`<option value="${esc(v)}"${String(cur)===String(v)?' selected':''}>${esc(l)}</option>`).join('');
const SEL=(l,p,list,o='')=>`<label class="fld"><span class="lbl">${l}</span><select data-b="${p}" ${o}>${opt(getP(S,p),list)}</select></label>`;
const SW=(p,l)=>`<button class="sw ${getP(S,p)?'on':''}" data-act="toggle" data-p="${p}"><i></i>${l}</button>`;
const LK=(l,p)=>`<button class="lk" data-act="go" data-p="${p}">${l} →</button>`;
const ALERTS=[['follow','Follow'],['sub','Sub'],['gift','Gift sub'],['bits','Bits'],['raid','Raid'],['don','Don']];
const X=(p,i)=>`<button class="x" data-act="del" data-p="${p}" data-i="${i}" aria-label="Supprimer">✕</button>`;

function sceneTiles(){return`<div class="tiles">${SCENES.map(([k,l,d],i)=>`<button class="tile ${S.program===k?'on':''}" data-act="scene" data-s="${k}"><kbd>${i+1}</kbd><b>${l}</b><small>${d}</small></button>`).join('')}</div>`}
function layerTiles(){return`<div class="lays">${[['score','Scoreboard','S'],['lower','Bandeau','L'],['ticker','Ticker','T'],['casters','Casters','C']].map(([k,l,h])=>`<button class="lay ${S.layers[k]?'on':''}" data-act="layer" data-k="${k}"><span class="sw ${S.layers[k]?'on':''}"><i></i></span><b>${l}</b><small>${S.layers[k]?'Affiché':'Masqué'} · touche ${h}</small></button>`).join('')}</div>`}
function quickScore(){
  if(S.match.game==='fortnite')return fnRank().slice(0,3).map((t,n)=>`<div class="qs" style="--c:#9933cc"><span class="bar"></span><b>${n+1}. ${esc(t.name)}<small>${t.kills} kills</small></b><span></span><output>${t.pts}</output><span></span></div>`).join('')+`<div class="btns" style="margin-top:12px">${B('Saisir les résultats','go','data-p="classement"','sm')}</div>`;
  return S.match.teams.map((t,i)=>`<div class="qs" style="--c:${col(t.color)}"><span class="bar"></span><b>${esc(t.tag)}<small>${esc(t.name)}</small></b>${B('−','score',`data-i="${i}" data-d="-1" aria-label="Retirer un point"`,'ic')}<output>${t.score}</output>${B('+','score',`data-i="${i}" data-d="1" aria-label="Ajouter un point"`,'ic v')}</div>`).join('')+
   `<div class="btns" style="margin-top:14px">${B('Game suivante','nextGame','','sm')}${B('Inverser','swap','','sm')}${B('Scores à 0','resetScore','','sm')}</div>`}
function rosNow(){const r=S.ros,s=r.items[r.idx];
  if(!s)return`<p class="mu" style="margin:0 0 14px">Conducteur non démarré. Premier segment : <b style="color:var(--ink)">${esc((r.items[0]||{}).t||'—')}</b></p>`;
  const nx=r.items[r.idx+1];
  return`<div class="now"><span class="lbl">Segment ${r.idx+1}/${r.items.length}</span><b>${esc(s.t)}</b><div class="big" id="rosT">00:00</div><p class="mu" id="rosS" style="margin:4px 0 0"></p><p class="mu" style="margin:6px 0 14px">Ensuite : ${esc(nx?nx.t:'fin du live')}</p></div>`}

/* ---------- pages ---------- */
const P={};
function miniScore(){
  if(S.match.game==='fortnite')return`<div class="ms">${fnRank().slice(0,3).map((t,n)=>`<div><i>${n+1}</i><span>${esc(t.name)}</span><b>${t.pts} pts</b></div>`).join('')}</div>`;
  return`<div class="ms">${S.match.teams.map((t,i)=>`<div style="--c:${col(t.color)}"><i class="sq"></i><span>${esc(t.tag)}</span><span class="chips">${B('−','score',`data-i="${i}" data-d="-1" aria-label="Retirer un point"`,'xs')}<b>${t.score}</b>${B('+','score',`data-i="${i}" data-d="1" aria-label="Ajouter un point"`,'xs v')}</span></div>`).join('')}</div>`}
const cdRows=()=>[['starting','Starting soon'],['pause','BRB / pause'],['tech','Problème technique'],['ending','Fin de stream']].map(([k,l])=>`<div class="cdr"><div><b>${l}</b><span class="cd" data-k="${k}">--:--</span></div><div class="chips">${B('5 min','cdQuick',`data-k="${k}" data-m="5"`,'sm v2')}${B('10 min','cdQuick',`data-k="${k}" data-m="10"`,'sm v2')}${B('+1','cdAdd',`data-k="${k}"`,'sm')}${B('■','cdClear',`data-k="${k}" aria-label="Arrêter"`,'sm')}</div></div>`).join('');
const povLayouts=()=>`<div class="chips">${pLs().map(l=>B(esc(l.name),'povLayout',`data-k="${esc(l.id)}"`,'sm '+(S.pov.layout===l.id?'on':''))).join('')}</div>`;
const povMains=()=>{const n=povSlotCount(povLive());return`<div class="chips">${povPl().map(p=>{const at=S.pov.slots.indexOf(p.id);return B(esc(p.name)+(at>0&&at<n?` <small>· POV ${at+1}</small>`:''),'povMain',`data-id="${esc(p.id)}"`,'sm '+(at===0?'on':''))}).join('')||(S.players.length?'<span class="mu">Tous les joueurs sont masqués des POV (interrupteur « Visible dans les POV » dans l\'onglet Joueurs)</span>':'<span class="mu">Ajoutez des joueurs dans la page Joueurs</span>')}</div>${S.players.length>povPl().length?`<p class="hint" style="margin:8px 0 0">${S.players.length-povPl().length} joueur(s) masqué(s) des POV.</p>`:''}`};
P.regie=()=>{const left=S.check.items.filter(i=>!i.d).length;
 return`<button class="ckbar" data-act="go" data-p="checklist"><span>Check-list : ${left?`${left} point${left>1?'s':''} à vérifier avant le live`:'tout est prêt pour le live'}</span><span class="lk">Voir →</span></button>`+
 card('Transitions',`<div class="btns">${B(ico('bolt')+'Lancer le stinger<kbd>Ctrl Maj S</kbd>','stinger','','v xl')}${B('Animation logo (POV)<kbd>Ctrl Maj P</kbd>','logoAnim','','v2 xl')}</div>`,LK('Réglages','alertes'),'tr')+
 `<div class="rg">`+
 card('POV',`${SW('pov.visible','Visible')}<span class="lbl mt">Mise en page</span>${povLayouts()}<span class="lbl mt">Mettre en grand</span>${povPl().length?povSlotSel():`<div class="nopl"><i>${ico('pov')}</i><div><b>Aucun joueur</b><span>Crée tes joueurs pour les mettre en grand.</span>${B('Ajouter un joueur','go','data-p="joueurs"','v')}</div></div>`}`)+
 card('Lower third',`<div class="btns ltr">${B('Afficher','sendLower','','v')}${B('Masquer','hideLower')}<span class="ltt">${esc(S.lower.title)||'–'}</span></div>`,`<span class="badge ${S.layers.lower?'on':''}">${S.layers.lower?'Affiché':'Masqué'}</span>`)+
 card('Comptes à rebours',cdRows(),LK('Scènes','scenes'))+
 card('Bandeaux & alertes',`${SW('layers.ticker','Ticker visible')}<span class="lbl mt">Alerte de test</span><div class="chips">${ALERTS.map(([k,l])=>B(l,'alert',`data-k="${k}"`,'sm')).join('')}</div>`)+
 card('Sponsors & objectif',spCard(),LK('Réglages','infos'))+
 `</div>`};
const povSlotSel=()=>{const n=povSlotCount(povLive()),opts=[['','— aucun —'],...povPl().map(p=>[p.id,p.name])];
  return`<div class="row pvsel">${Array.from({length:n},(_,s)=>SEL(s?`POV ${s+1}`:'POV 1 (en grand)',`pov.slots.${s}`,opts,'data-rb')).join('')}</div>`};
const spLive=()=>{const t=S.sponsors.shot;return t&&Number(t.until)>Date.now()?t:null};
const spCard=()=>{const it=S.sponsors.items,sh=spLive();
  return`${SW('sponsors.visible','Rotation des sponsors')}
  <div class="spr"><span class="lbl" style="margin:0">Lancer un sponsor</span><label class="spd"><input type="number" min="2" max="60" data-num data-b="sponsors.shotDur" value="${esc(S.sponsors.shotDur||8)}" aria-label="Durée en secondes"><span>s</span></label></div>
  ${it.length?`<div class="spg">${it.map((s,i)=>`<button class="spb ${sh&&sh.i===i?'on':''}" data-act="spShot" data-i="${i}" title="Afficher ${esc(s.name)} pendant ${S.sponsors.shotDur||8} s"><span><img src="${img(s.logo)}" alt=""></span><b>${esc(s.name)}</b><i style="--d:${S.sponsors.shotDur||8}s"></i></button>`).join('')}</div>`
   :`<p class="hint">Aucun sponsor. Ajoute leurs logos dans ${LK('Infos & sponsors','infos')}</p>`}
  <div class="mt">${SW('goal.visible','Objectif visible')}</div><div class="gc mt"><span class="lbl" data-goal>${esc(S.goal.label)} · ${S.goal.cur} / ${S.goal.max}</span><span class="chips">${B('−','goal','data-d="-1" aria-label="Retirer"','ic')}${B('+','goal','data-d="1" aria-label="Ajouter"','ic v')}</span></div>`};
const MV_TILES=[['starting','Starting soon'],['pause','BRB'],['technique','Problème technique'],['fin','Fin de stream'],['chatting','Just chatting'],['pov','POV'],['casters','Casters'],['lower-third','Lower third'],['scoreboard','Scoreboard'],['ticker','Ticker'],['classement','Classement'],['victoire','Victoire']];
const progRoute=()=>{const s=SCENES.find(x=>x[0]===S.program);return s?s[3]:''};
function mainBox(){const m=$('main');if($('pgc'))return;m.innerHTML='<div id="pgc"></div><div id="mvBox" hidden></div>';$('mvBox').innerHTML=multivue()}
function mvMark(){const on=progRoute();document.querySelectorAll('.mvt').forEach(t=>{const r=t.dataset.r;t.classList.toggle('sel',r===pvRoute);t.classList.toggle('on',r===on||(r==='pov'&&S.program==='live'&&S.pov.visible))})}
function multivue(){const on='';
  return`<div class="mvh"><div class="kick">Multivue</div><p>Clique sur une vignette pour l'ouvrir dans l'aperçu. Cadre violet : à l'antenne.</p></div>
  <div class="mvg">${MV_TILES.map(([r,l])=>`<button class="mvt ${r===on||(r==='pov'&&S.program==='live'&&S.pov.visible)?'on':''} ${pvRoute===r?'sel':''}" data-act="pvSet" data-r="${r}"><span class="mvf" data-mvf="${r}"></span><b>${l}</b></button>`).join('')}</div>`}
const MVF={};let spT=0;
function mvMount(){document.querySelectorAll('[data-mvf]').forEach(s=>{const r=s.dataset.mvf;let f=MVF[r];
  if(!f){f=document.createElement('iframe');f.addEventListener('load',()=>setTimeout(mvPost,50));f.src=url(r)+'?apercu&mv';f.title=r;f.tabIndex=-1;f.setAttribute('aria-hidden','true');MVF[r]=f}
  if(f.parentNode!==s)s.appendChild(f)})}
/* ---------- Replay : tampon de relecture de Streamlabs, rejoué dans la POV ---------- */
const SL={st:'off',err:'',buf:'',ws:null,id:0,pend:{},retry:0,t:0,busy:false,msg:''};let rpT=0;
const slRender=()=>{if(S.ui.page==='replay')render();else refresh()};
function slCall(method,args=[],resource='StreamingService'){return new Promise((ok,ko)=>{if(!SL.ws||SL.ws.readyState!==1)return ko(new Error('Streamlabs n\'est pas connecté'));
  const id=++SL.id;SL.pend[id]={ok,ko,t:setTimeout(()=>{delete SL.pend[id];ko(new Error('Streamlabs ne répond pas'))},8000)};
  SL.ws.send(JSON.stringify({jsonrpc:'2.0',id,method,params:{resource,args}}))})}
async function slConnect(){clearTimeout(SL.t);if(SL.ws){try{SL.ws.onclose=null;SL.ws.close()}catch(e){}SL.ws=null}
  const tok=await api.slGet();if(!tok){SL.st='notoken';return slRender()}
  SL.st='connecting';SL.err='';slRender();
  let ws;try{ws=new WebSocket('ws://127.0.0.1:59650/api/websocket')}catch(e){SL.st='error';SL.err='Connexion impossible';return slRetry()}
  SL.ws=ws;
  ws.onmessage=ev=>{String(ev.data).split('\n').filter(Boolean).forEach(line=>{let m;try{m=JSON.parse(line)}catch(e){return}
    if(m.id&&SL.pend[m.id]){const p=SL.pend[m.id];clearTimeout(p.t);delete SL.pend[m.id];m.error?p.ko(new Error(m.error.message||'Erreur Streamlabs')):p.ok(m.result)}
    const r=m.result;if(r&&r._type==='EVENT'&&r.resourceId==='StreamingService.replayBufferStatusChange'){SL.buf=r.data;slRender()}})};
  ws.onopen=async()=>{try{await slCall('auth',[tok],'TcpServerService');SL.st='ok';SL.retry=0;
      const md=await slCall('getModel');SL.buf=md&&md.replayBufferStatus||'offline';
      await slCall('replayBufferStatusChange').catch(()=>{});await slReadCfg();await slAutoBuf();slRender()}
    catch(e){SL.st='error';SL.err=/auth|token|Unauthorized|Invalid/i.test(e.message)?'Jeton refusé : recopie-le depuis Streamlabs.':e.message;try{ws.close()}catch(x){}slRender()}};
  ws.onclose=()=>{if(SL.ws!==ws)return;SL.ws=null;if(SL.st==='ok'||SL.st==='connecting'){SL.st='error';SL.err=SL.err||'Streamlabs est fermé ou le contrôle à distance est désactivé.'}slRender();slRetry()};
  ws.onerror=()=>{}}
/* Réglages de Streamlabs lus et corrigés automatiquement (dossier, format MP4, tampon de relecture) */
const SLC={mode:'',path:'',fmt:'',rb:null,rbTime:0,ok:false};
async function slReadCfg(){try{const st=await slCall('state',[],'SettingsService'),out=st&&st.Output&&st.Output.formData||[],v={};
    out.forEach(g=>(g.parameters||[]).forEach(p=>{v[p.name]=p.value}));
    SLC.mode=v.Mode||'';SLC.path=String(v.RecFilePath||v.FilePath||'');SLC.fmt=String(v.RecFormat||'').toLowerCase();SLC.rb=v.RecRB===undefined?null:!!v.RecRB;SLC.rbTime=Number(v.RecRBTime)||0;SLC.ok=!!SLC.path;
    if(SLC.path&&S.rp.dir!==SLC.path&&!S.rp.dirManual)commit(S=>S.rp.dir=SLC.path)}catch(e){SLC.ok=false}}
const slNeedsFix=()=>SLC.ok&&(!['mp4','mov'].includes(SLC.fmt)||SLC.rb===false||(SLC.rbTime&&SLC.rbTime<5));
async function slFix(){try{const set=(n,v)=>slCall('setSettingValue',['Output',n,v],'SettingsService');
    if(!['mp4','mov'].includes(SLC.fmt))await set('RecFormat','mp4');
    if(SLC.rb===false)await set('RecRB',true);
    if(!SLC.rbTime||SLC.rbTime<5)await set('RecRBTime',20);
    await slReadCfg();await slAutoBuf();toast(slNeedsFix()?'Streamlabs n\'a pas accepté tous les réglages : fais-les à la main (Paramètres › Sortie)':'Streamlabs est prêt pour le replay')}catch(e){toast('Réglage impossible : '+e.message)}slRender()}
async function slAutoBuf(){if(S.rp.autoBuf===false||SL.st!=='ok')return;if(SL.buf&&SL.buf!=='offline')return;if(SLC.rb===false)return;
  try{await slCall('startReplayBuffer');await new Promise(r=>setTimeout(r,900));const m=await slCall('getModel');SL.buf=m.replayBufferStatus}catch(e){}}
function slRetry(){clearTimeout(SL.t);if(S.rp.slOn===false)return;SL.t=setTimeout(slConnect,Math.min(30000,4000+SL.retry++*3000))}
let HK={fail:[]},hkLast=null;
const hkMap=()=>{const m={};[['replay','replay'],['replay-slow','slow'],['replay-stop','stop']].forEach(([id,k])=>{const v=(S.hk||{})[k];if(v)m[id]=v});return m};
async function hkApply(){if(!api.hkSet)return;const on=S.rp.hk!==false,k=JSON.stringify([on,hkMap()]);if(hkLast===k)return;hkLast=k;HK=await api.hkSet(on,hkMap())||{fail:[]};if(HK.fail&&HK.fail.length)toast('Raccourci déjà pris par une autre appli : '+HK.fail.map(hkTxt).join(', '));if(S.ui.page==='raccourcis')render()}
const rpBanner=()=>{const l=S.rp.label;if(l==='')return'';if(l==='main'){const id=S.pov.slots[0],p=id&&pById(id);return p?p.name:''}const p=pById(l);return p?p.name:''};
const rpMeta=src=>new Promise(ok=>{const v=document.createElement('video');v.preload='metadata';v.muted=true;const done=d=>{v.removeAttribute('src');v.load();ok(d)};v.onloadedmetadata=()=>done(isFinite(v.duration)?v.duration:0);v.onerror=()=>done(0);setTimeout(()=>done(0),8000);v.src=url(src.replace(/^\//,''))});
async function rpGo(slow){if(SL.busy)return;
  if(SL.st!=='ok')return toast('Connecte Streamlabs dans l\'onglet Replay');
  if(!S.rp.dir){await slReadCfg();if(!S.rp.dir)return toast('Dossier des replays introuvable : choisis-le dans l\'onglet Replay')}
  if(SL.buf&&SL.buf!=='running'&&SL.buf!=='wrote'){await slAutoBuf();return toast(SL.buf==='running'?'Tampon de relecture démarré : le replay sera possible dans quelques secondes':'Le tampon de relecture de Streamlabs n\'est pas démarré')}
  SL.busy=true;SL.msg='Streamlabs enregistre le replay…';slRender();const since=Date.now();
  try{await slCall('saveReplay');
    const r=await api.rpLatest(since);if(!r||r.err)throw new Error(r&&r.err==='dir'?'Le dossier des replays est introuvable.':'Aucun fichier de replay trouvé dans le dossier choisi. Vérifie qu\'il s\'agit bien du dossier d\'enregistrement de Streamlabs.');
    const src='/rpfile/'+encodeURIComponent(r.name),dur=await rpMeta(src);
    if(!dur)throw new Error('La vidéo ne peut pas être lue. Dans Streamlabs, mets le format d\'enregistrement en MP4.');
    const it={src,file:r.name,dur,name:rpBanner(),t:Date.now()};
    commit(S=>{S.replays=[it,...(S.replays||[]).filter(x=>x.file!==it.file)].slice(0,12)},true);
    SL.busy=false;SL.msg='';if(S.rp.auto!==false)rpPlay(it,slow);else{toast('Replay prêt');slRender()}}
  catch(e){SL.busy=false;SL.msg='';toast(e.message||'Erreur');slRender()}}
function rpPlay(it,slow){if(!it)return;const rate=slow?Number(S.rp.slow)||.5:1;
  commit(S=>S.replay={src:it.src,dur:it.dur,name:it.name,at:Date.now(),stop:0,rate,vol:Number(S.rp.vol)??80,sound:S.rp.sound!==false},true);toast(slow?'Replay au ralenti':'Replay à l\'écran');
  clearTimeout(rpT);rpT=setTimeout(slRender,(1.2+it.dur/rate)*1000+300)}
function rpStop(){if(!rpOn())return;commit(S=>S.replay.stop=Date.now()+1200,true);clearTimeout(rpT);rpT=setTimeout(slRender,1600)}
const rpOn=()=>{const R=S.replay||{};if(!R.at||!R.src)return false;const end=R.at+1200+(Number(R.dur)||0)/(Number(R.rate)||1)*1000;return Date.now()<(R.stop?Math.min(R.stop,end):end)};
const rpAgo=t=>{const m=Math.round((Date.now()-t)/60000);return m<1?'à l\'instant':m<60?`il y a ${m} min`:`il y a ${Math.round(m/60)} h`};
const fmtS=s=>{s=Math.round(s);return s>=60?Math.floor(s/60)+' min '+String(s%60).padStart(2,'0'):s+' s'};
P.replay=()=>{const ok=SL.st==='ok',R=S.replay||{},on=rpOn(),bufOn=SL.buf==='running'||SL.buf==='wrote'||SL.buf==='saving'||SL.buf==='writing';
 const stTxt={ok:'Connecté à Streamlabs',connecting:'Connexion à Streamlabs…',error:SL.err||'Pas connecté',notoken:'Pas encore connecté',off:'Pas connecté'}[SL.st]||'';
 const fmtOk=['mp4','mov'].includes(SLC.fmt),row=(ok,l,v)=>`<div class="slr ${ok?'ok':'no'}"><i>${ok?'✓':'!'}</i><b>${l}</b><span>${v}</span></div>`;
 return card('Connexion à Streamlabs',`<div class="slst ${ok?'on':SL.st==='connecting'?'wait':''}"><i></i><b>${esc(stTxt)}</b></div>
  ${ok?`<div class="slrs">${row(bufOn,'Tampon de relecture',bufOn?`démarré${SLC.rbTime?' · '+SLC.rbTime+' s':''}`:SLC.rb===false?'désactivé dans Streamlabs':'arrêté')}${row(!!S.rp.dir,'Dossier des replays',S.rp.dir?esc(S.rp.dir)+(S.rp.dirManual?'':' <em>(trouvé automatiquement)</em>'):'introuvable')}${SLC.ok?row(fmtOk,'Format',fmtOk?SLC.fmt.toUpperCase():(SLC.fmt||'?').toUpperCase()+' : il faut du MP4'):''}</div>
   <div class="btns" style="margin-top:14px">${slNeedsFix()?B('Régler Streamlabs automatiquement','slFix','','v'):''}${!bufOn&&SLC.rb!==false?B('Démarrer le tampon','slBuf','data-on="1"','v'):''}${B('Changer de dossier','rpDir','','sm')}${B('Déconnecter','slOff','','sm')}</div>
   ${slNeedsFix()?'<p class="hint" style="margin-top:10px">Un clic règle Streamlabs : format MP4 et tampon de relecture de 20 secondes. Tes autres réglages ne changent pas.</p>':''}`
   :`${gStep(['Dans Streamlabs : <b>Paramètres › Mobile</b>, tout en bas <b>Connexions tierces</b>. Active <b>Autoriser les connexions de tiers</b>.','Copie le <b>jeton</b> qui apparaît et colle-le ici. C\'est tout : l\'appli règle le reste toute seule.'])}
   <form class="row r3" data-form="sl-token" autocomplete="off" style="margin-top:14px"><label class="fld" style="grid-column:span 2"><span class="lbl">Jeton Streamlabs</span><input type="password" name="t" autocomplete="off" required></label><div class="fld" style="justify-content:flex-end"><button class="btn v" type="submit">Connecter</button></div></form>
   ${SL.st==='error'?`<div class="btns" style="margin-top:6px">${B('Réessayer','slRetry','','sm')}</div>`:''}`}`)+
 card('Lancer un replay',`<div class="rpgo">${B(ico('reset')+'Replay','rpGo','',`v xl ${SL.busy||!ok?'dis':''}`)}${B('Replay au ralenti','rpGo','data-slow="1"',`xl ${SL.busy||!ok?'dis':''}`)}${on?B('Arrêter le replay','rpStop','','d xl'):''}</div>
  ${SL.busy?`<p class="rpmsg"><i class="spin"></i>${esc(SL.msg)}</p>`:on?`<p class="rpmsg"><span class="live"></span>Replay à l'écran${R.rate<1?' (ralenti)':''}${R.name?' · '+esc(R.name):''}</p>`:''}
  <div class="row r3" style="margin-top:16px">${SEL('Nom sur le bandeau','rp.label',[['main','Joueur en grand dans la POV'],['','Aucun nom'],...povPl().map(p=>[p.id,p.name])])}${SEL('Vitesse du ralenti','rp.slow',[[.5,'50 %'],[.25,'25 %'],[.75,'75 %']],'data-num')}${F('Volume du replay','rp.vol','type="number" min="0" max="100" data-num')}</div>
  <div class="btns" style="margin-top:6px;gap:22px">${SW('rp.auto','Lancer à l\'écran dès qu\'il est prêt')}${SW('rp.sound','Son du replay')}${SW('rp.hk','Raccourcis globaux')}</div>
  <p class="hint" style="margin-top:10px">${S.rp.hk!==false?`<kbd>${esc(hkTxt(S.hk.replay)||'—')}</kbd> lance le replay${S.hk.slow?` et <kbd>${esc(hkTxt(S.hk.slow))}</kbd> le ralenti`:''}, même quand Streamlabs ou le jeu est au premier plan. `:'Raccourcis globaux coupés. '}${B('Changer les touches','go','data-p="raccourcis"','sm')}</p>
  <p class="hint" style="margin-top:12px">Le replay s'affiche dans <b>/pov</b> et <b>/tout</b>, avec le stinger Kaelyx et le bandeau REPLAY. Il ne crée rien sur Twitch : la vidéo reste sur ton PC.</p>`)+
 card('Derniers replays',(S.replays||[]).length?`<div class="rpl">${S.replays.map((x,i)=>`<div class="rpi"><span class="rpth">${ico('screen')}</span><div class="grow"><b>${esc(x.name||'Replay')}</b><span>${fmtS(x.dur)} · ${rpAgo(x.t)} · ${esc(x.file||'')}</span></div>${B('Rejouer','rpReplay',`data-i="${i}"`,'v2 sm')}${B('Ralenti','rpReplay',`data-i="${i}" data-slow="1"`,'sm')}${B('Dossier','rpReveal',`data-n="${esc(x.file||'')}"`,'sm')}${X('replays',i)}</div>`).join('')}</div>`:'<p class="hint" style="margin:0">Aucun replay pour l\'instant.</p>')};
const SCN_LIST=[['starting','Starting soon','starting'],['pause','BRB / pause','pause'],['ending','Fin de stream','fin'],['tech','Difficultés techniques','technique'],['chatting','Just chatting','chatting']];
const SCN_DEFS={starting:{kicker:'Le live commence',title:'Starting soon',subtitle:'',next:''},pause:{kicker:'Petite pause',title:'On revient',subtitle:'',next:''},ending:{kicker:"Merci d'avoir suivi",title:'Stream terminé',subtitle:'',next:''},tech:{kicker:'Problème technique',title:'On règle ça',subtitle:'',next:''},chatting:{kicker:'En direct',title:'Just chatting',chat:true}};
P.scenes=()=>SCN_LIST.map(([k,l,r])=>card(l,
   (k!=='chatting'?`<div class="row r3">${F('Petit titre',`scenes.${k}.kicker`)}${F('Titre',`scenes.${k}.title`)}${F('Sous-titre',`scenes.${k}.subtitle`,'placeholder="Optionnel"')}</div>
   <div class="row r3">${F('À suivre',`scenes.${k}.next`,'placeholder="ex. Scrim FNCS · 21h"')}</div>
   <div class="cdl"><span class="lbl" style="margin:0">Compte à rebours</span><span class="cd big" data-k="${k}">-:-</span>${[2,5,10,15].map(m=>B(m+' min','cdQuick',`data-k="${k}" data-m="${m}"`,'v')).join('')}${B('+1 min','cdAdd',`data-k="${k}"`)}${B('Stop','cdClear',`data-k="${k}"`)}</div>`
   :`<div class="row r3">${F('Petit titre',`scenes.${k}.kicker`)}${F('Titre',`scenes.${k}.title`)}</div><div class="btns" style="margin-top:6px">${SW('scenes.chatting.chat','Chat Twitch intégré')}</div>${S.scenes.chatting.chat!==false&&!S.twitch.channel?'<p class="hint" style="margin-top:10px">Aucune chaîne Twitch réglée : le cadre du chat restera vide. Renseigne-la dans l\'onglet Twitch.</p>':'<p class="hint" style="margin-top:10px">Le cadre de la cam est transparent : place ta source webcam dessous dans Streamlabs.'+(S.scenes.chatting.chat===false?' Le cadre du chat aussi.':'')+'</p>'}`),
   `<button class="btn sm rstb" data-act="scnReset" data-k="${k}">${ico('reset')}Réinitialiser</button>${B('Aperçu','pvSet',`data-r="${r}"`,'')}${B('Copier l\'URL','copy',`data-u="${url(r)}"`,'')}`,
   'scc'+(pvRoute===r||(!pvRoute&&S.program===k)?' act':'')).replace(/<h2>(.*?)<\/h2>/,(_,t)=>`<h2><span>${t}</span><code class="scu">${url(r)}</code></h2>`)).join('');

const ltOn=n=>S.layers.lower&&S.lower.title===n;
P.lower=()=>card('Remplir et afficher',`<span class="lbl">Joueurs</span><div class="chips">${S.players.map((p,i)=>B(esc(p.name),'playerLower',`data-i="${i}"`,'sm '+(ltOn(p.name)?'on':''))).join('')||'<span class="mu">Aucun joueur</span>'}</div><span class="lbl mt">Casters</span><div class="chips">${S.casters.map((c,i)=>B(esc(c.name),'casterLower',`data-i="${i}"`,'sm '+(ltOn(c.name)?'on':''))).join('')}</div><p class="hint" style="margin-top:14px">Un clic affiche le bandeau, un 2e clic sur le même nom le masque.</p>`);

P.ticker=()=>card('Messages',`<div class="row" style="max-width:300px">${F('Vitesse (pixels par seconde)','ticker.speed','type="number" min="20" max="400" data-num')}</div>
  ${S.ticker.items.length>1?'<p class="hint" style="margin:0 0 12px">Fais glisser la poignée ⠿ pour changer l\'ordre des messages.</p>':''}
  <div class="tkl">${S.ticker.items.map((t,i)=>`<div class="li one tk" data-tk="${i}"><button class="grip" draggable="true" data-tkg="${i}" aria-label="Déplacer le message ${i+1} (flèches haut et bas)" title="Glisser pour déplacer">${'<i></i>'.repeat(6)}</button><input data-b="ticker.items.${i}" value="${esc(t)}" aria-label="Message ${i+1}"><span style="display:flex;gap:10px">${X('ticker.items',i)}</span></div>`).join('')}</div>
  <div class="btns">${B('Ajouter un message','add','data-p="ticker.items"','o')}</div>`,SW('layers.ticker','Affiché'));

const fnStep=(p,l)=>{const v=Number(getP(S,p))||0;return`<div class="stp">${B('−','step',`data-p="${p}" data-d="-1" aria-label="Moins ${l}"`,'ic')}<input type="number" min="0" data-num data-b="${p}" value="${v}" aria-label="${l}">${B('+','step',`data-p="${p}" data-d="1" aria-label="Plus ${l}"`,'ic v')}</div>`};
const fnTable=()=>{const r=S.fn.rows;return card('Classement',(r.length?'':`<div class="empty"><b>Classement vide</b><span>Ajoute une ligne par équipe ou par joueur, puis utilise les boutons + pour compter les élims et les points.</span></div>`)+
  (r.length?`<table class="fnt"><thead><tr><th></th><th>Équipe / joueur</th><th>Élims</th><th>Points</th><th></th></tr></thead><tbody>${r.map((x,i)=>`<tr><td class="rk">${i+1}</td><td><input data-b="fn.rows.${i}.name" value="${esc(x.name)}" aria-label="Nom ligne ${i+1}"></td><td>${fnStep(`fn.rows.${i}.elims`,'une élim')}</td><td>${fnStep(`fn.rows.${i}.points`,'un point')}</td><td>${X('fn.rows',i)}</td></tr>`).join('')}</tbody></table>`:'')+
  `<div class="btns" style="margin-top:14px">${B('Ajouter une ligne','fnAdd','','v')}${B('Trier par points','fnSort')}${B('Remettre à zéro','fnZero')}</div>`)};
P.score=()=>{const m=S.match;if(m.game!=='fortnite'&&m.game!=='lol')m.game='lol';
  return card('Match',`<div class="row" style="max-width:420px">${SEL('Jeu','match.game',[['fortnite','Fortnite'],['lol','League of Legends']],'data-rb')}</div>`,SW('layers.score','Affiché'))+
  (m.game==='fortnite'
   ?card('Compétition',`<div class="row r3">${F('Événement','match.event')}${F('Game en cours','match.gameNo','type="number" min="0" data-num')}${F('Nombre de games','fn.games','type="number" min="1" data-num')}</div>`)+fnTable()
   :card('Infos du match',`<div class="row">${F('Compétition','match.event')}${F('Phase / tour','match.round')}${SEL('Format','match.format',[[1,'BO1'],[3,'BO3'],[5,'BO5']],'data-num')}${F('Game en cours','match.gameNo','type="number" min="1" data-num')}</div>`)+
  card('Écran Victoire',`<div class="row" style="max-width:420px">${SEL('Vainqueur affiché','winner',S.match.teams.map((t,i)=>[i,t.name]),'data-num')}</div>`)+
  card('Équipes',`<div class="teams">${m.teams.map((t,i)=>`<div class="team" style="--c:${col(t.color)}"><h3><span class="lgp">${img(t.logo)?`<img src="${img(t.logo)}" alt="">`:esc(t.tag)}</span>Équipe ${i?'B':'A'}</h3>
    <div class="row">${F('Nom',`match.teams.${i}.name`)}${F('Tag',`match.teams.${i}.tag`,'maxlength="5"')}</div>
    <div class="row"><label class="fld"><span class="lbl">Couleur</span><input type="color" data-b="match.teams.${i}.color" data-rb value="${col(t.color)}"></label>${m.game==='lol'?SEL('Côté',`match.teams.${i}.side`,[['blue','Bleu'],['red','Rouge']]):''}</div>
    <div class="row"><label class="fld"><span class="lbl">Logo</span><input type="file" accept="image/*" data-logo="${i}"></label></div>
    <div class="scr">${B('−','score',`data-i="${i}" data-d="-1" aria-label="Retirer un point"`,'ic')}<output>${t.score}</output>${B('+','score',`data-i="${i}" data-d="1" aria-label="Ajouter un point"`,'ic v')}<span style="flex:1"></span>${t.logo?B('Retirer le logo','logoClear',`data-i="${i}"`,'sm o'):''}${B('Vainqueur','winner',`data-i="${i}"`,'sm')}</div></div>`).join('')}</div>
  <div class="btns" style="margin-top:18px">${B('Inverser les équipes','swap')}${B('Game suivante','nextGame')}${B('Scores à 0','resetScore')}</div>`))};

P.classement=()=>{const f=S.fn,G=Math.max(1,Number(f.games)||1);f.teams.forEach(t=>{t.res=t.res||[];while(t.res.length<G)t.res.push({p:'',k:''})});
  return card('Barème',`<div class="row">${F('Placement (place:points)','fn.place')}${F('Points par kill','fn.kill','type="number" min="0" step="0.5" data-num')}</div>`)+
  card('Résultats',`<p class="sample">Équipes et résultats d'exemple, à remplacer par les vôtres.</p><div class="tw"><table><thead><tr><th>Équipe</th>${Array.from({length:G},(_,g)=>`<th>G${g+1} place</th><th>G${g+1} kills</th>`).join('')}<th>Total</th><th></th></tr></thead><tbody>
  ${f.teams.map((t,i)=>`<tr><td><input data-b="fn.teams.${i}.name" value="${esc(t.name)}" aria-label="Équipe"></td>${Array.from({length:G},(_,g)=>`<td><input type="number" min="0" data-num data-b="fn.teams.${i}.res.${g}.p" value="${esc(t.res[g].p)}" aria-label="Place game ${g+1}"></td><td><input type="number" min="0" data-num data-b="fn.teams.${i}.res.${g}.k" value="${esc(t.res[g].k)}" aria-label="Kills game ${g+1}"></td>`).join('')}<td class="tot" data-tot="${i}"></td><td>${X('fn.teams',i)}</td></tr>`).join('')}
  </tbody></table></div><div class="btns" style="margin-top:16px">${B('Ajouter une équipe','fnAdd','','o')}${B('Classement à l\'antenne','scene','data-s="leaderboard"','v')}${B('Vider les résultats','fnClear')}</div>`)};

P.conducteur=()=>card('En cours',rosNow()+`<div class="btns">${B(S.ros.idx<0?'Démarrer':'Redémarrer','rosStart','','v')}${B('Précédent','rosPrev')}${B('Segment suivant','rosNext','','v')}${B('Arrêter','rosStop')}</div>`)+
  card('Déroulé',`<p class="sample">Conducteur d'exemple, modifiable.</p>${S.ros.items.map((s,i)=>`<div class="li ros ${i===S.ros.idx?'cur':i<S.ros.idx?'done':''}"><span class="n">${i+1}</span><input data-b="ros.items.${i}.t" value="${esc(s.t)}" aria-label="Segment"><input type="number" min="0" data-num data-b="ros.items.${i}.d" value="${esc(s.d)}" aria-label="Durée en minutes">${X('ros.items',i)}</div>`).join('')}
  <div class="btns" style="margin-top:12px">${B('Ajouter un segment','add','data-p="ros.items"','o')}</div><p class="mu" id="rosTotal" style="margin:14px 0 0"></p>`);

P.pov=()=>P.pov0()+P.pov2()+povEditor();
P.pov0=()=>{const n=povSlotCount(povLive()),opts=[['','— aucun —'],...povPl().map(p=>[p.id,p.name])];
 return card('En direct',`${povLayouts()}<span class="lbl mt">Mettre en grand (POV 1)</span>${povMains()}
  ${S.players.length?'':`<div class="empty"><b>Aucun joueur à mettre en grand</b><span>Les POV affichent les joueurs créés dans l'onglet Joueurs.</span>${B('Ajouter un joueur','go','data-p="joueurs"','v')}</div>`}
  <div class="row mt">${Array.from({length:n},(_,s)=>SEL(s?`POV ${s+1} (petite)`:'POV 1 (principale)',`pov.slots.${s}`,opts,'data-rb')).join('')}
   ${SEL('Transition entre mises en page','pov.transition',[['logo','Logo Kaelyx (broadcast)'],['sweep','Bande oblique'],['fade','Fondu'],['none','Aucune']],'data-rb')}
   ${S.pov.transition==='logo'?F('Durée de la transition logo (secondes)','pov.stingDur','type="number" min="0.5" max="8" step="0.05" data-num'):''}</div>
  <div class="btns">${B('Jouer l\'animation logo','logoAnim','','v2')}<span class="hint" style="margin:0;align-self:center">Par exemple avant un replay ou un moment fort.</span></div>`,SW('pov.visible','Afficher les POV'))};
P.pov2=()=>card('Son & image des POV',`<div class="row">${SEL('Qui on entend','pov.audio',[['main','POV principale seulement'],['all','Toutes les POV'],['none','Aucune (muettes)']])}
   ${S.pov.relay!==false?SEL('Qualité des POV','pov.relayQ',[['720','720p · 30 i/s (léger, conseillé)'],['720-60','720p · 60 i/s'],['1080','1080p · 30 i/s'],['1080-60','1080p · 60 i/s (PC puissant)']])
   :SEL('Qualité de la POV principale','pov.qMain',[['chunked','Source (jusqu\'à 1080p60)'],['1080p60','1080p'],['720p60','720p 60 i/s'],['720p30','720p 30 i/s'],['auto','Automatique']])+SEL('Qualité des petites POV','pov.qSmall',[['480p30','480p (conseillé)'],['360p30','360p (plus léger)'],['720p30','720p'],['auto','Automatique']])}</div>
  <div class="btns" style="margin-bottom:6px">${SW('pov.relay','Relais de l\'appli (les POV démarrent toutes seules dans Streamlabs, comme la V1)')}${SW('pov.preload','Précharger les joueurs (passage en grand instantané, 6 max)')}</div>
  <p class="hint" style="margin:0 0 16px">${S.pov.relay!==false?'L\'appli lit chaque POV affichée dans une fenêtre cachée et l\'envoie à Streamlabs. Si ça saccade, reste en 720p · 30 i/s. Garde l\'appli ouverte pendant le cast.':'Sans relais, Streamlabs lit Twitch directement : Twitch peut demander un clic sur le bouton lecture.'}</p>
  ${povPl().length?S.players.map((p,i)=>{if(p.povOn===false)return'';const v=p.vol==null?100:p.vol,c=twChan(p.twitch);return`<div class="snd"><b>${esc(p.name)}</b>${SW('players.'+i+'.mute','Couper')}
   <label class="vol"><input type="range" min="0" max="100" data-num data-b="players.${i}.vol" value="${v}" data-vl="pv-${i}" aria-label="Volume ${esc(p.name)}"><span id="pv-${i}">${v} %</span></label>
   <span class="mu" style="font-size:13px">${c?'twitch.tv/'+esc(c):'Twitch non renseigné'}</span><small>Le volume et la coupure s'appliquent sans recharger la vidéo</small></div>`}).join(''):'<p class="hint">Aucun joueur pour l\'instant.</p>'}
  <p class="hint" style="margin-top:12px"><b>Plafond garanti</b> : dans Streamlabs ou OBS, ajoute sur la source <b>/pov</b> le filtre audio <b>Limiteur</b> (seuil −6 dB par exemple). Aucun son des POV ne passera au-dessus, même sur un cri ou une explosion.</p>`,LK('Joueurs','joueurs'));
const PCATS=[['esport','Esport'],['academique','Académique'],['grinder','Grinder']];
const LANES=[['top','Top'],['jungle','Jungle'],['mid','Mid'],['adc','ADC'],['support','Support']];
const isLol=p=>p.game==='League of Legends';
const pgLol=()=>S.ui.pgame==='lol';
const initials=n=>String(n||'?').trim().split(/\s+/).map(w=>w[0]).join('').slice(0,2).toUpperCase()||'?';
const thumb=p=>`<div class="thumb">${esc(initials(p.name))}${img(p.photo)?`<img src="${img(p.photo)}" alt="">`:''}</div>`;
P.joueurs=()=>{const lol=pgLol(),cats=lol?LANES:PCATS,key=lol?'lane':'cat',def=cats[0][0],mine=S.players.map((p,i)=>[p,i]).filter(([p])=>isLol(p)===lol);
 return card('Jeu',`<div class="gsw">${[['fortnite','Fortnite'],['lol','League of Legends']].map(([k,l])=>`<button class="gsb ${(k==='lol')===lol?'on':''}" data-act="pgame" data-g="${k}">${l}<span>${S.players.filter(p=>isLol(p)===(k==='lol')).length} joueur(s)</span></button>`).join('')}</div>`)+
  card('Nouveau joueur '+(lol?'League of Legends':'Fortnite'),`<form class="addp" data-form="add-player"><label class="fld"><span class="lbl">Pseudo</span><input name="pseudo" placeholder="Pseudo du joueur" required autocomplete="off"></label>
   <label class="fld" style="flex:0 1 220px"><span class="lbl">${lol?'Poste':'Catégorie'}</span><select name="cat">${opt(def,cats)}</select></label>
   <button class="btn v xl" type="submit">Créer l'overlay</button></form>`)+
  (mine.length?'':`<div class="empty"><b>Aucun joueur ${lol?'League of Legends':'Fortnite'} pour l'instant</b><span>Écris un pseudo ci-dessus puis clique sur « Créer l'overlay ». Il apparaîtra aussi dans les POV, le lower third et la régie.</span></div>`)+
  (mine.length?cats.map(([ck,cl])=>{const list=mine.filter(([p])=>(p[key]||def)===ck);
    return`<div class="pcat"><h2>${cl}</h2><span>${list.length} joueur${list.length>1?'s':''}</span></div>`+(list.length?list.map(([p,i])=>pCard(p,i)).join(''):`<p class="hint pcat-empty">Aucun joueur ${lol?'à ce poste':'dans cette catégorie'}.</p>`)}).join(''):'')};
const pCard=(p,i)=>{const c=twChan(p.twitch),route='p/'+p.id;return`<section class="card pcard ${pvRoute===route?'act':''} ${p.povOn===false?'povoff':''}" data-drop-photo="${i}">
  <header class="phd">${thumb(p)}<div class="grow"><h2>${esc(p.name)}${p.povOn===false?'<span class="offtag">Hors POV</span>':''}</h2><code>${url(route)}</code></div>
   <div class="cr">${B('Photo…','photoUp',`data-i="${i}" title="Ou glisse une image sur la carte"`,'sm')}${B('Aperçu','pvSet',`data-r="${route}"`,'sm o')}${B('Copier l\'URL','copy',`data-u="${url(route)}"`,'sm o')}${p.photo?B('Retirer la photo','photoDel',`data-i="${i}"`,'sm o'):''}
   <button class="x" data-act="del" data-p="players" data-i="${i}" aria-label="Supprimer ${esc(p.name)}">✕</button></div></header>
  <div class="row">${F('Pseudo affiché',`players.${i}.name`,'data-rb')}${isLol(p)?SEL('Poste',`players.${i}.lane`,LANES,'data-rb'):SEL('Catégorie',`players.${i}.cat`,PCATS,'data-rb')}${F('Rôle',`players.${i}.role`,'placeholder="Joueur, Coach, Caster…"')}
   ${SEL('Jeu',`players.${i}.game`,[['Fortnite','Fortnite'],['League of Legends','League of Legends']],'data-rb')}
   <label class="fld"><span class="lbl">Twitch</span><span class="twin"><span>twitch.tv/</span><input data-b="players.${i}.twitch" data-twp value="${esc(c||p.twitch)}" placeholder="pseudo_twitch" aria-label="Twitch de ${esc(p.name)}"></span></label>
   ${F('X',`players.${i}.x`,'placeholder="@compte"')}
   ${SEL('Position cam',`players.${i}.camPos`,[['bl','Bas gauche'],['br','Bas droite'],['tl','Haut gauche'],['tr','Haut droite']])}
   ${SEL('Taille cam',`players.${i}.camSize`,[['s','Petite'],['m','Moyenne'],['l','Grande'],['xl','Très grande']])}</div>
  <div class="btns" style="gap:22px">${SW(`players.${i}.povOn`,'Visible dans les POV')}${SW(`players.${i}.camVisible`,'Cadre webcam')}${SW(`players.${i}.showTag`,'Tag équipe')}${SW(`players.${i}.showSocial`,'Réseau du joueur')}${SW(`players.${i}.showTicker`,'Ticker en bas')}
   ${c?B('Ouvrir sa chaîne','open',`data-u="https://www.twitch.tv/${c}"`,'sm o'):''}</div>
  ${p.showTicker&&!S.layers.ticker?'<p class="hint" style="margin-top:10px">Le ticker est éteint : active « Ticker visible » dans l\'onglet Ticker pour qu\'il apparaisse.</p>':''}</section>`};
P.alertes=()=>card('Stinger',`<div class="row">${F('Durée (secondes)','fx.stingerDur','type="number" min="0.6" max="5" step="0.1" data-num')}${OBS.ok?SEL('Scène OBS à mi-transition','fx.stingerObs',[['','Aucune'],...OBS.scenes.map(n=>[n,n])]):F('Scène OBS à mi-transition','fx.stingerObs','placeholder="Nom de la scène OBS (optionnel)"')}</div>
  <p class="hint">Ajoutez la source <b>/stinger</b> tout en haut de vos scènes OBS. Si une scène OBS est choisie, OBS bascule au moment où le logo couvre l'écran.</p><div class="btns">${B(ico('bolt')+'Lancer le stinger','stinger','','v')}${B('Télécharger la vidéo','stingerSave','title="Enregistrer kaelyx-stinger.webm sur ton PC, pour la transition Stinger de Streamlabs"','')}</div>`)+
 card('Animation logo (POV)',`<div class="row" style="max-width:300px">${F('Durée (secondes)','fx.logoDur','type="number" min="0.6" max="5" step="0.1" data-num')}</div><p class="hint">Joue l'animation du logo Kaelyx par-dessus les POV, par exemple avant un replay ou un moment fort.</p><div class="btns">${B('Jouer l\'animation logo','logoAnim','','v2')}</div>`)+
 card('Sons des alertes',`<p class="hint">Un son différent pour chaque alerte. Le son est joué par <b>une seule</b> source OBS, pour ne jamais l'entendre en double. Dans OBS, coche <b>« Contrôler l'audio via OBS »</b> sur cette source pour régler son volume dans le mélangeur.</p>
  <div class="row">${SEL('Source qui joue le son','sound.src',[['alertes','Alertes (/alertes)'],['tout','Overlay complet (/tout)']])}<label class="fld"><span class="lbl">Volume général · <b id="mVol">${S.sound.master}</b> %</span><input type="range" min="0" max="100" data-num data-b="sound.master" value="${S.sound.master}" data-vl="mVol"></label></div>
  <div class="btns" style="margin-bottom:18px">${SW('sound.on','Sons activés')}${SW('sound.app','Entendre aussi dans l\'application')}${SW('sound.cut','Arrêter le son quand l\'alerte disparaît')}</div>
  ${ALERTS.map(([k,l])=>{const t=S.sound.types[k];return`<div class="snd"><b>${l}</b>${SW('sound.types.'+k+'.on','')}<label class="vol"><input type="range" min="0" max="100" data-num data-b="sound.types.${k}.vol" value="${t.vol}" data-vl="v-${k}" aria-label="Volume ${l}"><span id="v-${k}">${t.vol} %</span></label>
   <span class="chips">${B('▶ Écouter','sndPlay',`data-k="${k}"`,'sm v')}${B('Importer un son','sndPick',`data-k="${k}"`,'sm')}${t.name?B('Son d\'origine','sndReset',`data-k="${k}"`,'sm o'):''}</span><small>${t.name?esc(t.name):'Son par défaut'}</small></div>`}).join('')}`)+
 card('Alertes',`<div class="row" style="max-width:300px">${F('Durée d\'affichage (secondes)','fx.alertDur','type="number" min="2" max="20" data-num')}</div>
  <span class="lbl">Alerte de test</span><div class="chips">${ALERTS.map(([k,l])=>B(l,'alert',`data-k="${k}"`,'sm')).join('')}</div>
  <span class="lbl mt">Alerte manuelle</span><div class="row"><label class="fld"><span class="lbl">Type</span><select id="alT">${opt('follow',ALERTS)}</select></label><label class="fld"><span class="lbl">Pseudo</span><input id="alN" placeholder="Pseudo du viewer"></label><label class="fld"><span class="lbl">Montant</span><input id="alA" placeholder="ex. 5 ou 10 €"></label></div>
  <div class="btns">${B('Afficher l\'alerte','alertManual','','v')}</div><p class="hint" style="margin-top:12px">Alertes Twitch automatiques : <b>${TW.chat==='connected'?'connectées':'non connectées'}</b>${TW.chat==='connected'?(TW.follows==='connected'?' (follows compris)':' (follows non connectés)'):''}. ${LK('Onglet Twitch','twitch')} Les dons ne passent pas par Twitch : utilise l'alerte manuelle.</p>`);
P.infos=()=>card('Réseaux affichés sur les scènes',`<div class="row">${F('Twitch','socials.twitch')}${F('X','socials.x')}${F('YouTube','socials.youtube')}${F('TikTok','socials.tiktok')}${F('Discord','socials.discord')}</div><p class="hint">Laisse une case vide pour ne pas afficher ce réseau.</p>`)+card('Sponsors',`<div class="row"><label class="fld"><span class="lbl">Ajouter un logo</span><input type="file" accept="image/*" data-logo="sp"></label>${F('Rotation (secondes)','sponsors.interval','type="number" min="3" max="60" data-num')}</div>
  ${S.sponsors.items.map((s,i)=>`<div class="li sp"><span class="spl"><img src="${img(s.logo)}" alt=""></span><input data-b="sponsors.items.${i}.name" value="${esc(s.name)}" aria-label="Nom du sponsor">${X('sponsors.items',i)}</div>`).join('')||'<p class="hint">Aucun sponsor pour l\'instant.</p>'}`,SW('sponsors.visible','Visibles'))+
 card('Objectif',`<div class="row">${SEL('Compté automatiquement','goal.kind',[['subs','Subs (Twitch)'],['follows','Follows (Twitch)'],['bits','Bits (Twitch)'],['manuel','À la main']])}${F('Libellé','goal.label')}${F('Valeur actuelle','goal.cur','type="number" min="0" data-num')}${F('Objectif','goal.max','type="number" min="1" data-num')}</div><div class="btns">${B('−1','goal','data-d="-1"')}${B('+1','goal','data-d="1"','v')}${B('+5','goal','data-d="5"','v')}</div>`,SW('goal.visible','Visible'));
P.twitch=()=>card('Chaîne',`<p class="hint">Le nom de la chaîne suffit pour les <b>subs, resubs, subs offerts, bits et raids</b>. Aucun compte n'est nécessaire.</p>
  <div class="row" style="max-width:520px">${F('Chaîne Twitch','twitch.channel','placeholder="ex. kaelyx_esport" data-tw')}</div><div id="twStatus">${twStatusHTML()}</div>`)+
 card('Follows',`<p class="hint">Les follows demandent une autorisation Twitch, à faire une seule fois.</p>
  <ol class="steps"><li>Sur <b>dev.twitch.tv/console</b>, ouvre ton application Twitch (celle du Streampack convient) ou crée-en une : <i>Register Your Application</i>, catégorie <b>Broadcaster Suite</b>, type de client <b>Public</b>.</li>
  <li>Dans <b>OAuth Redirect URLs</b>, ajoute exactement : <code class="cp">http://localhost:${PORT}/twitch-auth</code> ${B('Copier','copy',`data-u="http://localhost:${PORT}/twitch-auth"`,'sm o')}</li>
  <li>Colle le <b>Client ID</b> ci-dessous, puis clique sur <b>Connecter Twitch</b>. Connecte-toi avec le compte de la chaîne ou d'un modérateur.</li></ol>
  <div class="row" style="max-width:520px;margin-top:16px">${F('Client ID','twitch.clientId','placeholder="Client ID de ton application Twitch"')}</div>
  <div class="btns">${TW.token?B('Déconnecter Twitch','twLogout','','d'):B('Connecter Twitch','twConnect','','v')}</div>`)+
 card('Alertes affichées',`<div class="chips" style="gap:18px 26px">${[['follow','Follow'],['sub','Sub et resub'],['gift','Subs offerts'],['bits','Bits'],['raid','Raid']].map(([k,l])=>SW('twitch.alerts.'+k,l)).join('')}</div>
  <p class="hint" style="margin-top:14px">Les alertes s'affichent une par une, chacune pendant ${Number(S.fx.alertDur)||6} secondes (réglable dans Alertes & stinger). Les dons ne passent pas par Twitch : utilise l'alerte manuelle.</p>`)+
 card('Dernières alertes',`<div id="twRecent">${twRecentHTML()}</div>`);
const DESK_DEF={kicker:'Desk',title:'Analyse',showScore:true,pipPos:'tr',pipSize:'m'},CAM_DEF={w:640,h:360,name:'',sub:''};
const scStep=(i,l)=>`<label class="fld"><span class="lbl">${l}</span>${fnStep(`match.teams.${i}.score`,l)}</label>`;
P.casters=()=>{const C=S.casters,D=S.desk;
 return card('Casters',`<div class="row r3">${F('Petit titre','desk.kicker')}${F('Titre','desk.title')}${SEL('Petites cams : position','desk.pipPos',[['tr','Haut droite'],['tl','Haut gauche'],['br','Bas droite'],['bl','Bas gauche']])}</div>
  <div class="row r3">${SEL('Petites cams : taille','desk.pipSize',[['s','Petite'],['m','Moyenne'],['l','Grande']])}</div>
  <div class="btns" style="margin-top:14px">${SW('desk.showScore','Score du VS sur le desk')}</div>
  ${D.showScore!==false?`<div class="row r3" style="margin-top:14px">${F('Équipe A','match.teams.0.name')}${scStep(0,'Score A')}${F('Équipe B','match.teams.1.name')}</div><div class="row r3">${scStep(1,'Score B')}${SEL('Format','match.format',[[1,'BO1'],[3,'BO3'],[5,'BO5']],'data-num')}</div>
  <p class="hint" style="margin-top:8px">Même score que le Scoreboard (League of Legends). Les deux noms d'équipe doivent être remplis pour qu'il s'affiche.</p>`:''}
  ${C.map((c,i)=>`<div class="row csr" style="margin-top:14px">${F('Caster '+(i+1),`casters.${i}.name`,'placeholder="Pseudo"')}${F('Twitch',`casters.${i}.handle`,'placeholder="pseudo_twitch"')}${F('Rôle',`casters.${i}.role`,'placeholder="Caster, Analyste…"')}${X('casters',i)}</div>`).join('')}
  ${C.length<3?`<div class="btns" style="margin-top:14px">${B('Ajouter un caster','add','data-p="casters"','v')}</div>`:''}`,
  `<button class="btn sm rstb" data-act="deskReset">${ico('reset')}Réinitialiser</button>${B('URL desk','copy',`data-u="${url('casters')}"`,'')}${B('URL petites cams','copy',`data-u="${url('casters-pip')}"`,'')}`,
  'scc'+(pvRoute==='casters'||pvRoute==='casters-pip'?' act':'')).replace(/<h2>(.*?)<\/h2>/,(_,t)=>`<h2><span>${t}</span><code class="scu">${url('casters')} · /casters-pip</code></h2>`)+
 card('Cadre webcam',`<div class="row r3">${F('Largeur','camframe.w','type="number" min="80" max="1920" data-num')}${F('Hauteur','camframe.h','type="number" min="80" max="1080" data-num')}${F('Nom','camframe.name','placeholder="Optionnel"')}</div>
  <div class="row r3">${F('Sous-titre','camframe.sub','placeholder="Optionnel"')}</div><p class="hint" style="margin-top:8px">Source navigateur de la même largeur et hauteur, posée sur la webcam dans Streamlabs.</p>`,
  `<button class="btn sm rstb" data-act="camReset">${ico('reset')}Réinitialiser</button>${B('Aperçu','pvSet','data-r="cam"','')}${B('Copier l\'URL','copy',`data-u="${url('cam')}"`,'')}`,
  'scc'+(pvRoute==='cam'?' act':'')).replace(/<h2>(.*?)<\/h2>/,(_,t)=>`<h2><span>${t}</span><code class="scu">${url('cam')}</code></h2>`)};

P.notes=()=>{const[a,b]=S.match.teams;return card('Préparation',`<div class="cols" style="gap:16px 22px"><label class="fld"><span class="lbl">${esc(a.name)}</span><textarea data-b="notes.a" placeholder="Joueurs, champions favoris, forme du moment…">${esc(S.notes.a)}</textarea></label><label class="fld"><span class="lbl">${esc(b.name)}</span><textarea data-b="notes.b" placeholder="Joueurs, points forts, historique…">${esc(S.notes.b)}</textarea></label></div>
  <label class="fld" style="margin-top:16px"><span class="lbl">Notes générales, transitions, partenaires à citer</span><textarea data-b="notes.g">${esc(S.notes.g)}</textarea></label>`)};

P.identite=()=>card('Logo Kaelyx',`<p class="hint">Le logo officiel Kaelyx est utilisé par défaut. Ajoutez un fichier ici seulement pour le remplacer (PNG avec fond transparent).</p><div class="row" style="max-width:520px"><label class="fld"><span class="lbl">Fichier</span><input type="file" accept="image/*" data-logo="brand"></label></div>${S.brand.logo?`<div class="btns">${B('Retirer le logo','logoClear','data-i="brand"','o')}</div>`:''}`);

P.liens=()=>card('Sources navigateur',`<p class="hint">Dans OBS : <b>Sources › + › Navigateur</b>, collez le lien, largeur <b>1920</b>, hauteur <b>1080</b>. L'application doit rester ouverte pendant le live.</p>
  <table class="links"><tbody>${[...LINKS,...S.players.map(p=>['p/'+p.id,'Joueur · '+p.name,'Overlay du joueur : cam, plaque, tag équipe, réseau.'])].map(([r,n,d])=>`<tr><td><b>${n}</b><div class="mu" style="font-size:12.5px">${d}</div></td><td><code>${url(r)}</code></td><td style="white-space:nowrap">${B('Copier','copy',`data-u="${url(r)}"`,'sm')} ${B('Aperçu','pvSet',`data-r="${r}"`,'sm o')}</td></tr>`).join('')}</tbody></table>`);

P.obs=()=>card('OBS WebSocket',`<p class="hint">Dans OBS : <b>Outils › Paramètres du serveur WebSocket</b>, cochez « Activer le serveur WebSocket », puis copiez le port et le mot de passe ici.</p>
  <div class="row">${F('Adresse','obs.host')}${F('Port','obs.port','type="number" data-num')}<label class="fld"><span class="lbl">Mot de passe</span><input type="password" data-b="obs.pass" value="${esc(S.obs.pass)}"></label></div>
  <div class="btns" style="align-items:center">${OBS.ok?B('Déconnecter','obsOff','','d'):B('Connecter','obsOn','','v')}${SW('obs.auto','Connexion auto au lancement')}</div>
  ${OBS.err&&!OBS.ok?`<p class="hint" style="color:#ff9fb1;margin-top:14px">${esc(OBS.err)}</p>`:''}
  ${OBS.ok?`<p class="hint" style="margin-top:14px">Connecté · ${OBS.scenes.length} scènes · stream ${OBS.live?'<b style="color:#ff8fa3">EN DIRECT</b>':'hors ligne'}</p>`:''}`,`<span class="chip ${OBS.ok?'on':''}"><i></i>${OBS.ok?'Connecté':'Non connecté'}</span>`);

function updText(){const u=UPD;
  if(!u.supported)return'Les mises à jour automatiques fonctionnent dans la version installée de l\'application.';
  return{idle:'En attente de vérification.',checking:'Recherche d\'une nouvelle version…',none:'Tu as la dernière version.',downloading:`Téléchargement de la version ${u.next}… ${u.percent} %`,ready:`La version ${u.next} est prête à être installée.`,error:'Vérification impossible : '+u.error}[u.state]||''}
const pwCard=()=>AUTH_MASTER?card('Mot de passe',`<p class="hint" style="margin:0 0 14px">Le mot de passe est le même sur toutes les installations : il est défini par Kaelyx Esport avec <code>DEFINIR-MOT-DE-PASSE.bat</code> et change avec les mises à jour.</p><div class="btns"><button type="button" class="btn" data-act="lockNow">Verrouiller maintenant</button></div>`):card('Mot de passe',`<p class="hint" style="margin:0 0 14px">Demandé à chaque lancement de l'application. Les écrans dans Streamlabs continuent de marcher même quand l'appli est verrouillée.</p>
  <form class="row r3" data-form="pw-change" autocomplete="off"><label class="fld"><span class="lbl">Mot de passe actuel</span><input type="password" name="o" autocomplete="current-password" required></label><label class="fld"><span class="lbl">Nouveau mot de passe</span><input type="password" name="n" autocomplete="new-password" minlength="6" required></label><label class="fld"><span class="lbl">Confirmer</span><input type="password" name="c" autocomplete="new-password" required></label>
  <div class="btns" style="grid-column:1/-1"><button class="btn v" type="submit">Changer le mot de passe</button><button type="button" class="btn" data-act="lockNow">Verrouiller maintenant</button></div></form>`);
P.reglages=()=>pwCard()+card('Mises à jour',`<div class="upd"><div><span class="lbl">Version installée</span><b class="big" style="font-size:44px">${esc(UPD.current||'1.0.0')}</b></div><p class="hint" id="updTxt" style="margin:0">${esc(updText())}</p></div>
  <div class="btns" style="margin-top:16px">${UPD.state==='ready'?B('Installer la version '+esc(UPD.next)+' maintenant','updInstall','','v'):B('Rechercher une mise à jour','updCheck','','v')}</div>
  <p class="hint" style="margin-top:14px">L'application vérifie à chaque lancement puis toutes les 30 minutes. Elle ne redémarre jamais toute seule pendant un cast : une version téléchargée s'installe quand tu cliques ou à la fermeture.</p>`)+
  card('Sauvegarde',`<p class="hint">Tout est enregistré automatiquement sur ce PC. Exportez un fichier pour changer de PC ou garder une config par compétition.</p><div class="btns">${B('Exporter la configuration','exportCfg','','v')}${B('Importer un fichier','importCfg')}</div>`)+
  card('Serveur local',`<p class="hint">Les overlays sont servis sur <b>http://localhost:${PORT}</b>. Le port 3000 reste libre pour le Streampack Kaelyx : les deux applications peuvent tourner en même temps. Si le 3100 est occupé, l'application prend le suivant.</p>`)+
  card('Remise à zéro',`<p class="hint">Remet tous les réglages par défaut. Annulable avec Ctrl+Z tant que l'application est ouverte.</p><div class="btns">${B('Tout réinitialiser','resetAll','id="rstBtn"','d')}</div>`);

/* ---------- Check-list automatique (comme la V1) ---------- */
let SRC=[],srcAt=0;
const srcLoad=()=>(api.srcGet?api.srcGet():Promise.resolve([])).then(s=>{SRC=Array.isArray(s)?s:[];srcAt=Date.now()}).catch(()=>{});
function checks(){const out=[],add=(st,t,d,p,l)=>out.push({st,t,d,p,l});
  const ch=(S.twitch.channel||'').trim(),open=[...new Set(SRC)];
  add(ch?'ok':'warn','Chaîne Twitch',ch?`Chaîne réglée : ${esc(ch)}.`:'Aucune chaîne réglée : pas de chat, pas d\'alertes sub, bits ni raid.','twitch','Twitch');
  add(TW.chat==='connected'?'ok':ch?'warn':'info','Alertes sub, bits et raids',TW.chat==='connected'?'Connecté au chat de la chaîne.':TW.chat==='connecting'?'Connexion au chat en cours…':'Pas connecté au chat Twitch : ces alertes ne s\'afficheront pas.','twitch','Twitch');
  add(TW.follows==='connected'?'ok':TW.follows==='expired'||TW.follows==='error'?'warn':'info','Alertes de follow',TW.follows==='connected'?`Compte connecté${TW.login?' : '+esc(TW.login):''}.`:TW.follows==='expired'?'La connexion Twitch a expiré : reconnecte ton compte.':TW.follows==='error'?'Erreur de connexion aux follows.':'Optionnel : connecte ton compte Twitch pour afficher les follows.','twitch','Twitch');
  add(open.length?'ok':'warn','Sources ouvertes dans Streamlabs',open.length?`${open.length} source${open.length>1?'s':''} connectée${open.length>1?'s':''} : ${open.map(esc).join(', ')}.`:'Aucune source de l\'appli n\'est ouverte (ou Streamlabs est fermé).','liens','Liens');
  add(open.some(r=>r==='alertes'||r==='tout')?'ok':'info','Alertes dans Streamlabs',open.some(r=>r==='alertes'||r==='tout')?'Une source affiche les alertes.':'Pas de source /alertes (ni /tout) ouverte : les alertes ne s\'afficheront pas.','liens','Liens');
  add(S.players.length?'ok':'warn','Joueurs',S.players.length?`${S.players.length} joueur${S.players.length>1?'s':''} créé${S.players.length>1?'s':''}.`:'Aucun joueur créé.','joueurs','Joueurs');
  const n=povSlotCount(povLive()),empty=Array.from({length:n},(_,s)=>S.pov.slots[s]).filter(x=>!x||!pById(x)).length;
  add(empty?'warn':'ok','POV',empty?`${empty} emplacement${empty>1?'s':''} sans joueur dans la mise en page en direct.`:'Tous les emplacements de la mise en page en direct ont un joueur.','pov','POV');
  const noTw=povPl().filter(p=>!twChan(p.twitch));
  add(noTw.length?'warn':'ok','Chaînes Twitch des joueurs',noTw.length?`Sans chaîne Twitch : ${noTw.map(p=>esc(p.name)).join(', ')}.`:'Chaque joueur visible dans les POV a sa chaîne Twitch.','joueurs','Joueurs');
  const m=S.match,sbOk=m.game==='fortnite'?S.fn.rows.length>0:m.teams.every(t=>(t.name||'').trim());
  add(sbOk?'ok':'warn','Scoreboard',sbOk?(m.game==='fortnite'?`Fortnite : ${S.fn.rows.length} ligne${S.fn.rows.length>1?'s':''} au classement.`:`League of Legends : ${esc(m.teams[0].name)} contre ${esc(m.teams[1].name)}.`):(m.game==='fortnite'?'Le classement Fortnite est vide.':'Les deux équipes n\'ont pas de nom.'),'score','Scoreboard');
  const cOk=S.casters.length&&S.casters.every(c=>(c.name||'').trim()&&!/^Caster \d$/.test(c.name));
  add(cOk?'ok':'info','Casters',cOk?S.casters.map(c=>esc(c.name)).join(', ')+'.':'Les pseudos des casters ne sont pas encore remplis.','casters','Casters');
  const tk=S.ticker.items.filter(Boolean).length;
  add(S.layers.ticker&&tk?'ok':'info','Ticker',S.layers.ticker&&tk?`${tk} message${tk>1?'s':''} en cours.`:!tk?'Aucun message dans le ticker.':'Le ticker est masqué.','ticker','Ticker');
  const u=UPD.state;add(u==='none'?'ok':u==='ready'?'warn':'info','Application',u==='none'?`Version à jour${UPD.current?' ('+esc(UPD.current)+')':''}.`:u==='ready'?'Une mise à jour est prête : redémarre l\'appli pour l\'installer.':u==='downloading'?'Mise à jour en cours de téléchargement…':u==='checking'?'Recherche de mise à jour…':u==='error'?'Impossible de vérifier les mises à jour.':'Vérification des mises à jour pas encore faite.','reglages','Réglages');
  add('info','Transition stinger','À vérifier dans Streamlabs : transition Stinger avec kaelyx-stinger.webm.','guide','Guide');
  return out}
const CK_IC={ok:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',warn:'<b>!</b>',info:'<b>i</b>'};
P.checklist=()=>{const L=checks(),bad=L.filter(c=>c.st==='warn').length,ok=L.filter(c=>c.st==='ok').length;
  if(Date.now()-srcAt>2500)srcLoad().then(()=>{if(S.ui.page==='checklist')render()});
  return card(bad?`${bad} point${bad>1?'s':''} à vérifier`:'Tout est prêt',`<span class="ckc">${ok} / ${L.length} vérifications au vert</span>`,'','ckh')+
  card('',`<div class="ckl">${L.map(c=>`<div class="ckr ${c.st}"><i class="cki">${CK_IC[c.st]}</i><div class="grow"><b>${c.t}</b><span>${c.d}</span></div>${B(c.l,'go',`data-p="${c.p}"`,'sm')}</div>`).join('')}</div>`,'','ckb')};
/* ---------- Guide (comme la V1, adapté à Streamlabs) ---------- */
/* ---------- Onglet Raccourcis ---------- */
const HK_NAMES={Space:'Espace',Tab:'Tab',Insert:'Inser',Delete:'Suppr',Home:'Début',End:'Fin',PageUp:'Page ↑',PageDown:'Page ↓',Up:'↑',Down:'↓',Left:'←',Right:'→',Plus:'+',Minus:'-',Pause:'Pause',numadd:'Pavé +',numsub:'Pavé -',nummult:'Pavé *',numdiv:'Pavé /',numdec:'Pavé .',Super:'Windows'};
const hkTxt=a=>String(a||'').split('+').filter(Boolean).map(k=>k==='Shift'?'Maj':k==='Control'?'Ctrl':HK_NAMES[k]||(/^num(\d)$/.test(k)?'Pavé '+k.slice(3):k)).join(' + ');
/* Touche appuyée -> raccourci Electron (ex. Control+M) */
function hkFromEvent(e){const c=e.code;let k='';
  if(/^Key[A-Z]$/.test(c))k=c.slice(3);else if(/^Digit\d$/.test(c))k=c.slice(5);else if(/^F([1-9]|1\d|2[0-4])$/.test(c))k=c;
  else if(/^Numpad\d$/.test(c))k='num'+c.slice(6);else k={NumpadAdd:'numadd',NumpadSubtract:'numsub',NumpadMultiply:'nummult',NumpadDivide:'numdiv',NumpadDecimal:'numdec',Space:'Space',Tab:'Tab',Insert:'Insert',Delete:'Delete',Home:'Home',End:'End',PageUp:'PageUp',PageDown:'PageDown',ArrowUp:'Up',ArrowDown:'Down',ArrowLeft:'Left',ArrowRight:'Right',Equal:'Plus',Minus:'Minus',Pause:'Pause'}[c]||'';
  if(!k)return'';const m=[];if(e.ctrlKey)m.push('Control');if(e.altKey)m.push('Alt');if(e.shiftKey)m.push('Shift');if(e.metaKey)m.push('Super');return[...m,k].join('+')}
const hkBare=a=>a&&!/(Control|Alt|Super)\+/.test(a)&&!/^(Shift\+)?F\d+$/.test(a)&&!/^(Shift\+)?(num|Pause|Insert|Home|End|PageUp|PageDown)/.test(a);
P.raccourcis=()=>{const on=S.rp.hk!==false,H=S.hk,vals=[H.replay,H.slow,H.stop].filter(Boolean),dup=vals.find((v,i)=>vals.indexOf(v)!==i),fail=(HK.fail||[]);
 const row=(k,l,d)=>`<div class="hkr ${on&&fail.includes(H[k])?'bad':''}"><div class="grow"><b>${l}</b><span>${d}</span></div><div class="hkin"><input class="hkcap" data-hk="${k}" readonly value="${esc(hkTxt(H[k])||'')}" placeholder="Clique pour choisir" aria-label="${l} : clique puis appuie sur la touche voulue">${H[k]?`<button class="hkx" data-act="hkClear" data-k="${k}" aria-label="Retirer le raccourci ${l}">×</button>`:''}</div></div>${on&&hkBare(H[k])?`<p class="hkw">Avec ${esc(hkTxt(H[k]))} seul, tu ne pourras plus taper cette touche dans les autres logiciels (chat, Discord, jeu) tant que l'appli est ouverte. Ajoute Ctrl ou Alt pour éviter ça.</p>`:''}${on&&H[k]&&KEYS0.some(x=>x[0].split(' / ').map(s=>s.trim()).includes(hkTxt(H[k])))?`<p class="hkw">${esc(hkTxt(H[k]))} sert déjà dans l'appli : ce raccourci passera en priorité.</p>`:''}`;
 return card('Raccourcis globaux',`<div class="btns" style="margin-bottom:16px">${SW('rp.hk','Activer les raccourcis globaux')}</div>
  <div class="hkl ${on?'':'off'}">${row('replay','Replay','Rejoue les dernières secondes du live dans la POV.')}${row('slow','Replay au ralenti','Le même replay, au ralenti.')}${row('stop','Arrêter le replay','Coupe le replay en cours avant la fin.')}</div>
  ${dup?`<p class="hint" style="color:#ff9a9a;margin-top:10px">La touche ${esc(hkTxt(dup))} est utilisée deux fois : un seul raccourci la gardera.</p>`:''}
  ${on&&fail.length?`<p class="hint" style="color:#ff9a9a;margin-top:10px">Déjà pris par une autre application : ${fail.map(hkTxt).map(esc).join(', ')}. Choisis une autre touche.</p>`:''}
  <p class="hint" style="margin-top:12px">Clique dans une case puis appuie sur la touche ou la combinaison voulue (par exemple <kbd>Ctrl</kbd> + <kbd>M</kbd>). <kbd>Échap</kbd> annule, <kbd>Retour arrière</kbd> efface. Ils marchent <b>partout</b>, même quand Streamlabs ou le jeu est au premier plan, tant que l'appli est ouverte et déverrouillée. Tant qu'ils sont actifs, les autres logiciels ne reçoivent plus ces touches : si un jeu se sert de F1, choisis une autre touche.</p>`)+
 card('Dans l\'application',`<div class="kb">${KEYS0.map(([k,l])=>`<div><kbd>${k}</kbd>${l}</div>`).join('')}</div><p class="hint" style="margin-top:12px">Ces touches marchent quand la fenêtre de l'appli est au premier plan et qu'aucun champ de texte n'est sélectionné.</p>`)+
 card('Stream Deck',`<p style="margin:0;line-height:1.55">Sur une touche du Stream Deck, ajoute l'action <b>Système › Raccourci clavier</b> et appuie sur le raccourci voulu (par exemple ${esc(hkTxt(H.replay)||'F1')}). Les raccourcis globaux marchent même si l'appli n'est pas au premier plan.</p>`)};
const G_SECT=[['start','Démarrage rapide','bolt'],['url','Ajouter une URL dans Streamlabs','link'],['urls','Toutes les URL','link'],['scenes','Scènes conseillées','screen'],['stinger','Transition stinger','bolt'],['cams','Webcams et casters','mic'],['pov','POV des joueurs','pov'],['replay','Replay','reset'],['keys','Raccourcis clavier','gear'],['deck','Stream Deck','radio'],['maj','Mises à jour et mot de passe','reset'],['fix','Dépannage','check']];
const gStep=a=>`<ol class="gst">${a.map(x=>`<li>${x}</li>`).join('')}</ol>`;
const gTip=t=>`<div class="gtip"><span>Astuce</span>${t}</div>`;
const gHead=(i,id)=>{const[,t,ic]=G_SECT[i];return`<header class="gh"><em>${String(i+1).padStart(2,'0')}</em><i>${ico(ic)}</i><h2>${t}</h2><button class="gup" data-act="gTop">Sommaire ↑</button></header>`};
const gSec=(id,body)=>{const i=G_SECT.findIndex(s=>s[0]===id);return`<section class="card gsec" id="g-${id}">${gHead(i,id)}${body}</section>`};
const KEYS0=[['1 à 8','Changer de scène'],['Q / W','+1 équipe A / B'],['Maj + Q / W','−1 équipe A / B'],['S','Afficher / masquer le scoreboard'],['L','Envoyer / masquer le lower third'],['T','Afficher / masquer le ticker'],['Ctrl + K','Rechercher une action'],['Ctrl + Z','Annuler la dernière action'],['Ctrl + F1','Ouvrir ce guide']];
const KEYSG=()=>[...(S.rp.hk!==false?[[hkTxt(S.hk.replay),'Replay (partout)'],[hkTxt(S.hk.slow),'Replay au ralenti (partout)'],[hkTxt(S.hk.stop),'Arrêter le replay (partout)']].filter(x=>x[0]):[]),...KEYS0];
P.guide=()=>`<div class="gsum">${G_SECT.map(([id,t,ic],i)=>`<button class="gsb2" data-act="gGo" data-g="${id}"><em>${String(i+1).padStart(2,'0')}</em><i>${ico(ic)}</i><span>${t}</span></button>`).join('')}</div>`+
 gSec('start',gStep(['<b>Installe l\'application</b> avec <code>KAELYX-CAST-STUDIO-Setup.exe</code>, puis lance-la avant Streamlabs. Elle se met à jour toute seule.','<b>Crée tes joueurs</b> dans l\'onglet <a data-act="go" data-p="joueurs">Joueurs</a> : choisis le jeu, puis la catégorie (Fortnite) ou le poste (LoL).','<b>Ajoute les sources dans Streamlabs</b> : une source Navigateur par écran, en 1920 × 1080 (étape suivante).','<b>Pilote le live</b> depuis la <a data-act="go" data-p="regie">Régie</a> ou au clavier (<kbd>Ctrl</kbd> + <kbd>K</kbd> pour chercher une action).'])+gTip('L\'application doit rester ouverte pendant tout le live : c\'est elle qui fait tourner les écrans. Si tu la fermes, les sources deviennent vides.'))+
 gSec('url',gStep(['Dans Streamlabs, sous <b>Sources</b>, clique sur <b>+</b> puis <b>Source navigateur</b>. Donne-lui un nom (ex. « Kaelyx · Alertes »).','Copie l\'URL de l\'écran (bouton <b>Copier</b> dans <a data-act="go" data-p="liens">Liens</a>, ou dans le tableau ci-dessous) et colle-la dans le champ <b>URL</b>.','Mets <b>Largeur 1920</b> et <b>Hauteur 1080</b> (sauf le cadre webcam : la taille réglée dans Cam &amp; casters).','Pour les <b>POV</b> et les <b>alertes</b>, coche <b>Contrôler l\'audio via Streamlabs</b> : le son arrive dans le mélangeur.','Laisse <b>décochées</b> « Arrêter la source quand elle n\'est pas visible » et « Actualiser le navigateur quand la scène devient active ».','Valide, puis place la source <b>au-dessus</b> de la capture de jeu dans la liste des sources.'])+gTip('Un changement fait dans l\'application apparaît tout de suite dans Streamlabs, sans recharger la source.'))+
 gSec('urls',`<div class="gurl">${LINKS.map(([r,l,d])=>`<div class="gu"><b>${l}</b><code>${url(r)}</code><span><i>${r==='cam'?esc((S.camframe.w||640)+' × '+(S.camframe.h||360)):'1920 × 1080'}</i>${esc(d)}</span><div class="gub">${B('Copier','copy',`data-u="${url(r)}"`,'sm')}${B('Aperçu','pvSet',`data-r="${r}"`,'sm')}</div></div>`).join('')}</div><p class="hint" style="margin-top:12px">Chaque joueur a aussi son overlay : <code>${url('p/')}&lt;id&gt;</code>, à copier depuis sa carte dans l'onglet Joueurs.</p>`)+
 gSec('scenes',`<p class="hint" style="margin:0 0 14px">Dans Streamlabs, la source du haut de la liste s'affiche par-dessus les autres. Exemple de scènes :</p><div class="gsc">${[['Starting soon',[['Alertes','/alertes'],['Starting soon','/starting'],['Musique','']]],['En jeu',[['Alertes','/alertes'],['Overlay complet','/tout'],['Capture du jeu','']]],['POV joueurs',[['Alertes','/alertes'],['Lower third','/lower-third'],['POV','/pov']]],['Pause',[['Alertes','/alertes'],['BRB / pause','/pause']]],['Just chatting',[['Alertes','/alertes'],['Just chatting','/chatting'],['Webcam (sous le cadre)','']]],['Desk casters',[['Alertes','/alertes'],['Desk','/casters'],['Webcams des casters','']]]].map(([t,l])=>`<div class="gsci"><h4>${ico('screen')}${t}</h4>${l.map(([a,b])=>`<div><b>${a}</b>${b?`<code>${b}</code>`:''}</div>`).join('')}</div>`).join('')}</div>`+gTip('Une même source peut être ajoutée dans plusieurs scènes : clic droit › <b>Copier</b>, puis <b>Coller (référence)</b> dans l\'autre scène. Elle ne charge qu\'une fois.'))+
 gSec('stinger',gStep(['Dans Streamlabs, ouvre <b>Transitions de scène</b> et ajoute une transition <b>Stinger</b>.',`Choisis le fichier vidéo <code>kaelyx-stinger.webm</code>. Pour la récupérer : ${B('Télécharger la vidéo','stingerSave','','sm')} (aussi dans l\'onglet Alertes &amp; stinger).`,'Point de transition : <b>Temps</b>, environ <b>1200 ms</b> (le moment où le logo couvre l\'écran).','Choisis cette transition : chaque changement de scène passe par l\'animation Kaelyx.'])+gTip('Dans les POV, l\'application joue déjà la transition elle-même quand tu changes de joueur ou de mise en page. Sa durée se règle dans l\'onglet POV.'))+
 gSec('cams',gStep(['Onglet <a data-act="go" data-p="casters">Cam &amp; casters</a> : remplis le pseudo, le Twitch et le rôle de chaque caster (3 au maximum).','Dans Streamlabs, ajoute <code>/casters</code> (desk plein écran) et place les webcams des casters <b>sous</b> la source : les cadres sont transparents.','Pour mettre les cams en petit sur le jeu, utilise <code>/casters-pip</code> et choisis le coin et la taille dans l\'onglet.','Pour une webcam seule, ajoute <code>/cam</code> à la taille réglée dans la carte « Cadre webcam », par-dessus la webcam.']))+
 gSec('pov',gStep(['Ajoute <code>/pov</code> en 1920 × 1080 avec <b>Contrôler l\'audio via Streamlabs</b> coché.','Dans l\'onglet <a data-act="go" data-p="joueurs">Joueurs</a>, renseigne la <b>chaîne Twitch</b> de chaque joueur.','Dans la Régie ou l\'onglet POV, choisis la mise en page, puis le joueur de chaque emplacement dans les menus : la transition logo couvre le changement.','Dans <b>Son &amp; image</b>, règle pour chaque joueur le <b>volume</b>, le <b>plafond</b> et le <b>gain</b>.','Un joueur qui ne streame pas : coupe « Visible dans les POV » sur sa carte plutôt que de le supprimer.','Si un joueur est hors ligne, une carte Kaelyx « hors ligne » remplace l\'écran Twitch.'])+gTip('Ne relaie une POV qu\'avec l\'accord du joueur. Les publicités Twitch de sa chaîne restent diffusées normalement.'))+
 gSec('replay',gStep(['Dans Streamlabs : <b>Paramètres › Mobile › Connexions tierces</b>, active <b>Autoriser les connexions de tiers</b> et copie le jeton.','Onglet <a data-act="go" data-p="replay">Replay</a> : colle le jeton et clique sur Connecter. L\'appli trouve le dossier, démarre le tampon de relecture et te propose de régler Streamlabs en un clic si besoin.','Pendant le live : <kbd>F1</kbd> pour le replay, <kbd>Maj</kbd> + <kbd>F1</kbd> pour le ralenti.'])+gTip('Le replay rejoue ce qui est passé à l\'antenne. Rien n\'est envoyé sur Twitch : les vidéos restent dans ton dossier, tu peux les supprimer quand tu veux.'))+
 gSec('keys',`<div class="kb">${KEYSG().map(([k,l])=>`<div><kbd>${k}</kbd>${l}</div>`).join('')}</div>`+gTip('Les raccourcis marchent quand la fenêtre de l\'application est au premier plan et qu\'aucun champ de texte n\'est sélectionné.'))+
 gSec('deck',gStep(['Le plus simple : dans le Stream Deck, utilise les actions <b>Streamlabs</b> pour changer de scène.','Pour piloter l\'application (scènes 1 à 8, scoreboard, ticker…), utilise l\'action <b>Système › Raccourci clavier</b> avec les touches de la section précédente.','L\'application doit être au premier plan pour recevoir les touches.']))+
 gSec('maj',`<ul class="gli"><li><b>Mises à jour</b> : l'application cherche une nouvelle version à chaque lancement puis toutes les 30 minutes. Tes réglages, joueurs et URL ne changent pas. Tu peux vérifier dans <a data-act="go" data-p="reglages">Réglages</a>.</li><li><b>Sauvegarde</b> : <a data-act="go" data-p="reglages">Réglages</a> › Exporter garde tous tes réglages dans un fichier, à réimporter sur un autre PC.</li><li><b>Annuler</b> : <kbd>Ctrl</kbd> + <kbd>Z</kbd> annule la dernière modification.</li><li><b>Mot de passe</b> : demandé à chaque lancement, le même sur toutes les installations. Il se définit avec <code>DEFINIR-MOT-DE-PASSE.bat</code> dans le dossier du projet, puis une publication. Pour verrouiller l'appli, va dans <a data-act="go" data-p="reglages">Réglages</a>.</li></ul>`)+
 gSec('fix',`<div class="gfx">${[['La source reste vide dans Streamlabs','Vérifie que l\'application est ouverte et que l\'URL commence par http://localhost:'+PORT+'. Clic droit sur la source › <b>Actualiser</b>.'],['La source est coupée ou trop petite','Mets la source en 1920 × 1080, puis clic droit › Transformer › <b>Ajuster à l\'écran</b>.'],['Pas de son sur les POV ou les alertes','Coche <b>Contrôler l\'audio via Streamlabs</b> dans les propriétés de la source, puis vérifie son volume dans le mélangeur.'],['Une POV Twitch ne s\'affiche pas','Vérifie la chaîne Twitch du joueur dans l\'onglet Joueurs, et qu\'il est bien en live. S\'il est hors ligne, la carte Kaelyx s\'affiche.'],['Les alertes ne se déclenchent pas','Vérifie la chaîne dans l\'onglet Twitch. Pour les follows, connecte ton compte Twitch. Teste avec les boutons d\'alerte de la Régie.'],['« Le port est déjà utilisé »','Une autre application utilise le port. L\'appli en prend un autre tout seul : recopie les URL depuis l\'onglet Liens.']].map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`);


/* ---------- rendu ---------- */
let navReady=false;
function nav(){const pg=S.ui.page,u=img(S.brand.logo);
  $('nav').innerHTML=`<div class="brand"><img class="blogo" src="${u||'../overlay/img/logo-sm.png'}" alt="Kaelyx"><div><b>KAELYX</b><small>CAST STUDIO</small></div></div>`+
   NAV.map(([g,items])=>`<div class="grp">${g}</div>`+items.map(([k,l,i])=>`<button class="ni ${k===pg?'on':''}" data-act="go" data-p="${k}">${ico(i)}${l}${k==='lower'&&S.layers.lower?'<span class="dot"></span>':''}</button>`).join('')).join('')+
   `<div class="sb-f"><button class="tb-s" data-act="palette">${ico('search')}<span>Rechercher</span><kbd>Ctrl K</kbd></button><span class="chip ${OBS.ok?'on':''}"><i></i>${OBS.ok?'OBS connecté':'OBS non connecté'}</span><span class="chip" id="twChip"><i></i><span>Twitch</span></span></div>`;
  setTimeout(twPaint);const sb=$('nav');if(!navReady){sb.querySelectorAll('.ni').forEach((n,i)=>n.style.setProperty('--i',i));setTimeout(()=>{navReady=true;sb.classList.add('ready')},900)}else sb.classList.add('ready')}
function render(){
  if(S.ui.page==='classement')S.ui.page='score';
  if(S.ui.page==='conducteur')S.ui.page='regie';
  const pg=PAGES[S.ui.page]?S.ui.page:'regie',m=PAGES[pg];
  nav();
  const y=$('main').scrollTop;
  mainBox();$('pgc').innerHTML=`<div class="ph">${pg==='regie'?`<span class="chip phc ${OBS.ok?'on':''}"><i></i>${OBS.ok?'OBS connecté':'OBS non connecté'}</span>`:''}<div class="kick">${m.k}</div><h1>${m.t}</h1><p>${m.d}</p></div>`+P[pg]();
  $('main').scrollTop=y;
  const mn=$('main');mn.querySelectorAll('input[type=range]').forEach(r=>r.style.setProperty('--p',((r.value-(r.min||0))/((r.max||100)-(r.min||0))*100)+'%'));
  if(enterNext){enterNext=false;mn.querySelectorAll('.ckbar,#pgc>.card,.rg>.card,.cols>.card').forEach((c,i)=>c.style.setProperty('--i',i));
    mn.classList.remove('enter');void mn.offsetWidth;mn.classList.add('enter');clearTimeout(enterT);enterT=setTimeout(()=>mn.classList.remove('enter'),1400)}
  /* petit rebond sur les chiffres qui viennent de changer */
  mn.querySelectorAll('output, .ms b').forEach((o,i)=>{const k=(o.closest('[data-tot],.qs,.gc,.scr,.ms>div')||o).textContent.slice(0,24)+'|'+i,v=o.textContent;
    const key=S.ui.page+i;if(prevVals[key]!==undefined&&prevVals[key]!==v)o.classList.add('bump');prevVals[key]=v});
  $('mvBox').hidden=pg!=='regie';if(pg==='regie')mvMount();
  refresh();
}
let pvShown='',enterNext=true,enterT,prevVals={};
let ready=false;
function refresh(){if(!ready)return;
  mvMark();
  const ub=$('updBtn');if(ub){ub.hidden=!(UPD.state==='ready'||UPD.state==='downloading');ub.textContent=UPD.state==='ready'?`Mise à jour ${UPD.next} prête · installer`:`Mise à jour ${UPD.percent} %`;ub.disabled=UPD.state!=='ready'}
  if(S.ui.page==='pov'&&!povDrag)povSync();
  const ut=$('updTxt');if(ut)ut.textContent=updText();
  const chip=$('obsChip');chip.classList.toggle('on',OBS.ok);chip.querySelector('span').textContent=OBS.ok?(OBS.live?'OBS connecté · en direct':'OBS connecté'):'OBS non connecté';
  let r=pvRoute||(PAGES[S.ui.page]||PAGES.regie).r;if(typeof r==='function')r=r();let u=url(r);
  if(r==='pov'&&S.ui.page==='pov'&&povEdit&&povEdit!==S.pov.layout)u+='?layout='+encodeURIComponent(povEdit);
  $('pvSel').innerHTML=opt(r,[...LINKS.map(([k,n])=>[k,n]),...S.players.map(p=>['p/'+p.id,'Joueur · '+p.name])]);
  $('pvUrl').textContent=u;
  if(pvShown!==u){pvShown=u;const old=$('pvFrame'),f=document.createElement('iframe');f.id='pvFrame';f.title='Aperçu overlay';f.src=u+(u.includes('?')?'&':'?')+'apercu';old.replaceWith(f)}
  const on=v=>v?'<b class="on">Affiché</b>':'<b>Masqué</b>';
  $('pvState').innerHTML=`<div><span>Scène à l'antenne</span><b class="on">${sceneName(S.program)}</b></div>${OBS.ok?`<div><span>Scène OBS</span><b>${esc(OBS.cur)}</b></div>`:''}<div><span>Scoreboard</span>${on(S.layers.score)}</div><div><span>Bandeau</span>${on(S.layers.lower)}</div><div><span>Ticker</span>${on(S.layers.ticker)}</div><div><span>Casters</span>${on(S.layers.casters)}</div>`+
   (S.match.game==='fortnite'?'':`<div><span>Score</span><b>${esc(S.match.teams[0].tag)} ${S.match.teams[0].score} – ${S.match.teams[1].score} ${esc(S.match.teams[1].tag)}</b></div>`);
  document.querySelectorAll('[data-tot]').forEach(c=>{const x=fnRank().find(z=>z.i===Number(c.dataset.tot));c.textContent=x?x.pts:0});
  const rt=$('rosTotal');if(rt){const tot=S.ros.items.reduce((a,s)=>a+(Number(s.d)||0),0);rt.textContent=`Durée totale prévue : ${Math.floor(tot/60)} h ${String(tot%60).padStart(2,'0')}`}
  tick();
}
function tick(){const now=Date.now();
  document.querySelectorAll('.cd').forEach(e=>{const c=S.cd[e.dataset.k||'starting'],t=c&&Number(c.t);e.textContent=t&&t>now?mmss(t-now):'-:-';e.classList.toggle('run',!!(t&&t>now))});
  const rT=$('rosT'),s=S.ros.items[S.ros.idx];
  if(rT&&s){const el=now-S.ros.start,pl=(Number(s.d)||0)*60000;rT.textContent=mmss(el);rT.classList.toggle('over',el>pl);$('rosS').textContent=`Prévu ${mmss(pl)}${el>pl?' · dépassement de '+mmss(el-pl):' · reste '+mmss(pl-el)}`}
}

/* ---------- actions ---------- */
let ltTimer,rstArm=0;
function armLower(){clearTimeout(ltTimer);const a=Number(S.lower.auto)||0;if(a>0)ltTimer=setTimeout(()=>{S.layers.lower=false;push();refresh();if(S.ui.page==='regie'||S.ui.page==='lower')render()},a*1000)}
function showLower(t,s){commit(S=>{if(t!==undefined){S.lower.title=t;S.lower.sub=s}S.layers.lower=true;S.lower.n=(S.lower.n||0)+1},true);armLower()}
function goScene(s){commit(S=>S.program=s,true);if(OBS.ok&&S.obs.map[s])obsScene(S.obs.map[s])}
const ACT={
  go:d=>{S.ui.page=d.p;pvRoute=null;push();enterNext=true;render();$('main').scrollTop=0},
  win:d=>api.win(d.a),
  scene:d=>goScene(d.s),
  obsScene:d=>obsScene(d.n),
  layer:d=>{commit(S=>S.layers[d.k]=!S.layers[d.k],true);if(d.k==='lower'&&S.layers.lower){S.lower.n++;push();armLower()}},
  toggle:d=>{const pm=d.p.match(/^players\.(\d+)\.povOn$/);if(pm){const p=S.players[+pm[1]],on=p.povOn===false;commit(S=>{p.povOn=on;if(!on)S.pov.slots=S.pov.slots.map(x=>x===p.id?'':x)},true);toast(on?p.name+' visible dans les POV':p.name+' masqué des POV');return}
    commit(S=>setP(S,d.p,!getP(S,d.p)),true);if(d.p==='layers.lower'&&S.layers.lower)armLower()},
  score:d=>commit(S=>{const t=S.match.teams[d.i];t.score=Math.max(0,t.score+Number(d.d))},true),
  swap:()=>commit(S=>{S.match.teams.reverse();S.winner=S.winner?0:1},true),
  resetScore:()=>commit(S=>S.match.teams.forEach(t=>t.score=0),true),
  nextGame:()=>commit(S=>S.match.gameNo++,true),
  winner:d=>{commit(S=>S.winner=Number(d.i));goScene('winner');toast('Écran Victoire à l\'antenne')},
  sendLower:()=>showLower(),
  hideLower:()=>{clearTimeout(ltTimer);commit(S=>S.layers.lower=false,true)},
  preset:d=>{const p=S.presets[d.i];showLower(p.title,p.sub)},
  casterLower:d=>{const c=S.casters[d.i];if(ltOn(c.name))return ACT.hideLower();showLower(c.name,c.handle)},
  addPreset:()=>{commit(S=>S.presets.push({title:S.lower.title,sub:S.lower.sub}),true);toast('Preset enregistré')},
  add:d=>{if(d.p==='casters'&&S.casters.length>=3)return;commit(S=>getP(S,d.p).push({casters:{name:'',handle:'',role:'Caster'},'ros.items':{t:'Nouveau segment',d:5},players:{id:uid('p'),povOn:true,name:'Nouveau joueur',cat:'esport',role:'Joueur',game:'Fortnite',twitch:'',x:'',photo:'',camPos:'bl',camSize:'m',camVisible:true,showTag:true,showSocial:true,showTicker:false},'check.items':{t:'Nouveau point',d:false}}[d.p]||'Nouveau message'),true)},
  del:d=>commit(S=>{const gone=getP(S,d.p).splice(Number(d.i),1)[0];if(d.p==='players'&&gone)S.pov.slots=S.pov.slots.map(x=>x===gone.id?'':x);if(d.p==='ros.items'&&S.ros.idx>=S.ros.items.length)S.ros.idx=-1},true),
  cdQuick:d=>commit(S=>{S.cd[d.k].s=Date.now();S.cd[d.k].t=Date.now()+Number(d.m)*60000}),
  cdAdd:d=>commit(S=>{const c=S.cd[d.k];if((Number(c.t)||0)<Date.now())c.s=Date.now();c.t=Math.max(Date.now(),Number(c.t)||Date.now())+60000}),
  cdClear:d=>commit(S=>S.cd[d.k].t=0),
  gameNo:d=>commit(S=>S.match.gameNo=Math.max(1,S.match.gameNo+Number(d.d)),true),
  povLayout:d=>{povEdit=d.k;povSel=null;commit(S=>S.pov.layout=d.k,true);toast('Mise en page en direct : '+((povLive()||{}).name||''))},
  povMain:d=>commit(S=>{const s=S.pov.slots,at=s.indexOf(d.id);if(at===0)return;if(at>0)[s[0],s[at]]=[s[at],s[0]];else{s.unshift(d.id);s.length=Math.min(s.length,8)}},true),
  ...POV_ACT,
  photoUp:d=>{const f=document.createElement('input');f.type='file';f.accept='image/*';f.onchange=()=>f.files[0]&&setPhoto(+d.i,f.files[0]);f.click()},
  photoDel:d=>commit(S=>S.players[d.i].photo='',true),
  playerLower:d=>{const p=S.players[d.i];if(ltOn(p.name))return ACT.hideLower();showLower(p.name,[p.role,S.org].filter(Boolean).join(' · '))},
  stinger:()=>{commit(S=>S.fx.stinger=Date.now());const o=S.fx.stingerObs;if(OBS.ok&&o)setTimeout(()=>obsScene(o),(Number(S.fx.stingerDur)||1.6)*500)},
  logoAnim:()=>commit(S=>S.fx.logo=Date.now()),
  alert:d=>{const T={follow:['Viewer test',''],sub:['Viewer test','3 mois'],gift:['Viewer test','5'],bits:['Viewer test','500'],raid:['Streamer test','42'],don:['Viewer test','10 €']}[d.k];qAlert({type:d.k,name:T[0],amount:T[1]});toast(alertQ.length?'Alerte de test en file d\'attente':'Alerte de test envoyée')},
  alertManual:()=>{const n=$('alN').value.trim();if(!n)return toast('Indiquez un pseudo');qAlert({type:$('alT').value,name:n,amount:$('alA').value.trim()});toast('Alerte affichée')},
  goal:d=>commit(S=>S.goal.cur=Math.max(0,(Number(S.goal.cur)||0)+Number(d.d)),true),
  checkT:d=>commit(S=>S.check.items[d.i].d=!S.check.items[d.i].d,true),
  checkReset:()=>commit(S=>S.check.items.forEach(c=>c.d=false),true),
  fnAdd:()=>commit(S=>S.fn.teams.push({name:'Nouvelle équipe',res:[]}),true),
  fnClear:()=>commit(S=>S.fn.teams.forEach(t=>t.res=[]),true),
  rosStart:()=>commit(S=>{S.ros.idx=0;S.ros.start=Date.now()},true),
  rosNext:()=>commit(S=>{if(S.ros.idx<S.ros.items.length-1){S.ros.idx++;S.ros.start=Date.now()}else S.ros.idx=-1},true),
  rosPrev:()=>commit(S=>{if(S.ros.idx>0){S.ros.idx--;S.ros.start=Date.now()}},true),
  rosStop:()=>commit(S=>S.ros.idx=-1,true),
  logoClear:d=>commit(S=>{if(d.i==='brand')S.brand.logo='';else S.match.teams[d.i].logo=''},true),
  obsOn:()=>{OBS.err='';obsConnect()},obsOff:()=>{obsClose();toast('OBS déconnecté')},
  copy:d=>{api.copy(d.u);toast('Lien copié')},
  open:d=>api.open(d.u),
  pvSet:d=>{pvRoute=d.r;refresh()},
  deskReset:()=>{commit(S=>S.desk=JSON.parse(JSON.stringify(DESK_DEF)),true);toast('Casters réinitialisés')},
  camReset:()=>{commit(S=>S.camframe=JSON.parse(JSON.stringify(CAM_DEF)),true);toast('Cadre webcam réinitialisé')},
  scnReset:d=>{commit(S=>S.scenes[d.k]=JSON.parse(JSON.stringify(SCN_DEFS[d.k])),true);toast('Scène réinitialisée')},
  step:d=>{commit(S=>setP(S,d.p,Math.max(0,(Number(getP(S,d.p))||0)+Number(d.d))),true)},
  fnAdd:()=>{commit(S=>S.fn.rows.push({name:'',elims:0,points:0}),true);setTimeout(()=>{const l=[...document.querySelectorAll('input[data-b^="fn.rows."][data-b$=".name"]')].pop();l&&l.focus()},40)},
  fnSort:()=>{commit(S=>S.fn.rows.sort((a,b)=>(b.points-a.points)||(b.elims-a.elims)),true);toast('Classement trié')},
  fnZero:()=>{commit(S=>S.fn.rows.forEach(r=>{r.elims=0;r.points=0}),true);toast('Élims et points remis à zéro')},
  gGo:d=>{const e=document.getElementById('g-'+d.g);e&&e.scrollIntoView({behavior:'smooth',block:'start'})},
  openU:d=>api.open(d.u),
  gTop:()=>{$('main').scrollTo({top:0,behavior:'smooth'})},
  lockNow:()=>lockShow('relock'),
  stingerSave:async()=>{const r=await api.stingerSave();if(r==='err')toast('Impossible d\'enregistrer la vidéo');else if(r)toast('Vidéo enregistrée : kaelyx-stinger.webm')},
  rpGo:d=>rpGo(!!d.slow),
  rpReplay:d=>rpPlay((S.replays||[])[+d.i],!!d.slow),
  rpStop:()=>rpStop(),
  rpDir:async()=>{const d=await api.rpPickDir();if(d)commit(S=>{S.rp.dir=d;S.rp.dirManual=true},true)},
  slFix:()=>slFix(),
  rpReveal:d=>api.rpReveal(d.n||''),
  slBuf:async d=>{try{await slCall(d.on==='1'?'startReplayBuffer':'stopReplayBuffer');setTimeout(async()=>{try{const m=await slCall('getModel');SL.buf=m.replayBufferStatus}catch(e){}slRender()},900)}catch(e){toast(e.message)}},
  slOff:async()=>{await api.slSet('');commit(S=>S.rp.slOn=false);clearTimeout(SL.t);if(SL.ws){const w=SL.ws;SL.ws=null;try{w.close()}catch(e){}}SL.st='notoken';slRender()},
  slRetry:()=>{SL.retry=0;slConnect()},
  hkClear:d=>commit(S=>S.hk[d.k]='',true),
  pgame:d=>{S.ui.pgame=d.g;push();render()},
  spShot:d=>{const i=+d.i,s=S.sponsors.items[i];if(!s)return;const live=spLive();
    if(live&&live.i===i){commit(S=>S.sponsors.shot=null,true);toast(s.name+' retiré');return}
    const dur=Math.max(2,Math.min(60,Number(S.sponsors.shotDur)||8));commit(S=>S.sponsors.shot={i,until:Date.now()+dur*1000,t:Date.now()},true);toast(s.name+' à l\'écran pendant '+dur+' s');
    clearTimeout(spT);spT=setTimeout(()=>{if(S.ui.page==='regie')render()},dur*1000+150)},
  pvCopy:()=>{api.copy($('pvUrl').textContent);toast('Lien copié')},
  pvOpen:()=>api.open($('pvUrl').textContent),
  pvReload:()=>{pvShown='';refresh()},
  exportCfg:async()=>{if(await api.exportCfg())toast('Configuration exportée')},
  importCfg:async()=>{const o=await api.importCfg();if(o==='bad')return toast('Fichier illisible');if(o){commit(()=>{S=merge(DEF,o);povNormalize()},true);toast('Configuration importée')}},
  resetAll:()=>{const b=$('rstBtn');if(Date.now()-rstArm>4000){rstArm=Date.now();b.textContent='Cliquez encore pour confirmer';return}const ob=S.obs;commit(()=>{S=clone(DEF);S.obs=ob;povNormalize()},true);toast('Studio réinitialisé · Ctrl+Z pour annuler')},
  undo:()=>{if(!U.length)return toast('Rien à annuler');S=merge(DEF,JSON.parse(U.pop()));povNormalize();push();render();toast('Action annulée')},
  palette:()=>openPal(),
  twConnect:async()=>{const id=String(S.twitch.clientId||'').trim();if(!id)return toast('Colle d\'abord le Client ID');if(!TW.channel)return toast('Écris d\'abord le nom de la chaîne');
    if(await api.twAuth(id))toast('Autorise KAELYX CAST STUDIO dans ton navigateur');else toast('Client ID invalide')},
  twLogout:()=>{twLogout();render();toast('Twitch déconnecté')},
  sndPlay:d=>playSound(d.k,true),
  sndPick:async d=>{const r=await api.soundPick(d.k);if(r==='big')return toast('Fichier trop lourd (5 Mo maximum)');if(!r)return;commit(S=>{const t=S.sound.types[d.k];t.name=r;t.v=Date.now()},true);toast('Son importé');setTimeout(()=>playSound(d.k,true),200)},
  sndReset:async d=>{await api.soundReset(d.k);commit(S=>{const t=S.sound.types[d.k];t.name='';t.v=Date.now()},true);toast('Son d\'origine remis')},
  twReplay:d=>{const a=TW.recent[d.i];if(a)qAlert({type:a.type,name:a.user,amount:a.type==='sub'?(a.amount>1?a.amount+' mois':''):String(a.amount||'')})},
  updCheck:()=>{api.updCheck();if(UPD.supported)toast('Recherche de mise à jour…')},
  updInstall:()=>api.updInstall()
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const f=ACT[b.dataset.act];if(f)f(b.dataset)});
document.addEventListener('focusin',e=>{if(e.target.matches('[data-b]'))snap()});
function bindVal(el){let v=el.type==='checkbox'?el.checked:el.value;if(el.dataset.num!==undefined)v=v===''?'':Number(v);setP(S,el.dataset.b,v);push()}
document.addEventListener('input',e=>{const el=e.target;if(!el.matches('[data-b]')||el.dataset.rb!==undefined||el.tagName==='SELECT')return;bindVal(el);refresh();
  if(el.type==='range')el.style.setProperty('--p',el.value+'%');
  if(el.dataset.vl){const o=$(el.dataset.vl);if(o)o.textContent=el.value+(el.dataset.vl==='mVol'?'':' %')}
  if(el.dataset.tw!==undefined){clearTimeout(twCfgT);twCfgT=setTimeout(()=>twConfigure(),900)}});
document.addEventListener('change',e=>{const el=e.target;
  if(el.id==='pvSel'){pvRoute=el.value;refresh();return}
  const sm=el.dataset.b&&el.dataset.b.match(/^pov\.slots\.(\d+)$/);
  if(sm){snap();const s=S.pov.slots,n=+sm[1],old=s[n]||'',nv=el.value,at=s.indexOf(nv);if(nv&&at>=0&&at!==n)s[at]=old;s[n]=nv;push();render();return}
  if(el.matches('[data-b]')&&(el.dataset.rb!==undefined||el.tagName==='SELECT')){snap();bindVal(el);el.dataset.rb!==undefined?render():refresh();return}
  if(el.matches('[data-twp]')){const c=twChan(el.value);if(c!==el.value){snap();setP(S,el.dataset.b,c);push()}render();return}
  if(el.matches('[data-logo]')&&el.files[0]){const k=el.dataset.logo;const nm=el.files[0].name.replace(/\.[^.]+$/,'');readImg(el.files[0],k==='brand'||k==='sp'?600:300,u=>{commit(S=>{if(k==='brand')S.brand.logo=u;else if(k==='sp')S.sponsors.items.push({name:nm,logo:u});else S.match.teams[k].logo=u},true);toast('Logo ajouté')})}
});
function setPhoto(i,file){readImg(file,400,u=>{commit(S=>S.players[i].photo=u,true);toast('Photo ajoutée')})}
document.addEventListener('submit',async e=>{const f=e.target;if(f.dataset.form!=='sl-token')return;e.preventDefault();
  const t=f.t.value.trim();if(!t)return;await api.slSet(t);commit(S=>S.rp.slOn=true);SL.retry=0;slConnect()});
document.addEventListener('submit',async e=>{const f=e.target;if(f.dataset.form!=='pw-change')return;e.preventDefault();
  const o=f.o.value,n=f.n.value,c=f.c.value;if(n.length<6)return toast('Nouveau mot de passe : 6 caractères minimum');if(n!==c)return toast('Les deux nouveaux mots de passe ne sont pas identiques');
  const r=await api.authChange(o,n);if(r&&r.ok){f.reset();toast('Mot de passe changé')}else toast(r&&r.err==='old'?'Mot de passe actuel incorrect':'Impossible de changer le mot de passe')});
document.addEventListener('submit',e=>{const f=e.target;if(f.dataset.form!=='add-player')return;e.preventDefault();
  const pseudo=f.pseudo.value.trim();if(!pseudo)return;
  commit(S=>{const lol=pgLol(),p={id:uid('p'),povOn:true,name:pseudo,cat:lol?'esport':(f.cat.value||'esport'),lane:lol?(f.cat.value||'top'):'top',role:'Joueur',game:lol?'League of Legends':'Fortnite',twitch:'',x:'',photo:'',camPos:'bl',camSize:'m',camVisible:true,showTag:true,showSocial:true,showTicker:false};S.players.push(p);if(!S.pov.slots.includes(p.id)){const k=S.pov.slots.indexOf('');if(k>=0)S.pov.slots[k]=p.id;else if(S.pov.slots.length<8)S.pov.slots.push(p.id)}},true);
  toast(`Overlay de ${pseudo} créé`)});
/* Raccourcis : capture de la touche appuyée */
let hkCapOn=false;
document.addEventListener('focusin',e=>{if(!e.target.classList||!e.target.classList.contains('hkcap'))return;hkCapOn=true;e.target.value='';e.target.placeholder='Appuie sur la touche…';e.target.closest('.hkr').classList.add('cap');if(api.hkSet)api.hkSet(false);hkLast=null});
document.addEventListener('focusout',e=>{if(!e.target.classList||!e.target.classList.contains('hkcap'))return;hkCapOn=false;setTimeout(()=>{hkLast=null;hkApply();if(S.ui.page==='raccourcis')render()},30)});
document.addEventListener('keydown',e=>{const t=e.target;if(!t.classList||!t.classList.contains('hkcap'))return;e.preventDefault();e.stopPropagation();
  if(e.key==='Escape')return t.blur();
  if(e.key==='Backspace'||(e.key==='Delete'&&!e.ctrlKey&&!e.altKey&&!e.shiftKey)){commit(S=>S.hk[t.dataset.hk]='',true);return}
  if(['Control','Alt','Shift','Meta','AltGraph'].includes(e.key)){t.value=hkTxt([e.ctrlKey&&'Control',e.altKey&&'Alt',e.shiftKey&&'Shift',e.metaKey&&'Super'].filter(Boolean).join('+'))+' + …';return}
  const a=hkFromEvent(e);if(!a){t.value='Touche non prise en charge';return}
  commit(S=>S.hk[t.dataset.hk]=a,true);toast('Raccourci : '+hkTxt(a))},true);
/* Ticker : réordonner les messages en les glissant */
const tkMove=(from,to)=>{if(from===to||to<0||to>=S.ticker.items.length)return;commit(S=>{const a=S.ticker.items,[m]=a.splice(from,1);a.splice(to,0,m)},true)};
let tkFrom=-1;
document.addEventListener('dragstart',e=>{const g=e.target.closest&&e.target.closest('[data-tkg]');if(!g)return;tkFrom=+g.dataset.tkg;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','tk');const row=g.closest('.tk');e.dataTransfer.setDragImage(row,24,row.offsetHeight/2);setTimeout(()=>row.classList.add('dragging'),0)});
document.addEventListener('dragend',()=>{tkFrom=-1;document.querySelectorAll('.tk').forEach(r=>r.classList.remove('dragging','ov-a','ov-b'))});
document.addEventListener('dragover',e=>{if(tkFrom<0)return;const r=e.target.closest&&e.target.closest('.tk');if(!r)return;e.preventDefault();const b=r.getBoundingClientRect(),after=e.clientY>b.top+b.height/2;
  document.querySelectorAll('.tk').forEach(x=>x.classList.remove('ov-a','ov-b'));r.classList.add(after?'ov-b':'ov-a')});
document.addEventListener('drop',e=>{if(tkFrom<0)return;const r=e.target.closest&&e.target.closest('.tk');if(!r)return;e.preventDefault();e.stopPropagation();
  let to=+r.dataset.tk+(r.classList.contains('ov-b')?1:0);if(to>tkFrom)to--;const f=tkFrom;tkFrom=-1;tkMove(f,to)},true);
document.addEventListener('keydown',e=>{const g=e.target.closest&&e.target.closest('[data-tkg]');if(!g||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;e.preventDefault();
  const i=+g.dataset.tkg,to=i+(e.key==='ArrowUp'?-1:1);tkMove(i,to);setTimeout(()=>{const n=document.querySelector(`[data-tkg="${Math.max(0,Math.min(S.ticker.items.length-1,to))}"]`);n&&n.focus()},30)});
document.addEventListener('dragover',e=>{if(e.target.closest('[data-drop-photo]')){e.preventDefault();e.target.closest('[data-drop-photo]').classList.add('drop')}});
document.addEventListener('dragleave',e=>{const c=e.target.closest('[data-drop-photo]');if(c)c.classList.remove('drop')});
document.addEventListener('drop',e=>{const c=e.target.closest('[data-drop-photo]');if(!c)return;e.preventDefault();c.classList.remove('drop');const f=[...e.dataTransfer.files].find(x=>x.type.startsWith('image/'));if(f)setPhoto(+c.dataset.dropPhoto,f)});
function readImg(file,max,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const k=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*k));c.height=Math.max(1,Math.round(im.height*k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/png'))};im.onerror=()=>toast('Image illisible');im.src=r.result};r.readAsDataURL(file)}

/* ---------- palette Ctrl K ---------- */
let palItems=[],palSel=0;
function palAll(){return[
  ...NAV.flatMap(([g,it])=>it.map(([k,l])=>({l:'Aller à '+l,g:'Page',f:()=>ACT.go({p:k})}))),
  ...SCENES.map(([k,l])=>({l:'Mettre à l\'antenne : '+l,g:'Scène',f:()=>goScene(k)})),
  ...[['score','Scoreboard'],['lower','Bandeau'],['ticker','Ticker'],['casters','Casters']].map(([k,l])=>({l:'Afficher / masquer : '+l,g:'Couche',f:()=>ACT.layer({k})})),
  ...S.presets.map((p,i)=>({l:'Bandeau : '+p.title,g:'Bandeau',f:()=>ACT.preset({i})})),
  ...S.match.teams.map((t,i)=>({l:'+1 point '+t.tag,g:'Score',f:()=>ACT.score({i,d:1})})),
  {l:'Lancer le stinger',g:'Transition',f:()=>ACT.stinger()},{l:'Animation logo (POV)',g:'Transition',f:()=>ACT.logoAnim()},
  ...ALERTS.map(([k,l])=>({l:'Alerte de test : '+l,g:'Alerte',f:()=>ACT.alert({k})})),
  ...pLs().map(l=>({l:'Mise en page : '+l.name,g:'POV',f:()=>ACT.povLayout({k:l.id})})),
  ...povPl().map(p=>({l:'POV en grand : '+p.name,g:'POV',f:()=>ACT.povMain({id:p.id})})),
  ...S.players.map((p,i)=>({l:'Bandeau joueur : '+p.name,g:'Bandeau',f:()=>ACT.playerLower({i})})),
  ...[['starting','Starting soon'],['pause','Pause'],['ending','Fin de stream']].map(([k,l])=>({l:'Compte à rebours 10 min : '+l,g:'Chrono',f:()=>ACT.cdQuick({k,m:10})})),
  {l:'Segment suivant du conducteur',g:'Conducteur',f:()=>ACT.rosNext()},
  ...OBS.scenes.map(n=>({l:'Scène OBS : '+n,g:'OBS',f:()=>obsScene(n)}))
]}
function openPal(){$('pal').hidden=false;$('palIn').value='';palFilter();$('palIn').focus()}
function closePal(){$('pal').hidden=true}
function palFilter(){const q=$('palIn').value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'');
  palItems=palAll().filter(x=>(x.l+' '+x.g).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').includes(q)).slice(0,40);palSel=0;palDraw()}
function palDraw(){$('palList').innerHTML=palItems.map((x,i)=>`<button class="${i===palSel?'sel':''}" data-pi="${i}">${esc(x.l)}<span>${esc(x.g)}</span></button>`).join('')||'<p class="mu" style="padding:10px 12px;margin:0">Aucun résultat</p>'}
$('palIn').addEventListener('input',palFilter);
$('palList').addEventListener('click',e=>{const b=e.target.closest('[data-pi]');if(b){closePal();palItems[b.dataset.pi].f()}});
$('pal').addEventListener('click',e=>{if(e.target.id==='pal')closePal()});
$('palIn').addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){palSel=Math.min(palItems.length-1,palSel+1);palDraw();e.preventDefault()}
  else if(e.key==='ArrowUp'){palSel=Math.max(0,palSel-1);palDraw();e.preventDefault()}
  else if(e.key==='Enter'&&palItems[palSel]){closePal();palItems[palSel].f()}
  else if(e.key==='Escape')closePal()});

/* ---------- clavier ---------- */
document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal();return}
  if(e.key==='F1'&&e.ctrlKey){e.preventDefault();ACT.go({p:'guide'});return}
  if(!$('pal').hidden)return;
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='s'){e.preventDefault();ACT.stinger();return}
  if((e.ctrlKey||e.metaKey)&&e.shiftKey&&e.key.toLowerCase()==='p'){e.preventDefault();ACT.logoAnim();return}
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'&&!e.target.matches('input,textarea')){e.preventDefault();ACT.undo();return}
  if(e.target.matches('input,textarea,select')||e.ctrlKey||e.metaKey||e.altKey)return;
  const k=e.key.toLowerCase();
  if(/^[1-8]$/.test(k)&&SCENES[k-1])goScene(SCENES[k-1][0]);
  else if(k==='q'||k==='w'){if(S.match.game!=='fortnite')ACT.score({i:k==='q'?0:1,d:e.shiftKey?-1:1})}
  else if(k==='s')ACT.layer({k:'score'});
  else if(k==='t')ACT.layer({k:'ticker'});
  else if(k==='c')ACT.layer({k:'casters'});
  else if(k==='l')S.layers.lower?ACT.hideLower():ACT.sendLower();
  else if(k==='n')ACT.rosNext();
});

/* ---------- démarrage ---------- */
api.onTwToken(t=>{TW.token=t||'';twFollows().then(()=>{if(S.ui.page==='twitch')render()});toast('Twitch connecté')});
api.onUpd(u=>{const was=UPD.state;UPD=u;(was!==u.state&&S.ui.page==='reglages')?render():refresh()});
api.updGet().then(u=>{UPD=u||UPD;refresh()});
/* ---------- Mot de passe au lancement ---------- */
let LOCKED=true,AUTH_MASTER=false;
window.addEventListener('keydown',e=>{if(LOCKED&&!(e.target.closest&&e.target.closest('#lock'))){e.stopImmediatePropagation();if(e.key!=='Tab')e.preventDefault()}},true);
function lockShow(mode){LOCKED=true;document.body.classList.add('locked');closePal&&closePal();let L=$('lock');if(!L){L=document.createElement('div');L.id='lock';document.body.appendChild(L)}
  const create=mode==='create';
  L.innerHTML=`<div class="lk-bg"></div><form class="lk" autocomplete="off"><img src="../overlay/img/logo.png" alt=""><div class="lk-k">KAELYX CAST STUDIO</div>
   <h1>${create?'Crée ton mot de passe':mode==='relock'?'Appli verrouillée':'Mot de passe'}</h1>
   <p>${create?'Il sera demandé à chaque lancement de l\'application. 6 caractères minimum.':'Entre le mot de passe pour accéder à l\'application.'}</p>
   <label class="fld"><span class="lbl">Mot de passe</span><input type="password" id="lkA" maxlength="200" autocomplete="${create?'new-password':'current-password'}" required></label>
   ${create?'<label class="fld"><span class="lbl">Confirme le mot de passe</span><input type="password" id="lkB" maxlength="200" autocomplete="new-password" required></label>':''}
   <p class="lk-e" id="lkE" role="alert"></p>
   <button class="btn v xl" type="submit" id="lkGo">${create?'Créer et ouvrir':'Déverrouiller'}</button>
   ${create?'':AUTH_MASTER?'<p class="lk-h">Pas de mot de passe ? Demande-le à l\'équipe Kaelyx Esport.</p>':'<p class="lk-h">Mot de passe oublié ? Ferme l\'appli, supprime le fichier <code>auth.json</code> dans <code>%APPDATA%\\KAELYX CAST STUDIO</code>, puis relance : tu pourras en créer un nouveau. Tes réglages sont gardés.</p>'}</form>`;
  L.hidden=false;setTimeout(()=>$('lkA')&&$('lkA').focus(),60);
  L.querySelector('form').onsubmit=async ev=>{ev.preventDefault();const a=$('lkA').value,E=$('lkE'),go=$('lkGo');E.textContent='';
    if(create){const b=$('lkB').value;if(a.length<6){E.textContent='6 caractères minimum.';return}if(a!==b){E.textContent='Les deux mots de passe ne sont pas identiques.';$('lkB').value='';$('lkB').focus();return}
      const r=await api.authCreate(a);if(!r||!r.ok){E.textContent='Impossible de créer le mot de passe.';return}return lockDone()}
    go.disabled=true;const r=await (mode==='relock'?api.authVerify(a):api.authUnlock(a));go.disabled=false;
    if(r&&r.ok)return lockDone();
    $('lkA').value='';L.querySelector('.lk').classList.remove('shake');void L.offsetWidth;L.querySelector('.lk').classList.add('shake');
    if(r&&r.wait>0){const until=Date.now()+r.wait;go.disabled=true;const t=setInterval(()=>{const s=Math.ceil((until-Date.now())/1000);if(s<=0){clearInterval(t);go.disabled=false;E.textContent='Réessaie.';$('lkA').focus();return}E.textContent=`Mot de passe incorrect. Trop d'essais : attends ${s} s.`},250)}
    else{E.textContent='Mot de passe incorrect.';$('lkA').focus()}}}
function lockDone(){LOCKED=false;document.body.classList.remove('locked');const L=$('lock');if(L){L.classList.add('out');setTimeout(()=>{L.hidden=true;L.classList.remove('out')},350)}if(!ready)startApp()}
function startApp(){api.get().then(r=>{if(!r)return lockShow('unlock');
  S=merge(DEF,r.state||{});povNormalize();PORT=r.port||3100;ready=true;$('ver').textContent='v'+(r.version||'1.0.0');
  push();render();
  if(S.obs.auto)obsConnect();
  api.twGet().then(t=>{TW.token=t||'';twConfigure(true)});
  if(S.rp.slOn!==false)slConnect();
  hkApply();if(api.onHotkey)api.onHotkey(id=>{if(LOCKED)return;if(id==='replay')rpGo(false);else if(id==='replay-slow')rpGo(true);else if(id==='replay-stop')rpStop()});
  setInterval(tick,250);
})}
api.authStatus().then(s=>{AUTH_MASTER=!!(s&&s.master);if(s&&s.unlocked){LOCKED=false;document.body.classList.remove('locked');startApp()}else lockShow(s&&s.set?'unlock':'create')});
}
