"use strict";
let linked=false,wet=.55,t=0,shaken=9,water=.26,drips=[],street=[],juice=0,drained=0,shake=0,pipe=0;
const edge='#213e4a',brass='#e9b760',steel='#426476',sky='#9ebfcb',blue='#279aca';
range('#rain',a=>{wet=a/100;$('output').textContent=a+'%'});
$('#valve').onclick=()=>{linked=!linked;$('#valve').textContent=linked?'拔掉 11 号管':'接上 11 号管';$('#valve').setAttribute('aria-pressed',String(linked))};
$('#shake').onclick=()=>{shaken=0};
function rainView(c,w,h,dt){
 t+=dt;shaken+=dt;pipe+=(Number(linked)-pipe)*(1-Math.exp(-dt*12));shake=lowMotion?0:Math.exp(-shaken*5)*Math.sin(shaken*42)*.17;
 const scale=Math.min(w/606,(h-34)/512);
 c.save();c.translate(w*.5,(h-30)*.5);c.scale(scale,scale);c.translate(-300,-249);c.lineCap='round';c.lineJoin='round';
 const ln=(a,col= edge,r=3)=>path(c,a,col,r),rg=(x,y,W,D,r,fill,edgeColor=edge)=>{box(c,x,y,W,D,r,fill);c.lineWidth=3;c.strokeStyle=edgeColor;c.stroke()};
 const label=(x,y,str,size,col)=>{font(c,size,600);c.fillStyle=col;c.textAlign='center';c.fillText(str,x,y)};
 function drop(x,y,a=1){c.save();c.translate(x,y);c.scale(a,a);c.beginPath();c.moveTo(0,-10);c.bezierCurveTo(0,-10,6,-2,6,2);c.arc(0,2,6,0,Math.PI);c.bezierCurveTo(-6,-2,0,-10,0,-10);c.fillStyle=blue;c.fill();dot(c,2,1,1.65,'#e1fcff');c.restore()}
 // Moving city seen through two windows.
 rg(46,25,508,347,19,'#729c94');rg(58,37,484,319,13,'#a8c7bb');
 for(let x of [72,309]){
  rg(x,54,218,200,16,'#ffedc6');c.save();c.beginPath();c.roundRect(x+9,64,200,179,9);c.clip();
  box(c,x+8,64,208,181,0,'#ccdee0');
  for(let j=0;j<12;j++){let u=9+((j*69-(lowMotion?0:t*16)+80000)%799)-89,y=94+(j*17)%84;
   box(c,u,y,65,171,1,j%2?'#acc6ce':'#b2cbd6');
   for(let a=0;a<3;a++)for(let k=0;k<4;k++)box(c,u+8+17*a,y+10+21*k,10,13,2,'#e0e8dc')
  }
  box(c,x,204,220,45,3,'#87afb5');
  for(let i=0;i<34;i++){let u=x+((i*23+(lowMotion?0:-t*31)+999999)%247),v=56+(i*59+(lowMotion?0:t*155))%192;ln([[u,v],[u-7,v+17]],'#f0f7edc9',2)}
  c.restore();rg(x-1,241,220,14,5,'#fbdda3');ln([[x+8,121],[x+211,121]],steel,7);
 }
 for(let x=91;x<=510;x+=35)ln([[x,269],[x,349]],'#6b978b',2);
 // Riveted floor, seat and grab rail.
 rg(33,358,535,22,7,'#f8ca82');rg(50,379,499,29,4,'#385465');
 for(let x=65;x<540;x+=35)dot(c,x,393,3,'#9bafb0');
 for(let x of [124,271]){rg(x,293,16,66,4,'#a67348');rg(x-8,347,32,9,3,brass)}
 rg(108,160,203,130,24,'#b94929');rg(113,157,190,116,21,'#e07146');
 for(let i=0;i<5;i++){ln([[137+i*36,173],[137+i*36,253]],'#b75332',3);dot(c,137+i*36,201,4,'#f5b67d')}
 rg(93,263,233,39,13,'#a74730');rg(94,255,231,37,15,'#f1925e');ln([[109,265],[306,265]],'#ffd7af',3);
 ln([[82,355],[82,209],[104,209],[104,244]],edge,14);ln([[82,355],[82,209],[104,209],[104,244]],brass,8);
 // Residual wetness controls incoming droplets. An extra shake releases a short pulse.
 juice+=dt*(wet*4.8+Math.exp(-shaken*7)*32);
 while(juice>=1){juice--;drips.push({x:421+(Math.random()-.5)*77,y:188,v:50+Math.random()*48})}
 const ready=linked&&pipe>.94;
 if(ready){let lost=Math.min(water,.68*dt*Math.sqrt(Math.min(1,water*8)));water-=lost;drained+=lost}
 while(drained>.021){drained-=.021;street.push({x:493,y:439,v:41})}
 let surface=336-128*water;
 drips=drips.filter(p=>{p.v+=590*dt;p.y+=p.v*dt;if(p.y>=surface){water=Math.min(1,water+.021);return false}return true});
 // Outlet and open coupling.
 const hole=338,slide=(1-pipe)*46,pts=[[422,hole+slide],[422,417+slide*.35],[493,417+slide*.35],[493,437+slide*.35]];
 ln(pts,edge,23);ln(pts,'#8eaeb9',16);ln(pts,'#eeffff',8);
 if(ready&&water>.003){c.setLineDash([11,7]);c.lineDashOffset=-t*89;ln(pts,blue,7);c.setLineDash([])}
 label(320,439,'11',23,edge);ln([[341,432],[366,432],[407,417]],edge,1.7);
 ln([[54,484],[550,484]],'#60879b',3);
 for(let x=30;x<560;x+=72)ln([[x,491],[x+36,491]],'#95b4c8',4);
 street=street.filter(p=>{p.v+=660*dt;p.y+=p.v*dt;drop(p.x,p.y,.81);return p.y<482});
 if(street.length){ln([[478,482],[473,476]],blue,3);ln([[505,482],[511,474]],blue,3)}
 // Closed umbrella, translucent receptacle and water surface.
 c.save();c.translate(421,312);c.rotate(shake);c.translate(-421,-312);
 c.beginPath();c.moveTo(421,310);c.lineTo(421,60);c.bezierCurveTo(421,24,466,24,466,59);c.bezierCurveTo(466,75,451,76,448,72);c.strokeStyle=edge;c.lineWidth=15;c.stroke();c.strokeStyle='#da8e47';c.lineWidth=8;c.stroke();
 path(c,[[421,278],[374,110],[400,131],[418,86],[432,126],[468,105]],'#1a5a6e');
 path(c,[[420,273],[401,105],[419,119],[432,95],[451,113]],'#488da3');ln([[421,272],[410,132]],'#a6d0d7',2);
 rg(383,147,75,15,4,'#2b7086');
 c.restore();
 rg(366,194,111,151,13,'#e1f1efad');c.save();c.beginPath();c.roundRect(373,195,97,143,8);c.clip();
 box(c,371,surface,105,151,0,'#5db7d79e');ln([[370,surface],[476,surface]],'#2797c2',3);
 drips.forEach(p=>drop(p.x,p.y,.83));for(let j=0;j<5;j++)ln([[380,218+24*j],[389,218+24*j]],'#466975',2);
 c.restore();rg(358,183,127,14,6,brass);
 if(water>.985){let p=200+(t*172)%148;drop(355,p);ln([[325,356],[402,356]],blue,4)}
 $('#level').style.width=water*100+'%';$('#flow').textContent=water>.985?'溢出来了！':ready?(water>.035?'排向街面':'伞筒见底'):wet>0?'正在积水':'已断开';
 c.restore()
}
paint($('#street'),rainView)
