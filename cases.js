"use strict";
(()=>{
const items=[{e:"🧦",n:"Тёплый носочек",c:"mint"},{e:"🍪",n:"Имбирное печенье",c:"mint"},{e:"🔔",n:"Серебряный колокольчик",c:"ice"},{e:"🎄",n:"Маленькая ёлочка",c:"ice"},{e:"🦌",n:"Рождественский оленёнок",c:"pink"},{e:"🧸",n:"Зимний мишка",c:"pink"},{e:"🪄",n:"Волшебная палочка",c:"gold"},{e:"⭐",n:"Северная звезда",c:"gold"}];
const key="winter-card-collection-v1",reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const random=()=>Math.floor(Math.random()*items.length);
function load(){try{const a=JSON.parse(localStorage.getItem(key)||"[]");return Array.isArray(a)?a.filter(x=>Number.isInteger(x)&&x>=0&&x<items.length):[]}catch{return[]}}
function save(list){try{localStorage.setItem(key,JSON.stringify(list))}catch{}}
function itemHTML(item){return '<div class="nc-item '+item.c+'"><span>'+item.e+'</span><b>'+item.n+'</b></div>'}
window.startNewYearCases=root=>{
let inv=load(),busy=false,timeout=0,raf=0,closed=false;
root.innerHTML='<div class="nc-banner"><div class="nc-crate" aria-hidden="true">🎁</div><div><h3>Зимний кейс</h3><p>Открой бесплатный праздничный сюрприз и собери все восемь сувениров. У каждого одинаковый шанс выпадения; только виртуальная коллекция, без покупок и обмена.</p></div></div><div class="nc-window"><div class="nc-marker"></div><div class="nc-reel" id="nc-reel"></div></div><p class="nc-result" aria-live="polite">Внутри ждёт новогодний сувенир!</p><button class="primary nc-open">Открыть кейс 🎁</button><div class="nc-inventory-head"><h3>Твоя коллекция</h3><span class="nc-counter"></span></div><div class="nc-inventory"></div>';
const reel=root.querySelector(".nc-reel"),result=root.querySelector(".nc-result"),open=root.querySelector(".nc-open"),view=root.querySelector(".nc-window");
function showCollection(){const set=new Set(inv);root.querySelector(".nc-counter").textContent=set.size+" / "+items.length;root.querySelector(".nc-inventory").innerHTML=items.map((item,i)=>{const count=inv.filter(x=>x===i).length;return '<div class="nc-owned '+(count?item.c:'locked')+'"><span>'+ (count?item.e:"❔")+'</span><b>'+(count?item.n:"Не найден")+'</b><small>'+(count?"×"+count:"")+'</small></div>'}).join("");}
reel.innerHTML=Array.from({length:10},(_,i)=>itemHTML(items[i%items.length])).join("");showCollection();
open.addEventListener("click",()=>{
 if(busy||closed)return;busy=true;open.disabled=true;const winner=random(),sequence=Array.from({length:24},random);const pos=20;sequence[pos]=winner;
 reel.style.transition="none";reel.style.transform="translateX(0)";reel.innerHTML=sequence.map(i=>itemHTML(items[i])).join("");result.textContent="Открываем новогодний кейс…";
 function finish(){if(closed)return;inv.push(winner);save(inv);showCollection();const item=items[winner];result.textContent=item.e+" Твой сувенир: "+item.n+"!";open.disabled=false;busy=false;}
 const card=reel.children[pos];const left=card.offsetLeft+card.offsetWidth/2-view.clientWidth/2;const travel=Math.max(0,left);if(reduced){reel.style.transform="translateX(-"+travel+"px)";finish();return}
 raf=requestAnimationFrame(()=>{if(closed)return;reel.style.transition="transform 2.8s cubic-bezier(.10,.65,.14,1)";reel.style.transform="translateX(-"+travel+"px)"});
 timeout=setTimeout(finish,3020);
});return()=>{closed=true;clearTimeout(timeout);cancelAnimationFrame(raf)};
};
})();
