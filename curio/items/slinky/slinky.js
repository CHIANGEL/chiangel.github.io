"use strict";
// Cross & Wheatland, finite collapse model, spring B (eqs. 23–25, 33–34).
// Coordinate u is the fraction of spring mass measured from the top.
const g=9.81, L=1.14, solid=.066, extra=L-solid, spread=.45, turns=39;
const joinTime=Math.sqrt(2*extra/(3*g)), end=350;
function front(t){
 if(t<=0)return 0;
 if(t>=joinTime)return 1;
 const target=g*t*t/(2*extra);
 let a=0,b=1;
 for(let i=0;i<32;i++){
  const q=(a+b)/2;
  const f=q<=spread?q*q*q*(spread+1-q)/(3*spread)
   :q*q*(1-2*q/3)-spread*(1-q)*(q-spread/3);
  if(f<target)a=q;else b=q;
 }
 return (a+b)/2;
}
function model(ms){
 const t=ms/1000,q=front(t),ball=g*t*t/2,drop=Math.max(0,ball-extra/3);
 function pos(u){
  if(u>=q)return solid*u+extra*u*(2-u)+drop;
  const z=Math.min(spread,q-u);
  return solid*u+extra*(q*(2-q)-(1-q)*z*(2-z/spread))+drop;
 }
 return {pos,ball,drop};
}
const scene=$('#scene'),clock=$('#clock'),slider=$('#time'),play=$('#play'),tip=$('#tip');
const intro=tip.textContent;
let ms=0,running=false,dirty=true,light=null;
function setTime(value,go=false){
 ms=clamp(Math.round(value),0,end);
 running=go&&ms<end;
 slider.value=ms;
 slider.style.setProperty('--val',100*ms/end+'%');
 clock.value=ms+' ms';
 play.textContent=running?'暂停':ms===end?'再放一次':ms?'继续':'同时松手';
 const msg=!ms?intro:ms<joinTime*1000?
  '上面的圈正收拢。拉力的变化还没传到底圈，它仍停在原处。':
  '变化传到底了！拖回 0.25 秒，看看蓝球已经落了多远。';
 if(tip.textContent!==msg)tip.textContent=msg;
 dirty=true;
}
function toggle(){setTime(ms===end?0:ms,!running)}
play.onclick=toggle;
$('#freeze').onclick=()=>setTime(250);
$('#reset').onclick=()=>setTime(0);
slider.oninput=()=>setTime(+slider.value);
scene.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')setTime(ms+(e.key==='ArrowLeft'?-5:5));
 else if(e.key===' '||e.key==='Enter')toggle();
 else return;
 e.preventDefault();
};
let pointer=null;
scene.onpointerdown=e=>{
 if(pointer||e.button!==0)return;
 scene.setPointerCapture(e.pointerId);
 pointer={id:e.pointerId,x:e.clientX,t:ms,moved:false};
};
scene.onpointermove=e=>{
 if(!pointer||pointer.id!==e.pointerId)return;
 const dx=e.clientX-pointer.x;
 if(Math.abs(dx)>4||pointer.moved){
  pointer.moved=true;setTime(pointer.t+dx*end/(scene.clientWidth*.75));
 }
};
scene.onpointerup=e=>{
 if(pointer&&pointer.id===e.pointerId){if(!pointer.moved)toggle();pointer=null}
};
scene.onlostpointercapture=()=>{pointer=null};
document.addEventListener('visibilitychange',()=>{if(document.hidden)setTime(ms)});
function draw(c,w,h,time,day){
 const {pos,ball,drop}=model(time);
 const tiny=h<245,sz=clamp(Math.min(w/26,h/28),tiny?10:12,17);
 const scale=(h-6.25*sz)/(L+.61),top=2.65*sz,base=top+L*scale;
 const x=.355*w,bx=.687*w,r=Math.min(.153*w,scale*.32),ry=r*.136;
 const gold=day?'#9e5600':'#ffda77',blue=day?'#1948b6':'#91ceff',muted=day?'#4e6184':'#a9bddb';
 const rule=day?'#7385af80':'#a4bff580',ink=day?'#162b57':'#eef6ff';
 const textAt=(s,x,y,color,size=sz,weight=600)=>{
  font(c,size,weight);c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
 };
 c.save();c.lineCap='round';c.lineJoin='round';
 // Ruler, two vertical tracks and a fixed baseline through the fiducials.
 for(const xx of [x,bx]){
  c.setLineDash([2,6]);path(c,[[xx,top],[xx,h-sz]],rule,1);
 }
 c.setLineDash([6,6]);path(c,[[.07*w,base],[.91*w,base]],rule,1.5);c.setLineDash([]);
 for(let i=-11;i<=6;i++){
  const y=base+i*.1*scale;
  path(c,[[.91*w,y],[.91*w+(i%3?4:9),y]],i===0?ink:rule,1.2);
 }
 const fixed=top+pos(1)*scale,fy=base+ball*scale;
 // Slightly oblique projection of a helix. Draw each rear half beneath the front.
 if(time>0){
  c.save();c.globalAlpha=.4;c.strokeStyle=rule;c.setLineDash([3,5]);
  c.beginPath();c.ellipse(x,top,r,ry,0,0,tau);c.stroke();
  for(const side of [-1,1])path(c,[[x+side*r,top],[x+side*r,Math.min(base,top+pos(0)*scale)]],rule,1);
  c.restore();
 }
 const wire=clamp(scale*.017,1.4,7), palette=day?[264,233,206,187,160,118,51,28]:[278,241,207,187,164,128,59,32];
 function ribbon(i,back){
  const u=i/turns,f=u*(palette.length-1),k=Math.floor(f);
  const hue=palette[k]+(palette[k+1]-palette[k])*(f-k);
  const grad=c.createLinearGradient(x-r,0,x+r,0);
  const lum=(day?45:65)-(back?22:0);
  for(const [offset,value] of [[0,-8],[.14,10],[.28,25],[.48,2],[.82,-6],[.96,10],[1,-3]]){
   grad.addColorStop(offset,'hsl('+hue+',89%,'+clamp(lum+value,17,94)+'%)')
  }
  const pts=[];
  for(let j=0;j<=20;j++){
   const v=(back?0:.5)+j/40,angle=v*tau;
   pts.push([x+r*Math.cos(angle),top+scale*pos((i+v)/turns)-ry*Math.sin(angle)]);
  }
  if(scale*(pos((i+1)/turns)-pos(u))>wire*.8)path(c,pts,day?'#0f235e55':'#09122b',wire+1.3);
  path(c,pts,grad,wire);
 }
 for(let i=0;i<turns;i++)ribbon(i,true);
 for(let i=0;i<turns;i++)ribbon(i,false);
 // Flat marker tracks the axial position of the lowest turn.
 c.beginPath();c.ellipse(x,fixed,r,ry,0,0,tau);
 c.strokeStyle=gold;c.lineWidth=wire*1.25;c.stroke();
 dot(c,x,fixed,sz*.32,gold);
 const br=Math.min(r*.51,sz*1.85);
 if(ball>0){
  c.beginPath();c.arc(bx,base,br,0,tau);c.lineWidth=1;c.strokeStyle=rule;c.stroke();
  for(let a=1;a<=6;a++)dot(c,bx,base+ball*scale*a/7,sz*.16,blue);
 }
 const gl=c.createRadialGradient(bx-br*.36,fy-br*.46,0,bx,fy,br);
 for(const [s,col] of [[0,'#fff'],[.17,'#aceaff'],[.47,'#419aff'],[.8,'#2449cf'],[1,'#112376']])gl.addColorStop(s,col);
 dot(c,bx,fy,br,gl);c.strokeStyle='#83cafa';c.lineWidth=1;c.stroke();
 dot(c,bx,fy,sz*.16,'#fff');
 textAt('弹簧底圈',x,sz*.85,gold);textAt('自由落体',bx,sz*.85,blue);
 const digits=d=>(d*100).toFixed(1)+' cm';
 textAt(digits(drop),x,h-sz*.8,gold,sz*1.12,700);
 textAt(digits(ball),bx,h-sz*.8,blue,sz*1.12,700);
 if(w>310){
  textAt('起点',.11*w,base-sz,muted,sz*.9);
  textAt('下落',.11*w,h-sz*.8,muted,sz*.9);
 }
 c.restore();
}
const ctx=scene.getContext('2d');
let width=0,height=0,prev,elapsed=0;
function size(){
 width=scene.clientWidth;height=scene.clientHeight;
 const ratio=Math.min(2,devicePixelRatio||1);
 scene.width=Math.round(width*ratio);scene.height=Math.round(height*ratio);
 ctx.setTransform(ratio,0,0,ratio,0,0);dirty=true;
}
function tick(now){
 if(running){
  elapsed+=Math.min(80,now-(prev??now))/12;
  const step=Math.floor(elapsed);elapsed-=step;
  if(step)setTime(ms+step,true);
 }
 prev=now;
 if((dirty||light!==daylight)&&width&&height){
  ctx.clearRect(0,0,width,height);draw(ctx,width,height,ms,daylight);
  dirty=false;light=daylight;
 }
 requestAnimationFrame(tick);
}
size();new ResizeObserver(size).observe(scene);
setTime(0);requestAnimationFrame(tick);
