(()=>{
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const maps={
 Dockyard:{label:"DOCKYARD",grid:["111111111111","100000000001","101110011101","100010000001","101010110101","100000000001","101101010101","100001000001","101101110101","100000000001","111111111111"],colors:["#263c42","#7c6a52","#b48b65"]},
 Foundry:{label:"FOUNDRY",grid:["111111111111","100000000001","101011110101","100010000001","101010110101","100000000001","101101011101","100001000001","101111010101","100000000001","111111111111"],colors:["#333b3c","#65564a","#bd6c32"]},
 Outpost:{label:"OUTPOST",grid:["111111111111","100000000001","101110010101","100000000001","101011110101","100010000001","101010110101","100000000001","101101110101","100000000001","111111111111"],colors:["#35433a","#6b6650","#a57a42"]}
};
const modes=["TEAM DEATHMATCH","FREE-FOR-ALL","DOMINATION","GUN GAME"];
const state={map:"Dockyard",mode:0,humans:1,bots:5,difficulty:"NORMAL",limit:30,time:8,health:100,classes:["ASSAULT","RANGER","SUPPORT","RECON"],loadout:0};
let game=null,raf=0,last=0,paused=false,menuFocus=0;
function drawPreview(){const c=$("#preview"),ctx=c.getContext("2d"),r=c.getBoundingClientRect();c.width=r.width*devicePixelRatio;c.height=r.height*devicePixelRatio;ctx.scale(devicePixelRatio,devicePixelRatio);let w=r.width,h=r.height;let g=maps[state.map].grid;ctx.fillStyle="#24343a";ctx.fillRect(0,0,w,h);for(let y=0;y<g.length;y++)for(let x=0;x<g[y].length;x++){if(g[y][x]==="1"){ctx.fillStyle=(x+y)%2?"#394447":"#59605b";ctx.fillRect(x*w/g[0].length,y*h/g.length,w/g[0].length+1,h/g.length+1);ctx.fillStyle="#ffffff12";ctx.fillRect(x*w/g[0].length,y*h/g.length,w/g[0].length,2)}}ctx.fillStyle="#d17a3d";ctx.fillRect(w*.15,h*.25,7,7);ctx.fillRect(w*.7,h*.65,7,7)}
let lastControllerCount=-1;
function renderSlots(){let names=["User","Player 2","Player 3","Player 4"];let connected=window.BlackoutGamepad?window.BlackoutGamepad.devices():[];$("#playerHeading").textContent=state.humans+" Player"+(state.humans>1?"s":"")+" (4 Max)";$("#slots").innerHTML=Array.from({length:state.humans},(_,i)=>'<div class="slot"><span class="num">'+(i+1)+'</span><span class="name">'+names[i]+'</span><small>'+(connected[i]?'CONTROLLER':'KEYBOARD')+'</small></div>').join("");$("#addHint").textContent=connected.length?connected.length+" CONTROLLER"+(connected.length>1?"S":"")+" DETECTED · SPLIT SCREEN READY":(state.humans<4?"Connect a controller for Split Screen":"4 local players ready");$("#mapName").textContent=maps[state.map].label;$("#modeName").textContent=modes[state.mode];drawPreview()}
function syncControllers(){let count=window.BlackoutGamepad?window.BlackoutGamepad.count():0;if(count!==lastControllerCount){lastControllerCount=count;if(!game&&count>0)state.humans=Math.max(state.humans,Math.min(4,count));if(!game)renderSlots()}}
window.addEventListener("gamepadconnected",syncControllers);
window.addEventListener("gamepaddisconnected",syncControllers);
setInterval(syncControllers,400);
function openDialog(title,fields){$("#dialogTitle").textContent=title;$("#dialogBody").innerHTML=fields;$("#dialogPanel").classList.remove("hidden")}
function closeDialog(){$("#dialogPanel").classList.add("hidden")}
function menuAction(a){
 if(a==="start"){startMatch();return}
 if(a==="setup"){openDialog("SETUP GAME",'<label>Map<select id="fMap">'+Object.keys(maps).map(k=>'<option '+(k===state.map?'selected':'')+'>'+k+'</option>').join("")+'</select></label><label>Game mode<select id="fMode">'+modes.map((m,i)=>'<option value="'+i+'" '+(i===state.mode?'selected':'')+'>'+m+'</option>').join("")+'</select></label><label>Score limit<select id="fLimit">'+[15,20,30,40,50].map(v=>'<option '+(v===state.limit?'selected':'')+'>'+v+'</option>').join("")+'</select></label><label>Time limit<select id="fTime">'+[5,8,10,15,20].map(v=>'<option '+(v===state.time?'selected':'')+'>'+v+' min</option>').join("")+'</select></label>');}
 if(a==="bots"){openDialog("SETUP BOTS",'<label>Local players<select id="fHumans">'+[1,2,3,4].map(v=>'<option '+(v===state.humans?'selected':'')+'>'+v+'</option>').join("")+'</select></label><label>Number of bots<select id="fBots">'+[0,1,2,3,4,5,6,7,8].map(v=>'<option '+(v===state.bots?'selected':'')+'>'+v+'</option>').join("")+'</select></label><label>Bot difficulty<select id="fDiff">'+["EASY","NORMAL","HARD","VETERAN"].map(v=>'<option '+(v===state.difficulty?'selected':'')+'>'+v+'</option>').join("")+'</select></label><p style="color:#aaa">Bots fill the opposing team. Local players share the same arena and each receive an independent view.</p>');}
 if(a==="class"){openDialog("CREATE A CLASS",'<label>Primary weapon<select id="fClass">'+state.classes.map((v,i)=>'<option value="'+i+'" '+(i===state.loadout?'selected':'')+'>'+v+'</option>').join("")+'</select></label><label>Sidearm<select><option>9MM COMPACT</option><option>HEAVY PISTOL</option></select></label><label>Perk<select><option>QUICK HANDS</option><option>SCAVENGER</option><option>LIGHTWEIGHT</option></select></label><p style="color:#aaa">Loadout choices change your weapon profile in the match.</p>');}
 if(a==="streaks"){openDialog("SCORESTREAKS",'<label>3 eliminations<select><option>UAV PULSE</option><option>RADAR SWEEP</option></select></label><label>5 eliminations<select><option>SUPPLY DROP</option><option>COUNTER PULSE</option></select></label><label>8 eliminations<select><option>ORBITAL STRIKE</option><option>ATTACK DRONE</option></select></label>');}
}
$("#mainNav").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;menuFocus=Array.from($("#mainNav").querySelectorAll("button")).indexOf(b);$("#mainNav").querySelectorAll("button").forEach(x=>{x.classList.toggle("active",x===b);x.classList.remove("gamepad-focus")});menuAction(b.dataset.action)});
$("#cancelDialog").onclick=closeDialog;$("#saveDialog").onclick=()=>{const val=id=>$("#"+id)?.value;if(val("fMap"))state.map=val("fMap");if(val("fMode")!==undefined)state.mode=+val("fMode");if(val("fLimit"))state.limit=+val("fLimit");if(val("fTime"))state.time=parseInt(val("fTime"));if(val("fHumans"))state.humans=+val("fHumans");if(val("fBots")!==undefined)state.bots=+val("fBots");if(val("fDiff"))state.difficulty=val("fDiff");if(val("fClass")!==undefined)state.loadout=+val("fClass");renderSlots();closeDialog()};
const layouts={1:"1fr",2:"repeat(2,1fr)",3:"repeat(2,1fr)",4:"repeat(2,1fr)"};
const controls=[
 {f:"W/S move · A/D strafe · ←/→ aim · SPACE fire · R reload",up:"KeyW",down:"KeyS",left:"KeyA",right:"KeyD",turnL:"ArrowLeft",turnR:"ArrowRight",fire:"Space",reload:"KeyR"},
 {f:"I/K move · J/L strafe · U/O aim · P fire · H reload",up:"KeyI",down:"KeyK",left:"KeyJ",right:"KeyL",turnL:"KeyU",turnR:"KeyO",fire:"KeyP",reload:"KeyH"},
 {f:"NUM 8/5 move · 4/6 strafe · 7/9 aim · 0 fire · . reload",up:"Numpad8",down:"Numpad5",left:"Numpad4",right:"Numpad6",turnL:"Numpad7",turnR:"Numpad9",fire:"Numpad0",reload:"NumpadDecimal"},
 {f:"T/G move · F/H strafe · R/Y aim · V fire · B reload",up:"KeyT",down:"KeyG",left:"KeyF",right:"KeyH",turnL:"KeyR",turnR:"KeyY",fire:"KeyV",reload:"KeyB"}
];
const keys={};
window.addEventListener("keydown",e=>{keys[e.code]=true;if(["Space","ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].includes(e.code))e.preventDefault();if(e.code==="Escape"&&game)togglePause()});
window.addEventListener("keyup",e=>keys[e.code]=false);
let menuAxisDirection=0,menuAxisNext=0;
function handleMenuGamepad(){
 if(game||!window.BlackoutGamepad||!$("#controllerPanel").classList.contains("hidden"))return;
 const pad=window.BlackoutGamepad.poll()[0];if(!pad)return;
 const b=pad.justPressed||[],now=Date.now(),axis=pad.axes?.[1]||0,axisDir=axis<-.55?-1:axis>.55?1:0;
 let direction=b[12]?-1:b[13]?1:0;
 if(!direction&&axisDir&&(axisDir!==menuAxisDirection||now>=menuAxisNext)){direction=axisDir;menuAxisNext=now+260}
 if(!axisDir)menuAxisNext=0;menuAxisDirection=axisDir;
 const dialog=$("#dialogPanel");
 if(!dialog.classList.contains("hidden")){
  const controls=[...$("#dialogBody").querySelectorAll("select,input,button"),$("#cancelDialog"),$("#saveDialog")].filter(el=>!el.disabled);
  let index=controls.indexOf(document.activeElement);if(index<0)index=0;
  if(direction){index=(index+direction+controls.length)%controls.length;controls[index]?.focus({preventScroll:true})}
  const active=controls[index];
  if((b[14]||b[15])&&active instanceof HTMLSelectElement){active.selectedIndex=Math.max(0,Math.min(active.options.length-1,active.selectedIndex+(b[15]?1:-1)));active.dispatchEvent(new Event("change",{bubbles:true}))}
  if(b[0]||b[9])active?.click();
  if(b[1]||b[2])$("#cancelDialog").click();
  return;
 }
 const items=[...$("#mainNav").querySelectorAll("button")];
 if(direction)menuFocus=(menuFocus+direction+items.length)%items.length;
 items.forEach((item,index)=>item.classList.toggle("active",index===menuFocus));
 if(b[0]||b[9])items[menuFocus]?.click();
}
setInterval(handleMenuGamepad,70);
function wallAt(x,y,map){let g=maps[map].grid,ix=Math.floor(x),iy=Math.floor(y);return iy<0||iy>=g.length||ix<0||ix>=g[0].length||g[iy][ix]==="1"}
function clearPath(a,b,map){let dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(Math.hypot(dx,dy)*8);for(let i=1;i<n;i++){let t=i/n;if(wallAt(a.x+dx*t,a.y+dy*t,map))return false}return true}
function spawn(i){const spots=[[1.5,1.5],[10.5,1.5],[1.5,3.5],[6.5,3.5],[1.5,5.5],[10.5,5.5],[2.5,7.5],[8.5,7.5],[5.5,9.5],[9.5,9.5]];return {x:spots[i%spots.length][0],y:spots[i%spots.length][1],a:[0,Math.PI,Math.PI/2,-Math.PI/2][i%4],hp:100,score:0,kills:0,deaths:0,ammo:30,mag:30,reload:0,fire:0,bot:i>=state.humans,alive:true,respawn:0,team:i%2,weapon:state.loadout}}
const classChoices=[
 {name:"ASSAULT",weapon:"M8A1",detail:"Balanced rifle · medium range",attachments:["LASER SIGHT","FAST MAG","TARGET FINDER"],perks:["LIGHTWEIGHT","TOUGHNESS","DEXTERITY"],lethal:"FRAG GRENADE",tactical:"FLASHBANG",wildcard:"PRIMARY GUNFIGHTER"},
 {name:"RANGER",weapon:"SWAT-556",detail:"Burst rifle · precision fire",attachments:["REFLEX SIGHT","QUICKDRAW","FMJ"],perks:["HARDLINE","SCAVENGER","AWARENESS"],lethal:"SEMTEX",tactical:"CONCUSSION",wildcard:"OVERKILL"},
 {name:"SUPPORT",weapon:"QBB LSW",detail:"Heavy weapon · sustained fire",attachments:["FAST MAG","GRIP","FMJ"],perks:["FLAK JACKET","TOUGHNESS","ENGINEER"],lethal:"BOUNCE BETTY",tactical:"EMP GRENADE",wildcard:"TACNICIAN"},
 {name:"RECON",weapon:"DSR 50",detail:"Precision weapon · long range",attachments:["BALLISTICS CPU","FAST MAG","LASER SIGHT"],perks:["GHOST","COLD BLOODED","ENGINEER"],lethal:"C4",tactical:"SMOKE",wildcard:"PRIMARY GUNFIGHTER"},
 {name:"CUSTOM 1",weapon:"CUSTOM LOADOUT",detail:"Your saved Create a Class loadout",attachments:["CUSTOM ATTACHMENTS","CUSTOM OPTIC","CUSTOM GRIP"],perks:["CUSTOM PERK 1","CUSTOM PERK 2","CUSTOM PERK 3"],lethal:"CUSTOM LETHAL",tactical:"CUSTOM TACTICAL",wildcard:"CUSTOM WILDCARD"}
];
const weaponSvg='<svg class="weapon-art" viewBox="0 0 560 190" role="img" aria-label="Rifle illustration"><defs><linearGradient id="rifleSteel" x2="0" y2="1"><stop stop-color="#d7d0b8"/><stop offset=".28" stop-color="#7d8078"/><stop offset=".58" stop-color="#343b3b"/><stop offset="1" stop-color="#171c1d"/></linearGradient><linearGradient id="rifleGlass"><stop stop-color="#8ca7a0"/><stop offset="1" stop-color="#172c30"/></linearGradient></defs><ellipse cx="286" cy="158" rx="230" ry="12" fill="#000" opacity=".5"/><path d="M22 77h92l22-17h92l13-15h145l20 16h64l23 13h43v28h-69l-23 17h-70l-18-17H211l-15 35h-48l-9-31H22z" fill="url(#rifleSteel)" stroke="#15191a" stroke-width="6"/><path d="M151 59h171v23H151zM326 66h87v15h-87zM39 80h98v9H39z" fill="#343a38"/><path d="M229 101h67l-8 69h-45z" fill="#252c2d" stroke="#111" stroke-width="5"/><path d="M244 108l-5 48m22-48-5 48m23-48-5 48" stroke="#aeb1a5" stroke-width="3"/><path d="M160 48h62v12h-62zM177 35h39v14h-39z" fill="#606966" stroke="#1c2222" stroke-width="4"/><path d="M183 35h26v-9h-26z" fill="url(#rifleGlass)" stroke="#a8c0b6" stroke-width="2"/><path d="M365 55l24-21h42l-8 22zM408 74h42v11h-42z" fill="#4d5552"/><path d="M88 76h42m-42 8h42m-42 8h42" stroke="#d6d0bb" stroke-width="3"/><circle cx="359" cy="75" r="6" fill="#d66b24"/><path d="M470 80h34v8h-34" fill="#1b2020"/></svg>';
const pistolSvg='<svg class="secondary-art" viewBox="0 0 300 120" role="img" aria-label="Pistol illustration"><defs><linearGradient id="pistolSteel" x2="0" y2="1"><stop stop-color="#d6d8d2"/><stop offset=".5" stop-color="#555d5c"/><stop offset="1" stop-color="#171c1d"/></linearGradient></defs><ellipse cx="151" cy="106" rx="118" ry="7" fill="#000" opacity=".45"/><path d="M24 34h193l22 15-6 17H121l-9 39H76L66 67H25z" fill="url(#pistolSteel)" stroke="#15191a" stroke-width="5"/><path d="M39 39h158v13H39zM128 67h42l-5 31h-29z" fill="#242b2c"/><path d="M137 72l-4 22m18-22-4 22" stroke="#9ba29d" stroke-width="3"/><path d="M211 38l18 8-5 13h-20z" fill="#aab0aa"/><circle cx="53" cy="46" r="4" fill="#c45a18"/></svg>';
const attachmentSvgs=[
 '<svg viewBox="0 0 64 48"><rect x="7" y="13" width="44" height="24" rx="5" fill="#66716e" stroke="#151a1b" stroke-width="3"/><circle cx="19" cy="25" r="8" fill="#20292a" stroke="#aeb5ad" stroke-width="2"/><circle cx="19" cy="25" r="3" fill="#c45a18"/><path d="M48 18h9v15h-9" fill="#333b3b"/></svg>',
 '<svg viewBox="0 0 64 48"><path d="M5 26L50 12l8 5-46 16z" fill="#b2a36c" stroke="#272b27" stroke-width="2"/><path d="M12 29l39-12" stroke="#e3d7a3" stroke-width="3"/><path d="M6 25l-2 5 8 5 5-3" fill="#646b61"/></svg>',
 '<svg viewBox="0 0 64 48"><path d="M10 15h42v23H10z" fill="#56605e" stroke="#151a1b" stroke-width="3"/><path d="M18 15V9h26v6" fill="#252c2d" stroke="#89918b" stroke-width="2"/><circle cx="31" cy="26" r="8" fill="#101819" stroke="#9ab2aa" stroke-width="2"/><circle cx="31" cy="26" r="3" fill="#d4a15b"/></svg>'
];
const perkArt=[
 '<svg viewBox="0 0 100 100"><path d="M50 5L88 20 82 66 50 94 18 66 12 20z" fill="#17616a" stroke="#80b7b3" stroke-width="3"/><path d="M22 49l28-23 28 23-28 28z" fill="#0c343b" stroke="#4c9293" stroke-width="2"/><path d="M29 51l19-8 7 4 17-13" stroke="#d4e2d9" stroke-width="4" fill="none"/><path d="M42 42l8-13 8 13m-8-13v34" stroke="#d4e2d9" stroke-width="2" fill="none"/><circle cx="50" cy="50" r="5" fill="#c8e1d8"/></svg>',
 '<svg viewBox="0 0 100 100"><path d="M50 5L88 20 82 66 50 94 18 66 12 20z" fill="#21675a" stroke="#93b9a3" stroke-width="3"/><path d="M24 36q26-24 52 0M22 48q28 24 56 0M28 61q22-17 44 0" stroke="#d9d0aa" stroke-width="4" fill="none"/><path d="M34 24l32 51m-1-52L33 75" stroke="#d9d0aa" stroke-width="2"/></svg>',
 '<svg viewBox="0 0 100 100"><path d="M50 5L88 20 82 66 50 94 18 66 12 20z" fill="#9c4b20" stroke="#e6a15a" stroke-width="3"/><circle cx="50" cy="27" r="10" fill="#e8c6a0"/><path d="M42 39l-13 20 13 5 9-13 10 18 11-5-13-28z" fill="#e8c6a0"/><path d="M37 60l-9 20 9 5 16-21m11-6 9 19-8 4-14-17" fill="#b8a08a" stroke="#513b2d" stroke-width="2"/></svg>'
];
const equipmentSvg='<svg viewBox="0 0 70 70"><path d="M25 8h20l4 9-2 7 8 8-3 25-17 8-17-9-3-23 9-9z" fill="#7d8379" stroke="#202727" stroke-width="4"/><path d="M26 12h18v9H26z" fill="#c2c0a8"/><path d="M20 32h30v19H20z" fill="#4b5550"/><path d="M25 37l20 10m-20 0 20-10" stroke="#b2b5a7" stroke-width="2"/><circle cx="35" cy="41" r="5" fill="#c45a18"/></svg>';
const tacticalSvg='<svg viewBox="0 0 70 70"><rect x="25" y="8" width="20" height="54" rx="7" fill="#5f6863" stroke="#1b2221" stroke-width="4"/><rect x="28" y="16" width="14" height="9" fill="#c45a18"/><rect x="29" y="32" width="12" height="16" rx="3" fill="#171e20"/><path d="M30 12h10m-10 42h10" stroke="#d0d2c8" stroke-width="2"/></svg>';
const soldierSvg='<svg viewBox="0 0 120 130" class="soldier-art" role="img" aria-label="Armored soldier"><defs><linearGradient id="armor" x2="0" y2="1"><stop stop-color="#a5aaa3"/><stop offset="1" stop-color="#222829"/></linearGradient></defs><path d="M40 26q4-20 26-17 20 4 20 28l-9 12H43z" fill="#343b3a" stroke="#c45a18" stroke-width="2"/><path d="M43 38l35 2 8 24-14 10H42L31 61z" fill="#171d1f" stroke="#747c76" stroke-width="3"/><path d="M36 58l-24 22 9 18 25-18m34-19 24 18-9 20-24-18" fill="url(#armor)" stroke="#111" stroke-width="4"/><path d="M45 70l30 2 18 48H25z" fill="url(#armor)" stroke="#151a1b" stroke-width="4"/><path d="M47 42h28l-3 11H45z" fill="#b1b3a8"/><path d="M52 47h19" stroke="#111" stroke-width="5"/><path d="M48 78l-9 27m32-26 10 28" stroke="#a0a49b" stroke-width="5"/></svg>';
function classDetails(choice){
 return '<div class="class-detail-grid"><section class="class-primary"><small class="class-kicker">PRIMARY</small><img class="weapon-art" src="./img/m8a1.svg" alt="Primary weapon"><h3>'+choice.weapon+'</h3><div class="attachment-list">'+choice.attachments.map((x,i)=>'<div class="attachment-item"><img src="./img/'+["laser-sight.svg","fmj.svg","target-finder.svg"][i%3]+'" alt=""><span>'+x+'</span></div>').join("")+'</div><small class="class-kicker secondary-kicker">SECONDARY</small><div class="secondary-row"><img class="secondary-art" src="./img/b23r.svg" alt="Secondary weapon"><b>B23R</b></div><div class="wildcard"><div><small class="class-kicker">WILDCARDS</small><b>'+choice.wildcard+'</b><p>Take a third attachment for your primary weapon.</p></div><img class="soldier-art" src="./img/gunfighter.svg" alt="Armored soldier"></div></section><section class="class-perks">'+choice.perks.map((perk,i)=>'<div class="perk-row"><div><small class="class-kicker">PERK '+(i+1)+'</small><b>'+perk+'</b></div><img src="./img/'+["blind-eye.svg","cold-blooded.svg","extreme-conditioning.svg"][i%3]+'" alt=""></div>').join("")+'<div class="perk-row equipment"><div><small class="class-kicker">LETHAL</small><b>'+choice.lethal+'</b></div><img src="./img/semtex.svg" alt="Lethal equipment"></div><div class="perk-row equipment"><div><small class="class-kicker">TACTICAL</small><b>'+choice.tactical+'</b></div><img src="./img/flashbang.svg" alt="Tactical equipment"></div></section></div>';
}
function paintClassPicker(){
 if(!game?.classSelect?.active)return;
 const phase=game.classSelect;
 for(let i=0;i<state.humans;i++){
  const panel=$("#classPicker"+i);if(!panel)continue;
  const chosen=phase.selected[i],confirmed=phase.confirmed[i];
  panel.querySelector(".class-countdown").textContent=Math.max(0,Math.ceil(phase.remaining));
  panel.querySelector(".class-status").textContent=confirmed?"READY — WAITING FOR PLAYERS":"A SELECT · B BACK";
  panel.querySelector(".class-detail").innerHTML=classDetails(classChoices[chosen]);
  panel.querySelectorAll(".class-choice").forEach((button,index)=>{
   button.classList.toggle("selected",index===chosen);
   button.classList.toggle("confirmed",confirmed&&index===chosen);
  });
 }
}
function moveClassChoice(player,delta){
 const phase=game?.classSelect;if(!phase?.active||phase.confirmed[player])return;
 phase.selected[player]=(phase.selected[player]+delta+classChoices.length)%classChoices.length;
 paintClassPicker();
}
function confirmClassChoice(player){
 const phase=game?.classSelect;if(!phase?.active)return;
 phase.confirmed[player]=true;
 paintClassPicker();
 if(phase.confirmed.every(Boolean))finishClassSelection();
}
function finishClassSelection(){
 if(!game?.classSelect?.active)return;
 game.players.forEach((player,index)=>{
  if(index<state.humans){
   const choice=game.classSelect.selected[index];
   player.weapon=choice===4?state.loadout:choice;
  }else player.weapon=index%4;
 });
 game.classSelect.active=false;
 $("#viewports").querySelectorAll(".class-picker").forEach(panel=>panel.classList.add("hidden"));
 $("#viewports").querySelectorAll(".viewport").forEach(view=>view.classList.remove("class-select-active"));
 last=performance.now();
}
function startMatch(){
 syncControllers();
 closeDialog();
 $("#menu").classList.add("hidden");
 $("#game").classList.remove("hidden");
 $("#pause").classList.add("hidden");
 paused=false;
 let total=Math.min(12,Math.max(state.humans,state.humans+state.bots));
 game={players:Array.from({length:total},(_,i)=>spawn(i)),time:state.time*60,over:false,lastHit:0,classSelect:{active:true,remaining:10,selected:Array(state.humans).fill(0),confirmed:Array(state.humans).fill(false),axisDirection:Array(state.humans).fill(0),nextMove:Array(state.humans).fill(0)}};
 $("#matchInfo").textContent=modes[state.mode]+" · "+maps[state.map].label;
 let v=$("#viewports");
 v.innerHTML="";
 v.style.gridTemplateColumns=layouts[state.humans];
 v.style.gridTemplateRows=state.humans===3?"1fr 1fr":"1fr";
 for(let i=0;i<state.humans;i++){
  let el=document.createElement("div");
  el.className="viewport";
  el.innerHTML='<canvas></canvas><div class="hud"><div class="tag">PLAYER '+(i+1)+'</div><div class="score" id="score'+i+'">0 ELIMS</div><div class="cross">+</div><div class="health" id="health'+i+'">♥ 100</div><div class="weapon"><span id="weapon'+i+'">'+["ASSAULT RIFLE","RANGER","SUPPORT LMG","RECON"][state.loadout]+'</span><div class="ammo" id="ammo'+i+'">30 / ∞</div></div><div class="hit" id="hit'+i+'">✕</div></div><div class="class-picker" id="classPicker'+i+'"><div class="class-picker-head"><span>CHOOSE CLASS</span><div class="class-timer"><b class="class-countdown">10</b><small>SECONDS</small></div></div><div class="class-picker-body"><nav class="class-picker-list">'+classChoices.map((choice,index)=>'<button type="button" class="class-choice" data-class="'+index+'"><b>'+choice.name+'</b></button>').join("")+'</nav><div class="class-detail"></div></div><div class="class-picker-footer"><span class="class-status">A SELECT · B BACK</span><span>PLAYER '+(i+1)+' · LOCAL OPS</span></div></div>';
  el.classList.add("class-select-active");
  v.append(el);
  el.querySelectorAll(".class-choice").forEach(button=>button.addEventListener("click",()=>{
   const phase=game?.classSelect;if(!phase?.active||phase.confirmed[i])return;
   phase.selected[i]=Number(button.dataset.class);confirmClassChoice(i);
  }));
  el.querySelector("canvas").width=640;
  el.querySelector("canvas").height=400;
  let connected=window.BlackoutGamepad?window.BlackoutGamepad.devices():[];
  let hint=connected[i]?"GAMEPAD "+(i+1)+" · LS MOVE · RS AIM · RT/RB FIRE · X RELOAD · MENU PAUSE":controls[i].f;
  el.querySelector(".tag").innerHTML+=' <small style="display:block;font-size:11px;color:#aaa">'+hint+'</small>';
 }
 if(state.humans===3){let third=v.lastElementChild;third.style.gridColumn="1 / span 2";third.style.width="50%";third.style.justifySelf="center"}
 last=performance.now();
 cancelAnimationFrame(raf);
 raf=requestAnimationFrame(loop);
}
function togglePause(){if(!game)return;paused=!paused;$("#pause").classList.toggle("hidden",!paused);if(!paused){last=performance.now()}else{cancelAnimationFrame(raf);raf=requestAnimationFrame(loop)}}
$("#pauseBtn").onclick=togglePause;$("#resumeBtn").onclick=togglePause;$("#restartBtn").onclick=()=>startMatch();$("#quitBtn").onclick=()=>{cancelAnimationFrame(raf);game=null;$("#pause").classList.add("hidden");$("#game").classList.add("hidden");$("#menu").classList.remove("hidden");renderSlots()};
function damage(p,amount,attacker){p.hp-=amount;if(p.hp<=0){p.deaths++;p.alive=false;p.respawn=2.3;p.hp=100;if(attacker&&attacker!==p){attacker.kills++;attacker.score+=100}}}
function fire(p,idx){if(p.fire>0||p.reload>0||!p.alive)return;if(p.ammo<=0){p.reload=1.2;return}p.ammo--;p.fire=.22;let best=null,bestD=99;for(let q of game.players){if(q===p||!q.alive)continue;if(state.mode===0&&q.team===p.team)continue;let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),ang=Math.atan2(dy,dx)-p.a;ang=Math.atan2(Math.sin(ang),Math.cos(ang));if(Math.abs(ang)<.09&&d<bestD&&clearPath(p,q,state.map)){best=q;bestD=d}}if(best){damage(best,34,p);let el=$("#hit"+idx);if(el){el.style.opacity=1;setTimeout(()=>el.style.opacity=0,120)}}}
function update(dt,pads){if(!game||paused)return;game.time-=dt;if(game.time<=0||game.players.some(p=>p.kills>=state.limit)){game.over=true;$("#roundMessage").innerHTML='MATCH COMPLETE<br><small style="font-size:18px">Press ENTER to return to menu</small>';$("#roundMessage").classList.remove("hidden");return}
 game.players.forEach((p,i)=>{p.fire=Math.max(0,p.fire-dt);p.reload=Math.max(0,p.reload-dt);if(p.reload===0&&p.ammo<p.mag)p.ammo=p.mag;if(!p.alive){p.respawn-=dt;if(p.respawn<=0){let s=spawn(i);Object.assign(p,{x:s.x,y:s.y,a:s.a,hp:100,alive:true,ammo:p.mag});}return}
 if(!p.bot){let c=controls[i],pad=pads[i],speed=3.0*dt;let forward=(keys[c.up]?1:0)-(keys[c.down]?1:0)-(pad?pad.axes[1]:0);let strafe=(keys[c.right]?1:0)-(keys[c.left]?1:0)+(pad?pad.axes[0]:0);let turn=(keys[c.turnR]?1:0)-(keys[c.turnL]?1:0)+(pad?pad.axes[2]:0);p.a+=turn*2.2*dt;let dx=(Math.cos(p.a)*forward+Math.cos(p.a+Math.PI/2)*strafe)*speed,dy=(Math.sin(p.a)*forward+Math.sin(p.a+Math.PI/2)*strafe)*speed;if(!wallAt(p.x+dx*1.8,p.y,state.map))p.x+=dx;if(!wallAt(p.x,p.y+dy*1.8,state.map))p.y+=dy;if((keys[c.fire]||(pad&&pad.fire))&&p.reload<=0)fire(p,i);if((keys[c.reload]||(pad&&pad.reload))&&p.reload<=0&&p.ammo<p.mag)p.reload=1.15}
 else{let targets=game.players.filter(q=>q!==p&&q.alive&&(state.mode!==0||q.team!==p.team));if(!targets.length)return;targets.sort((a,b)=>Math.hypot(a.x-p.x,a.y-p.y)-Math.hypot(b.x-p.x,b.y-p.y));let t=targets[0],ang=Math.atan2(t.y-p.y,t.x-p.x),diff=Math.atan2(Math.sin(ang-p.a),Math.cos(ang-p.a)),turn=(state.difficulty==="EASY"?1.1:state.difficulty==="HARD"?2.8:state.difficulty==="VETERAN"?3.5:1.8)*dt;p.a+=Math.max(-turn,Math.min(turn,diff));let d=Math.hypot(t.x-p.x,t.y-p.y),move=(state.difficulty==="EASY"?0.65:1.25)*dt;if(d>3.2){let nx=p.x+Math.cos(p.a)*move,ny=p.y+Math.sin(p.a)*move;if(!wallAt(nx,p.y,state.map))p.x=nx;if(!wallAt(p.x,ny,state.map))p.y=ny}if(Math.abs(diff)<.15&&d<8&&clearPath(p,t,state.map)&&Math.random()<(state.difficulty==="VETERAN"?.85:.42))fire(p,i)}
 });}
function renderView(ctx,p){let w=ctx.canvas.width,h=ctx.canvas.height;ctx.fillStyle="#9ba5a3";ctx.fillRect(0,0,w,h/2);let sky=ctx.createLinearGradient(0,0,0,h/2);sky.addColorStop(0,"#182126");sky.addColorStop(1,"#62645d");ctx.fillStyle=sky;ctx.fillRect(0,0,w,h/2);let floor=ctx.createLinearGradient(0,h/2,0,h);floor.addColorStop(0,"#343633");floor.addColorStop(1,"#111414");ctx.fillStyle=floor;ctx.fillRect(0,h/2,w,h/2);ctx.fillStyle="#222522";ctx.fillRect(0,h/2,w,2);
 const rays=180,zbuf=new Float32Array(rays),g=maps[state.map].grid;for(let i=0;i<rays;i++){let a=p.a+(i/rays-.5)*1.12,dist=.05;while(dist<18&&!wallAt(p.x+Math.cos(a)*dist,p.y+Math.sin(a)*dist,state.map))dist+=.035;dist*=Math.cos(a-p.a);zbuf[i]=dist;let col=Math.max(18,120-dist*9);let shade=(Math.floor((p.x+Math.cos(a)*dist)*2)%2===0)?.85:1;ctx.fillStyle='rgb('+Math.floor(col*.8*shade)+','+Math.floor(col*.86*shade)+','+Math.floor(col*.82*shade)+')';let slice=Math.min(h,h*.92/(dist+.05));ctx.fillRect(i*w/rays,(h-slice)/2,w/rays+1,slice);ctx.fillStyle="#ffffff0b";ctx.fillRect(i*w/rays,(h-slice)/2,w/rays+1,2)}
 let visible=game.players.filter(q=>q!==p&&q.alive).map(q=>{let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx)-p.a;a=Math.atan2(Math.sin(a),Math.cos(a));return{q,d,a}}).filter(o=>Math.abs(o.a)<.62&&o.d<13).sort((a,b)=>b.d-a.d);
 for(let o of visible){if(!clearPath(p,o.q,state.map))continue;let sx=w/2+(o.a/1.12)*w,sz=h*.72/(o.d+.1),sw=sz*.42,sh=sz*.88;let ray=Math.floor(sx/w*rays);if(ray<0||ray>=rays||o.d>zbuf[ray]+.3)continue;let x=sx-sw/2,y=h/2-sh*.52;ctx.fillStyle=o.q.team===p.team&&state.mode===0?"#627d85":"#8c3325";ctx.fillRect(x+sw*.28,y+sh*.25,sw*.44,sh*.65);ctx.fillStyle="#1c2223";ctx.fillRect(x+sw*.15,y+sh*.28,sw*.7,sh*.16);ctx.fillStyle="#b18e70";ctx.beginPath();ctx.arc(sx,y+sh*.16,sw*.25,0,Math.PI*2);ctx.fill();ctx.fillStyle="#16191a";ctx.fillRect(x+sw*.25,y+sh*.05,sw*.5,sh*.13);ctx.fillStyle="#e6e0d3";ctx.fillRect(sx-1,y+sh*.14,2,2);ctx.fillStyle="#d7d2c7";ctx.fillRect(sx-1,y-8,2,3)}
 // Weapon silhouette
 ctx.fillStyle="#111416";ctx.beginPath();ctx.moveTo(w*.57,h);ctx.lineTo(w*.59,h*.82);ctx.lineTo(w*.68,h*.74);ctx.lineTo(w*.76,h*.81);ctx.lineTo(w*.83,h);ctx.fill();ctx.fillStyle="#44494a";ctx.fillRect(w*.68,h*.79,w*.08,h*.13);ctx.fillStyle="#777";ctx.fillRect(w*.72,h*.75,w*.025,h*.06);
}
function loop(now){if(!game)return;const pads=window.BlackoutGamepad?window.BlackoutGamepad.poll():[];if(game.classSelect?.active){
 const phase=game.classSelect,dt=Math.min(.1,(now-last)/1000);last=now;phase.remaining-=dt;
 phase.selected.forEach((selected,i)=>{
  if(phase.confirmed[i])return;
  const pad=pads[i],b=pad?.justPressed||[],axis=pad?.axes?.[1]||0,dir=b[12]?-1:b[13]?1:axis<-.6?-1:axis>.6?1:0;
  if(dir){const t=Date.now();if(dir!==phase.axisDirection[i]||t>=phase.nextMove[i]){moveClassChoice(i,dir);phase.nextMove[i]=t+260}}
  phase.axisDirection[i]=dir;
  if(b[0]||b[9])confirmClassChoice(i);
  if(!pad&&i===0&&(keys.ArrowLeft||keys.ArrowRight)){moveClassChoice(i,keys.ArrowLeft?-1:1)}
  if(!pad&&i===0&&keys.Enter)confirmClassChoice(i);
 });
 paintClassPicker();
 if(phase.remaining<=0||phase.confirmed.every(Boolean))finishClassSelection();
 if(game?.classSelect?.active){raf=requestAnimationFrame(loop);return}
 }if(paused){const b=pads[0]?.justPressed||[],items=[$("#resumeBtn"),$("#restartBtn"),$("#quitBtn")];let focus=items.findIndex(el=>el.classList.contains("gamepad-focus"));if(focus<0)focus=0;if(b[12]||b[14])focus=(focus+items.length-1)%items.length;if(b[13]||b[15])focus=(focus+1)%items.length;items.forEach((el,i)=>{el.classList.toggle("gamepad-focus",i===focus);if(i===focus)el.focus({preventScroll:true})});if(b[0]||b[9]){items[focus].click();return}if(b[1]||pads.some(p=>p.pause)){togglePause();if(!paused){last=now;raf=requestAnimationFrame(loop)}return}raf=requestAnimationFrame(loop);return}if(pads.some(p=>p.pause)){togglePause();return}let dt=Math.min(.04,(now-last)/1000);last=now;update(dt,pads);game.players.slice(0,state.humans).forEach((p,i)=>{let el=$("#viewports").children[i];if(!el)return;renderView(el.querySelector("canvas").getContext("2d"),p);$("#score"+i).textContent=p.kills+" ELIMS";$("#health"+i).textContent="♥ "+Math.ceil(p.hp);$("#ammo"+i).textContent=p.ammo+" / ∞"});if(game.over){if(keys.Enter){game=null;$("#game").classList.add("hidden");$("#menu").classList.remove("hidden");$("#roundMessage").classList.add("hidden");renderSlots();return}}else{let timer=Math.max(0,Math.ceil(game.time));$("#matchInfo").textContent=modes[state.mode]+" · "+String(Math.floor(timer/60)).padStart(2,"0")+":"+String(timer%60).padStart(2,"0")+" · LIMIT "+state.limit}raf=requestAnimationFrame(loop)}
renderSlots();syncControllers();window.addEventListener("resize",drawPreview);
})();
