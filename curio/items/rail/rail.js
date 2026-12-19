"use strict";
// The model uses a right-handed orthographic camera. Y up, Z towards the viewer.
let spin=.575,pitch=.425,drag=null,open=1,target=1,paused=lowMotion;
let rate=.55,impulse=-8,X=0,V=0,T=0,base=0,traceSamples=[],tick=0,dtLeft=0;
const model=$('#model'),S=Math.sin,C=Math.cos;
const repaintPause=()=>{let b=$('#still');b.title=paused?'继续':'暂停';b.setAttribute('aria-label',b.title);b.querySelector('path').setAttribute('d',paused?'M8 5l10 7-10 7z':'M8 5v14m8-14v14')};
function bump(){paused=false;repaintPause();impulse=T;$('.tip').textContent='黄线跟着车厢跳，蓝线记录纸面的晃动。'}
$('#layer').onclick=()=>{target=1-target;$('#layer').setAttribute('aria-pressed',String(!!target));$('#layer span').textContent=target?'合起来':'拆开看'};
$('#bump').onclick=bump;
$('#still').onclick=()=>{paused=!paused;repaintPause()};repaintPause();
range('#jitter',v=>{if(rate!==v/100){paused=false;repaintPause()}rate=v/100;$('output').textContent=v+'%'});
const reset=()=>{spin=.575;pitch=.425;drag=null};
$('#home').onclick=reset;
model.onpointerdown=e=>{drag=[e.clientX,e.clientY,spin,pitch];model.setPointerCapture(e.pointerId)};
model.onpointermove=e=>{if(!drag)return;spin=drag[2]+(e.clientX-drag[0])*.011;pitch=clamp(drag[3]+(e.clientY-drag[1])*.008,.15,1.45)};
model.onlostpointercapture=model.onpointercancel=model.onpointerup=()=>{drag=null};
model.onkeydown=e=>{if(e.key.startsWith('Arrow')){e.preventDefault();spin+=(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)*.15;pitch=clamp(pitch+(e.key==='ArrowDown'?.1:e.key==='ArrowUp'?-.1:0),.15,1.45)}if(e.key==='Home')reset();if(e.key===' '){e.preventDefault();bump()}};
// Integrate the horizontal component of a base-excited mass, spring and dashpot.
// Parameters are illustrative. Soft end stops approximate the edges of each cup.
function advance(){
 const dt=1/240;T+=dt;
 const wobble=rate*(6.6*S(T*19.6)+3.4*S(T*32+1.2)+1.4*S(T*57)+2.2*S(T*5.3));
 const shock=(T-impulse), y=wobble+17*S(shock*22)*Math.exp(-shock*3.45);
 const dy=(y-base)/dt,slip=y-X,stop=Math.sign(slip)*Math.max(0,Math.abs(slip)-19);
 let force=52*slip+5.25*(dy-V)+210*stop;V+=force*dt;X+=V*dt;base=y;
 if(++tick%3===0){traceSamples.push([base,X]);if(traceSamples.length>235)traceSamples.shift()}
}
for(let j=0;j<710;j++)advance();
paint($('#trace'),(c,w,h)=>{
 c.lineCap='round';c.lineJoin='round';const m=h/2;
 c.setLineDash([3,5]);path(c,[[0,m],[w,m]],daylight?'#8f9fc0':'#455573',1);c.setLineDash([]);
 [0,1].forEach(i=>path(c,traceSamples.map((q,n)=>[n*w/234,m-clamp(q[i]/23,-1,1)*m*.94]),i?(daylight?'#2e57e2':'#79bfff'):(daylight?'#ab6300':'#ffcf62'),i?2.5:1.7));
});
function gradient(c,x,y,X,Y,stops){let g=c.createLinearGradient(x,y,X,Y);stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));return g}
function ellipse(c,x,y,rx,ry,col){c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.fillStyle=col;c.fill()}
function disk(c,x,z,r,colors,depth=2){
 const grad=gradient(c,x-r,z-r,x+r,z+r,colors);
 dot(c,x,z+depth,r,'#0e113386');dot(c,x,z,r,grad)
}
function view(c,w,h,d){
 const mobile=w<490;const delta=target-open;
 open=Math.abs(delta)<.001||lowMotion?target:open+delta*(1-Math.exp(-d*7.8));
 if(!paused){dtLeft+=d;while(dtLeft>=1/240){advance();dtLeft-=1/240}}
 const a=spin,b=pitch,u=C(a),v=S(a),sn=S(b),cs=C(b),top=66+open*192;
 const zoom=Math.min(w/(mobile?552:598),(h-(mobile?38:55))/(Math.abs(v)*436*sn+Math.abs(u)*280*sn+cs*(290)+40),2.6);
 const fac=Math.max(.08,zoom);
 const y0=top*.5-10,scale=fac*(1+.055*(1-open));
 const P=(x,y,z)=>[x*u-z*v,(x*v+z*u)*sn-y*cs];
 const plane=(x,y,z,draw)=>{let [m,n]=P(x,y,z);c.save();c.transform(u,v*sn,-v,u*sn,m,n);draw();c.restore()};
 const mark=(x,y,z)=>P(x,y,z);
 c.save();c.translate(w*.5,h*.5-14+y0*cs*scale);c.scale(scale,scale);
 c.lineJoin='round';c.lineCap='round';
 const B=base,A=X;
 // Rounded slabs have vertical walls, bright chamfers and a distinct top material.
 function slab(x,y,W,D,r,depth,sides,face,bevel){
  for(let n=depth;n>0;n-=1.15){
   plane(x,y-n,0,()=>{const fill=n>depth-1?'#131937':n<2?bevel:gradient(c,-W/2,D*.3,W*.45,-D*.42,sides);
   box(c,-W/2,-D/2,W,D,r,fill)})
  }
  plane(x,y,0,()=>{box(c,-W/2,-D/2,W,D,r,bevel);box(c,-W/2+2,-D/2+2,W-4,D-4,r-2,gradient(c,-W*.3,-D/2,W*.35,D*.6,face))})
 }
 const mounts=[[-155,-91],[155,-91],[-155,91],[155,91]].sort((i,j)=>(i[0]-j[0])*v+(i[1]-j[1])*u);
 plane(B,-32,0,()=>{for(let r=0;r<14;r++)box(c,-200-r*2.1,-116-r*2.7,418+r*4.2,248+r*5,30+r*2,daylight?'rgba(27,54,128,.018)':'rgba(0,0,20,.049)')});
 slab(B,0,422,269,24,22,['#3d5788','#111737','#4c5786','#273863'],['#95aada','#6579a3','#6d77b2'],'#d5e3ff');
 plane(B,.2,0,()=>{
  box(c,-198,-122,396,244,19,'#374981');box(c,-196,-120,392,240,17,gradient(c,-110,120,30,-87,['#a0b4df','#dae5ff','#7c8fc2']));
  c.strokeStyle='#263d8033';c.lineWidth=.75;
  for(let k=-14;k<=14;k++)for(let j=-8;j<=8;j++)dot(c,k*12,j*12,.95,'#394e9746');
  for(let i=-1;i<=1;i+=2)for(let j=-1;j<=1;j+=2){
   let x=i*201,z=j*108;disk(c,x,z,4.5,['#f5f6e1','#9ca8a4','#c9d3c0']);path(c,[[x-2,z-1],[x+2,z+1]],'#576b60',1.1)
  }
  for(let [x,z] of mounts){
   disk(c,x,z,32,['#4f628d','#f5f7ff','#8392b2','#435480']);
   disk(c,x,z,28,['#e5ebfc','#90a8ce','#f9fcff','#6078a2'],0);
   dot(c,x,z,24,gradient(c,x-18,z-25,x+8,z+23,['#152150','#45558c','#c2d0f8']));
   dot(c,x,z,18,'#0d193b57')
  }
  disk(c,0,0,26,['#e5eaff','#617199','#dde3fa']);disk(c,0,0,20,['#23305c','#0c1944','#385490']);
  for(let j=0;j<4;j++)disk(c,14*C(j*tau/4),14*S(j*tau/4),2,['#e9e7ce','#8a8178'])
 });
 // Dashed construction axes connect separated parts.
 if(open>.04){
  c.setLineDash([5,5]);for(let [x,z] of mounts)path(c,[P(x+B,4,z),P(x+A,top-14,z)],(daylight?'rgba(63,93,171,':'rgba(181,203,255,')+(open*.62)+')',1.3);c.setLineDash([])
 }
 function coil(x,z){
  let start=[B+Math.sign(x)*11,8,Math.sign(z)*8],end=[A+x*.65,top-20,z*.59];
  let dx=end[0]-start[0],dy=end[1]-start[1],dz=end[2]-start[2],l=Math.hypot(dx,dy,dz),q=Math.hypot(dx,dz);
  let e=[-dz/q,0,dx/q],f=[dx*dy/(q*l),-q/l,dz*dy/(q*l)],pts=[];
  for(let k=0;k<=190;k++){let t=k/190,ph=t*15*tau,r=5.7*clamp(Math.min(t,1-t)*15,0,1),ax=t*.88+.06;
   pts.push(P(...start.map((a,i)=>a+(end[i]-a)*ax+r*(e[i]*C(ph)+f[i]*S(ph)))))}
  pts.unshift(P(...start));pts.push(P(...end));
  path(c,pts,'#222a4d',3.6);path(c,pts,'#9aaedc',2.25);path(c,pts.map(([x,y])=>[x-.45,y-.58]),'#f3f7ff',.95);
  for(let p of [start,end]){let [i,j]=P(...p);dot(c,i,j,4.5,'#334589');dot(c,i-1,j-1,3,'#deebff')}
 }
 for(let p of mounts)coil(...p);
 function roller(x,z){
  let [i,j]=P(x+(B+A)/2,22+open*73,z),r=23;
  let g=c.createRadialGradient(i-10,j-12,1,i,j,r);
  ['#ffffef','#fff0a8','#ffcf4e','#d39022','#895017','#eec965'].forEach((s,k)=>g.addColorStop([0,.18,.46,.67,.91,1][k],s));
  dot(c,i,j,r,g);ellipse(c,i-7,j-12,6,2.5,'#fff6ea9c');
  c.save();c.translate(i,j);c.rotate(a+(B-A)*.021);c.beginPath();c.ellipse(0,0,r-1.1,5,0,0,Math.PI);c.strokeStyle='#7932195c';c.lineWidth=1.2;c.stroke();c.restore()
 }
 for(let p of mounts)roller(...p);
 // Moving writing surface and paper.
 slab(A,top,426,273,22,21,['#475ad3','#243799','#132369','#414ebc'],['#8198ff','#4e5fda','#3641b0'],'#b4c5ff');
 plane(A,top+.1,0,()=>{
  c.beginPath();c.roundRect(-204,-127,408,254,16);c.strokeStyle='#deebff88';c.lineWidth=1;c.stroke();
  for(let i=-14;i<=14;i++){let x=i*12;path(c,[[x,117],[x,i%5?113:109]],'#d9eaffda',1.3)}
  // A cream memo pad with a folded corner and an original ink flourish.
  c.save();c.translate(-26,-1);c.rotate(-.046);
  box(c,-141,-96,292,201,5,'#15227689');box(c,-143,-99,291,200,4,'#c5ccec');box(c,-144,-101,291,200,4,'#f2f6ff');
  path(c,[[-145,-103],[145,-103],[145,79],[124,96],[-145,96]],gradient(c,-80,-89,112,100,['#ffffff','#f6fbff','#e4eaff']));
  path(c,[[124,96],[125,77],[145,79]],'#b8c7f3');path(c,[[124,96],[125,77],[142,79]],'#fffef5');
  for(let i=0;i<7;i++)path(c,[[-131,-52+i*21],[128,-52+i*21]],'#6b99ff7d',.9);
  path(c,[[-112,-63],[-112,82]],'#d7927585',1);
  c.textAlign='left';font(c,10,700);c.fillStyle='#40518c';c.fillText('EXPRESS    /    01',-127,-73);
  path(c,[[81,-75],[127,-75]],'#677cab',1);
  c.beginPath();c.moveTo(-94,26);c.bezierCurveTo(-12,-55,-99,-37,-70,20);
  c.bezierCurveTo(-40,71,-47,-70,-37,-18);c.bezierCurveTo(-24,41,-55,41,-18,6);
  c.bezierCurveTo(-16,42,7,-16,2,9);c.bezierCurveTo(-7,54,44,-42,29,1);
  c.bezierCurveTo(19,32,62,1,74,-7);c.moveTo(-81,46);c.quadraticCurveTo(21,23,99,28);
  c.strokeStyle='#1f3f78';c.lineWidth=2.5;c.stroke();
  c.restore();
  // Steel clip, pair of rivets and turned orange pencil.
  box(c,-64,-130,102,49,8,'#11184577');box(c,-65,-132,101,46,8,gradient(c,0,-132,0,-86,['#536962','#f1f3e7','#91a9a2','#dfe5d9','#808f90','#e4f1eb']));
  box(c,-55,-119,81,7,2,'#7b9188');
  for(let x of [-53,24])disk(c,x,-99,4.8,['#596d69','#fffffc','#b8c8b6']);
  c.save();c.translate(155,2);c.rotate(.107);
  box(c,-6,-102,18,189,8,'#1f2e957f');
  let pencilG=gradient(c,-9,0,9,0,['#a76814','#ffbc31','#ffec99','#fbb620','#af6114']);
  box(c,-9,-97,18,172,2,pencilG);path(c,[[-9,75],[9,75],[0,102]],'#f4d09b');path(c,[[-9,75],[0,75],[0,102]],'#deb880');path(c,[[-3,93],[3,93],[0,102]],'#21302d');
  box(c,-9,-108,18,15,4,'#243c39');box(c,-9,-98,18,9,1,gradient(c,-9,0,9,0,['#687b72','#d8e8e1','#76897e']));
  c.restore()
 });
 c.restore();
 // Screen-space leader lines follow the rotating geometry.
 if(open>.76&&!drag&&pitch<.87&&w>275){
  function note(pt,txt,s,dy){
   let f=mobile?11:13,ox=w*.5+pt[0]*scale,oy=h*.5-14+(pt[1]+y0*cs)*scale;
   let tX=s>0?w-(mobile?10:23):(mobile?10:23),tY=clamp(oy+dy,mobile?21:33,h-54);
   let tx=tX-s*(txt.length*f+7);
   if((tx-ox)*s<-18||Math.abs(tx-ox)>w*.55)return;
   c.save();c.globalAlpha=clamp((open-.76)*5,0,1);c.lineCap='round';
   path(c,[[ox,oy],[txt==='复位弹簧'?ox+(tx-ox)*.51:tx-s*10,tY],[tx,tY]],daylight?'#6276b9':'#a6bbf7a8',1);
   dot(c,ox,oy,4.2,'white');dot(c,ox,oy,2.7,'#4356d6');
   font(c,f,600);c.fillStyle=daylight?'#233d88':'#d6e2ff';c.textAlign=s>0?'right':'left';c.fillText(txt,tX,tY+4);c.restore()
  }
  let side=u>0?1:-1;
  note(mark(A+185*side,top,-62*side),'活动面板',1,-48);
  note(mark((A+B)/2-155*side,95,91*side),'滚珠',-1,mobile?-41:-70);
  note(mark((A+B)/2+57*side,139,31*side),'复位弹簧',1,mobile?46:85);
 }
}
paint(model,view);
