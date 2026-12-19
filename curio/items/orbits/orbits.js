"use strict";
const colors=['#a4ceff','#98e0d7','#e0edb7','#ffdc97','#ff9e79','#e89bb5','#b8a6ff'],names='hgfedcb',rates=[2,3,4,6,9,15,24],chime=[2,3,4,6,9,7.5,12],radius=i=>256-i*32;
let ac,bus,playing=false,speed=1,t=0,phase=[.08,.37,.59,.88,.24,.46,.74],rings=Array(7).fill(-50),sequence=-1,lastkey=-1,hitPoints=[],labels=['初光','收到','叩窗','偏航','掩星','归航'];
const score=[[[0,0],[.044,2],[.152,3],[.326,4],[.337,6]],[[0,2],[.054,3]],[[0,3],[.048,5],[.296,4],[.322,3]],[[0,5],[.107,2],[.244,1],[.252,2]],[[0,6],[.102,3],[.258,2],[.474,0],[.484,1]],[[0,1],[.044,3],[.164,5],[.288,4],[.47,1],[.481,6],[.505,5],[.515,3]]];
const notes=score.flatMap((a,i)=>a.map(([at,n])=>[at+2*i,n]));
function audio(){
 const W=window.AudioContext||window.webkitAudioContext;
 if(!W){$('#soundTitle').textContent='请用支持声音的浏览器试听';return false}
 if(!ac){ac=new W();bus=ac.createGain();bus.gain.value=.5;bus.connect(ac.destination)}
 if(ac.state!=='running')ac.resume();return true
}
function sound(i,v=.9){
 rings[i]=t;
 if(!ac)return;
 const start=ac.currentTime;
 for(let [f,volume,d] of [[1,.32,1.04],[2.001,.054,.46],[3.014,.022,.26]]){
  const o=ac.createOscillator(),g=ac.createGain();o.frequency.value=73.4162*chime[i]*f;
  g.gain.setValueAtTime(0,start);g.gain.linearRampToValueAtTime(v*volume,start+.009);g.gain.exponentialRampToValueAtTime(.0001,start+d);
  o.connect(g);g.connect(bus);o.start(start);o.stop(start+d+.01)
 }
}
function sing(i){if(audio()){sound(i);$('#soundTitle').textContent='TRAPPIST-1 '+names[i]+'　·　约 '+rates[i]+' 圈　/　'+(73.4162*chime[i]).toFixed(1)+' Hz'}}
function sync(){
 $('#play span').textContent=playing?'暂停演奏':'听公转';$('#play').setAttribute('aria-pressed',String(playing));$('#play svg path').setAttribute('d',playing?'M6 4h4v16H6zM14 4h4v16h-4z':'M6 4v16l14-8Z');
 $('#score').textContent=sequence<0?'听 12 秒组曲':'停止组曲';
 $('#soundTitle').textContent=playing?'行星每越过上方竖线，就响一次':'点轨道，也能单独弹奏'
}
$('#play').onclick=()=>{if(!audio())return;playing=!playing;sequence=-1;if(playing){phase.fill(0);sound(0)}sync()};
$('#score').onclick=()=>{if(!audio())return;playing=false;sequence=sequence<0?t:-1;lastkey=-1;sync()};
range('#speed',v=>{speed=v/100;$('output').textContent=speed.toFixed(1)+'×'});
for(let i=0;i<7;i++){let el=$('#k'+i);el.style.setProperty('--k',colors[i]);el.setAttribute('data-count',rates[i]);el.onclick=()=>sing(i);el.setAttribute('aria-label','行星 '+names[i]+'，约 '+rates[i]+' 圈')}
$('#sky').onclick=e=>{let bounds=$('#sky').getBoundingClientRect(),x=e.clientX-bounds.left,y=e.clientY-bounds.top;
 let rr=Math.hypot(x-hitPoints[0],y-hitPoints[1])/hitPoints[2];sing(clamp(Math.round((256-rr)/32),0,6))};
document.addEventListener('visibilitychange',()=>{if(document.hidden){playing=false;sequence=-1;sync();if(ac)ac.suspend()}});
let rand=411;function random(){rand=rand*16807%2147483647;return rand/2147483647}
const stars=Array.from({length:265},()=>[random(),random(),random(),random()]);
paint($('#sky'),(c,w,h,dt)=>{
 t+=dt;const cx=w/2,cy=h/2-15,r=Math.min((w-6)/604,(h-33)/595);hitPoints=[cx,cy,r];
 let fog=c.createRadialGradient(cx,cy,3,cx,cy,Math.max(240*r,1));fog.addColorStop(0,daylight?'#ede0ff':'#564988');fog.addColorStop(.5,daylight?'#b1c5fa27':'#24367f44');fog.addColorStop(1,'#12213a00');
 c.fillStyle=fog;c.fillRect(0,0,w,h);
 for(let [x,y,d,p] of stars){c.globalAlpha=.22+d*.54+.1*Math.cos(p*6+t);dot(c,x*w,y*h,.25+.84*d,daylight?'#4764b9':'#caddfc')}
 c.globalAlpha=1;
 if(sequence>=0){
  let age=t-sequence;while(lastkey+1<notes.length&&notes[lastkey+1][0]<=age)sound(notes[++lastkey][1],.62);
  $('#soundTitle').textContent='0'+(1+Math.floor(age/2))+'　/　'+labels[Math.min(5,Math.floor(age/2))];
  if(age>=12){sequence=-1;sync()}
 }
 c.save();c.translate(cx,cy);c.scale(r,r);
 const glow=(x,y,r,a,b)=>{let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);dot(c,x,y,r,g)};
 path(c,[[0,-34],[0,-275]],daylight?'#4961b8':'#e3e9ff',1.8);
 for(let i=0;i<7;i++){
  const R=radius(i),col=daylight?['#335ebc','#12869e','#518436','#b87703','#db5934','#b345a4','#7443cc'][i]:colors[i],prev=phase[i];
  phase[i]+=(lowMotion&&!playing?0:dt)*speed*rates[i]/45;
  if(phase[i]>=1){phase[i]%=1;if(playing)sound(i,.52)}
  let f=phase[i]*tau-Math.PI/2,x=Math.cos(f)*R,y=Math.sin(f)*R,l=Math.exp(-6*(t-rings[i]));
  $('#k'+i).classList.toggle('on',l>.2);
  c.lineWidth=1.3+3*l;c.strokeStyle=col;c.globalAlpha=.42+.52*l;c.beginPath();c.arc(0,0,R,0,tau);c.stroke();
  for(let k=0;k<23;k++){c.globalAlpha=(1-k/23)*.88;c.lineWidth=1+(1-k/23)*1.4;c.beginPath();c.arc(0,0,R,f-(k+1)*.04,f-k*.04+.007);c.stroke()}
  c.globalAlpha=1;dot(c,0,-R,2.4+3*l,col);glow(x,y,22+l*26,col+'79',col+'00');dot(c,x,y,8.7+l*4,col);dot(c,x-2,y-3,3.6,'#ffffff87')
 }
 glow(0,0,70,'#ff72317d','#ff643500');glow(0,0,34,'#ffecaa','#ef6331');
 for(let k=0;k<64;k++){let a=tau*k/64+t*.05;path(c,[[Math.cos(a)*35,Math.sin(a)*35],[Math.cos(a)*(37+3*Math.sin(k*7)),Math.sin(a)*(37+3*Math.sin(k*7))]],'#ffaa51a0',1.1)}
 c.restore()
})
