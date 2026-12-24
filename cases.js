"use strict";
(()=>{
const items=[{e:"stocking",n:"Тёплый носочек",c:"mint"},{e:"cookie",n:"Имбирное печенье",c:"mint"},{e:"bell",n:"Серебряный колокольчик",c:"ice"},{e:"tree",n:"Маленькая ёлочка",c:"ice"},{e:"reindeer",n:"Рождественский оленёнок",c:"pink"},{e:"teddy",n:"Зимний мишка",c:"pink"},{e:"wand",n:"Волшебная палочка",c:"gold"},{e:"star",n:"Северная звезда",c:"gold"}];
const key="winter-card-collection-v1",reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const art=window.holidayArt;
const random=()=>Math.floor(Math.random()*items.length);
function load(){try{const a=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(a)?a.filter(x=>Number.isInteger(x)&&x>=0&&x<items.length):[]}catch{return[]}}
function save(list){try{localStorage.setItem(key,JSON.stringify(list))}catch{}}
function itemHTML(item){return '<div class="nc-item '+item.c+'">'+art(item.e)+'<b>'+item.n+'</b></div>'}
window.startNewYearCases=root=>{
let inv=load(),busy=false,timeout=0,raf=0,closed=false;
root.innerHTML='<div class="nc-banner"><div class="nc-crate" aria-hidden="true">'+art("gift")+'</div><div><h3>Зимний кейс</h3><p>Открой бесплатный праздничный сюрприз и собери все восемь сувениров. У каждого одинаковый шанс выпадения; только виртуальная коллекция, без покупок и обмена.</p></div></div><div class="nc-window"><div class="nc-marker"></div><div class="nc-reel" id="nc-reel"></div></div><p class="nc-result" aria-live="polite">Внутри ждёт новогодний сувенир!</p><button class="primary nc-open">Открыть кейс</button><div class="nc-inventory-head"><h3>Твоя коллекция</h3><span class="nc-counter"></span></div><div class="nc-inventory"></div>';
const reel=root.querySelector(".nc-reel"),result=root.querySelector(".nc-result"),open=root.querySelector(".nc-open"),view=root.querySelector(".nc-window");
function showCollection(){const set=new Set(inv);root.querySelector(".nc-counter").textContent=set.size+" / "+items.length;root.querySelector(".nc-inventory").innerHTML=items.map((item,i)=>{const count=inv.filter(x=>x===i).length;return '<div class="nc-owned '+(count?item.c:'locked')+'">'+(count?art(item.e):'<span class="empty-icon">?</span>')+'<b>'+(count?item.n:"Не найден")+'</b><small>'+(count?"×"+count:"")+'</small></div>'}).join("");}
reel.innerHTML=Array.from({length:10},(_,i)=>itemHTML(items[i%items.length])).join("");showCollection();
open.addEventListener("click",()=>{
 if(busy||closed)return;busy=true;open.disabled=true;const winner=random(),sequence=Array.from({length:24},random);const pos=20;sequence[pos]=winner;
 reel.style.transition="none";reel.style.transform="translateX(0)";reel.innerHTML=sequence.map(i=>itemHTML(items[i])).join("");result.textContent="Открываем новогодний кейс…";
 function finish(){if(closed)return;inv.push(winner);save(inv);showCollection();const item=items[winner];result.textContent="Твой сувенир: "+item.n+"!";open.disabled=false;busy=false;}
 const card=reel.children[pos];const left=card.offsetLeft+card.offsetWidth/2-view.clientWidth/2;const travel=Math.max(0,left);if(reduced){reel.style.transform="translateX(-"+travel+"px)";finish();return}
 raf=requestAnimationFrame(()=>{if(closed)return;reel.style.transition="transform 2.8s cubic-bezier(.10,.65,.14,1)";reel.style.transform="translateX(-"+travel+"px)"});
 timeout=setTimeout(finish,3020);
});return()=>{closed=true;clearTimeout(timeout);cancelAnimationFrame(raf)};
};
const upgradeKey="winter-card-upgrades-v1",ranks=["Обычный","Серебряный","Золотой","Сияющий"];
function loadRanks(){try{const a=JSON.parse(localStorage.getItem(upgradeKey)||"{}");return Object.fromEntries(items.map((_,i)=>[i,Math.max(0,Math.min(3,Number(a[i])||0))]))}catch{return{}}}
function saveRanks(levels){try{localStorage.setItem(upgradeKey,JSON.stringify(levels))}catch{}}
window.startNewYearUpgrade=root=>{
 let inv=load(),levels=loadRanks(),chosen=null,closed=false,timer=0,busy=false;
 root.innerHTML='<p class="up-intro">Собери несколько одинаковых подарков в кейсах и улучши их. Дубликаты расходуются только на гарантированное улучшение; оригинальный сувенир остаётся в коллекции.</p><div class="up-showcase"></div><div class="up-controls"><p class="up-status" aria-live="polite"></p><button class="primary up-button">Улучшить</button></div><h3 class="up-heading">Выбери сувенир</h3><div class="up-grid"></div>';
 const grid=root.querySelector(".up-grid"),show=root.querySelector(".up-showcase"),status=root.querySelector(".up-status"),btn=root.querySelector(".up-button");
 const counts=()=>items.map((_,i)=>inv.filter(n=>n===i).length);
 function render(){
  const c=counts(),owned=c.map((n,i)=>n?i:-1).filter(i=>i>=0); if(chosen===null||!c[chosen])chosen=owned[0]??null;
  grid.innerHTML=items.map((item,i)=>'<button class="up-choice '+(chosen===i?"selected":"")+'" data-up="'+i+'" '+(!c[i]||busy?"disabled":"")+'>'+(c[i]?art(item.e):'<span class="empty-icon">?</span>')+'<b>'+item.n+'</b><small>'+(c[i]?ranks[levels[i]||0]+" · ×"+c[i]:"Нет в коллекции")+'</small></button>').join("");
  if(chosen===null){show.innerHTML='<div class="up-empty">'+art("gift")+'<b>Твоя коллекция пока пуста</b><span>Открой бесплатный кейс, чтобы получить сувенир.</span></div>';status.textContent="Выбери подарок после открытия кейса.";btn.disabled=true;return;}
  const item=items[chosen],lv=levels[chosen]||0,required=lv+1,duplicates=Math.max(0,c[chosen]-1);
  show.innerHTML='<div class="up-display"><span class="up-item-icon">'+art(item.e)+'</span><b>'+item.n+'</b><small>'+ranks[lv]+'</small></div><div class="up-spark">✦<small>100%</small></div><div class="up-display upgraded level-'+Math.min(3,lv+1)+'"><span class="up-item-icon">'+art(item.e)+'</span><b>'+item.n+'</b><small>'+ranks[Math.min(3,lv+1)]+'</small></div>';
  if(lv>=3){status.textContent="Этот сувенир достиг высшего уровня";btn.disabled=true}else{status.textContent="Дубликаты: "+duplicates+" / "+required+" · Улучшение гарантировано";btn.disabled=busy||duplicates<required;}
 }
 grid.addEventListener("click",e=>{const b=e.target.closest("[data-up]");if(!b||busy||b.disabled)return;chosen=Number(b.dataset.up);render()});
 btn.addEventListener("click",()=>{if(busy||chosen===null||btn.disabled)return;let lv=levels[chosen]||0,required=lv+1;if(lv>=3||counts()[chosen]-1<required)return;busy=true;btn.disabled=true;const item=items[chosen];for(let j=0;j<required;j++){const pos=inv.lastIndexOf(chosen);if(pos!==-1)inv.splice(pos,1);}levels[chosen]=lv+1;save(inv);saveRanks(levels);show.classList.add("up-animate");status.textContent="Сувенир улучшается…";grid.querySelectorAll("button").forEach(b=>b.disabled=true);timer=setTimeout(()=>{if(closed)return;busy=false;show.classList.remove("up-animate");render();status.textContent=item.n+" — "+ranks[lv+1]+"!";},reduced?30:850);});
 render();return()=>{closed=true;clearTimeout(timer)};
};
})();
