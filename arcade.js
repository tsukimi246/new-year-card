"use strict";
(()=>{
const names={cases:"Новогодний кейс",targets:"Снежный тир",memory:"Найди пару",reaction:"Новогодняя реакция",tictactoe:"Крестики-нолики",puzzle:"Зимние пятнашки"};
const dialog=document.getElementById("arcade-dialog"),content=document.getElementById("arcade-content"),title=document.getElementById("arcade-dialog-title");
let cleanup=null,lastButton=null;
function clear(){if(cleanup){cleanup();cleanup=null;}content.innerHTML="";}
document.querySelectorAll("[data-arcade]").forEach(b=>b.addEventListener("click",()=>{clear();lastButton=b;const key=b.dataset.arcade;title.textContent=names[key];dialog.showModal();cleanup=key==="cases"?window.startNewYearCases(content):window.startNewYearGame(key,content)}));
dialog.querySelector(".arcade-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("close",()=>{clear();lastButton?.focus()});
})();
