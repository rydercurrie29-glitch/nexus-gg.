const KEY = "nexusGG.v4";
const defaultState = {
  games: [
    {id:1,name:"Grand Theft Auto V",platform:"PlayStation",favorite:false},
    {id:2,name:"Fortnite",platform:"PlayStation",favorite:true},
    {id:3,name:"Call of Duty",platform:"Xbox",favorite:false},
    {id:4,name:"Minecraft",platform:"Mobile",favorite:false}
  ],
  quests: [
    {id:1,title:"Play a game you enjoy",detail:"Make time for a fun session.",xp:100,done:false},
    {id:2,title:"Add a game to your library",detail:"Grow your collection.",xp:150,done:false},
    {id:3,title:"Favorite a game",detail:"Pick a game you want close by.",xp:100,done:false},
    {id:4,title:"Create a squad card",detail:"Write down your next multiplayer plan.",xp:200,done:false}
  ],
  squads: [],
  friends: [],
  messages: [],
  notifications: [],
  profileBio: "",
  playerName: "PLAYER 001",
  bonusXP: 0,
  dailyDone: [],
  dailyDate: "",
  widgetPrefs: {xp:true,daily:true,activity:true},
  activity: []
};
let state = loadState();
let activeFilter = "All";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
function loadState(){
  try {
    const saved=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem("nexusGG.v2")||localStorage.getItem("nexusGG.v1")||"{}");
    return {...structuredClone(defaultState),...saved,
      notifications:Array.isArray(saved.notifications)?saved.notifications:[],
      profileBio:saved.profileBio||"",
      dailyDone:Array.isArray(saved.dailyDone)?saved.dailyDone:[],
      widgetPrefs:{...defaultState.widgetPrefs,...(saved.widgetPrefs||{})},
      activity:Array.isArray(saved.activity)?saved.activity:[],
      bonusXP:Number(saved.bonusXP)||0
    };
  } catch { return structuredClone(defaultState); }
}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2100)}
function addNotification(title,detail){
  const item={title,detail,at:Date.now()};
  state.notifications.unshift(item);state.notifications=state.notifications.slice(0,30);
  state.activity.unshift(item);state.activity=state.activity.slice(0,20);
}
function ensureDailyDate(){
  const today=new Date().toLocaleDateString("en-CA");
  if(state.dailyDate!==today){state.dailyDate=today;state.dailyDone=[];}
}
const dailyTasks=[
  {id:"library",title:"Visit your game library",detail:"Open your collection and pick your next game."},
  {id:"quest",title:"Complete a player quest",detail:"Finish one objective in the Quests tab."},
  {id:"squad",title:"Check in with your squad",detail:"Visit Squad HQ and review your local squad board."}
];
function getXP(){return state.quests.filter(q=>q.done).reduce((sum,q)=>sum+Number(q.xp||0),0)+(Number(state.bonusXP)||0)}
function go(page){
  $$(".page").forEach(p=>p.classList.toggle("active",p.id===page+"Page"));
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  window.scrollTo({top:0,behavior:"smooth"});
}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
$("#profileShortcut").addEventListener("click",()=>go("profile"));
function renderGames(){
  const q=$("#gameSearch").value.toLowerCase();
  const filtered=state.games.filter(g=>(activeFilter==="All"||g.platform===activeFilter)&&g.name.toLowerCase().includes(q));
  const html=filtered.map(g=>`<article class="game-row"><div class="game-art">${escapeHTML(g.name.slice(0,1).toUpperCase())}</div><div class="game-info"><b>${escapeHTML(g.name)}</b><small>${escapeHTML(g.platform)}</small></div><button class="star-btn ${g.favorite?"selected":""}" data-fav="${g.id}" aria-label="Toggle favorite">${g.favorite?"★":"☆"}</button></article>`).join("");
  $("#gameList").innerHTML=html||'<div class="empty-state">No games found. Add one to your library.</div>';
  $("#recentGames").innerHTML=state.games.slice(-3).reverse().map(g=>`<article class="game-row"><div class="game-art">${escapeHTML(g.name.slice(0,1).toUpperCase())}</div><div class="game-info"><b>${escapeHTML(g.name)}</b><small>${escapeHTML(g.platform)}</small></div><span class="accent">${g.favorite?"★":"•"}</span></article>`).join("")||'<div class="empty-state">Your library is waiting.</div>';
  $$("[data-fav]").forEach(btn=>btn.addEventListener("click",()=>{const game=state.games.find(g=>g.id===Number(btn.dataset.fav));game.favorite=!game.favorite;save();}));
}
function renderQuests(){
  const done=state.quests.filter(q=>q.done).length;
  $("#questList").innerHTML=state.quests.map(q=>`<label class="quest-card"><input class="quest-check" type="checkbox" data-quest="${q.id}" ${q.done?"checked":""}><span class="quest-copy"><b>${escapeHTML(q.title)}</b><small>${escapeHTML(q.detail)}</small></span><span class="xp">+${q.xp} XP</span></label>`).join("");
  $("#questProgressText").textContent=`${done} / ${state.quests.length}`;
  $("#questProgressBar").style.width=(done/state.quests.length*100)+"%";
  $$("[data-quest]").forEach(input=>input.addEventListener("change",()=>{const quest=state.quests.find(q=>q.id===Number(input.dataset.quest));quest.done=input.checked;if(input.checked)addNotification("Quest completed",`${quest.title} · +${quest.xp} XP`);save();}));
}
function renderSquads(){
  $("#squadCards").innerHTML=state.squads.map((s,i)=>`<article class="game-row"><div class="game-art">⌘</div><div class="game-info"><b>${escapeHTML(s.game)}</b><small>${escapeHTML(s.note||"Looking for teammates")}</small></div><button class="star-btn" data-copy="${i}" aria-label="Copy squad card">↗</button></article>`).join("")||'<div class="empty-state">No squad cards yet. Create your first one above.</div>';
  $$("[data-copy]").forEach(b=>b.addEventListener("click",async()=>{const s=state.squads[Number(b.dataset.copy)];const text=`NEXUS.GG SQUAD\nGame: ${s.game}\nLooking for: ${s.note}`;try{await navigator.clipboard.writeText(text);toast("Squad card copied")}catch{toast("Clipboard unavailable in this browser")}}));
}
function render(){
  $("#gameCount").textContent=state.games.length;
  $("#favoriteCount").textContent=state.games.filter(g=>g.favorite).length;
  $("#questCount").textContent=state.quests.filter(q=>q.done).length;
  $("#profileGames").textContent=state.games.length;
  $("#profileFavs").textContent=state.games.filter(g=>g.favorite).length;
  $("#profileQuests").textContent=state.quests.filter(q=>q.done).length;
  $("#profileNameDisplay").textContent=state.playerName;
  $("#playerName").value=state.playerName==="PLAYER 001"?"":state.playerName;
  $("#profileBio").value=state.profileBio||"";
  $("#profileBioDisplay").textContent=state.profileBio||"Your gaming story starts here.";
  $("#profileAvatar").textContent=(state.playerName||"N").slice(0,1).toUpperCase();
  const xp=getXP(), level=Math.floor(xp/250)+1, intoLevel=xp%250;
  $("#profileLevel").textContent=`LEVEL ${level} · ${level>=10?"ELITE MEMBER":level>=5?"VETERAN MEMBER":"NEXUS MEMBER"}`;
  $("#profileXP").textContent=`${intoLevel} / 250 XP`;
  $("#profileXPBar").style.width=(intoLevel/250*100)+"%";
  renderGames();renderQuests();renderSquads();renderFriends();renderMessages();renderLeaderboard();renderNotifications();renderV4();
}
$("#gameSearch").addEventListener("input",renderGames);
$("#gameFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;$$(".filter").forEach(x=>x.classList.toggle("active",x===b));renderGames()});
$("#addGameOpen").addEventListener("click",()=>$("#addGameDialog").showModal());
$("#addGameForm").addEventListener("submit",e=>e.preventDefault());
$("#saveGame").addEventListener("click",e=>{e.preventDefault();const name=$("#newGameName").value.trim();if(!name)return;if(state.games.some(g=>g.name.toLowerCase()===name.toLowerCase())){toast("That game is already in your library");return}state.games.push({id:Date.now(),name,platform:$("#newGamePlatform").value,favorite:false});addNotification("Game added",`${name} was added to your library`);$("#newGameName").value="";$("#addGameDialog").close();save();toast("Game added to your library")});
$("#addFriend").addEventListener("click",()=>{const name=$("#friendName").value.trim();if(!name){toast("Enter a gamer tag first");return}if(state.friends.some(f=>f.name.toLowerCase()===name.toLowerCase())){toast("That friend is already added");return}state.friends.push({name,platform:$("#friendPlatform").value});addNotification("Friend added",`${name} was added to your local friends list`);$("#friendName").value="";save();toast("Friend added")});
$("#sendMessage").addEventListener("click",()=>{const text=$("#chatMessage").value.trim();if(!text){toast("Write a message first");return}state.messages.push({name:state.playerName,text,at:Date.now()});if(state.messages.length>50)state.messages=state.messages.slice(-50);$("#chatMessage").value="";save();toast("Squad note posted")});
$("#createSquad").addEventListener("click",()=>{const game=$("#squadGame").value.trim();if(!game){toast("Enter a game first");return}state.squads.unshift({game,note:$("#squadNote").value.trim()});$("#squadGame").value="";$("#squadNote").value="";state.quests.find(q=>q.id===4).done=true;save();toast("Squad card created")});
$("#saveProfile").addEventListener("click",()=>{state.playerName=$("#playerName").value.trim().slice(0,20)||"PLAYER 001";addNotification("Profile updated","Your gamer profile was saved");save();toast("Profile saved")});
$("#resetData").addEventListener("click",()=>{if(confirm("Reset all NEXUS.GG data on this device? This cannot be undone.")){state=structuredClone(defaultState);save();toast("App data reset")}});
$("#connectionDot").style.background=navigator.onLine?"var(--green)":"#e5a33b";
window.addEventListener("online",()=>$("#connectionDot").style.background="var(--green)");
window.addEventListener("offline",()=>$("#connectionDot").style.background="#e5a33b");


function renderV4(){
  ensureDailyDate();
  const xp=getXP(), level=Math.floor(xp/250)+1, into=xp%250;
  $("#v4TotalXP").textContent=`${xp} XP`;
  $("#v4LevelLabel").textContent=`LEVEL ${level}`;
  $("#v4NextXP").textContent=`${250-into} XP TO NEXT LEVEL`;
  $("#v4XPBar").style.width=(into/250*100)+"%";
  $("#v4DailyChallenges").innerHTML=dailyTasks.map(t=>{
    const done=state.dailyDone.includes(t.id);
    return `<div class="v4-challenge ${done?"is-done":""}"><div><b>${escapeHTML(t.title)}</b><small>${escapeHTML(t.detail)}</small></div><button class="v4-claim" data-daily="${t.id}" ${done?"disabled":""}>${done?"DONE":"+50 XP"}</button></div>`;
  }).join("");
  $("#v4ActivityFeed").innerHTML=state.activity.slice(0,6).map(a=>`<div class="v4-activity-item"><span class="activity-dot"></span><div><b>${escapeHTML(a.title)}</b><small>${escapeHTML(a.detail)}</small><time>${escapeHTML(new Date(a.at).toLocaleString([], {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}))}</time></div></div>`).join("")||'<div class="empty-state">Your activity will appear here as you use NEXUS.GG.</div>';
  $$("[data-widget-toggle]").forEach(input=>{
    const key=input.dataset.widgetToggle;
    input.checked=state.widgetPrefs[key]!==false;
    const ids={xp:"#v4XpWidget",daily:"#v4DailyWidget",activity:"#v4ActivityWidget"};
    $(ids[key]).hidden=!input.checked;
  });
}
$("#v4DailyChallenges").addEventListener("click",e=>{
  const button=e.target.closest("[data-daily]");
  if(!button||state.dailyDone.includes(button.dataset.daily))return;
  state.dailyDone.push(button.dataset.daily);
  state.bonusXP=(Number(state.bonusXP)||0)+50;
  addNotification("Daily challenge completed",`${dailyTasks.find(t=>t.id===button.dataset.daily).title} · +50 XP`);
  save();toast("Daily challenge complete · +50 XP");
});
$$("[data-widget-toggle]").forEach(input=>input.addEventListener("change",()=>{
  state.widgetPrefs[input.dataset.widgetToggle]=input.checked;save();
}));
$("#v4Notifications").addEventListener("click",()=>$("#notificationsDialog").showModal());

function renderFriends(){
  const host=$("#friendList");
  if(!host)return;
  host.innerHTML=state.friends.map((f,i)=>`<article class="game-row"><div class="game-art">${escapeHTML((f.name||"?").slice(0,1).toUpperCase())}</div><div class="game-info"><b>${escapeHTML(f.name)}</b><small>${escapeHTML(f.platform||"Platform not set")} · Local contact</small></div><button class="remove-friend" data-remove-friend="${i}" aria-label="Remove ${escapeHTML(f.name)}">REMOVE</button></article>`).join("")||'<div class="empty-state">No friends added yet. Add a gamer tag above.</div>';
  $$('[data-remove-friend]').forEach(b=>b.addEventListener('click',()=>{const friend=state.friends.splice(Number(b.dataset.removeFriend),1)[0];addNotification('Friend removed',`${friend.name} was removed from this device`);save();toast('Friend removed')}));
}
function renderMessages(){
  const host=$("#chatList");
  if(!host)return;
  host.innerHTML=state.messages.map(m=>{
    const stamp=Number(m.at)||Date.now();
    const time=new Date(stamp).toLocaleString([], {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});
    return `<article class="message-card"><div class="message-top"><b>${escapeHTML(m.name||"PLAYER 001")}</b><time>${escapeHTML(time)}</time></div><p>${escapeHTML(m.text||"")}</p></article>`;
  }).join("")||'<div class="empty-state">No squad notes yet. Post the first message above.</div>';
}
function renderLeaderboard(){
  const host=$("#leaderboard");
  if(!host)return;
  const totalXP=getXP();
  const players=[{name:state.playerName||"PLAYER 001",xp:totalXP},...state.friends.map(f=>({name:f.name,xp:0}))].sort((a,b)=>b.xp-a.xp);
  host.innerHTML=players.map((p,i)=>`<article class="game-row"><div class="game-art">${i+1}</div><div class="game-info"><b>${escapeHTML(p.name)}</b><small>${i===0&&p.xp>0?"Quest XP earned":"Local player"}</small></div><span class="xp">${p.xp} XP</span></article>`).join("")||'<div class="empty-state">Complete quests to earn XP.</div>';
}

function renderNotifications(){
  const host=$("#notificationList");
  const count=$("#notificationCount");
  count.textContent=state.notifications.length;
  count.hidden=state.notifications.length===0;
  host.innerHTML=state.notifications.map(n=>`<article class="notification-card"><b>${escapeHTML(n.title)}</b><small>${escapeHTML(n.detail)}</small><time>${escapeHTML(new Date(n.at).toLocaleString([], {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"}))}</time></article>`).join("")||'<div class="empty-state">You are all caught up.</div>';
}
$("#notificationsShortcut").addEventListener("click",()=>$("#notificationsDialog").showModal());
$("#closeNotifications").addEventListener("click",()=>$("#notificationsDialog").close());
$("#clearNotifications").addEventListener("click",()=>{state.notifications=[];save();toast("Notifications cleared")});

render();
if("serviceWorker" in navigator && location.protocol.startsWith("http")){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
