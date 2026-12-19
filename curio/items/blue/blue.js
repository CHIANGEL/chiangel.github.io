"use strict";
let group=0,tw=lowMotion?1:0,clock=0,previous=0;
function choose(n){
 if(group===n){tw=lowMotion?1:0;return}
 previous=group;group=n;tw=lowMotion?1:0;
 ['#gold','#blue'].forEach((s,i)=>{$(s).classList.toggle('chosen',i===n);$(s).setAttribute('aria-pressed',String(i===n))});
 $('#compare').innerHTML=n?'蓝门从 <b>3</b> 票增到 <b>10</b> 票，多了 <b>7</b> 票。':'蓝门得了 <b>3</b> 票。换乙组，看蓝门多了几票。'
}
$('#gold').onclick=()=>choose(0);$('#blue').onclick=()=>choose(1);$('#flight').onclick=()=>choose(1-group);
function bee(c,x,y,angle,f,scale=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(scale,scale);
 const oval=(x,y,a,b,fill,theta=0,edge=false)=>{c.beginPath();c.ellipse(x,y,a,b,theta,0,tau);c.fillStyle=fill;c.fill();if(edge){c.strokeStyle='#52391e';c.lineWidth=1.25;c.stroke()}};
 for(let side of [-1,1]){
  for(let i=-1;i<=1;i++)path(c,[[side*6,i*5],[side*11,i*7+3],[side*12,i*8+5]],'#4d371a',1.5);
  path(c,[[side*3,-9],[side*7,-16],[side*8,-16]],'#301c14',1.7);dot(c,side*8,-16,1.6,'#342416')
 }
 oval(0,1,9.4,13,'#342a23');
 oval(0,6,8.6,6,'#ffb524');oval(0,1,9,6,'#302624');oval(0,-4,9.4,6.5,'#ffd549');oval(0,-9,6.7,5.3,'#3c2f26');
 oval(-3,-10,1.2,1.8,'#fff8db');oval(3,-10,1.2,1.8,'#fff8db');
 for(let z of [-1,1]){let w=1+.12*Math.sin(f);oval(10*z*w,1,6.4,10.1,'#f4fcffda',-z*(.83+.14*Math.sin(f)),true);path(c,[[z*4,-4],[z*11,2]],'#9cacb891',1)}
 c.restore()
}
function hive(c,x,n,blue){
 c.save();c.translate(x,0);
 const rim=blue?'#233787':'#9b6126',mid=blue?'#3b66d7':'#f6bc35',light=blue?'#bcd6ff':'#ffe89b';
 const portal=(y,w,h,fill)=>{c.beginPath();c.moveTo(-w/2,y+h);c.arc(0,y+w/2,w/2,Math.PI,tau);c.lineTo(w/2,y+h);c.closePath();c.fillStyle=fill;c.fill()};
 box(c,-111,190,234,14,7,'#3023191c');
 portal(24,201,168,rim);portal(18,201,167,mid);portal(28,178,154,light);portal(33,167,149,mid);
 portal(64,113,122,rim);portal(74,98,111,blue?'#142755':'#563419');
 for(let k=0;k<9;k++){let t=Math.PI+Math.PI*(k+1)/10;dot(c,Math.cos(t)*73,119+Math.sin(t)*73,3.25,light)}
 box(c,-112,178,224,12,5,rim);box(c,-115,174,224,10,4,light);
 c.textAlign='center';font(c,52,800);c.fillStyle='#fff9e7';c.fillText(String(n),0,146);
 font(c,15,700);c.fillStyle='#fff';c.fillText(blue?'蓝门':'黄门',0,166);
 if(blue===Boolean(group)){
   box(c,-65,-5,130,34,17,daylight?'#283873':'#e4ebff');
   font(c,17,600);c.fillStyle=daylight?'#fff':'#1b2b61';c.fillText('原来有球',0,18)
 }
 c.restore()
}
function pos(i,state){
 const blue=state?10:3;let b=i<blue,total=b?blue:21-blue,j=b?i:i-blue;
 let row=Math.floor(j/5),cols=Math.min(5,total-row*5);
 return [(b?-155:155)+(j%5-(cols-1)*.5)*48,238+row*50+(j%2)*4]
}
paint($('#flight'),(c,w,h,dt)=>{
 tw=Math.min(1,tw+dt*1.1);if(!lowMotion)clock+=dt;
 const s=Math.min(w/606,(h-35)/468);
 c.save();c.translate(w/2,(h-34)/2-214*s);c.scale(s,s);
 c.strokeStyle='#8cabff38';c.lineWidth=1.3;
 for(let i=0;i<2;i++){c.beginPath();c.arc(i?155:-155,260,142,0,tau);c.stroke()}
 c.setLineDash([4,5]);path(c,[[0,65],[0,430]],'#a1b6e76e',1.7);c.setLineDash([]);
 const now=group?10:3;hive(c,-155,now,true);hive(c,155,21-now,false);
 for(let i=0;i<21;i++){
  let [tx,ty]=pos(i,group),[sx,sy]=previous===group?[Math.sin(i)*110,495+i%4*17]:pos(i,previous);
  let q=clamp(tw*1.37-(i%7)*.057,0,1),f=q*q*(3-2*q),r=Math.sin(q*Math.PI),x=sx+(tx-sx)*f+Math.sin(clock*2+i)*2,y=sy+(ty-sy)*f-r*(36+12*(i%5))+Math.cos(clock*2.8+i)*3;
  c.save();c.translate(x,y+14);c.scale(1,.35);dot(c,1,0,14,'#5d43231b');c.restore();
  bee(c,x,y,.2*Math.sin(i+clock*2.3)+r*Math.sign(tx-sx),clock*(r?44:17)+i,1.12+r*.16)
 }
 c.restore()
})
