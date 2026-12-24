"use strict";
(()=>{
 const key="winter-card-appearance-v2",styles=["cinema","glass","minimal","vintage","neon"];let current="cinema";
 try{const saved=localStorage.getItem(key);if(styles.includes(saved))current=saved}catch{}
 const buttons=[...document.querySelectorAll("[data-select-style]")],scene=document.getElementById("scene"),hero=document.querySelector(".hero"),slot=document.getElementById("cinema-scene-slot");
 function apply(style){if(!styles.includes(style))return;document.body.dataset.style=style;buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.selectStyle===style)));if(style==="cinema"){if(scene.parentElement!==slot)slot.append(scene)}else if(scene.parentElement!==hero)hero.append(scene);try{localStorage.setItem(key,style)}catch{}}
 buttons.forEach(b=>b.addEventListener("click",()=>apply(b.dataset.selectStyle)));apply(current);
})();
