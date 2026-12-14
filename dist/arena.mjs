import {renderer} from './draw.mjs';
import {END,MAX_TAPS,courseAt,flightId,isoDay,trackFor,flight,judge,rank,exportTable,sampleLine} from './rules.mjs';

const el=id=>document.getElementById(id);
const game=renderer(el('sky'));
const day=()=>isoDay(new Date());
const key='gustline.daily.v1';
const now=()=>performance.now();
const s={screen:'home',day:day(),board:[],live:null,demo:false,notice:'',
  motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,pilots:[], gates:[],elapsed:0};
let memory=[],audio,enabled=false,bus,lastSent=-5000,received=-5000,lastFrame=-5000,lastDay=-5000;
let volatile=false;
function announce(text){el('announce').textContent=text}
function restore(){
 if(volatile)return rank(memory,s.day);
 try {
   const data=JSON.parse(localStorage.getItem(key)||'[]');
   if(Array.isArray(data))memory=data;
 }catch{volatile=true}
 return rank(memory,s.day);
}
function loadDay(){
 s.day=day();s.track=trackFor(s.day);s.gates=courseAt(s.track);s.board=restore();
 el('export').disabled=!s.board.length;
}
function commit(rows){
  // A round that spans midnight completes on the course it started on. Do not
  // allow it to wipe a newer day's board.
 if (s.day!==day()) { s.board=rank([...s.board,...rows],s.day);return; }
  s.board=rank([...restore(),...rows],s.day);
  memory=s.board;
 try {localStorage.setItem(key,JSON.stringify(memory))}catch{volatile=true}
  bus?.postMessage({type:'records',data:s.board});
}
function display(name){
 if(document.activeElement instanceof HTMLElement && document.activeElement!==document.body)document.activeElement.blur();
 s.screen=name;el('field').dataset.view=name;
 for(const [id,kind] of [['choose','home'],['review','finish'],['actions','board'],['inPlay','race']])
   el(id).hidden=name!==kind;
 if(name==='race'){
   el('padA').hidden=s.demo;
   el('padB').hidden=s.demo||s.pilots.length<2;
   el('endDemo').hidden=!s.demo;
   el('padA').textContent=s.pilots.length===1?'Tap  /  Space':'Kite A  /  A';
   el('padB').textContent='Kite B  /  L';
 }
}
function fresh(note=''){
  if(s.screen==='race')bus?.postMessage({type:'close',id:s.id});
  s.demo=false;s.final=[];s.pilots=[];s.elapsed=0;s.live=null;
  loadDay();
  s.notice=note||(volatile?'Storage unavailable. Scores stay in this window only.':'');
  display(location.hash==='#board'?'board':'home');
 if(s.screen==='board')bus?.postMessage({type:'ping'});
 if(volatile&&s.screen==='board')el('export').title='Storage unavailable. Open this screen before racing.';
  announce(s.screen==='board'?'Today’s top ten.':'Ready. Press Space for solo or D for duel.');
}
function sound(f,h=.08,v=.064) {
 if(!audio||!enabled||audio.state!=='running')return;
 const tone=audio.createOscillator(),g=audio.createGain(),when=audio.currentTime;
 tone.type='sine';tone.frequency.setValueAtTime(f,when);
 g.gain.setValueAtTime(.00001,when);g.gain.exponentialRampToValueAtTime(v,when+.007);
 g.gain.exponentialRampToValueAtTime(.00001,when+h);
 tone.connect(g);g.connect(audio.destination);tone.start(when);tone.stop(when+h+.025);
}
function start(count,demo=false){
 if(!['home','finish'].includes(s.screen)||el('guide').open)return;
 loadDay();s.demo=demo;s.id=flightId();
 s.pilots=Array.from({length:count},(_,i)=>demo?sampleLine(s.gates,i):[]);
 s.signalled=s.pilots.map(()=>0);s.beat=-5;s.final=[];
 lastFrame=now();s.start=lastFrame+3000;s.elapsed=-3000;lastSent=-5000;
 display('race');announce((demo?'Practice':count===1?'Solo':'Duel')+'. Three, two, one.');game(s,now());
}
function end(t){
 s.final=s.pilots.map((p,i)=>flight(s.day,s.id,i?'B':'A',p));
 if(!s.demo)commit(s.final);
 bus?.postMessage({type:'close',id:s.id});
 s.reset=t+18000;display('finish');
 el('retry').querySelector('b').textContent=s.demo?'Try a duel':'Fly again';
 announce((s.demo?'Unranked demo. ':'')+'Score '+s.final.map(x=>x.score).join(' to ')+'. Enter to play again.');
 sound(1047,.48);
}
function input(who,event){
 if(s.screen!=='race'||s.demo||!s.pilots[who])return;
 const t=now();
 // DOMHighResTimeStamp uses the same monotonic time origin in modern browsers.
 const at=event.timeStamp>0 && Math.abs(event.timeStamp-t)<750?event.timeStamp:t;
 const relative=Math.floor(at-s.start);
 const taps=s.pilots[who];
 if(relative<0||relative>=END||taps.length>=MAX_TAPS)return;
 taps.push(Math.max(relative,taps.at(-1)||0));
 const p=el(who?'padB':'padA');
 p.classList.add('down');setTimeout(()=>p.classList.remove('down'),84);
}
function broadcast(at,reports) {
 if(!bus||at-lastSent<98)return;
 lastSent=at;
 bus.postMessage({type:'play',id:s.id,day:s.day,values:{points:reports.map(r=>({score:r.score,chain:r.streak})),
   demo:s.demo,seconds:Math.ceil((END-s.elapsed)/1000),progress:s.elapsed/END}});
}
try {
 bus=new BroadcastChannel('gustline.booth.1');
 bus.onmessage=({data})=>{
   if(data?.type==='ping'){lastSent=-5000;return}
   if(data?.type==='records'&&s.screen!=='race'){
     memory=s.board=rank([...s.board,...(Array.isArray(data.data)?data.data:[])],s.day);
     el('export').disabled=!s.board.length;return
   }
   if(s.screen!=='board')return;
   if(data?.type==='play'&&data.day===s.day&&Array.isArray(data.values?.points)){
     s.live=data.values; received=now();s.liveId=data.id;
   }else if(data?.type==='close'&&s.liveId===data.id)s.live=null;
 };
}catch{ /* The storage event still updates finished scores. */ }
window.addEventListener('storage',e=>{
 if(e.key===key && s.screen!=='race'){s.board=restore();el('export').disabled=!s.board.length}
});
function frame(t){
 if(s.screen==='race'){
   if(t-lastFrame>1200 && t>s.start+50 && !s.demo)fresh('Flight reset after a display interruption. No score recorded.');
   else {
     s.elapsed=Math.min(END,Math.floor(t-s.start));
     const reports=s.pilots.map(p=>judge(s.gates,p,s.elapsed));
     const beat=Math.floor(s.elapsed/1000);
     if(beat<=0&&s.beat<beat){s.beat=beat;sound(beat===0?884:440,.16)}
     reports.forEach((r,j)=>{
       if(r.decisions.length<=s.signalled[j])return;
       s.signalled[j]=r.decisions.length;
       const d=r.decisions.at(-1);
       if(d.points>0)sound((j?525:660)*Math.pow(2,(r.streak%10)/12),.19);
       else if(d.kind!=='clear')sound(119,.11);
     });
     broadcast(t,reports);
     if(s.elapsed>=END)end(t);
   }
 }else if(s.screen==='finish'){
   if(t>=s.reset)fresh();
 }else {
   if(t-lastDay>1000){lastDay=t;if(s.day!==day())loadDay()}
   if(t-received>1900)s.live=null;
 }
 game(s,t);lastFrame=t;
 requestAnimationFrame(frame);
}
for(const [i,id] of ['padA','padB'].entries()){
 const b=el(id);
 b.addEventListener('pointerdown',e=>{if(e.button===0){e.preventDefault();input(i,e)}});
 b.addEventListener('click',e=>{if(!e.detail)input(i,e)});
}
el('one').onclick=()=>start(1);
el('two').onclick=()=>start(2);
el('show').onclick=()=>start(2,true);
el('endDemo').onclick=()=>{fresh();start(1)};
el('retry').onclick=()=>start(s.pilots.length);
el('next').onclick=()=>fresh();
el('abandon').onclick=()=>fresh('Flight cleared. Ready for the next player.');
el('manual').onclick=()=>el('guide').showModal();
el('close').onclick=()=>el('guide').close();
el('motion').setAttribute('aria-pressed',String(!s.motion));
el('motion').onclick=()=>{s.motion=!s.motion;el('motion').setAttribute('aria-pressed',String(!s.motion))};
el('sound').onclick=async()=>{
 try {
   audio ||= new AudioContext();await audio.resume();
   enabled=!enabled;el('sound').textContent=enabled?'Sound on':'Sound off';
   el('sound').setAttribute('aria-pressed',String(enabled));sound(580,.18);
 }catch{el('sound').textContent='Muted'}
};
el('screen').onclick=el('full').onclick=async()=>{
 if (el('guide').open)el('guide').close();
 try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen();
 }catch{announce('Use your browser fullscreen control.')}
};
el('log').onclick=()=>{
 const list=s.board;
 el('sheet').value=list.length?exportTable(list):'No ranked flights yet. Play solo or duel to set a score.';
 el('select').disabled=!list.length;
 el('records').showModal();
};
el('dismiss').onclick=()=>el('records').close();
el('select').onclick=()=>{el('sheet').focus();el('sheet').select()};
el('export').onclick=()=>{
 if(!s.board.length)return;
 const link=document.createElement('a');
 link.href=URL.createObjectURL(new Blob([exportTable(s.board)],{type:'text/tab-separated-values'}));
 link.download='gustline-'+s.day+'.tsv';document.body.appendChild(link);link.click();link.remove();
 announce('Export requested for '+s.board.length+' flights.');setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
addEventListener('keydown',e=>{
 if(el('guide').open||e.altKey||e.metaKey||e.ctrlKey||s.screen==='board')return;
 const k=e.code;
 if(e.repeat){if(['Space','KeyA','KeyL','Enter'].includes(k))e.preventDefault();return}
 if(k==='Escape'){fresh();return}
 if(s.screen==='race'){
   if(!['Space','KeyA','KeyL','Enter'].includes(k))return;
   if(k==='Enter'&&e.target.closest?.('button'))return;
   e.preventDefault();
   if(k==='Space'&&s.pilots.length===1)input(0,e);
   if(s.pilots.length===2&&['KeyA','KeyL'].includes(k))input(+(k==='KeyL'),e);
   return;
 }
 if(e.target.closest?.('a,button')&&['Space','Enter'].includes(k))return;
 if(s.screen==='finish'&&k==='Enter'){e.preventDefault();start(s.pilots.length)}
 if(s.screen==='home'&&['Space','KeyD'].includes(k)){e.preventDefault();start(k==='Space'?1:2)}
});
addEventListener('hashchange',()=>{
  if(el('records').open)el('records').close();
  if(el('guide').open)el('guide').close();
  fresh();
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&s.screen==='race')fresh('Flight reset after a screen change. Ready for another round.');
 if(!document.hidden&&['home','board'].includes(s.screen))loadDay();
});
fresh();requestAnimationFrame(frame);
