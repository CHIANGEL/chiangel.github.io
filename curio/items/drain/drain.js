"use strict";
let linked=false,wet=.55,t=0,shaken=9,water=.26,drips=[],street=[],juice=0,drained=0,shake=0,pipe=0;
const edge='#182958',brass='#ffcf61',steel='#5065a4',sky='#859adc',blue='#289fff';
range('#rain',a=>{wet=a/100;$('output').textContent=a+'%'});
$('#valve').onclick=()=>{linked=!linked;$('.tip').textContent=linked?'顺着蓝色水流看，雨水从车底回到街面。':'管子断开，水又积在伞筒里了。';$('#valve').textContent=linked?'拔掉 11 号管':'接上 11 号管';$('#valve').setAttribute('aria-pressed',String(linked))};
$('#shake').onclick=()=>{shaken=0;$('.tip').textContent=linked?'水顺着弯管排到街上，试试拔掉它。':'水先留在伞筒里，接上管子给它找条出路。'};
function rainView(c,w,h,dt){
 t+=dt;shaken+=dt;pipe+=(Number(linked)-pipe)*(1-Math.exp(-dt*12));shake=lowMotion?0:Math.exp(-shaken*5)*Math.sin(shaken*42)*.17;
 const scale=Math.min(w/606,(h-34)/512);
 c.save();c.translate(w*.5,(h-30)*.5);c.scale(scale,scale);c.translate(-300,-249);c.lineCap='round';c.lineJoin='round';
 const ln=(a,col= edge,r=3)=>path(c,a,col,r),rg=(x,y,W,D,r,fill,edgeColor=edge)=>{box(c,x,y,W,D,r,fill);c.lineWidth=3;c.strokeStyle=edgeColor;c.stroke()};
 const label=(x,y,str,size,col)=>{font(c,size,600);c.fillStyle=col;c.textAlign='center';c.fillText(str,x,y)};
 function drop(x,y,a=1){c.save();c.translate(x,y);c.scale(a,a);c.beginPath();c.moveTo(0,-10);c.bezierCurveTo(0,-10,6,-2,6,2);c.arc(0,2,6,0,Math.PI);c.bezierCurveTo(-6,-2,0,-10,0,-10);c.fillStyle=blue;c.fill();dot(c,2,1,1.65,'#e1fcff');c.restore()}
 // Moving city seen through two windows.
 rg(46,25,508,347,19,'#5065b3');rg(58,37,484,319,13,'#9bace5');
 for(let x of [72,309]){
  rg(x,54,218,200,16,'#e7eaff');c.save();c.beginPath();c.roundRect(x+9,64,200,179,9);c.clip();
  box(c,x+8,64,208,181,0,'#cedcff');
  for(let j=0;j<12;j++){let u=9+((j*69-(lowMotion?0:t*16)+80000)%799)-89,y=94+(j*17)%84;
   box(c,u,y,65,171,1,j%2?'#99abdc':'#adbeee');
   for(let a=0;a<3;a++)for(let k=0;k<4;k++)box(c,u+8+17*a,y+10+21*k,10,13,2,'#edf3ff')
  }
  box(c,x,204,220,45,3,'#7b92ce');
  for(let i=0;i<34;i++){let u=x+((i*23+(lowMotion?0:-t*31)+999999)%247),v=56+(i*59+(lowMotion?0:t*155))%192;ln([[u,v],[u-7,v+17]],'#f0f7edc9',2)}
  c.restore();rg(x-1,241,220,14,5,'#d4dfff');ln([[x+8,121],[x+211,121]],steel,7);
 }
 for(let x=91;x<=510;x+=35)ln([[x,269],[x,349]],'#748bd2',2);
 // Riveted floor, seat and grab rail.
 rg(33,358,535,22,7,'#e6e9fa');rg(50,379,499,29,4,'#324779');
 for(let x=65;x<540;x+=35)dot(c,x,393,3,'#c0cbef');
 for(let x of [124,271]){rg(x,293,16,66,4,'#a67348');rg(x-8,347,32,9,3,brass)}
 rg(108,160,203,130,24,'#343984');rg(113,157,190,116,21,'#4659c3');
 for(let i=0;i<5;i++){ln([[137+i*36,173],[137+i*36,253]],'#2e3894',3);dot(c,137+i*36,201,4,'#95aeff')}
 rg(93,263,233,39,13,'#2b388b');rg(94,255,231,37,15,'#6b84eb');ln([[109,265],[306,265]],'#b2c4ff',3);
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
 ln(pts,edge,23);ln(pts,'#9cabd6',16);ln(pts,'#eeffff',8);
 if(ready&&water>.003){c.setLineDash([11,7]);c.lineDashOffset=-t*89;ln(pts,blue,7);c.setLineDash([])}
 const ink=daylight?'#28366a':'#d0dfff';label(320,439,'11',23,ink);ln([[341,432],[366,432],[407,417+slide*.35]],ink,1.7);
 ln([[54,484],[550,484]],'#7e99dd',3);
 for(let x=30;x<560;x+=72)ln([[x,491],[x+36,491]],'#7f93d4',4);
 street=street.filter(p=>{p.v+=660*dt;p.y+=p.v*dt;drop(p.x,p.y,.81);return p.y<482});
 if(street.length){ln([[478,482],[473,476]],blue,3);ln([[505,482],[511,474]],blue,3)}
 // Closed umbrella, translucent receptacle and water surface.
 c.save();c.translate(421,312);c.rotate(shake);c.translate(-421,-312);
 c.beginPath();c.moveTo(421,310);c.lineTo(421,60);c.bezierCurveTo(421,24,466,24,466,59);c.bezierCurveTo(466,75,451,76,448,72);c.strokeStyle=edge;c.lineWidth=15;c.stroke();c.strokeStyle='#ffcd63';c.lineWidth=8;c.stroke();
 path(c,[[421,278],[374,110],[400,131],[418,86],[432,126],[468,105]],'#c0801c');
 path(c,[[420,273],[401,105],[419,119],[432,95],[451,113]],'#ffd261');ln([[421,272],[410,132]],'#fff4bf',2);
 rg(383,147,75,15,4,'#f1ac19');
 c.restore();
 rg(366,194,111,151,13,'#e1f1efad');c.save();c.beginPath();c.roundRect(373,195,97,143,8);c.clip();
 box(c,371,surface,105,151,0,'#359fffbc');ln([[370,surface],[476,surface]],'#106fe7',3);
 drips.forEach(p=>drop(p.x,p.y,.83));for(let j=0;j<5;j++)ln([[380,218+24*j],[389,218+24*j]],'#466975',2);
 c.restore();rg(358,183,127,14,6,brass);
 if(water>.985){let p=200+(t*172)%148;drop(355,p);ln([[325,356],[402,356]],blue,4)}
 $('#level').style.width=water*100+'%';$('#flow').textContent=water>.985?'溢出来了！':ready?(water>.035?'排向街面':'伞筒见底'):wet>0?'正在积水':'已断开';
 c.restore()
}
paint($('#street'),rainView)
