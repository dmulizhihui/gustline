// Cut-paper sky. Every layer is painted here, including the kites and cliffs.
// Coordinates refer to a 1600 × 900 field. No external images, fonts or assets.
export const ink='#102540',cream='#fffae9',orange='#ef4b29',yellow='#ffd659',mint='#43d9c7',sky='#8fddeb';
export const TAU=Math.PI*2;
export function poly(c,col,p,stroke='',w=2){
  c.beginPath(); c.moveTo(p[0],p[1]);
  for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
  c.closePath();c.fillStyle=col;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
export function line(c,col,w,x1,y1,x2,y2) {
  c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
export function box(c,x,y,w,h,col,r=0,stroke='',weight=2) {
  c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
}
export function dot(c,x,y,r,col,stroke='',weight=2){
  c.beginPath();c.arc(x,y,r,0,TAU);c.fillStyle=col;c.fill();
  if(stroke){c.strokeStyle=stroke;c.lineWidth=weight;c.stroke()}
}
export function txt(c,s,x,y,size,col=ink,align='left',bold=800,face='Arial, Helvetica, sans-serif',span){
  c.save();c.textBaseline='middle';c.font=bold+' '+size+'px '+face;c.fillStyle=col;c.textAlign=align;
  if(span)c.fillText(s,x,y,span);else c.fillText(s,x,y);
  c.restore();
}
function plume(c,x,y,sc,col){
 c.save();c.translate(x,y);c.scale(sc,sc);
 c.fillStyle=col;c.beginPath();
 c.moveTo(-210,0);c.bezierCurveTo(-175,-12,-140,-5,-123,-13);c.bezierCurveTo(-91,-58,-53,-56,-31,-49);
 c.bezierCurveTo(22,-139,112,-92,123,-41);c.bezierCurveTo(163,-50,177,-24,198,-18);
 c.lineTo(320,0);c.closePath();c.fill();c.restore();
}
function headland(c,x,y,sc,col,edge){
 c.save();c.translate(x,y);c.scale(sc,sc);poly(c,col,[-160,134,-62,98,0,0,55,-5,92,37,123,40,180,93,202,104,251,134]);
 poly(c,edge,[0,0,55,-5,17,14,-13,66,-11,31,-80,113,-62,98]);
 poly(c,edge,[92,37,123,40,99,47,91,79,82,76]);c.restore();
}
export function harbor(c) {
 const grad=c.createLinearGradient(0,0,0,820);
 grad.addColorStop(0,'#7dd8ec');grad.addColorStop(.65,'#b4e8ec');grad.addColorStop(1,'#ffedc8');
 box(c,0,0,1600,900,grad);
 dot(c,1230,354,238,'#ffdd70');dot(c,1230,354,211,'#ffe98d');
 for(let k=0;k<9;k++)line(c,'#fff1b2',4,1010+k*8,365+k*16,1440-k*11,365+k*16);
 plume(c,54,186,.72,'#fff9e9aa');plume(c,837,175,.52,'#fff9e9bb');plume(c,1460,326,.53,'#fff9e9df');
 plume(c,1375,515,1.24,'#fff7df');plume(c,880,544,.6,'#fff8e5');
 plume(c,170,525,1.84,'#fff9ea');plume(c,438,473,.83,'#fff9ea');
 for (let i=0;i<16;i++) {
   const x=i*148-340,y=605+Math.sin(4.2*i)*33;
   headland(c,x,y,1.2,'#86bdc5','#c3d9ce');
 }
 box(c,0,700,1600,200,'#2895ac');
 for(let i=1;i<=54;i++){
   const y=700+i%11*17+(i%4)*2, x=76*(i*13%22);
   line(c,i%2?'#67d4d2':'#50baca',i%4+2,x,y,x+50+i%17*5,y);
 }
 for (let i=0;i<9;i++) line(c,'#ffe4a5',5,1190+Math.sin(i*19)*83,704+i*16,1270+Math.cos(i*7)*85,704+i*16);
 headland(c,45,547,1.75,'#225073','#4c98a7');
 headland(c,1556,562,1.51,'#2d6184','#6598a7');
 // Cliff-top beacon, striped in signal colors.
 c.save();c.translate(1486,654);c.scale(.9,.9);
 poly(c,ink,[-36,0,-20,-148,20,-148,36,0]);poly(c,cream,[-32,-3,-17,-141,17,-141,32,-3]);
 poly(c,orange,[-28,-43,-24,-81,24,-81,28,-43]);box(c,-26,-176,52,38,ink);box(c,-16,-171,32,26,yellow);
 poly(c,ink,[-36,-176,0,-195,36,-176]);line(c,ink,5,0,-195,0,-233);
 poly(c,orange,[1,-231,47,-224,1,-214]);box(c,-33,-142,66,6,ink);box(c,-29,-151,58,3,ink);c.restore();
 headland(c,1450,640,1.2,'#153956','#387896');headland(c,1600,597,1.42,'#142a44','#215379');
 headland(c,-46,649,1.45,'#0f2944','#397b91');headland(c,119,742,.98,'#11304d','#367591');
 for(let i=0;i<4600;i++){
   const x=((i*703+Math.sin(i)*644)+1240)%1600,y=(i*6041+Math.cos(i*43)*923+998)%900;
   box(c,x,y,1+(i%3),2,'#173f5c09');
 }
}
export function gull(c,x,y,r) {
  c.save();c.translate(x,y);c.scale(r,r);c.strokeStyle=ink;c.lineWidth=3;
  c.beginPath();c.moveTo(-18,0);c.quadraticCurveTo(-7,-1,0,7);c.quadraticCurveTo(3,-6,18,-9);c.stroke();c.restore();
}
export function breeze(c,time,amplitude=1) {
  c.save();
  for(let j=0;j<22;j++) {
    const x=1690-((time*(.052+(j%4)*.019)+2011*j)%1880),y=89+(j*251)%646 + 15*Math.sin(time*.002+j);
    line(c,'#fffdec9a',1+j%3,x,y,x+(30+(j%5)*23)*amplitude,y);
  }
  gull(c,802+50*Math.sin(time/4400),241+9*Math.sin(time/1600),1.05);
  gull(c,864+28*Math.sin(time/4100),218+11*Math.cos(time/1600),.64);
  gull(c,1461+24*Math.sin(time/4600),126+8*Math.cos(time/1300),.9);
  c.restore();
}
function streamer(c,time,start,offset,col,width,wave){
 c.beginPath();
 for(let i=0;i<=65;i++) {
   const u=i/65,x=start-u*407;
   const y=offset+wave*u*(26*Math.sin(i*.192-time*.0051)+19*Math.sin(i*.071+time*.002))+26*u;
   if(i)c.lineTo(x,y);else c.moveTo(x,y);
 }
 c.strokeStyle=col;c.lineWidth=width;c.stroke();
}
export function kite(c,x,y,scale,tilt,which,time=0) {
 const a=which ? '#25c9c5' : '#ff6137', b=which?'#12768c':'#cd302b',face=which?'#8bf6dd':yellow;
 c.save(); c.translate(x,y);c.scale(scale,scale);c.rotate(tilt);
 c.lineJoin='round';c.lineCap='round';
 streamer(c,time,-110,0,a,10,1); streamer(c,time+221,-105,2,cream,5,1.45);
 streamer(c,time+922,-130,4,ink,4,.82);
 // Paper kestrel. Creases radiate from the trailing keel.
 const outside=[145,0,-55,-97,-42,-61,-139,-82,-107,-25,-150,0,-107,25,-139,82,-42,61,-55,97];
 poly(c,ink,outside,ink,9);
 poly(c,a,[145,0,-55,-97,-15,-13,-129,0,-15,13,-55,97],ink,3);
 poly(c,b,[145,0,-55,97,-21,35,-135,0]);
 poly(c,cream,[145,0,-86,-12,-149,0,-86,12]);
 poly(c,face,[-54,-93,-7,-10,46,-6]);poly(c,a,[-54,93,-7,10,46,6]);
 poly(c,ink,[145,0,62,-40,86,-3,56,13]);poly(c,cream,[145,0,100,2,113,-10]);
 poly(c,a,[-50,-49,-136,-78,-99,-24,-34,-21]);poly(c,b,[-50,49,-136,78,-99,24,-34,21]);
 poly(c,cream,[-104,-67,-93,-64,-68,-25,-81,-25]);poly(c,cream,[-104,67,-93,64,-68,25,-81,25]);
 poly(c,b,[-143,0,-106,-18,-71,0,-106,18]);
 line(c,ink,2,-143,0,145,0);line(c,ink,2,-54,-93,-7,-10);line(c,ink,2,-54,93,-7,10);
 dot(c,47,-19,8,ink);dot(c,49,-21,3,cream);
 c.restore();
}
export function ring(c,x,y,r,cross,lit=false) {
 c.save();c.translate(x,y);c.lineCap='round';
 if (cross) {
   c.rotate(Math.PI/4);box(c,-r*.75,-r*.75,r*1.5,r*1.5,orange,7,ink,5);
   line(c,cream,9,-r*.45,0,r*.45,0);line(c,cream,9,0,-r*.45,0,r*.45);
 } else {
   if(lit)dot(c,0,0,r*1.28,'#ffd77855');
   dot(c,0,0,r,lit?'#ffefa163':'#fffde623',ink,r*.37);dot(c,0,0,r,'transparent',yellow,r*.23);
   for(let j=0;j<4;j++) {
     line(c,ink,r*.33,-r*.11,-r,r*.11,-r); c.rotate(Math.PI/2);
   }
 }
 c.restore();
}
