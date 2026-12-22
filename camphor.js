"use strict";
let jumping=false;
for(let i=0;i<3;i++) BG["root"+i]="./assets/root"+i+".jpg";
PHOTOS.push({image:BG.root1,ts:"入夜",cap:"石階旁的老樟樹。"});
const narr=(text,opt={},when)=>({...L("旁白",text,opt),when});
const choice=(label,flag,to,fog=0,trust=0)=>({label,flag,to,fog,trust});
function grove(id,title,lines,choices,bg="root0"){
 SCENES[id]={bg,card:["霧鎖嶺 · 舊山徑",title],lines,choices};
}
SCENES.s05b.choices.forEach(c=>c.to="ankle");
grove("ankle","一袋餅乾",[
 narr("霧濃得看不見石階。老吳踩空，扶著膝蓋坐了下來。"),
 narr("阿澈翻出急救包，底下壓著一包鹹餅乾。老吳的腳踝已經腫了。")
],[choice("停下來包紮，得在霧裡多留一會兒","boundAnkle","stump",4,1),choice("趁還看得見路，攙他慢慢走","limp","stump")],SCENES.s05b.bg);
grove("stump","樹頭伯",[
 narr("繃帶固定住了腳踝。再抬頭，手電筒只照得到眼前兩級石階。",{voiceFile:"NAR-BANDAGE-01-v38"},"boundAnkle"),
 narr("老吳把半身的重量都靠在阿澈肩上。",{},"limp"),
 narr("雷劈斷的老樟樹頭，腰間纏著褪色紅布。生鏽的香腳旁，還黏著半張金紙。"),
 L("林學姐","我們社裡叫祂樹頭伯。別坐、別用手指，紅布跟供品都別碰。低頭講聲借過就好。"),
 narr("老吳沒聽清楚，往樹頭一靠，屈膝就要坐下。")
],[choice("拉住他，低聲說「樹頭伯借過」","courtesy","negative"),choice("讓他坐一會兒，腳真的撐不住了","seated","negative",18),choice("留下最後一包鹹餅乾，求祂指路","fed","negative",3)]);
grove("negative","快門",[
 narr("老吳站穩了。五雙鞋沿著樹根外緣走。",{},"courtesy"),
 narr("嘎吱。老吳起身，霧猛地合攏。每走十步，背後就響一次。第三次，又是那半張金紙。",{wood:true},"seated"),
 narr("阿澈把餅乾擱在乾石上。風掀開一角紅布，底下是兩條一模一樣的岔路。肚子開始叫了。",{},"fed"),
 narr("阿哲回身，按下快門。",{snapRoot:true}),
 L("阿哲","……欸，剛剛樹頭後面，有站人嗎？"),
 L("樹頭伯","……坐久矣，就莫落山矣……",{gloss:"坐久了，就別下山了。",wood:true}),
 narr("阿哲把相機遞過來。盯著紅布上方，那塊樹皮慢慢有了深淺。",{bg:"root0",develop:true,photo:6}),
 narr("阿澈抬頭。樹後沒有人。",{bg:"root0"}),
 narr("再低頭，那雙扒著樹皮的手還在原處。老伯的臉，卻快貼到鏡頭了。",{bg:"root2"})
],[choice("給大家看，讓老吳知道自己靠著什麼","openFrame","lamp",5,2),choice("只和阿哲核對，讓老吳安心走","privateFrame","lamp",0,-1)]);
grove("lamp","光圈之外",[
 narr("老吳不敢再靠樹。學姐讓大家排成一列，誰也別離開光圈。",{},"openFrame"),
 narr("老吳看見兩人交頭接耳，推開阿澈的手，說他自己能走。",{},"privateFrame"),
 narr("阿澈取出撿來的紅絲帶，比對相片。樹上的布結打在左邊，手上這截卻是右邊。",{compareRibbon:true},"tookRibbon"),
 narr("阿哲要收相機，騰不出手照腳下。阿澈手上的光只夠照一個人。")
],[choice("把手電筒塞給阿哲，自己摸黑扶老吳","lent","fork"),choice("自己照著腳下，讓阿哲跟緊背包","kept","fork")]);
grove("fork","兩道車轍",[
 narr("阿哲先照見了岔路。阿澈卻絆了一跤，掌心全是碎石。",{},"lent"),
 narr("阿澈避開了碎石。背後相機撞上石階，阿哲蹲下來找電池蓋。",{},"kept"),
 narr("兩條路上都有隊友的聲音。等在這裡，老吳的腳只會更腫。")
],[choice("留在原地，等五人都碰到彼此再走","waitFive","sMos",4,1),choice("分兩路搶時間，喊全名聯絡","scatter","sMos",34,-2)]);
const scatterSurvivedReaction={"bg":"root0","cast":"","sixth":null,"grade":"cold","lines":[["旁白","五個人的全名在霧裡疊成一片。等大家重新碰到彼此，每個人都說，剛才有人用自己的聲音應了一聲。",{"recordingCue":"V52-NAR-SCATTER-01","voiceFile":"V52-NAR-SCATTER-01-v53"}],["林學姐","名字都喊出去了。等一下不管誰叫你，都別應。",{"recordingCue":"V52-LIN-SCATTER-01","voiceFile":"V52-LIN-SCATTER-01-v53"}]]};
function trailOutcome(f,fog){
 if(f.scatter&&f.seated&&fog>=55)return "voices";
 if(f.scatter&&f.kept&&f.privateFrame)return "battery";
 if(f.scatter&&f.limp&&f.lent)return "ankleLost";
 return "sMos";
}
for(const [id,title,kind,lines,text] of [
 ["voices","一人一條路","全隊失蹤",["樹頭又嘎吱一響。老吳喊了全名。霧裡，蓑衣老人抬手指向林子。","五個人各自聽見最熟悉的聲音，往不同方向走去。搜救隊推開木屋，裡頭空無一人。","桌上的相機多了五張照片。五張熟悉的新臉，一張比一張更像樹皮。"],"五個人都沒下山。空木屋裡，只剩一臺裝著五張新面孔的相機。"],
 ["battery","電池蓋","阿哲失蹤",["沒人知道阿哲為什麼不肯放下相機。等阿澈把光照回去，石階上只剩電池蓋。","阿澈、學姐、老吳和小彤活著下了山。四人的合照裡，霧中有個舉著相機的輪廓。"],"阿哲沒入鏡。每次沖洗那張四人合照，霧裡的手就舉得更高。"],
 ["ankleLost","半卷繃帶","老吳失蹤",["阿澈掌心一疼，沒能拉住跛腳的老吳。光在另一條路上，等阿哲折返，坡下只剩鞋印。","阿澈、學姐、小彤和阿哲活著下山。合照少了老吳，霧裡有個彎腰揉腳的輪廓。"],"學姐把沒用上的繃帶收回急救包。此後每次出隊，都有人替老吳多帶一卷。"]
]){
 const no=String(ENDING_ORDER.push(id));
 ENDINGS[id]={no,title:"結局 "+no+" · "+title,kind,text};
 SCENES[id]={bg:id==="voices"?"mosHut":"root0",lines:lines.map(t=>narr(t)),ending:id};
}
const hints="天亮時還能握手嗎|有人欠孩子一句實話|霧知道你的名字|誰來接你走那段下坡路|兩件東西沾過同一雙手|門外的人也記得你|鏡頭內外只隔一層玻璃|水聲會帶路嗎|伸出去的手空了|白灰有裡外之分|橋要收過路費|數字也能出賣人|病床邊的守護|回程的兩點光|木板後有人等著|消失的不只影像|水邊的閃光|真話也會傷人|四份筆錄一樣長|一句話有先後|繩子的另一端有人|紙上的墨還沒乾|她的腳步對嗎|有人把證據帶下山|木頭記得每個名字|黑暗裡掉了一件小東西|急救包裡少用了什麼".split("|");
$("#endingGalleryBtn").textContent="結局圖鑑（"+ENDING_ORDER.length+" 種）";
$("#galleryBtn").textContent="查看 "+ENDING_ORDER.length+" 種結局";
let deltaTimer;
function changeNote(f,t){
 clearTimeout(deltaTimer);
 const el=$("#delta");
 el.textContent=[f&&"霧氣"+(f>0?"+":"")+f,t&&"信任"+(t>0?"+":"")+t].filter(Boolean).join("　");
 deltaTimer=setTimeout(()=>el.textContent="",1300);
}
function groveCue(o,line,epoch){
 const here=()=>currentLine===line&&sceneEpoch===epoch;
 if(o.develop&&!jumping)setTimeout(()=>{if(here())setBg("root1")},800);
 if(fast||restoring||!scareOn)return;
 if(o.snapRoot){
  originalAudio.duck(.61,.01,.02);
  if(soundOn)sfxShutter();
  if(!REDUCED)$("#veil").animate([{opacity:.17},{opacity:0}],190);
 }
 if(o.wood&&soundOn)originalAudio.one("sfx-door-old-creak",.25*scareVol,null,null,true);
 if(o.wood||o.snapRoot)setTimeout(()=>{if(here()&&soundOn&&scareOn)blip(92,.49,.12*scareVol)},o.snapRoot?510:0);
}
const newScenes=["ankle","stump","negative","lamp","fork","voices","battery","ankleLost"];
for(const id of newScenes)for(const l of SCENES[id].lines)if(!l.opt.voiceFile)l.opt.silent=true;
const inspect=$("#inspect"),frame=$("#photoFrame");
const traces={1:[.8,.54,"廟右側那抹紅色，離隊尾只剩一步。"],6:[.61,.44,"紅布上方有五根手指。樹洞裡的老伯正盯著鏡頭。"]};
let developTimer;
function prepareTrace(){
 clearTimeout(developTimer);
 inspect.hidden=!traces[photoIdx];
 inspect.disabled=photoIdx===6;
 if(photoIdx===6){
  $("#photoBg").style.backgroundImage="url("+BG.root0+")";
  developTimer=setTimeout(()=>{
   $("#photoBg").style.backgroundImage="url("+BG.root1+")";
   inspect.disabled=false;
  },800);
 }
}
function discover(){
 const [x,y,caption]=traces[photoIdx];
 $("#photoCap").textContent=caption;
 setPhotoZoom(true);
 const v=$("#photoZoomView");
 v.scrollLeft=v.scrollWidth*x-v.clientWidth/2;v.scrollTop=v.scrollHeight*y-v.clientHeight/2;
 const key="detail"+photoIdx;
 if(!state.clues[key])addClue(key);
 if(state.flags[key])return;
 state.flags[key]=true;

 if(scareOn&&!REDUCED)navigator.vibrate?.(24);
}
inspect.onclick=discover;
frame.addEventListener("click",e=>{
 if(inspect.hidden||inspect.disabled)return;
 const [x,y]=traces[photoIdx],img=$("#photoZoomView img"),r=$("#photoBg").getBoundingClientRect();
 const scale=Math.min(r.width/img.naturalWidth,r.height/img.naturalHeight);
 if(Math.abs(e.clientX-r.left-r.width/2-(x-.5)*scale*img.naturalWidth)<42&&Math.abs(e.clientY-r.top-r.height/2-(y-.5)*scale*img.naturalHeight)<48)discover();
});
const jump=$("#jump");
$("#settingsBtn").addEventListener("click",()=>{
 jump.hidden=!Object.keys(unlockedEndings).length;
 jump.disabled=awaitingChoice||pendingScene;
 jump.textContent=state.scene==="s00"?"跳過序章":"跳到下一個選擇";
});
jump.onclick=()=>{
 $("#settingsOverlay").classList.remove("on");
 if(!started||awaitingChoice||pendingScene||document.querySelector(".overlay.on"))return;
 jumping=true;fast=true;
 try{while(!awaitingChoice&&!pendingScene&&started&&!document.querySelector(".overlay.on")){
  clearTimeout(typeTimer);typing=false;stopVoice();textEl.textContent=currentLine.text;
  advance();
 }
 }finally{jumping=false;fast=false;clearTimeout(skipTimer)}
};

for(const [i,[x,y,d]] of Object.entries(traces)){
 CLUES["detail"+i]={img:PHOTOS[i].image,ic:"相",t:i==="6"?"樹皮下的手":"隊尾的紅影",src:"相簿放大檢視",d,short:d,kind:"沿途紀錄"};
}

// Keep the entire print in view until the player advances.
for(const [id,no,alt] of [
 ["battery",26,"老吳、小彤、林學姐和阿澈站在山徑前。霧裡的阿哲舉起相機。"],
 ["ankleLost",27,"小彤、林學姐、阿哲和阿澈站在山徑前。霧裡的老吳彎腰扶著腳。"]
]){
 const photo=PHOTOS.push({image:"./assets/group"+no+".jpg",ts:"清晨",cap:alt})-1;
 Object.assign(SCENES[id].lines.at(-1).opt,{photo,groupPrint:true,holdEnding:true});
}
