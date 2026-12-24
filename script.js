"use strict";
const $=id=>document.getElementById(id);
const target=new Date(2027,0,1,0,0,0).getTime();
function tick(){let s=Math.max(0,Math.floor((target-Date.now())/1000));const nums=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];["days","hours","minutes","seconds"].forEach((id,i)=>{$(id).textContent=String(nums[i]).padStart(2,"0")});if(s===0)$("timer-title").textContent="С Новым годом!";}
tick();setInterval(tick,1000);
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
const snow=$("snow");for(let i=0;i<38;i++){const f=document.createElement("span");f.className="flake";let size=2+Math.random()*4;Object.assign(f.style,{left:Math.random()*100+"%",width:size+"px",height:size+"px",animationDuration:6+Math.random()*10+"s",animationDelay:-Math.random()*17+"s",opacity:.25+Math.random()*.55});snow.append(f);}
function message(text){const e=$("message");e.textContent=text;e.classList.remove("pop");requestAnimationFrame(()=>e.classList.add("pop"));}
function toggle(button,cb){button.addEventListener("click",()=>{const active=button.getAttribute("aria-pressed")!=="true";button.setAttribute("aria-pressed",active);cb(active);});}
toggle($("snow-btn"),active=>{snow.classList.toggle("paused",!active);$("snow-state").textContent=active?"Остановить снегопад":"Запустить снегопад";message(active?"Снежинки танцуют в зимнем воздухе ❄":"Снегопад на паузе")});
toggle($("lights-btn"),active=>{$("scene").classList.toggle("lights-off",!active);$("lights-state").textContent=active?"Погасить огоньки":"Зажечь огоньки";message(active?"Ёлочка, гори! ✨":"Ёлка отдыхает от огоньков")});
const gifts=["Пусть тебя чаще ждут приятные неожиданности!","Тебе достался целый год вдохновения!","В подарок — много тёплых встреч и радостных дней.","Пусть у тебя будет время на любимые занятия."];
const wishes=["Пусть 2027 принесёт много поводов улыбаться.","Здоровья, тёплых объятий и верных друзей!","Пусть всё важное получается, а мечты становятся планами.","Пусть каждый день нового года радует маленьким чудом.","Желаю смелости мечтать и сил осуществлять задуманное!","Пусть рядом всегда будут люди, с которыми тепло."];
let lastGift=-1,lastWish=-1;function choose(list,last){let n;do{n=Math.floor(Math.random()*list.length)}while(n===last);return n;}
$("gift-btn").addEventListener("click",()=>{lastGift=choose(gifts,lastGift);$("gift-text").textContent=gifts[lastGift];$("gift-dialog").showModal();});$("gift-close").addEventListener("click",()=>{$("gift-dialog").close();message(gifts[lastGift]+" 🎁")});
$("wish-btn").addEventListener("click",()=>{lastWish=choose(wishes,lastWish);message(wishes[lastWish]+" 💌")});
toggle($("theme-btn"),active=>{document.body.classList.toggle("dawn",active);$("theme-state").textContent=active?"Вернуть ночное небо":"Включить рассвет";message(active?"Первый свет нового года 🌅":"Звёздная зимняя ночь 🌙")});
const canvas=$("fireworks"),ctx=canvas.getContext("2d");let particles=[],anim=0,burstTimeouts=[];function resize(){const d=Math.min(devicePixelRatio||1,2);canvas.width=innerWidth*d;canvas.height=innerHeight*d;ctx.setTransform(d,0,0,d,0,0)}resize();addEventListener("resize",resize);
const colors=["#ffdb8d","#f0a2b7","#aee6e3","#ddcbff","#fff"];
function burst(x,y){for(let i=0;i<70;i++){let a=Math.random()*Math.PI*2,v=1+Math.random()*5;particles.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:1,decay:.012+Math.random()*.013,color:colors[i%colors.length],r:1.5+Math.random()*2})}if(!anim)anim=requestAnimationFrame(draw)}
function draw(){ctx.clearRect(0,0,innerWidth,innerHeight);particles=particles.filter(p=>p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.035;p.vx*=.99;p.life-=p.decay;ctx.globalAlpha=Math.max(0,p.life);ctx.fillStyle=p.color;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;if(particles.length)anim=requestAnimationFrame(draw);else anim=0}
$("firework-btn").addEventListener("click",()=>{message("С Новым 2027 годом! 🎆");if(reduced)return;burstTimeouts.forEach(clearTimeout);burstTimeouts=[];for(let i=0;i<5;i++){burstTimeouts.push(setTimeout(()=>burst(innerWidth*(.15+Math.random()*.7),innerHeight*(.15+Math.random()*.45)),i*180))}});
