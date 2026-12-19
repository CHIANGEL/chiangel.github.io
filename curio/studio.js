"use strict";
const $=q=>document.querySelector(q), root=document.documentElement;
const drawings={
 plate:'<g stroke="#5263b9" stroke-linejoin="round"><path fill="#8499ff" d="M2 22 19 16l15 6-18 8Z"/><path fill="#ffd46c" d="M2 16 19 10l15 6-18 8Z"/><path fill="#e2edff" d="M2 10 19 4l15 6-18 8Z"/><path d="m10 10 7-2m-4 4 10-4"/></g>',
 bee:'<g stroke="#53422e" stroke-linejoin="round" transform="rotate(-20 18 18)"><ellipse cx="15" cy="11" rx="5" ry="8" fill="#eaf5fc" transform="rotate(-30 15 11)"/><ellipse cx="22" cy="11" rx="4" ry="8" fill="#fffdf3" transform="rotate(27 22 11)"/><ellipse cx="17" cy="21" rx="12" ry="8" fill="#ffcb46"/><path d="M13 14q-5 6 0 14m6-14q-4 6 0 14" stroke-width="3.7"/><circle cx="27" cy="20" r="5" fill="#423930"/><circle cx="28" cy="19" r="1.3" fill="white" stroke="none"/><path d="m29 15 3-3"/></g>',
 orbit:'<g transform="rotate(-32 18 18)"><circle cx="18" cy="18" r="10.5" fill="#a5abff" stroke="#42658b"/><path d="M7 15C-5 17-1 24 18 24s24-7 11-9" stroke="#edbe68" stroke-width="2.1"/><circle cx="30" cy="6" r="2" fill="#f4b45e" stroke="#b37336"/></g>',
 rain:'<g stroke="#294e63"><path d="M18 4v24c0 6 8 6 8 0" stroke-width="2"/><path d="M3 19Q4 6 18 6T33 19Q29 15 25 19Q18 15 11 19Q7 15 3 19Z" fill="#828dfd"/><path fill="#ffd878" d="M11 19Q11 9 18 6Q25 9 25 19Q18 15 11 19Z"/></g><path d="m6 23-2 4m7-3-2 4m21-5-1 3" stroke="#5aa6cb" stroke-width="2"/>',
 star:'<path fill="#fabb7d" stroke="#ae5a36" d="M18 2Q18 18 34 18Q18 18 18 34Q18 18 2 18Q18 18 18 2Z"/>'
};
let items=[],i=-1;
const sendTone=()=>{const view=$('iframe');if(view?.contentWindow)view.contentWindow.postMessage({kind:'curio:palette',tone:root.dataset.tone},'*')};
$('#tone').onclick=()=>{
 const light=root.dataset.tone!=='light';root.dataset.tone=light?'light':'dark';
 const b=$('#tone');b.title=light?'切换深色':'切换浅色';b.setAttribute('aria-label',b.title);
 $('meta[name="theme-color"]').content=getComputedStyle(document.body).backgroundColor;sendTone();
};
function go(n){const t=items[(n+items.length)%items.length];if(t)location.hash='/'+t.slug}
function route(){
 let n=items.findIndex(t=>t.slug===location.hash.slice(2));if(n<0)n=0;
 if(n===i)return;i=n;const t=items[i];
 root.dataset.theme=t.theme;document.title=t.title+' · 好奇有余';
 $('#n').textContent=String(n+1).padStart(2,0);$('#count').textContent=String(items.length).padStart(2,0);
 const view=document.createElement('iframe');view.title=t.title;
 view.setAttribute('sandbox','allow-scripts');view.referrerPolicy='no-referrer';
 view.addEventListener('load',sendTone);view.src='items/'+t.slug+'/index.html?v=3';$('#mount').replaceChildren(view);
 [...$('#list').children].forEach((b,j)=>b.setAttribute('aria-current',String(j===n)));
 const list=$('#list'),button=list.children[n];
 list.scrollLeft=button.offsetLeft-list.offsetLeft-(list.clientWidth-button.offsetWidth)/2;
 $('meta[name="theme-color"]').content=getComputedStyle(document.body).backgroundColor;
}
$('#back').onclick=()=>go(i-1);$('#next').onclick=()=>go(i+1);
$('#about').onclick=()=>{const t=items[i];if(!t)return;
 $('#info h2').textContent=t.question||t.title;
 const story=$('.chapters');story.replaceChildren();
 for(const [label,copy] of [['起因',t.scene],['巧思',t.idea],['试试',t.tryIt]]){
  if(!copy)continue;
  const row=document.createElement('section'),key=document.createElement('strong'),para=document.createElement('p');
  key.textContent=label;para.textContent=copy;row.append(key,para);story.append(row);
 }
 $('.limits').textContent=t.note;
 const link=$('#mainRef');link.textContent=t.credit+'  ↗';link.href=t.url;
 const link2=$('#otherRef');link2.hidden=!t.earlier||!/^https:\/\//.test(t.source2);
 if(!link2.hidden){link2.textContent=t.earlier+'  ↗';link2.href=t.source2}
 $('#info').showModal();$('#info').scrollTop=0
};
$('#info').onclick=e=>{if(e.target!==$('#info'))return;const r=e.target.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)e.target.close()};
function focusMode(){let flag=root.classList.toggle('focus'),b=$('#expand');b.setAttribute('aria-label',flag?'退出沉浸模式':'放大展品');b.title=flag?'退出沉浸模式':'沉浸模式';b.querySelector('path').setAttribute('d',flag?'M3 9h6V3m6 0v6h6M3 15h6v6m6 0v-6h6':'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6')}
$('#expand').onclick=focusMode;
window.onkeydown=e=>{if($('#info').open)return;if(e.key==='Escape'&&root.classList.contains('focus'))focusMode();if(e.key==='ArrowRight')go(i+1);if(e.key==='ArrowLeft')go(i-1)};
window.addEventListener('message',e=>{if(e.source!==$('iframe')?.contentWindow)return;if(e.data==='escape'&&root.classList.contains('focus'))focusMode()});
window.onhashchange=()=>{if(items.length)route()};
$('#error button').onclick=()=>location.reload();
fetch('catalog.json?v=3',{cache:'no-cache'}).then(r=>r.json()).then(j=>{
 items=j.filter(t=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(t.slug)&&/^https:\/\//.test(t.url));
 if(!items.length)throw Error('empty');
 const names=new URLSearchParams(location.search).get('show');
 if(names){
  const edition=[...new Set(names.split(','))].slice(0,4).map(s=>items.find(t=>t.slug===s)).filter(Boolean);
  if(edition.length){items=edition;$('.brand small').textContent='本周精选　/　全部展品 ↗';$('.brand').setAttribute('aria-label','本周精选 · 回到全部展品');root.classList.add('edition')}
 }
 items.forEach((t,k)=>{const b=document.createElement('button');b.title=t.title;b.onclick=()=>go(k);
 b.innerHTML='<svg aria-hidden="true" viewBox="0 0 36 36">'+(Object.hasOwn(drawings,t.icon)?drawings[t.icon]:drawings.star)+'</svg>';
 b.append(document.createTextNode(t.name));$('#list').append(b)});
 route();
}).catch(()=>{$('#error').hidden=false});
