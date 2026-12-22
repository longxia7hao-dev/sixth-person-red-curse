"use strict";
const tornPhoto=(()=>{
 const modal=document.createElement("dialog");
 modal.id="torn";
 modal.setAttribute("aria-labelledby","tearTitle");
 modal.innerHTML=`<h2 id="tearTitle">木屋舊合照</h2>
 <section id="offer"><p>信封底下，四片相紙黏在一起。還有三片滑進了暗處。</p>
 <button id="assemble">拼回合照</button></section>
 <section id="search" hidden>
 <p>點按或拖動光束，照到紙片再點它。<br>也可選方向，再按拾取。　<b id="total"></b></p>
 <div id="room" aria-hidden="true"><img id="pane" hidden alt="" src="./assets/red-girl-cabin-window-v2.webp"><div id="shade"></div></div>
 <p id="found" role="status"></p>
 <div class="tools" id="directions"><button aria-label="照向桌底">桌底</button><button aria-label="照向牆角">牆角</button><button aria-label="照向地板">地板</button><button aria-label="照向窗邊">窗邊</button></div>
 <button id="collect">拾取相紙</button><button id="toTable" hidden>拼回合照</button>
 </section>
 <section id="tabletop" hidden>
 <p id="tearHelp">比對破口與水痕。拖曳或點選一片，再點上排放置。點兩片可交換。</p>
 <div class="tearRow" id="slots" role="group" aria-label="拼合區，從左至右"></div>
 <p id="tearStatus" role="status"></p>
 <div class="tearRow" id="scraps" role="group" aria-label="散落的相紙"></div>
 <div class="tools"><button id="takeBack">取回選片</button><button id="mix">重排碎片</button></div>
 </section>
 <section id="whole" hidden><img alt="拼回的舊合照背面"><p tabindex="-1"></p></section>
 <button id="putAway">先收起來</button>`;
 document.body.append(modal);
 const get=id=>modal.querySelector("#"+id);
 const saveProgress=()=>{if(typeof autoPersist==="function")autoPersist()};
 const edges=["平直紙邊","上端缺口","中段雙折","下端斜口","上段雙折","腰部深口","下段雙折","平直紙邊"];
 const positions=[[.18],[.44,.55],[.84],[.23,.32],[.61],[.72,.82]];
 let paper,paths,selected=-1,drag,after,tiles;
 function makePaper(){
  const c=document.createElement("canvas"); c.width=1400;c.height=680;
  const g=c.getContext("2d");
  const grain=g.createImageData(c.width,c.height);
  for(let i=0;i<grain.data.length;i+=4){
   const x=i/4%1400,y=Math.floor(i/5600);
   const n=219+Math.random()*21-38*Math.exp(-Math.min(x,y,1399-x,679-y)/45)+6*Math.sin(x/158+y/135);
   grain.data.set([n,n-29,n-77,255],i);
  }
  g.putImageData(grain,0,0);
  g.strokeStyle="#78431760";g.lineWidth=5;g.strokeRect(29,29,1342,622);
  for(const [x,y,r] of [[275,50,195],[1070,490,256],[1320,590,83]]){
   const stain=g.createRadialGradient(x,y,0,x,y,r);
   stain.addColorStop(0,"#8a42140d");stain.addColorStop(.92,"#71330620");stain.addColorStop(.96,"#71330655");stain.addColorStop(1,"#71330600");
   g.fillStyle=stain;g.fillRect(0,0,1400,680);
  }
  g.save();g.translate(74,145);g.rotate(-.025);
  g.fillStyle="#40332b";g.font='74px "Kaiti TC","STKaiti","DFKai-SB",serif';
  ["民國三十六年　霧鎖嶺採野菜","在木屋歇腳。她帶女兒來，","孩子沒有登記。後門木框歪了，","得走前門。"].forEach((s,i)=>g.fillText(s,12*i,143*i,1210));
  g.restore();
  g.strokeStyle="#6937118c";g.lineWidth=6;g.beginPath();g.moveTo(45,484);g.quadraticCurveTo(295,453,569,481);g.stroke();
  paper=c.toDataURL();modal.querySelector("#whole img").src=paper;
  const seams=Array.from({length:8},(_,i)=>Array.from({length:81},(_,j)=>{
   const y=j/80;
   let x=i*200;
   if(i>0&&i<7){
    x+=Math.sin(j*.42+i)*7+Math.random()*12-6;
    for(const p of positions[i-1])x+=(i%2?1:-1)*Math.max(0,1-Math.abs(y-p)/.052)*44;
   }
   return [x,y*680];
  }));
  paths=Array.from({length:7},(_,i)=>'polygon('+seams[i].concat(seams[i+1].slice().reverse()).map(([x,y])=>((x-i*200+60)/320*100)+'% '+(y/6.8)+'%').join(',')+')');
 }
 function piece(i){
  const el=document.createElement("span");el.className="strip";
  el.style.backgroundImage="url("+paper+")";el.style.backgroundPosition=(i*200-60)/1080*100+"% center";
  el.style.clipPath=paths[i];return el;
 }
 function shuffled(){
  const a=[0,1,2,3,4,5,6];
  for(let i=6;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  if(a.every((n,i)=>n===i))a.reverse();
  return Array(7).fill(null).concat(a);
 }
 function reveal(){
  get("offer").hidden=get("tabletop").hidden=true;get("whole").hidden=false;
  get("tearTitle").textContent="合照背面的字";
  const p=modal.querySelector("#whole p");p.textContent=CLUES.oldGroup.excerpt.join(" ");
  get("putAway").textContent="收好合照";p.focus();
 }
 function draw(msg){
  const a=state.scraps.order;
  tiles.forEach((b,j)=>{
   const i=a[j],slot=j<7;
   b.replaceChildren();b.classList.toggle("filled",i!==null);
   b.setAttribute("aria-pressed",String(selected===j));
   b.setAttribute("aria-label",(slot?"拼合區":"散片區")+"第"+(j%7+1)+"格，"+(i===null?"空格":"左側"+edges[i]+"，右側"+edges[i+1]));
   if(i!==null)b.append(piece(i));
  });
  get("takeBack").disabled=selected<0||selected>=7;
  const count=a.slice(0,7).filter(n=>n!==null).length;
  get("tearStatus").textContent=msg||(count===7?"還有破口對不上，試著交換位置。":"已放 "+count+" / 7 片");
 }
 function move(j){
  const a=state.scraps.order;
  if(selected===j||selected<0){
   selected=selected===j||a[j]===null?-1:j;
   draw(selected<0?"":"已選取。再選一格放下或交換。");return;
  }
  [a[selected],a[j]]=[a[j],a[selected]];selected=-1;
  if(a.slice(0,7).every((v,i)=>v===i)){
   if(!state.scraps.done){state.scraps.done=true;blip(660,.14,.06)}
   reveal();
  }else draw();
  saveProgress();
 }
 function cancel(){
  if(!drag)return;
  drag.ghost.remove();drag=null;
 }
 tiles=Array.from({length:14},(_,j)=>{
  const b=document.createElement("button");b.type="button";b.dataset.cell=j;
  (j<7?get("slots"):get("scraps")).append(b);
  b.onclick=e=>{if(e.detail===0)move(j)};
  b.onpointerdown=e=>{
   if(e.button!==0||!e.isPrimary||drag)return;
   b.setPointerCapture(e.pointerId);
   const ghost=document.createElement("div");ghost.className="paperGhost";ghost.hidden=true;modal.append(ghost);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,ghost};
  };
  b.onpointermove=e=>{
   if(!drag||drag.id!==e.pointerId||state.scraps.order[j]===null)return;
   const {ghost,x,y}=drag;
   if(ghost.hidden&&Math.hypot(e.clientX-x,e.clientY-y)<7)return;
   if(ghost.hidden){
    ghost.hidden=false;ghost.append(piece(state.scraps.order[j]));
    ghost.style.width=b.offsetWidth+"px";ghost.style.height=b.offsetHeight+"px";
   }
   ghost.style.left=e.clientX+"px";ghost.style.top=e.clientY+"px";
  };
  b.onpointerup=e=>{
   if(!drag||drag.id!==e.pointerId)return;
   const to=tiles.indexOf(document.elementFromPoint(e.clientX,e.clientY)?.closest("button"));
   const moved=!drag.ghost.hidden;
   cancel();
   if(to<0)return;
   if(moved){if(to===j)return;selected=j;move(to)}
   else if(to===j)move(j);
  };
  b.onlostpointercapture=b.onpointercancel=e=>{if(drag?.id===e.pointerId)cancel()};
  b.onkeydown=e=>{
   const next={ArrowRight:j+1,ArrowLeft:j-1,ArrowDown:j+7,ArrowUp:j-7}[e.key];
   if(tiles[next]){e.preventDefault();tiles[next].focus()}
  };
  return b;
 });
 window.addEventListener("blur",()=>{cancel();beamPointer=null});
 modal.addEventListener("keydown",e=>{
  e.stopPropagation();
  if(e.key==="Escape"){e.preventDefault();close()}
 });
 modal.oncancel=e=>{e.preventDefault();close()};
 function close(){
  leaveRoom();cancel();modal.close();const cb=after;after=null;if(cb)cb();if(typeof autoPersist==="function")autoPersist();
 }
 const away=get("putAway");
 away.onclick=close;
 // A drag can suppress the next compatibility click on touch screens.
 let press=null;
 away.addEventListener("touchstart",e=>{press=e.touches.length===1?e.touches[0]:null},{passive:true});
 away.addEventListener("touchcancel",()=>{press=null});
 away.addEventListener("touchend",e=>{
  const from=press,t=e.changedTouches[0];press=null;
  if(!from||!e.cancelable||e.touches.length||from.identifier!==t.identifier)return;
  e.preventDefault();
  if(Math.hypot(t.clientX-from.clientX,t.clientY-from.clientY)<12&&
     document.elementFromPoint(t.clientX,t.clientY)===away)away.click();
 },{passive:false});
 get("mix").onclick=()=>{cancel();state.scraps.order=shuffled();selected=-1;draw("七片已重新打散。");saveProgress()};
 get("takeBack").onclick=()=>{if(selected>=0&&selected<7){const i=selected;move(state.scraps.order.indexOf(null,7));tiles[i].focus()}};
 const spots=[[.36,.72],[.88,.69],[.56,.90],[.79,.29]];
 const room=get("room"),windowFace=get("pane");
 let lit=-1,beamPointer=null,windowTimer,visit=0;
 const spent=new Set();
 function windowScare(){
  const record=state.scraps,key="hut-pane-"+state.hutRun,token=visit;
  record.window=3;saveProgress();
  if(spent.has(key))return;
  try{if(localStorage.getItem(key))return;localStorage.setItem(key,"1")}catch{}
  spent.add(key);
  if(!scareOn)return;
  let shown=false;
  const allowed=()=>token===visit&&modal.open&&!get("search").hidden&&scareOn&&!shown;
  const show=()=>{
   if(!allowed())return;
   shown=true;windowFace.hidden=false;
   get("found").textContent="玻璃上貼著一張小女孩的臉。";
   if(!REDUCED)windowTimer=setTimeout(()=>{windowFace.hidden=true},720);
  };
  if(soundOn&&scareVol>0){
   ensureAudio();originalAudio.one("sfx-girl-ward-close-cry",.78,show,show,true,allowed);
   setTimeout(show,450);
  }else show();
 }
 function aim(x,y){
  const s=state.scraps;
  room.style.setProperty("--x",100*x+"%");room.style.setProperty("--y",100*y+"%");
  const hit=spots.findIndex(([a,b],i)=>i===3?Math.abs(x-a)<.18&&Math.abs(y-b)<.16:Math.hypot(x-a,y-b)<.135);
  if(hit===lit)return;
  lit=hit;
  const has=hit>=0&&hit<3&&!s.found.includes(hit);
  room.querySelectorAll(".paperBit").forEach((el,i)=>el.hidden=!has||hit!==i);
  get("collect").disabled=!has;
  get("found").textContent=has?"光裡有一角相紙。":hit===3?"光落在玻璃上。":hit>=0?"這裡沒留下相紙。":"光束沿著木板移動。";
  if(hit===3){
   if(s.window===0)s.window=1;
   else if(s.window===2)windowScare();
  }else if(s.window===1)s.window=2;
  saveProgress();
 }
 function collect(){
  const s=state.scraps;
  if(lit<0||lit>2||s.found.includes(lit))return;
  s.found.push(lit);saveProgress();blip(510,.07,.04);
  room.querySelectorAll(".paperBit")[lit].hidden=true;
  get("collect").disabled=true;get("total").textContent=(4+s.found.length)+" / 7";
  get("found").textContent="收進信封，共 "+(4+s.found.length)+" 片。";
  if(s.found.length===3){
   get("toTable").hidden=false;get("collect").hidden=true;
   get("toTable").focus({preventScroll:true});
  }
 }
 function beam(e){
  const r=room.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
  if(x>=0&&x<=1&&y>=0&&y<=1)aim(x,y);
 }
 room.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  beamPointer={id:e.pointerId,x:e.clientX,y:e.clientY,was:lit,moved:false};
  room.setPointerCapture(e.pointerId);beam(e);
 };
 room.onpointermove=e=>{
  if(beamPointer?.id!==e.pointerId)return;
  if(Math.hypot(e.clientX-beamPointer.x,e.clientY-beamPointer.y)>6)beamPointer.moved=true;
  beam(e);
 };
 room.onpointerup=e=>{
  if(beamPointer?.id!==e.pointerId)return;
  const p=beamPointer;beamPointer=null;
  if(!p.moved&&lit===p.was&&lit>=0&&lit<3){
   const r=room.getBoundingClientRect(),[x,y]=spots[lit];
   if(Math.hypot(e.clientX-r.left-r.width*x,e.clientY-r.top-r.height*y)<29)collect();
  }
 };
 room.onpointercancel=room.onlostpointercapture=()=>beamPointer=null;
 modal.querySelectorAll("#directions button").forEach((b,i)=>{
  b.onclick=()=>{aim(...spots[i]);if(!get("collect").disabled)get("collect").focus({preventScroll:true})};
  if(i===3)return;
  const piece=document.createElement("i");piece.className="paperBit";piece.hidden=true;
  piece.style.left=spots[i][0]*100+"%";piece.style.top=spots[i][1]*100+"%";room.append(piece);
 });
 get("collect").onclick=collect;
 function leaveRoom(){
  visit++;beamPointer=null;clearTimeout(windowTimer);windowFace.hidden=true;
  get("search").hidden=true;
 }
 function table(){
  leaveRoom();get("tearTitle").textContent="木屋舊合照";
  get("tabletop").hidden=false;draw();tiles[state.scraps.order.findIndex(i=>i!==null)].focus();
 }
 get("toTable").onclick=table;
 function search(){
  get("offer").hidden=true;get("putAway").textContent="收起，稍後繼續";
  if(state.scraps.found.length===3){table();return}
  get("tearTitle").textContent="木屋探照";get("search").hidden=false;
  get("total").textContent=(4+state.scraps.found.length)+" / 7";
  get("toTable").hidden=true;get("collect").hidden=false;
  lit=-2;aim(.42,.42);get("directions").firstElementChild.focus({preventScroll:true});
 }
 get("assemble").onclick=search;
 function open(cb){
  if(!paper)makePaper();
  selected=-1;after=cb;stopVoice();clearNotice();
  state.hutRun??=Date.now().toString(36);
  state.scraps??={found:[],window:0,order:shuffled(),done:false,legacy:!cb};
  get("tearTitle").textContent="木屋舊合照";get("offer").hidden=false;get("whole").hidden=get("tabletop").hidden=true;
  get("putAway").textContent="先收起來";modal.showModal();
  saveProgress();
  if(state.scraps.done)reveal();else if(!cb||state.scraps.found.length)get("assemble").click();else get("assemble").focus();
 }
 $("#clueList").addEventListener("click",e=>{if(e.target.id==="openScraps")open()});
 return {open,locked:()=>state.scraps&&!state.scraps.done&&!state.scraps.legacy};
})();
