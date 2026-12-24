"use strict";
(()=>{
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const descriptions={
 targets:"Нажми в любом месте поля — туда полетит снежок. Попади в мишень, чтобы увидеть подарок. За 20 секунд набери как можно больше попаданий.",
 memory:"Переворачивай две карточки и находи одинаковые картинки. Найди все шесть пар.",
 reaction:"Нажми «Старт», дождись зелёного сигнала и коснись игровой зоны как можно быстрее.",
 tictactoe:"Сыграй за снежинку против ёлочки. Собери три символа в ряд.",
 puzzle:"Перемести плитки по пустой клетке и собери числа по порядку от 1 до 8.",
 hook:"Лови движущиеся подарки праздничным крюком за 30 секунд. Нажми на подарок или место, куда хочешь направить крюк.",
 parkour:"Прыгай между снежными платформами и собери семь подарков. Управление: ← → или A D, прыжок — пробел. На телефоне — кнопки внизу."
};
window.startNewYearGame=(key,root)=>{
 let timeouts=[],intervals=[],closed=false,animationFrame=0,cleanupEvents=[];
 const later=(fn,ms)=>{const id=setTimeout(()=>{if(!closed)fn()},ms);timeouts.push(id);return id;};
 const every=(fn,ms)=>{const id=setInterval(()=>{if(!closed)fn()},ms);intervals.push(id);return id;};
 function stop(){timeouts.forEach(clearTimeout);intervals.forEach(clearInterval);cancelAnimationFrame(animationFrame);animationFrame=0;timeouts=[];intervals=[];}
 const markup=(screen,btn="Начать заново")=>{root.innerHTML='<p class="mg-description">'+descriptions[key]+'</p><div class="mg-hud" aria-live="polite"></div><div class="mg-board">'+screen+'</div><button class="primary mg-reset">'+btn+'</button>';return {hud:root.querySelector(".mg-hud"),board:root.querySelector(".mg-board"),reset:root.querySelector(".mg-reset")}};
 function targets(){
  const {hud,board,reset}=markup('<div class="mg-arena snowball-arena"><div class="mg-target-info">Готов к снежному бою?</div></div><div class="shot-feedback" aria-live="polite">Прицелься и нажми!</div>',"Старт");
  const arena=board.firstElementChild,feedback=board.querySelector(".shot-feedback");let score=0,remaining=20,playing=false,deadline=0,target=null,shooting=false;
  function show(){hud.textContent="Подарки: "+score+" · Время: "+remaining+" сек.";}
  function spawn(){arena.innerHTML="";target=document.createElement("button");target.className="snowball-target";target.textContent="🎯";target.setAttribute("aria-label","Мишень");target.style.left=(13+Math.random()*74)+"%";target.style.top=(14+Math.random()*55)+"%";arena.append(target);const cannon=document.createElement("span");cannon.className="snow-launcher";cannon.textContent="☃️";arena.append(cannon);}
  function shoot(x,y){if(!playing||shooting||!target)return;shooting=true;const box=arena.getBoundingClientRect(),t=target.getBoundingClientRect(),tx=t.left+t.width/2-box.left,ty=t.top+t.height/2-box.top;const hit=Math.hypot(tx-x,ty-y)<=Math.min(t.width,t.height)*.48;const ball=document.createElement("span");ball.className="snow-projectile";arena.append(ball);const sx=box.width/2,sy=box.height-27;ball.style.left=sx+"px";ball.style.top=sy+"px";ball.animate([{transform:"translate(-50%,-50%) scale(.8)"},{transform:"translate("+ (x-sx-8)+"px,"+(y-sy-8)+"px) scale(1.05)"}],{duration:320,easing:"ease-out",fill:"forwards"});
   later(()=>{ball.remove();if(!playing)return;if(hit){score++;show();feedback.textContent="Попал! 🎁";feedback.className="shot-feedback hit";target.textContent="🎁";target.classList.add("gift-hit");later(()=>{if(playing){shooting=false;spawn()}},500)}else{feedback.textContent="Промазал!";feedback.className="shot-feedback miss";shooting=false}},320);
  }
  arena.addEventListener("pointerdown",e=>{const r=arena.getBoundingClientRect();shoot(e.clientX-r.left,e.clientY-r.top)});
  arena.addEventListener("click",e=>{if(e.detail!==0||!e.target.closest(".snowball-target"))return;const r=arena.getBoundingClientRect(),t=target.getBoundingClientRect();shoot(t.left+t.width/2-r.left,t.top+t.height/2-r.top)});
  reset.addEventListener("click",()=>{stop();score=0;remaining=20;playing=true;shooting=false;deadline=Date.now()+20000;reset.textContent="Начать заново";feedback.textContent="Нажми в любом месте поля!";feedback.className="shot-feedback";show();spawn();every(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));show();if(!remaining){playing=false;stop();arena.innerHTML='<div class="mg-target-info">Раунд закончен!<br><strong>'+score+'</strong> подарков</div>'}},100)});show();
 }
 function memory(){
  const {hud,board,reset}=markup('<div class="mg-memory"></div>');const grid=board.firstElementChild;
  const symbols=["🎄","⭐","🧦","🎁","🦌","☃️"];let cards=[],flipped=[],matched=new Set(),locked=false,moves=0;
  function update(){hud.textContent="Найдено: "+ (matched.size/2)+" / 6 · Ходов: "+moves;}
  function render(){grid.innerHTML=cards.map((e,i)=>'<button class="mg-card '+(matched.has(i)?"matched":flipped.includes(i)?"flipped":"")+'" data-card="'+i+'" aria-label="'+((matched.has(i)||flipped.includes(i))?e:"Карточка "+(i+1))+'" '+(matched.has(i)?"disabled":"")+'>'+((matched.has(i)||flipped.includes(i))?e:"❄")+'</button>').join("");}
  function restart(){stop();cards=shuffle([...symbols,...symbols]);flipped=[];matched=new Set();locked=false;moves=0;update();render();}
  grid.addEventListener("click",event=>{const b=event.target.closest("[data-card]");if(!b||locked)return;const i=+b.dataset.card;if(matched.has(i)||flipped.includes(i))return;flipped.push(i);if(flipped.length===2){moves++;const[a,c]=flipped;if(cards[a]===cards[c]){matched.add(a);matched.add(c);flipped=[];update();render();if(matched.size===12)hud.textContent="Все пары найдены! Ходов: "+moves;return;}locked=true;render();update();later(()=>{flipped=[];locked=false;render()},650)}else render()});reset.addEventListener("click",restart);restart();
 }
 function reaction(){
  const {hud,board,reset}=markup('<button class="mg-reaction" type="button">Нажми «Старт»</button>',"Старт");const zone=board.firstElementChild;
  let mode="idle",goAt=0,best=Infinity;
  function begin(){stop();mode="wait";hud.textContent="Жди зелёного сигнала…";zone.className="mg-reaction waiting";zone.textContent="Ждём…";reset.textContent="Начать заново";later(()=>{mode="go";goAt=performance.now();zone.className="mg-reaction go";zone.textContent="ЖМИ!"},1300+Math.random()*2800)}
  zone.addEventListener("click",()=>{if(mode==="wait"){stop();mode="idle";zone.className="mg-reaction";zone.textContent="Слишком рано!";hud.textContent="Попробуй ещё раз."}else if(mode==="go"){const ms=Math.round(performance.now()-goAt);best=Math.min(best,ms);mode="idle";zone.className="mg-reaction";zone.textContent=ms+" мс";hud.textContent="Рекорд этого сеанса: "+best+" мс";}else begin()});reset.addEventListener("click",begin);hud.textContent="Готов?";
 }
 function tictactoe(){
  const {hud,board,reset}=markup('<div class="mg-ttt"></div>');const grid=board.firstElementChild;
  let fields=[],ended=false,botTurn=false;const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
  function winner(symbol,f=fields){return lines.some(line=>line.every(i=>f[i]===symbol))}
  function render(){grid.innerHTML=fields.map((e,i)=>'<button class="mg-square" data-square="'+i+'" aria-label="Поле '+(i+1)+(e?", "+e:"")+'" '+(e||ended||botTurn?"disabled":"")+'>'+e+'</button>').join("")}
  function endcheck(){if(winner("❄")){hud.textContent="Ты победил! ❄";ended=true}else if(winner("🎄")){hud.textContent="Ёлочка победила!";ended=true}else if(fields.every(Boolean)){hud.textContent="Ничья!";ended=true}return ended}
  function findBest(symbol){return fields.findIndex((e,i)=>{if(e)return false;const copy=[...fields];copy[i]=symbol;return winner(symbol,copy)})}
  function bot(){if(ended)return;let i=findBest("🎄");if(i<0)i=findBest("❄");if(i<0&& !fields[4])i=4;if(i<0)i=shuffle(fields.map((e,i)=>e?-1:i).filter(i=>i>=0))[0];if(i<0||i===undefined)return;fields[i]="🎄";botTurn=false;if(!endcheck())hud.textContent="Твой ход ❄";render()}
  grid.addEventListener("click",e=>{const b=e.target.closest("[data-square]");if(!b||ended||botTurn)return;const i=+b.dataset.square;if(fields[i])return;fields[i]="❄";if(!endcheck()){botTurn=true;hud.textContent="Ёлочка думает…";later(bot,350)}render()});
  function restart(){stop();fields=Array(9).fill("");ended=false;botTurn=false;hud.textContent="Твой ход ❄";render()}reset.addEventListener("click",restart);restart();
 }
 function puzzle(){
  const {hud,board,reset}=markup('<div class="mg-puzzle"></div>');const grid=board.firstElementChild;let cells=[],moves=0,ended=false;
  function neighbors(i){const r=Math.floor(i/3),c=i%3;return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([a,b])=>a>=0&&a<3&&b>=0&&b<3).map(([a,b])=>a*3+b)}
  const goal=[1,2,3,4,5,6,7,8,0];function solved(){return cells.every((n,i)=>n===goal[i])}
  function render(){const empty=cells.indexOf(0);grid.innerHTML=cells.map((n,i)=>n?'<button class="mg-tile '+(n===goal[i]?"correct":"")+'" data-tile="'+i+'" '+(ended||!neighbors(empty).includes(i)?"disabled":"")+' aria-label="Плитка '+n+'">'+n+'</button>':'<div class="mg-empty" aria-label="Пустая клетка"></div>').join("");hud.textContent=ended?"Головоломка решена! Ходов: "+moves:"Ходов: "+moves+" · Цель: 1–8 по порядку";}
  function restart(){cells=[...goal];let empty=8,previous=-1;for(let i=0;i<36;i++){const candidates=neighbors(empty).filter(n=>n!==previous),n=candidates[Math.floor(Math.random()*candidates.length)];[cells[empty],cells[n]]=[cells[n],cells[empty]];previous=empty;empty=n}if(solved()){const n=neighbors(empty)[0];[cells[empty],cells[n]]=[cells[n],cells[empty]]}moves=0;ended=false;render()}
  grid.addEventListener("click",e=>{const b=e.target.closest("[data-tile]");if(!b||ended)return;const i=+b.dataset.tile,empty=cells.indexOf(0);if(!neighbors(empty).includes(i))return;[cells[i],cells[empty]]=[cells[empty],cells[i]];moves++;ended=solved();render()});reset.addEventListener("click",restart);restart();
 }
 function hook(){
  const {hud,board,reset}=markup('<div class="mg-hook"><svg viewBox="0 0 360 225" aria-label="Поле ловли подарков"><rect width="360" height="225" rx="14" fill="#172f4a"/><path d="M0 190 Q60 174 125 193T260 190T360 196V225H0Z" fill="#9bbdce"/><g stroke="#c7eafa" opacity=".28" stroke-width="1" stroke-dasharray="3 9"><path d="M0 52H360 M0 110H360 M0 162H360"/></g><g class="hook-gifts"></g><line class="hook-line" x1="180" y1="193" x2="180" y2="193" stroke="#ffe0a6" stroke-width="3" stroke-linecap="round"/><circle class="hook-tip" cx="180" cy="193" r="5" fill="#ffd18c"/><text x="180" y="214" text-anchor="middle" font-size="29">☃️</text></svg><div class="hook-fallback"><button data-lane="70">Слева</button><button data-lane="180">В центре</button><button data-lane="290">Справа</button></div></div>',"Старт");
  const field=board.querySelector("svg"),holder=board.querySelector(".hook-gifts"),line=board.querySelector(".hook-line"),tip=board.querySelector(".hook-tip");
  let gifts=[],score=0,playing=false,deadline=0,last=0,hooking=false,castTimer=0;
  function show(){hud.textContent="Подарки: "+score+" · Время: "+Math.max(0,Math.ceil((deadline-Date.now())/1000))+" сек.";}
  function paint(){holder.innerHTML=gifts.map((g,i)=>'<g data-hook-gift="'+i+'" transform="translate('+g.x.toFixed(1)+' '+g.y+')"><rect x="-15" y="-15" width="30" height="29" rx="7" fill="#ffffff15" stroke="#d7efff45"/><text text-anchor="middle" y="8" font-size="23">🎁</text></g>').join("");}
  function anchor(x,y){line.setAttribute("x2",x);line.setAttribute("y2",y);tip.setAttribute("cx",x);tip.setAttribute("cy",y);}
  function frame(now){if(closed||!playing)return;const dt=Math.min(.05,(now-last)/1000||.016);last=now;for(const g of gifts){if(g.caught){g.x+=(180-g.x)*Math.min(1,dt*12);g.y+=(193-g.y)*Math.min(1,dt*12);anchor(g.x,g.y);continue;}g.x+=g.speed*dt;if(g.x>380)g.x=-18;if(g.x< -20)g.x=378;}paint();show();if(Date.now()>=deadline){playing=false;stop();anchor(180,193);hud.textContent="Время вышло! Поймано подарков: "+score;return}animationFrame=requestAnimationFrame(frame)}
  function cast(x,y,locked=-1){if(!playing||hooking)return;hooking=true;anchor(x,y);later(()=>{let hit=locked,dist=46;if(hit<0)for(let i=0;i<gifts.length;i++){const g=gifts[i],d=Math.hypot(g.x-x,g.y-y);if(d<dist){dist=d;hit=i;}}if(hit>=0){score++;const g=gifts[hit],lane=g.y;g.caught=true;anchor(g.x,g.y);later(()=>{g.x=g.speed>0?-15:375;g.y=lane;g.caught=false;anchor(180,193);hooking=false;show()},270)}else{later(()=>{anchor(180,193);hooking=false},220)}},160)}
  field.addEventListener("pointerdown",e=>{const pt=field.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const {x,y}=pt.matrixTransform(field.getScreenCTM().inverse());const hit=e.target.closest("[data-hook-gift]");cast(Math.max(10,Math.min(350,x)),Math.max(20,Math.min(175,y)),hit?Number(hit.dataset.hookGift):-1)});
  board.querySelector(".hook-fallback").addEventListener("click",e=>{const b=e.target.closest("[data-lane]");if(!b)return;const x=+b.dataset.lane;let best=gifts.reduce((a,g)=>Math.abs(g.x-x)<Math.abs((a||{x:999}).x-x)?g:a,null);if(best&&Math.abs(best.x-x)<65)cast(best.x,best.y,gifts.indexOf(best));else cast(x,100)});
  reset.addEventListener("click",()=>{stop();score=0;playing=true;hooking=false;deadline=Date.now()+30000;last=0;gifts=[{x:45,y:52,speed:83},{x:235,y:105,speed:-66},{x:100,y:153,speed:100}];anchor(180,193);reset.textContent="Начать заново";show();animationFrame=requestAnimationFrame(frame)});hud.textContent="Нажми «Старт», чтобы начать ловлю";gifts=[{x:60,y:52,speed:83},{x:230,y:105,speed:-66},{x:130,y:153,speed:100}];paint();
 }
 function parkour(){
  const {hud,board,reset}=markup('<div class="mg-parkour"><canvas width="720" height="340" aria-label="Снежный паркур"></canvas><div class="parkour-controls"><button data-move="left" aria-label="Влево">◀</button><button data-move="right" aria-label="Вправо">▶</button><button data-move="jump" aria-label="Прыжок">Прыжок ⬆</button></div></div>',"Старт");
  const canvas=board.querySelector("canvas"),ctx=canvas.getContext("2d");const width=720,height=340,world=1280;
  const platforms=[{x:0,y:300,w:190,h:40},{x:210,y:256,w:145,h:17},{x:388,y:210,w:133,h:17},{x:553,y:160,w:138,h:17},{x:727,y:208,w:145,h:17},{x:902,y:254,w:130,h:17},{x:1055,y:300,w:225,h:40}];
  const giftStarts=platforms.map((p,i)=>({x:p.x+p.w/2+(i===0?37:0),y:p.y-20,collected:false}));
  let keys={left:false,right:false,jump:false},p={x:24,y:270,vx:0,vy:0,ground:false},gifts=[],playing=false,won=false,camera=0,lastTime=0,jumpHold=false;
  function action(e,on){const k=e.key.toLowerCase(),name=k==="arrowleft"||k==="a"?"left":k==="arrowright"||k==="d"?"right":k===" "||k==="arrowup"||k==="w"?"jump":null;if(name){e.preventDefault();keys[name]=on;}}
  const down=e=>action(e,true),up=e=>action(e,false);window.addEventListener("keydown",down);window.addEventListener("keyup",up);cleanupEvents.push(()=>{window.removeEventListener("keydown",down);window.removeEventListener("keyup",up)});
  board.querySelectorAll("[data-move]").forEach(b=>{const name=b.dataset.move;const press=e=>{e.preventDefault();b.setPointerCapture?.(e.pointerId);keys[name]=true;b.classList.add("held")};const release=e=>{keys[name]=false;b.classList.remove("held")};b.addEventListener("pointerdown",press);b.addEventListener("pointerup",release);b.addEventListener("pointercancel",release);b.addEventListener("lostpointercapture",release)});
  function draw(){
   const bg=ctx.createLinearGradient(0,0,0,height);bg.addColorStop(0,"#193651");bg.addColorStop(1,"#86b4c7");ctx.fillStyle=bg;ctx.fillRect(0,0,width,height);
   for(let i=0;i<34;i++){ctx.fillStyle="#eaf9ff9a";ctx.beginPath();ctx.arc((i*73+20-camera*.16)%width,(i*31+12)%215,1+(i%3)*.65,0,Math.PI*2);ctx.fill()}
   ctx.fillStyle="#abcbd9";ctx.beginPath();ctx.moveTo(0,290);for(let x=0;x<=width;x+=60)ctx.lineTo(x,267+14*Math.sin(x/90+camera/300));ctx.lineTo(width,height);ctx.lineTo(0,height);ctx.fill();
   for(const a of platforms){const x=a.x-camera;ctx.fillStyle="#436b80";ctx.fillRect(x,a.y,a.w,a.h);ctx.fillStyle="#e3f4f2";ctx.fillRect(x,a.y,a.w,7);ctx.fillStyle="#abcfdc";ctx.fillRect(x,a.y+7,a.w,3)}
   ctx.font="25px system-ui";ctx.textAlign="center";for(const g of gifts)if(!g.collected)ctx.fillText("🎁",g.x-camera,g.y+10);
   ctx.font="29px system-ui";ctx.fillText("☃️",p.x-camera+11,p.y+26);
   if(won){ctx.fillStyle="#122842ce";ctx.fillRect(0,0,width,height);ctx.fillStyle="#ffe2a2";ctx.font="bold 29px system-ui";ctx.fillText("Все подарки собраны!",width/2,height/2);ctx.font="17px system-ui";ctx.fillText("С Новым 2027 годом!",width/2,height/2+33)}
  }
  function show(){hud.textContent="Подарки: "+gifts.filter(x=>x.collected).length+" / "+gifts.length+(won?" · Победа!":"")}
  function frame(ms){if(!playing||closed)return;const dt=Math.min(2.2,(ms-lastTime)/16.67||1);lastTime=ms;p.vx=(keys.right?3.9:0)-(keys.left?3.9:0);if(keys.jump&&p.ground&&!jumpHold){p.vy=-11.7;p.ground=false;}jumpHold=keys.jump;const previous=p.y+28;p.x=Math.max(0,Math.min(world-27,p.x+p.vx*dt));p.vy+=.46*dt;p.y+=p.vy*dt;p.ground=false;if(p.vy>=0)for(const a of platforms){if(p.x+22>a.x&&p.x<a.x+a.w&&previous<=a.y+2&&p.y+28>=a.y){p.y=a.y-28;p.vy=0;p.ground=true;break}}
  if(p.y>height+65){p.x=24;p.y=270;p.vy=0;p.ground=false;}
  for(const g of gifts)if(!g.collected&&Math.abs(p.x+11-g.x)<23&&Math.abs(p.y+14-g.y)<28){g.collected=true;show()}
  camera=Math.max(0,Math.min(world-width,p.x-width*.43));if(gifts.every(g=>g.collected)){won=true;playing=false;show();draw();return}draw();animationFrame=requestAnimationFrame(frame)}
  function init(){stop();p={x:24,y:270,vx:0,vy:0,ground:false};gifts=giftStarts.map(g=>({...g}));camera=0;lastTime=0;keys={left:false,right:false,jump:false};jumpHold=false;won=false;show();draw()}
  reset.addEventListener("click",()=>{init();playing=true;reset.textContent="Начать заново";animationFrame=requestAnimationFrame(frame)});init();
 }
 ({targets,memory,reaction,tictactoe,puzzle,hook,parkour}[key]||memory)();return()=>{closed=true;stop();cleanupEvents.forEach(fn=>fn())};
};
})();
