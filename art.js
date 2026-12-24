"use strict";
(()=>{
const names=["gift","tree","star","stocking","cookie","bell","reindeer","teddy","wand","snowflake","snowman","target","hook","mountain","sudoku","lightning","tictactoe","puzzle","letter","moon","cracker","firework","garland","aurora","bow"];
const atlas=new Image();atlas.src="holiday-atlas.webp";const get=name=>Math.max(0,names.indexOf(name));
window.holidayArt=name=>'<span class="art" data-art="'+(names.includes(name)?name:"gift")+'" aria-hidden="true"></span>';
window.holidaySVG=(name,x,y,w,h)=>{const i=get(name),col=i%5,row=Math.floor(i/5);return '<svg x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" viewBox="'+col*200+' '+row*200+' 200 200" overflow="hidden"><image href="holiday-atlas.webp" width="1000" height="1000" preserveAspectRatio="none"/></svg>'};
window.drawHolidayArt=(ctx,name,x,y,w,h)=>{if(atlas.complete&&atlas.naturalWidth){const i=get(name),cell=atlas.naturalWidth/5;ctx.drawImage(atlas,i%5*cell,Math.floor(i/5)*cell,cell,cell,x,y,w,h);}else{ctx.fillStyle="#e4c992";ctx.fillRect(x+5,y+5,w-10,h-10)}};
})();
