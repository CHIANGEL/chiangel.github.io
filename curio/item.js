"use strict";
const $=s=>document.querySelector(s),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),tau=2*Math.PI,lowMotion=matchMedia('(prefers-reduced-motion:reduce)').matches;
document.addEventListener('keydown',e=>{if(e.key==='Escape')parent.postMessage('escape','*')});
function range(id,fn){const f=$(id);const update=()=>{f.style.setProperty('--val',(f.value-f.min)/(f.max-f.min)*100+'%');fn(+f.value)};f.oninput=update;update()}
function paint(el,frame,cap=2){
 const c=el.getContext('2d');let last=0,w,h,ratio;
 function resize(){const b=el.getBoundingClientRect();w=b.width;h=b.height;ratio=Math.min(devicePixelRatio||1,cap);el.width=Math.round(w*ratio);el.height=Math.round(h*ratio)}
 function run(stamp){if(!el.isConnected)return;let d=last?Math.min(.05,(stamp-last)*.001):0;
 if(w&&h&&(!last||d>=.015)){last=stamp;c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,w,h);frame(c,w,h,d,stamp*.001)}
 requestAnimationFrame(run)}
 resize();new ResizeObserver(resize).observe(el);requestAnimationFrame(run)
}
function path(c,pts,color,wide,closed=false){c.beginPath();for(let [x,y] of pts)c.lineTo(x,y);if(closed)c.closePath();if(wide){c.lineWidth=wide;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}}
function dot(c,x,y,r,fill){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=fill;c.fill()}
function font(c,size,weight=600){c.font=weight+' '+size+'px "PingFang SC","Noto Sans CJK SC",sans-serif'}
function box(c,x,y,w,h,r,fill){c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()}

let daylight=false;
window.addEventListener('message',e=>{
 if(e.source!==parent||e.data?.kind!=='curio:palette')return;
 daylight=e.data.tone==='light';document.documentElement.dataset.tone=daylight?'light':'dark';
});
