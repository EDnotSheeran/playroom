const maps={
 Dockyard:{label:"DOCKYARD",grid:["111111111111","100000000001","101110011101","100010000001","101010110101","100000000001","101101010101","100001000001","101101110101","100000000001","111111111111"],colors:["#263c42","#7c6a52","#b48b65"]},
 Foundry:{label:"FOUNDRY",grid:["111111111111","100000000001","101011110101","100010000001","101010110101","100000000001","101101011101","100001000001","101111010101","100000000001","111111111111"],colors:["#333b3c","#65564a","#bd6c32"]},
 Outpost:{label:"OUTPOST",grid:["111111111111","100000000001","101110010101","100000000001","101011110101","100010000001","101010110101","100000000001","101101110101","100000000001","111111111111"],colors:["#35433a","#6b6650","#a57a42"]}
};

const modes=["TEAM DEATHMATCH","FREE-FOR-ALL","DOMINATION","GUN GAME"];

const controls=[
 {f:"W/S move · A/D strafe · ←/→ aim · SPACE fire · R reload",up:"KeyW",down:"KeyS",left:"KeyA",right:"KeyD",turnL:"ArrowLeft",turnR:"ArrowRight",fire:"Space",reload:"KeyR"},
 {f:"I/K move · J/L strafe · U/O aim · P fire · H reload",up:"KeyI",down:"KeyK",left:"KeyJ",right:"KeyL",turnL:"KeyU",turnR:"KeyO",fire:"KeyP",reload:"KeyH"},
 {f:"NUM 8/5 move · 4/6 strafe · 7/9 aim · 0 fire · . reload",up:"Numpad8",down:"Numpad5",left:"Numpad4",right:"Numpad6",turnL:"Numpad7",turnR:"Numpad9",fire:"Numpad0",reload:"NumpadDecimal"},
 {f:"T/G move · F/H strafe · R/Y aim · V fire · B reload",up:"KeyT",down:"KeyG",left:"KeyF",right:"KeyH",turnL:"KeyR",turnR:"KeyY",fire:"KeyV",reload:"KeyB"}
];

const classChoices=[
 {name:"ASSAULT",weapon:"M8A1",detail:"Balanced rifle · medium range",attachments:["LASER SIGHT","FAST MAG","TARGET FINDER"],perks:["LIGHTWEIGHT","TOUGHNESS","DEXTERITY"],lethal:"FRAG GRENADE",tactical:"FLASHBANG",wildcard:"PRIMARY GUNFIGHTER"},
 {name:"RANGER",weapon:"SWAT-556",detail:"Burst rifle · precision fire",attachments:["REFLEX SIGHT","QUICKDRAW","FMJ"],perks:["HARDLINE","SCAVENGER","AWARENESS"],lethal:"SEMTEX",tactical:"CONCUSSION",wildcard:"OVERKILL"},
 {name:"SUPPORT",weapon:"QBB LSW",detail:"Heavy weapon · sustained fire",attachments:["FAST MAG","GRIP","FMJ"],perks:["FLAK JACKET","TOUGHNESS","ENGINEER"],lethal:"BOUNCE BETTY",tactical:"EMP GRENADE",wildcard:"TACNICIAN"},
 {name:"RECON",weapon:"DSR 50",detail:"Precision weapon · long range",attachments:["BALLISTICS CPU","FAST MAG","LASER SIGHT"],perks:["GHOST","COLD BLOODED","ENGINEER"],lethal:"C4",tactical:"SMOKE",wildcard:"PRIMARY GUNFIGHTER"},
 {name:"CUSTOM 1",weapon:"CUSTOM LOADOUT",detail:"Your saved Create a Class loadout",attachments:["CUSTOM ATTACHMENTS","CUSTOM OPTIC","CUSTOM GRIP"],perks:["CUSTOM PERK 1","CUSTOM PERK 2","CUSTOM PERK 3"],lethal:"CUSTOM LETHAL",tactical:"CUSTOM TACTICAL",wildcard:"CUSTOM WILDCARD"}
];

window.BlackoutGameData = { maps, modes, controls, classChoices };
