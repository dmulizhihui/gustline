import {ink,cream,orange,yellow,mint,poly,dot,box,line,txt,kite,ring,breeze,harbor,TAU} from './sky.mjs';
import {END, WINDOW, judge, debrief, clamp} from './rules.mjs';

const PAPER='#fff8de', red='#ff532d', dim='#a8bbcf', mono='Consolas, "Courier New", monospace';
const digits=(n,d=4)=>String(n).padStart(d,'0');
const tape=(c,s,x,y,z,col=ink,a='left',span)=>txt(c,s,x,y,z,col,a,700,mono,span);
function title(c,s,x,y,size,col,width){
  c.save();c.translate(x,y);c.transform(1,0,-.11,1,0,0);
  txt(c,s,0,0,size,col,'left',900,'"Arial Black", "Arial", Helvetica, sans-serif',width);c.restore();
}
function mark(c,x,y,r=1){
  c.save(); c.translate(x,y);c.scale(r,r);
  poly(c,orange,[0,3,61,-15,30,10,51,25,4,18,21,10]);poly(c,ink,[0,3,21,10,61,-15]);
  c.restore();
}
function mast(c,d,subtitle,right){
  mark(c,67,56,.95);
  title(c,'GUSTLINE',136,64,41,ink,225);
  line(c,ink,2,371,44,371,82);
  tape(c,subtitle,400,66,21,ink);
  if(right)tape(c,right,1525,65,23,ink,'right');
}
function home(c,s,t) {
  const wave=Math.sin(t/790);
  tape(c,'01 / TIMING    02 / DISCIPLINE',90,190,21);
  c.save();c.translate(81,294);c.transform(1,0,-.105,1,0,0);
  // Painted sign and wind streaks.
  const letter=(x,y,col)=>{c.save();c.translate(x,y);c.scale(.96,1.21);
    txt(c,'GUSTLINE',0,0,155,col,'left',950,'"Arial Black", "Arial", Helvetica, sans-serif',781); c.restore()};
  letter(-7,9,cream);letter(0,0,ink);
  for(let i=0;i<3;i++)poly(c,i===2?cream:orange,[-4+i*3,96+i*7,707-i*105,92+9*i,137-i*8,103+6*i]);
  c.restore();
  kite(c,1174+wave*18,354+31*Math.sin(t/971),1.96+wave*.06,-.49+wave*.062,0,t);
  kite(c,1318+wave*17,493+wave*9,.65,-.31+wave*.08,1,t+320);
  txt(c,'One button. Nerves of steel.',88,444,39,ink,'left',800);
  txt(c,'Tap when a ring meets your kite. Skip the red crosses.',89,493,27,ink,'left',600);
  // Demo strip repeats at the same scale in the ready room.
  box(c,85,542,730,131,ink,21);
  box(c,330,565,3,83,'#c5eeef45',1);
  line(c,'#486277',2,159,607,480,607);
  let p=s.motion?(t%3100):1030, x=318+(.232*(1030-(p%1550)));
  const isCross=p>=1550,hit=Math.abs(p%1550-1030)<148;
  c.save(); c.beginPath();c.rect(128,552,391,106);c.clip();
  kite(c,314,606,.285,-.1,0,t);ring(c,x,606,35,isCross,hit&&!isCross);
  if(hit&&!isCross)dot(c,315,606,47,'#f6de6312',cream,3);
  c.restore();
  box(c,125,579+4*Number(hit&&!isCross),79,52,hit&&!isCross?yellow:cream,9);
  tape(c,isCross?'—':'TAP',165,607+4*Number(hit&&!isCross),23,ink,'center');
  line(c,'#344d66',2,506,565,506,649);
  tape(c,isCross?'RED CROSS':'GOLD RING',545,589,21,isCross?'#ff9275':yellow);
  txt(c,isCross?'Skip it.':'Tap on overlap.',545,624,28,cream,'left',800,undefined,250);
  // Leader card on the harbor.
  box(c,1032,586,423,86,cream,15,ink,3);
  poly(c,ink,[1032,610,1032,650,1055,630]);
  const top=s.board[0];
  tape(c,'TODAY’S BEST',1079,615,19,ink);
  tape(c,top?callsign(top):'OPEN SKY',1079,644,20,ink);
  txt(c,top?digits(top.score):'—',1425,634,50,ink,'right',900);
  tape(c,'COURSE '+digits(s.track+1,2)+'    /    31 SEC    /    36 GATES',92,64,21);
  if(s.notice){
    box(c,60,675,1460,42,cream,11);txt(c,s.notice,800,696,22,ink,'center',700);
  }
  box(c,0,718,1600,182,ink);
}
const playCols=[orange,mint];
const stageName=['SEA BREEZE','TAILWIND','GALE'];
const colors=['#e9faf7','#fff6d5','#ffe1c3'];
function windPos(t) {
 return t*.47 + Math.max(0,t-12600)*.097 + Math.max(0,t-22800)*.136;
}
function lane(c,s,t,who,y,rept) {
 const x=442,decisions=rept.decisions, last=decisions.at(-1), col=playCols[who], a=who?'B':'A';
 const age=last ? t-last.stamp : 1000;
 const flash=clamp(1-age/510,0,1), great=['bull','hit'].includes(last?.kind);
 const turn=s.pilots.length===1?'SPACE':(who?'L':'A');
 box(c,62,y-119,1476,238,ink,32);
 box(c,71,y-110,1458,220,'#163353',24);
 box(c,74,y-107,262,214,ink,23);
 tape(c,(s.demo?'DEMO ':'KITE ') + a,105,y-67,23,who?mint:'#ff916e');
 txt(c,digits(rept.score),104,y-5,73,cream,'left',900,'Arial',202);
 tape(c,'CHAIN ×'+digits(rept.streak,2),105,y+65,25,yellow);
 c.save();c.beginPath();c.roundRect(336,y-110,1192,220,[0,21,21,0]);c.clip();
 const current=windPos(t);
 for(let i=0;i<12;i++) {
   const z=1601-(((current+88*i)%1260)+1260)%1260;
   line(c,'#426881',2,z,y,z+22,y);
 }
 for(let i=0;i<16;i++) {
   const z=1640-(((.38*current+287*i)%1410)+1410)%1410;
   const h=20+((81*i)%60);
   line(c,'#88a4b322',3,z,y+(i%2?-h:h),z+42+5*i,y+(i%2?-h:h));
 }
 const r=s.gates.find(g=>g.at+WINDOW>=t);
 const hot=r && Math.abs(r.at-t)<=WINDOW && !decisions[r.i];
 const zone=windPos(t+WINDOW)-current;
 box(c,x-zone,y-88,zone*2,176,hot?(r.cross?'#ff5a373a':'#fbcb3b4f'):'#a2e1ef12',18);
 line(c,'#fffff996',2,x,y-97,x,y+97);
 for(const d of [-1,1])poly(c,cream,[x-12,y+d*89,x+12,y+d*89,x,y+d*76]);
 // The nose dips on a miss and pitches up through a good tap.
 kite(c,x,y+(great?-15:6)*flash,.455+flash*.042,-.075+flash*(great?-.4:.25),who,t);
 for(const g of s.gates){
   let gx=x+windPos(g.at)-current;
   if (gx>1610)break;
   if (gx<284)continue;
   let ev=decisions[g.i];
   const glow=hot && g===r;
   if(ev&&['bull','hit'].includes(ev.kind))continue;
   c.save(); if(ev)c.globalAlpha=.29;
   ring(c,gx,y,g.cross?40:52,g.cross,glow);
   if(gx>x+179)tape(c,g.cross?'SKIP':'TAP',gx,y+82,18,g.cross?'#ff936c':cream,'center');
   c.restore();
 }
 if (flash && last) {
   const color = last.kind==='bull'?yellow:great||last.kind==='clear'?mint:'#ff8c66';
   if(great)for(let j=0;j<14;j++){
      const theta=j*TAU/14,rr=(1-flash)*97+36;
      dot(c,x+Math.cos(theta)*rr,y+Math.sin(theta)*rr,flash*6,j%3?color:cream);
   }
   c.globalAlpha=Math.min(1,flash*2.3);
   box(c,534,y-96,250,46,color,10);
   const shout={bull:'CENTER',hit:'IN',trap:'CROSS',clear:'CLEAR',miss:'MISSED',early:'EARLY'}[last.kind];
   tape(c,shout+(last.points>0?' +'+last.points:last.points<0?' '+last.points:''),659,y-71,25,ink,'center');
 }
 c.restore();
 if(!s.demo&&t<0)tape(c,turn,1387,y-69,22,cream,'center');
}
function countdown(c,s,t) {
 if (t<0) {
   const k=Math.ceil(-t/1000);
   const v=s.pilots.length===2, n=String(k);
   box(c,999,115,535,64,ink,17);
   tape(c,v?'A  /  L     READY  '+n:'SPACE     READY  '+n,1265,148,28,yellow,'center');
 } else {
   const remaining = Math.ceil((END-t)/1000);
   box(c,1023,115,512,64,ink,16);
   tape(c,stageName[t>=22800?2:t>=12600?1:0],1052,149,24,colors[t>=22800?2:t>=12600?1:0]);
   tape(c,digits(remaining,2)+' SEC',1502,149,27,yellow,'right');
 }
}
export function callsign(r){return r? r.id.slice(-4).toUpperCase()+' · '+r.pilot : 'OPEN SKY'}
function trial(c,s,t) {
 const v=s.pilots.length===2;
 mast(c,s,s.demo?'GUIDED FLIGHT    /    UNRANKED':'TRACK  '+digits(s.track+1,2)+'    /    '+(v?'DUEL':'SOLO'));
 const px=801/36;
 for(const g of s.gates){
   const passed=g.at<t;
   box(c,67+px*g.i,134,px-5,24,passed?ink:'#ffffffbd',4);
   if(g.cross)dot(c,67+px*g.i+8,146,4,orange);
 }
 countdown(c,s,t);
 const rs=s.pilots.map(p=>judge(s.gates,p,t));
 rs.forEach((r,j)=>lane(c,s,t,j,v?333+j*283:401,r));
 if(!v){
   box(c,390,558,824,82,cream,17,ink,3);
   ring(c,442,600,21,false);tape(c,'TAP ON RING',491,600,25);
   line(c,'#acb8b5',2,795,575,795,626);
   ring(c,851,600,20,true);tape(c,'SKIP THE CROSS',894,600,25);
   if(s.board[0]) {
     box(c,68,597,257,42,ink,10);tape(c,'BEST '+digits(s.board[0].score),196,618,20,cream,'center');
   }
 }
 box(c,0,765,1600,135,ink);
}
function tapeChart(c,r,x,y,w){
  const ww=w/36;
  line(c,'#fffbdd44',2,x,y,x+w,y);
  r.decisions.forEach((d,i)=>{
    const px=x+(i+.5)*ww;
    if(d.cross) {
      const col=d.kind==='clear'?mint:'#ff7453';
      line(c,col,3,px-4,y-4,px+4,y+4);line(c,col,3,px+4,y-4,px-4,y+4);
    } else if(d.d===null||d.kind==='early'){
      box(c,px-4,y-4,8,8,orange,1);
    } else {
      let yy=y-clamp(d.d/170,-1,1)*32;
      line(c,dim,2,px,y,px,yy);dot(c,px,yy,4.6,d.kind==='bull'?yellow:cream);
    }
  });
}
function pod(c,r,x,y,t,who,s){
 const f=s.final[who],col=who?mint:'#ff9066';
 box(c,x,y,685,440,ink,30);
 const spot=s.board.find(q=>q.id===s.id && q.pilot===f.pilot);
 const place=spot ? s.board.findIndex(q=>q.score===spot.score)+1:null;
 tape(c,s.demo?'PRACTICE  '+f.pilot:'FLIGHT  '+callsign(f),x+34,y+49,24,col);
 if(place&&!s.demo)tape(c,'#'+place+' TODAY',x+650,y+49,22,yellow,'right');
 txt(c,digits(r.score),x+30,y+133,96,cream,'left',950);
 c.save(); c.beginPath();c.rect(x+300,y+70,365,122);c.clip();
 kite(c,x+514,y+123,.55,-.29,who,t);
 c.restore();
 line(c,'#43566e',2,x+36,y+198,x+648,y+198);
 const info=debrief(r);
 tape(c,'HITS '+r.hits+'/30     CENTER '+r.bullseyes+'     CHAIN '+r.chain,x+34,y+237,24,cream,'left',621);
 tapeChart(c,r,x+37,y+302,610);
 tape(c,'MEDIAN  '+(info.bias===null?'—':(info.bias>0?'+':'')+info.bias+' ms')+'   /   CROSSES HIT  '+r.errors+'/6',x+34,y+360,18,dim,'left',615);
 txt(c,info.advice,x+34,y+402,25,cream,'left',700,undefined,620);
}
function finish(c,s,t) {
 mast(c,s,s.demo?'UNRANKED FLIGHT':'FINISH    /    TRACK '+digits(s.track+1,2),'NEXT PLAYER IN '+Math.max(0,Math.ceil((s.reset-t)/1000)));
 const reports=s.pilots.map(p=>judge(s.gates,p));
 const diff=reports[0].score-reports[1]?.score,draw=diff===0;
 const titleText=s.demo?'Ready to fly?' : reports.length===1?'Flight complete':draw?'Dead heat!':diff>0?'Kite A takes it!':'Kite B takes it!';
 title(c,titleText,93,172,89,ink,1280);
 if(reports.length===1){
   pod(c,reports[0],90,252,t,0,s);
   c.save(); c.beginPath();c.rect(790,153,810,583);c.clip();
   kite(c,1177,409+Math.sin(t/810)*14,1.58,-.49,0,t);
   c.restore();
   box(c,943,607,456,72,cream,16,ink,3);
   tape(c,'BEST TODAY   '+digits(s.board[0]?.score||0),1171,645,27,ink,'center');
 }else reports.forEach((report,i)=>pod(c,report,90+i*730,252,t,i,s));
 box(c,0,736,1600,164,ink);
}
function leader(c,s,t) {
 const live=s.live;
 mast(c,s,'LOCAL LEADERBOARD    /    '+s.day.toUpperCase());
 title(c,'Harbor records',70,170,80,ink,800);
 box(c,66,246,821,607,ink,28);
 const rows=s.board;
 tape(c,'RANK      FLIGHT            HITS    SCORE',103,292,24,dim,'left',731);
 if(!rows.length){
    kite(c,504,476+Math.cos(t/800)*20,1.01,-.41,0,t);
    txt(c,'Open skies',474,649,48,cream,'center',900);
    txt(c,'Complete a flight to set the first score.',474,710,27,cream,'center',600);
 }
 rows.forEach((r,i)=>{
   let y=348+i*49,champ=r.score===rows[0].score;
   if(champ) box(c,89,y-22,779,44,yellow,8);
   else line(c,'#273d55',2,95,y-24,855,y-24);
   let col=champ?ink:cream;
   tape(c,'#'+(rows.findIndex(q=>q.score===r.score)+1),120,y,27,col);
   tape(c,callsign(r),245,y,26,col);
   tape(c,r.hits+'/30',573,y,25,col);
   tape(c,digits(r.score),823,y,30,col,'right');
 });
 c.save();c.beginPath();c.rect(890,142,710,758);c.clip();
 if(live) {
   box(c,932,260,599,478,cream,25,ink,4);
   tape(c,(live.demo?'DEMO':'IN FLIGHT')+'    /    '+digits(live.seconds,2)+' SEC',981,319,29,ink);
   live.points.forEach((r,i)=>{
     const y=397+144*i;
     kite(c,1025,y+5,.46,-.23,i,t);
     tape(c,(i?'B':'A')+'    ×'+r.chain,1155,y,25,ink);
     txt(c,digits(r.score),1478,y,61,ink,'right',900);
   });
   box(c,981,667,488,14,'#b6d2d9',7);box(c,981,667,488*clamp(live.progress,0,1),14,orange,7);
 }else{
   kite(c,1239,417+Math.cos(t/910)*21,1.62,-.49,0,t);
   box(c,978,615,468,98,cream,16,ink,3);
   tape(c,'TRACK '+digits(s.track+1,2)+'   /   OPEN TO ALL',1212,650,22,ink,'center');
   txt(c,'Take the next flight.',1212,686,31,ink,'center',800);
 }
 c.restore();
}
export function renderer(canvas){
 const c=canvas.getContext('2d',{alpha:false});
 const base=document.createElement('canvas');base.width=1600;base.height=900;
 harbor(base.getContext('2d'));
 return (s,time)=>{
   c.save();c.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
   c.drawImage(base,0,0);breeze(c,s.motion?time:0);
   if(s.screen==='home')home(c,s,s.motion?time:0);
   if(s.screen==='race')trial(c,s,s.elapsed);
   if(s.screen==='finish')finish(c,s,time);
   if(s.screen==='board')leader(c,s,s.motion?time:0);
   c.restore();
 };
}
