"use strict";
(()=>{
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const descriptions={
 targets:"За 20 секунд попади по как можно большему числу снежинок. Нажимай пальцем или мышью!",
 memory:"Переворачивай две карточки и находи одинаковые картинки. Найди все шесть пар.",
 reaction:"Нажми «Старт», дождись зелёного сигнала и коснись игровой зоны как можно быстрее.",
 tictactoe:"Сыграй за снежинку против ёлочки. Собери три символа в ряд.",
 puzzle:"Перемести плитки по пустой клетке и собери числа по порядку от 1 до 8."
};
window.startNewYearGame=(key,root)=>{
 let timeouts=[],intervals=[],closed=false;
 const later=(fn,ms)=>{const id=setTimeout(()=>{if(!closed)fn()},ms);timeouts.push(id);return id;};
 const every=(fn,ms)=>{const id=setInterval(()=>{if(!closed)fn()},ms);intervals.push(id);return id;};
 function stop(){timeouts.forEach(clearTimeout);intervals.forEach(clearInterval);timeouts=[];intervals=[];}
 const markup=(screen,btn="Начать заново")=>{root.innerHTML='<p class="mg-description">'+descriptions[key]+'</p><div class="mg-hud" aria-live="polite"></div><div class="mg-board">'+screen+'</div><button class="primary mg-reset">'+btn+'</button>';return {hud:root.querySelector(".mg-hud"),board:root.querySelector(".mg-board"),reset:root.querySelector(".mg-reset")}};
 function targets(){
  const {hud,board,reset}=markup('<div class="mg-arena"><div class="mg-target-info">Готов к снежному бою?</div></div>',"Старт");
  const arena=board.firstElementChild;let score=0,remaining=20,playing=false,deadline=0,target=null;
  function show(){hud.textContent="Очки: "+score+" · Время: "+remaining+" сек.";}
  function spawn(){arena.innerHTML="";target=document.createElement("button");target.className="mg-target";target.textContent="❄";target.setAttribute("aria-label","Попасть по снежинке");target.style.left=(7+Math.random()*77)+"%";target.style.top=(10+Math.random()*64)+"%";target.addEventListener("click",()=>{if(!playing)return;score++;show();spawn()});arena.append(target);}
  reset.addEventListener("click",()=>{stop();score=0;remaining=20;playing=true;deadline=Date.now()+20000;reset.textContent="Начать заново";show();spawn();every(()=>{remaining=Math.max(0,Math.ceil((deadline-Date.now())/1000));show();if(!remaining){playing=false;stop();arena.innerHTML='<div class="mg-target-info">Раунд закончен!<br><strong>'+score+'</strong> попаданий</div>'}},100)});show();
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
 ({targets,memory,reaction,tictactoe,puzzle}[key]||memory)();return()=>{closed=true;stop()};
};
})();
