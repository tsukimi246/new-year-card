"use strict";
(()=>{
const names={fishing:"Новогодняя рыбалка",durak:"Новогодний дурак",chess:"Новогодние шахматы",match:"Три в ряд",flight:"Полёт Деда Мороза",cases:"Новогодний кейс",upgrade:"Мастерская подарков",targets:"Снежный тир",sudoku:"Зимнее судоку",reaction:"Новогодняя реакция",tictactoe:"Крестики-нолики",puzzle:"Зимние пятнашки",hook:"Праздничный хук",parkour:"Снежный паркур"};
const dialog=document.getElementById("arcade-dialog"),content=document.getElementById("arcade-content"),title=document.getElementById("arcade-dialog-title");
let cleanup=null,lastButton=null;
function clear(){if(cleanup){cleanup();cleanup=null;}content.innerHTML="";}
document.querySelectorAll("[data-arcade]").forEach(b=>b.addEventListener("click",()=>{clear();lastButton=b;const key=b.dataset.arcade;title.textContent=names[key];dialog.showModal();cleanup=key==="cases"?window.startNewYearCases(content):key==="upgrade"?window.startNewYearUpgrade(content):key==="sudoku"?window.startNewYearSudoku(content):key==="fishing"?window.startNewYearFishing(content):key==="durak"?window.startNewYearDurak(content):key==="chess"?window.startNewYearChess(content):key==="match"?window.startNewYearMatch(content):key==="flight"?window.startNewYearFlight(content):window.startNewYearGame(key,content)}));
dialog.querySelector(".arcade-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",()=>{clear();lastButton?.focus()});
})();
