const KEY = "nexusGG.v13";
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
  eliteIdentity: {avatar:"N",title:"ROOKIE",tagline:"Your next level starts here."},
  gameStats: [],
  tournaments: [],
  theme: "red",
  pulse: [], dms: [], teams: [], events: [], highlights: [], blocked: [],
  cosmetics: [], creatorCards: [], moderationReports: [], dashboardWidgets: {featuredGames:true,achievementGrid:true,activityFeed:true},
  bannerStyle: "crimson", profileTitle: "", privacy: {privateProfile:true,friendsOnly:true}, reputation: 0
};
let state = loadState();
const badgeDefs = [
  {id:"first-game",name:"FIRST DROP",desc:"Add your first game",icon:"▣",test:()=>state.games.length>0},
  {id:"collector",name:"COLLECTOR",desc:"Build a 5-game library",icon:"◈",test:()=>state.games.length>=5},
  {id:"favorite",name:"MAIN CHARACTER",desc:"Favorite a game",icon:"★",test:()=>state.games.some(g=>g.favorite)},
  {id:"quest-one",name:"MISSION READY",desc:"Complete a quest",icon:"⚡",test:()=>state.quests.some(q=>q.done)},
  {id:"squad-up",name:"SQUAD BUILDER",desc:"Add a squad friend",icon:"⌘",test:()=>state.friends.length>0},
  {id:"xp-500",name:"OVERDRIVE",desc:"Earn 500 XP",icon:"✦",test:()=>getXP()>=500}
];
let activeFilter = "All";
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
function loadState(){
  try {
    const saved=JSON.parse(localStorage.getItem(KEY)||localStorage.getItem("nexusGG.v12")||localStorage.getItem("nexusGG.v11")||localStorage.getItem("nexusGG.v10")||localStorage.getItem("nexusGG.v9")||localStorage.getItem("nexusGG.v8")||localStorage.getItem("nexusGG.v7")||localStorage.getItem("nexusGG.v6")||localStorage.getItem("nexusGG.v5")||localStorage.getItem("nexusGG.v4")||localStorage.getItem("nexusGG.v3")||localStorage.getItem("nexusGG.v2")||localStorage.getItem("nexusGG.v1")||"{}");
    return {...structuredClone(defaultState),...saved,notifications:Array.isArray(saved.notifications)?saved.notifications:[],profileBio:saved.profileBio||"",eliteIdentity:{...defaultState.eliteIdentity,...(saved.eliteIdentity||{})},gameStats:Array.isArray(saved.gameStats)?saved.gameStats:[],tournaments:Array.isArray(saved.tournaments)?saved.tournaments:[],theme:saved.theme||"red",pulse:Array.isArray(saved.pulse)?saved.pulse:[],dms:Array.isArray(saved.dms)?saved.dms:[],teams:Array.isArray(saved.teams)?saved.teams:[],events:Array.isArray(saved.events)?saved.events:[],highlights:Array.isArray(saved.highlights)?saved.highlights:[],blocked:Array.isArray(saved.blocked)?saved.blocked:[],cosmetics:Array.isArray(saved.cosmetics)?saved.cosmetics:[],creatorCards:Array.isArray(saved.creatorCards)?saved.creatorCards:[],moderationReports:Array.isArray(saved.moderationReports)?saved.moderationReports:[],dashboardWidgets:{featuredGames:true,achievementGrid:true,activityFeed:true,...(saved.dashboardWidgets||{})},privacy:{...defaultState.privacy,...(saved.privacy||{})},bannerStyle:saved.bannerStyle||"crimson",profileTitle:saved.profileTitle||"",reputation:Number(saved.reputation)||0,infinityMissions:Array.isArray(saved.infinityMissions)?saved.infinityMissions:[],infinityTopics:Array.isArray(saved.infinityTopics)?saved.infinityTopics:[]};
  } catch { return structuredClone(defaultState); }
}
function save(){localStorage.setItem(KEY,JSON.stringify(state));localStorage.setItem("nexusGG.v13.localUpdatedAt",String(Date.now()));render();renderDominion();renderInfinity();document.dispatchEvent(new Event("nexus-local-save"))}
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function toast(message){const el=$("#toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),2100)}
function addNotification(title,detail){state.notifications.unshift({title,detail,at:Date.now()});state.notifications=state.notifications.slice(0,30)}
function addActivity(title,detail){state.activity=Array.isArray(state.activity)?state.activity:[];state.activity.unshift({title,detail,at:Date.now()});state.activity=state.activity.slice(0,20)}
function getXP(){return state.quests.filter(q=>q.done).reduce((sum,q)=>sum+Number(q.xp||0),0)}
function go(page){
  $$(".page").forEach(p=>p.classList.toggle("active",p.id===page+"Page"));
  $$(".nav-item").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  window.scrollTo({top:0,behavior:"smooth"});
}
$$("[data-page]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.page)));
$$("[data-go]").forEach(b=>b.addEventListener("click",()=>go(b.dataset.go)));
const aiNav=document.getElementById("aiNav");if(aiNav)aiNav.addEventListener("click",()=>{go("dominion");setTimeout(()=>document.getElementById("aiCore")?.scrollIntoView({behavior:"smooth",block:"start"}),180)});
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
  $$("[data-quest]").forEach(input=>input.addEventListener("change",()=>{const quest=state.quests.find(q=>q.id===Number(input.dataset.quest));quest.done=input.checked;if(input.checked){addNotification("Quest completed",`${quest.title} · +${quest.xp} XP`);addActivity("Quest completed",`${quest.title} · +${quest.xp} XP`);}save();}));
}
function renderSquads(){
  $("#squadCards").innerHTML=state.squads.map((s,i)=>`<article class="game-row"><div class="game-art">⌘</div><div class="game-info"><b>${escapeHTML(s.game)}</b><small>${escapeHTML(s.note||"Looking for teammates")}</small></div><button class="star-btn" data-copy="${i}" aria-label="Copy squad card">↗</button></article>`).join("")||'<div class="empty-state">No squad cards yet. Create your first one above.</div>';
  $$("[data-copy]").forEach(b=>b.addEventListener("click",async()=>{const s=state.squads[Number(b.dataset.copy)];const text=`NEXUS.GG SQUAD\nGame: ${s.game}\nLooking for: ${s.note}`;try{await navigator.clipboard.writeText(text);toast("Squad card copied")}catch{toast("Clipboard unavailable in this browser")}}));
}
function renderElite(){
  const identity=state.eliteIdentity||defaultState.eliteIdentity;
  $("#eliteAvatar").textContent=identity.avatar||"N";
  $("#eliteTitleDisplay").textContent=identity.title||"ROOKIE";
  $("#eliteTagline").textContent=identity.tagline||"Your next level starts here.";
  $("#eliteAvatarInput").value=identity.avatar||"N";
  $("#eliteTitle").value=identity.title||"ROOKIE";
  $("#eliteTaglineInput").value=identity.tagline||"";
  const stats=state.gameStats||[];
  $("#eliteWins").textContent=stats.filter(x=>x.type==="win").reduce((n,x)=>n+x.amount,0);
  $("#eliteLosses").textContent=stats.filter(x=>x.type==="loss").reduce((n,x)=>n+x.amount,0);
  $("#eliteHours").textContent=stats.filter(x=>x.type==="hours").reduce((n,x)=>n+x.amount,0).toFixed(1).replace(/\.0$/,"");
  const select=$("#statGame"), prior=select.value;
  select.innerHTML=(state.games.length?state.games.map(g=>`<option value="${escapeHTML(g.name)}">${escapeHTML(g.name)}</option>`).join(""):'<option value="Other">Other / custom game</option>');
  if([...select.options].some(o=>o.value===prior))select.value=prior;
  $("#gameStatList").innerHTML=stats.slice().reverse().map((s,i)=>`<article class="game-row"><div class="game-art">${s.type==="win"?"W":s.type==="loss"?"L":"H"}</div><div class="game-info"><b>${escapeHTML(s.game)}</b><small>${s.type==="hours"?`${s.amount} hour(s) logged`: `${s.amount} ${s.type}(s) logged`} · ${new Date(s.at).toLocaleDateString()}</small></div><button class="remove-friend" data-delete-stat="${stats.length-1-i}">REMOVE</button></article>`).join("")||'<div class="empty-state">Your personal records will show up here.</div>';
  $("#tournamentList").innerHTML=(state.tournaments||[]).map((t,i)=>`<article class="tournament-card"><div class="tournament-head"><div><div class="eyebrow">${escapeHTML(t.game)}</div><b>${escapeHTML(t.name)}</b></div><button class="remove-friend" data-delete-tournament="${i}">REMOVE</button></div><div class="bracket-list">${t.players.map((player,j)=>`<div class="bracket-match"><span>${j+1}</span><b>${escapeHTML(player)}</b><small>${j%2===0?"SEED":"CHALLENGER"}</small></div>`).join("")}</div><small class="bracket-note">ROUND 1 · PAIR players in the order listed</small></article>`).join("")||'<div class="empty-state">No tournaments yet. Create a bracket above.</div>';
  document.documentElement.dataset.theme=state.theme||"red";
  $$("[data-theme]").forEach(b=>b.classList.toggle("active",b.dataset.theme===(state.theme||"red")));
}

function render(){
  state.activity=Array.isArray(state.activity)?state.activity:[];
  const xpNow=getXP(), levelNow=Math.floor(xpNow/250)+1, levelXP=xpNow%250;
  $("#welcomeGamer").textContent=`WELCOME, ${state.playerName||"PLAYER 001"}`;
  $("#homeLevel").textContent=`LEVEL ${levelNow}`;
  $("#odGameCount").textContent=state.games.length;
  $("#odXP").textContent=xpNow;
  $("#odAchievements").textContent=badgeDefs.filter(b=>b.test()).length;
  $("#odRank").textContent=`LEVEL ${levelNow} · ${levelNow>=10?"ELITE":levelNow>=5?"VETERAN":"ROOKIE"}`;
  $("#odProgressText").textContent=`${levelXP} / 250 XP`;
  $("#odProgressBar").style.width=(levelXP/250*100)+"%";
  const featured=state.games.slice(0,4);
  $("#featuredGames").innerHTML=featured.map(g=>`<article class="featured-game"><div class="featured-art">${escapeHTML(g.name.slice(0,1).toUpperCase())}</div><div><b>${escapeHTML(g.name)}</b><small>${escapeHTML(g.platform)}${g.favorite?" · ★ FAVORITE":""}</small></div></article>`).join("")||'<div class="empty-state">Your armory is empty. Add a game to get started.</div>';
  const badges=badgeDefs.map(b=>`<article class="achievement ${b.test()?"unlocked":"locked"}"><span>${b.test()?b.icon:"◇"}</span><b>${b.name}</b><small>${b.desc}</small><em>${b.test()?"UNLOCKED":"LOCKED"}</em></article>`).join("");
  $("#achievementGrid").innerHTML=badges;$("#profileBadges").innerHTML=badges;
  $("#activityFeed").innerHTML=state.activity.map(a=>`<article class="activity-item"><span>◈</span><div><b>${escapeHTML(a.title)}</b><small>${escapeHTML(a.detail)}</small></div><time>${escapeHTML(new Date(a.at).toLocaleDateString([], {month:"short",day:"numeric"}))}</time></article>`).join("")||'<div class="empty-state">Your activity will appear here as you use NEXUS.GG.</div>';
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
  renderGames();renderQuests();renderSquads();renderFriends();renderMessages();renderLeaderboard();renderNotifications();renderElite();renderCommunity();
}

function renderCommunity(){
  const pulse=state.pulse||[], dms=state.dms||[], teams=state.teams||[], events=state.events||[], highlights=state.highlights||[], blocked=state.blocked||[];
  $("#pulseFeed").innerHTML=pulse.map((p,i)=>`<article class="community-card"><div class="community-meta"><b>${escapeHTML(p.author||state.playerName)}</b><time>${new Date(p.at).toLocaleString([], {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</time></div><p>${escapeHTML(p.text)}</p><button class="text-btn" data-delete-pulse="${i}">REMOVE POST</button></article>`).join("")||'<div class="empty-state">Your local community feed is empty. Share an update above.</div>';
  $("#dmList").innerHTML=dms.map((m,i)=>`<article class="community-card"><div class="community-meta"><b>TO: ${escapeHTML(m.to)}</b><time>${new Date(m.at).toLocaleString([], {month:"short",day:"numeric",hour:"numeric",minute:"2-digit"})}</time></div><p>${escapeHTML(m.text)}</p><small class="fine-print">Saved on this device only</small><button class="text-btn" data-delete-dm="${i}">DELETE</button></article>`).join("")||'<div class="empty-state">No saved direct messages yet.</div>';
  const examples=[{name:"Casual Crew",game:"Fortnite",desc:"Friendly matches and relaxed sessions."},{name:"Creative Builders",game:"Minecraft",desc:"Build projects and share ideas."},{name:"Weekend Racers",game:"Rocket League",desc:"Practice and casual competition."}];
  $("#teamDirectory").innerHTML=[...examples,...teams].map((t,i)=>`<article class="community-card"><div class="community-meta"><b>${escapeHTML(t.name)}</b><span>${escapeHTML(t.game)}</span></div><p>${escapeHTML(t.desc||"Community team card")}</p><small class="fine-print">${i<3?"EXAMPLE LISTING":"YOUR LOCAL TEAM CARD"}</small></article>`).join("");
  $("#eventList").innerHTML=events.map((e,i)=>`<article class="community-card"><div class="community-meta"><b>${escapeHTML(e.name)}</b><time>${escapeHTML(new Date(e.date).toLocaleString())}</time></div><p>${escapeHTML(e.game)}</p><button class="text-btn" data-delete-event="${i}">CANCEL EVENT</button></article>`).join("")||'<div class="empty-state">No squad events scheduled.</div>';
  $("#highlightList").innerHTML=highlights.map((h,i)=>`<article class="community-card"><b>${escapeHTML(h.title)}</b><p>${escapeHTML(h.note||"Saved gaming moment")}</p><button class="text-btn" data-delete-highlight="${i}">REMOVE</button></article>`).join("")||'<div class="empty-state">Your saved gaming moments will appear here.</div>';
  const discover=["Apex Legends","Rocket League","Roblox","Overwatch 2","Fall Guys"];
  $("#discoveryList").innerHTML=discover.map(g=>`<article class="game-row"><div class="game-art">${g[0]}</div><div class="game-info"><b>${g}</b><small>DISCOVERY PICK · ADD TO YOUR LIBRARY</small></div><button class="star-btn" data-discover="${escapeHTML(g)}">＋</button></article>`).join("");
  $("#updateCenter").innerHTML=[{v:"7.0.0",t:"ASCENSION COMMUNITY HUB",d:"Pulse feed, local DMs, Profile Studio, Team Finder, squad events, highlights, discovery, and safety controls."},{v:"6.0.0",t:"ELITE CENTER",d:"Player identity, game stats, tournament builder, and themes."},{v:"5.0.0",t:"OVERDRIVE",d:"Command dashboard, achievements, and activity feed."}].map(u=>`<article class="community-card"><div class="community-meta"><b>VERSION ${u.v}</b><span>PATCH NOTES</span></div><b>${u.t}</b><p>${u.d}</p></article>`).join("");
  $("#bannerName").textContent=state.profileTitle||state.playerName;$("#profileBannerPreview").dataset.style=state.bannerStyle||"crimson";$("#bannerStyle").value=state.bannerStyle||"crimson";$("#profileTitleInput").value=state.profileTitle||"";
  $("#privateProfile").checked=state.privacy?.privateProfile!==false;$("#friendsOnly").checked=state.privacy?.friendsOnly!==false;
  $("#reputationPoints").textContent=`${state.reputation||0} REP`;$("#reputationRank").textContent=(state.reputation||0)>=100?"ASCENDED PLAYER":(state.reputation||0)>=25?"RISING PLAYER":"NEXUS MEMBER";
  $("#blockedList").innerHTML=blocked.map((x,i)=>`<article class="game-row"><div class="game-info"><b>${escapeHTML(x)}</b><small>BLOCKED ON THIS DEVICE</small></div><button class="remove-friend" data-unblock="${i}">UNBLOCK</button></article>`).join("")||'<div class="empty-state">No blocked tags.</div>';
}

$("#gameSearch").addEventListener("input",renderGames);
$("#gameFilters").addEventListener("click",e=>{const b=e.target.closest("[data-filter]");if(!b)return;activeFilter=b.dataset.filter;$$(".filter").forEach(x=>x.classList.toggle("active",x===b));renderGames()});
$("#addGameOpen").addEventListener("click",()=>$("#addGameDialog").showModal());
$("#addGameForm").addEventListener("submit",e=>e.preventDefault());
$("#saveGame").addEventListener("click",e=>{e.preventDefault();const name=$("#newGameName").value.trim();if(!name)return;if(state.games.some(g=>g.name.toLowerCase()===name.toLowerCase())){toast("That game is already in your library");return}state.games.push({id:Date.now(),name,platform:$("#newGamePlatform").value,favorite:false});addActivity("Game added",`${name} added to your library`);addNotification("Armory updated",`${name} is now in your game library`);$("#newGameName").value="";$("#addGameDialog").close();save();toast("Game added to your library")});
$("#addFriend").addEventListener("click",()=>{const name=$("#friendName").value.trim();if(!name){toast("Enter a gamer tag first");return}if(state.friends.some(f=>f.name.toLowerCase()===name.toLowerCase())){toast("That friend is already added");return}state.friends.push({name,platform:$("#friendPlatform").value});addActivity("Squad contact added",`${name} joined your local friends list`);$("#friendName").value="";save();toast("Friend added")});
$("#sendMessage").addEventListener("click",()=>{const text=$("#chatMessage").value.trim();if(!text){toast("Write a message first");return}state.messages.push({name:state.playerName,text,at:Date.now()});addActivity("Squad note posted","A new message was added to your device chat board");if(state.messages.length>50)state.messages=state.messages.slice(-50);$("#chatMessage").value="";save();toast("Squad note posted")});
$("#createSquad").addEventListener("click",()=>{const game=$("#squadGame").value.trim();if(!game){toast("Enter a game first");return}state.squads.unshift({game,note:$("#squadNote").value.trim()});addActivity("Squad card created",`${game} squad plan is ready`);$("#squadGame").value="";$("#squadNote").value="";state.quests.find(q=>q.id===4).done=true;save();toast("Squad card created")});
$("#saveProfile").addEventListener("click",()=>{state.playerName=$("#playerName").value.trim().slice(0,20)||"PLAYER 001";state.profileBio=$("#profileBio").value.trim().slice(0,100);addActivity("Player profile updated","Your gamer identity was saved");save();document.dispatchEvent(new CustomEvent("nexus-profile-save",{detail:{display_name:state.playerName,bio:state.profileBio}}));toast("Profile saved")});
window.addEventListener("nexus-cloud-profile",(event)=>{const p=event.detail||{};if(p.display_name&&p.display_name!=="New Player")state.playerName=String(p.display_name).slice(0,20);if(typeof p.bio==="string")state.profileBio=p.bio.slice(0,100);localStorage.setItem(KEY,JSON.stringify(state));render()});
window.addEventListener("nexus-cloud-restore",(event)=>{const cloud=event.detail;if(!cloud||typeof cloud!=="object")return;state={...structuredClone(defaultState),...cloud,eliteIdentity:{...defaultState.eliteIdentity,...(cloud.eliteIdentity||{})},privacy:{...defaultState.privacy,...(cloud.privacy||{})}};localStorage.setItem(KEY,JSON.stringify(state));render();renderDominion();renderInfinity()});
$("#resetData").addEventListener("click",()=>{if(confirm("Reset all NEXUS.GG data on this device? This cannot be undone.")){state=structuredClone(defaultState);save();toast("App data reset")}});
$("#connectionDot").style.background=navigator.onLine?"var(--green)":"#e5a33b";
window.addEventListener("online",()=>$("#connectionDot").style.background="var(--green)");
window.addEventListener("offline",()=>$("#connectionDot").style.background="#e5a33b");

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
$("#homeNotifications").addEventListener("click",()=>$("#notificationsDialog").showModal());
$("#closeNotifications").addEventListener("click",()=>$("#notificationsDialog").close());
$("#clearNotifications").addEventListener("click",()=>{state.notifications=[];save();toast("Notifications cleared")});


$("#saveEliteIdentity").addEventListener("click",()=>{state.eliteIdentity={avatar:$("#eliteAvatarInput").value.trim().slice(0,3)||"N",title:$("#eliteTitle").value,tagline:$("#eliteTaglineInput").value.trim().slice(0,55)||"Your next level starts here."};addActivity("Elite identity updated","Your player loadout has been customized");save();toast("Elite identity saved")});
$("#logGameStat").addEventListener("click",()=>{const amount=Number($("#statAmount").value),type=$("#statType").value,game=$("#statGame").value;if(!Number.isFinite(amount)||amount<=0||amount>999){toast("Enter an amount from 0.5 to 999");return}state.gameStats.push({game,type,amount,at:Date.now()});addActivity("Game stat logged",`${game} · ${type} · ${amount}`);save();toast("Personal record logged")});
$("#gameStatList").addEventListener("click",e=>{const b=e.target.closest("[data-delete-stat]");if(!b)return;state.gameStats.splice(Number(b.dataset.deleteStat),1);save();toast("Stat removed")});
$("#createTournament").addEventListener("click",()=>{const name=$("#tournamentName").value.trim(),game=$("#tournamentGame").value.trim(),players=$("#tournamentPlayers").value.split("\n").map(x=>x.trim()).filter(Boolean);if(!name||!game||players.length<2){toast("Add a name, game, and at least 2 players");return}if(players.length>16){toast("A bracket can have up to 16 players");return}state.tournaments.unshift({name,game,players:players.slice(0,16),at:Date.now()});addActivity("Tournament bracket created",`${name} · ${players.length} players`);$("#tournamentName").value="";$("#tournamentGame").value="";$("#tournamentPlayers").value="";save();toast("Bracket generated")});
$("#tournamentList").addEventListener("click",e=>{const b=e.target.closest("[data-delete-tournament]");if(!b)return;state.tournaments.splice(Number(b.dataset.deleteTournament),1);save();toast("Tournament removed")});
$$("[data-theme]").forEach(b=>b.addEventListener("click",()=>{state.theme=b.dataset.theme;save();toast(`${b.textContent.trim()} theme applied`)}));


$("#publishPulse").addEventListener("click",()=>{const text=$("#pulsePost").value.trim();if(!text)return;state.pulse.unshift({author:state.playerName,text,at:Date.now()});state.pulse=state.pulse.slice(0,30);state.reputation=(state.reputation||0)+2;addActivity("NEXUS Pulse update", "A local community post was created");$("#pulsePost").value="";save();toast("Update saved locally")});
$("#sendDM").addEventListener("click",()=>{const to=$("#dmRecipient").value.trim(),text=$("#dmText").value.trim();if(!to||!text){toast("Add a recipient and message");return}if((state.blocked||[]).some(x=>x.toLowerCase()===to.toLowerCase())){toast("That tag is on your local block list");return}state.dms.unshift({to,text,at:Date.now()});state.dms=state.dms.slice(0,50);$("#dmRecipient").value="";$("#dmText").value="";save();toast("Message saved on this device")});
$("#saveBanner").addEventListener("click",()=>{state.bannerStyle=$("#bannerStyle").value;state.profileTitle=$("#profileTitleInput").value.trim().slice(0,24);save();toast("Profile look saved")});
$("#addTeam").addEventListener("click",()=>{const name=$("#teamName").value.trim(),game=$("#teamGame").value.trim();if(!name||!game){toast("Add a team name and game");return}state.teams.unshift({name,game,desc:$("#teamDescription").value.trim()});$("#teamName").value=$("#teamGame").value=$("#teamDescription").value="";save();toast("Local team card added")});
$("#addEvent").addEventListener("click",()=>{const name=$("#eventName").value.trim(),date=$("#eventDate").value,game=$("#eventGame").value.trim();if(!name||!date||!game){toast("Complete all event fields");return}if(new Date(date).getTime()<Date.now()){toast("Choose a future date and time");return}state.events.push({name,date,game});state.events.sort((a,b)=>new Date(a.date)-new Date(b.date));$("#eventName").value=$("#eventDate").value=$("#eventGame").value="";save();toast("Squad event scheduled locally")});
$("#addHighlight").addEventListener("click",()=>{const title=$("#highlightTitle").value.trim();if(!title){toast("Add a highlight title");return}state.highlights.unshift({title,note:$("#highlightNote").value.trim(),at:Date.now()});$("#highlightTitle").value=$("#highlightNote").value="";save();toast("Highlight saved")});
$("#privateProfile").addEventListener("change",e=>{state.privacy.privateProfile=e.target.checked;save();toast("Privacy preference saved")});
$("#friendsOnly").addEventListener("change",e=>{state.privacy.friendsOnly=e.target.checked;save();toast("Message preference saved")});
$("#blockTag").addEventListener("click",()=>{const tag=$("#blockedTag").value.trim();if(!tag)return;if((state.blocked||[]).some(x=>x.toLowerCase()===tag.toLowerCase())){toast("Tag is already blocked");return}state.blocked.unshift(tag);$("#blockedTag").value="";save();toast("Tag added to local block list")});
$("#communityPage").addEventListener("click",e=>{const b=e.target.closest("[data-delete-pulse],[data-delete-dm],[data-delete-event],[data-delete-highlight],[data-unblock],[data-discover]");if(!b)return;for(const [attr,key,msg] of [["data-delete-pulse","pulse","Post removed"],["data-delete-dm","dms","Message deleted"],["data-delete-event","events","Event cancelled"],["data-delete-highlight","highlights","Highlight removed"],["data-unblock","blocked","Tag unblocked"]])if(b.hasAttribute(attr)){state[key].splice(Number(b.getAttribute(attr)),1);save();toast(msg);return}if(b.hasAttribute("data-discover")){const name=b.dataset.discover;if(state.games.some(g=>g.name.toLowerCase()===name.toLowerCase())){toast("Already in your library");return}state.games.push({id:Date.now(),name,platform:"Other",favorite:false});addActivity("Game discovered",`${name} added to your library`);save();toast("Added to game library")}});


function renderInfinity(){
  const stats=Array.isArray(state.gameStats)?state.gameStats:[];
  const wins=stats.reduce((n,x)=>n+Number(x.wins||0),0),losses=stats.reduce((n,x)=>n+Number(x.losses||0),0),hours=stats.reduce((n,x)=>n+Number(x.hours||0),0);
  const put=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
  put("infWins",wins);put("infWinRate",wins+losses?Math.round(wins/(wins+losses)*100)+"%":"0%");put("infHours",hours+"h");
  const missions=state.infinityMissions||[],done=missions.filter(x=>x.done).length;put("infMissions",done+"/"+missions.length);
  const list=document.getElementById("infMissionList");if(list)list.innerHTML=missions.map((m,i)=>`<div class="report-item"><div class="mission-line"><b>${escapeHTML(m.title)}</b><button class="text-btn" data-inf-done="${i}">${m.done?"COMPLETED":"MARK DONE"}</button></div><small>${escapeHTML(m.note||"Squad objective")} · ${m.done?"COMPLETE":"IN PROGRESS"}</small></div>`).join("")||'<div class="empty-state">No squad missions yet. Create your first objective above.</div>';
  const topics=document.getElementById("infTopics");if(topics)topics.textContent=(state.infinityTopics||[]).length?"FOLLOWING: "+state.infinityTopics.join(" · "):"No topics followed yet.";
  document.querySelectorAll("[data-topic]").forEach(b=>b.classList.toggle("selected",(state.infinityTopics||[]).includes(b.dataset.topic)));
  const milestones=document.getElementById("infMilestones");if(milestones){const defs=[["LIBRARY BUILDER","Save 5 games",state.games.length>=5],["SQUAD STARTER","Add a friend",state.friends.length>0],["MISSION CONTROL","Complete a squad mission",done>0],["TOURNAMENT READY","Save a tournament",state.tournaments.length>0],["CREATOR MODE","Build a player card",state.creatorCards.length>0]];milestones.innerHTML=defs.map(x=>`<div class="market-item"><div class="market-swatch ${x[2]?"ice":"crimson"}"></div><div class="market-copy"><b>${x[0]}</b><small>${x[1]}</small></div><span class="live-pill">${x[2]?"UNLOCKED":"LOCKED"}</span></div>`).join("")}
  const ev=document.getElementById("infEvents");if(ev){const upcoming=(state.events||[]).filter(x=>new Date(x.date).getTime()>=Date.now()).slice(0,4);ev.innerHTML=upcoming.map(x=>`<div class="report-item"><b>${escapeHTML(x.name)}</b><small>${escapeHTML(x.game)} · ${new Date(x.date).toLocaleString()}</small></div>`).join("")||'<div class="empty-state">No upcoming events saved. Add one in Community.</div>'}
}
document.getElementById("infAddMission")?.addEventListener("click",()=>{const title=document.getElementById("infMission").value.trim();if(!title){toast("Add a mission objective");return}state.infinityMissions.unshift({title,note:document.getElementById("infMissionDetail").value.trim(),done:false,at:Date.now()});state.infinityMissions=state.infinityMissions.slice(0,25);document.getElementById("infMission").value=document.getElementById("infMissionDetail").value="";save();toast("Squad mission created")});
document.getElementById("infMissionList")?.addEventListener("click",e=>{const b=e.target.closest("[data-inf-done]");if(!b)return;const m=state.infinityMissions[Number(b.dataset.infDone)];if(!m.done){m.done=true;addNotification("Mission complete",m.title+" marked complete");addActivity("Squad mission completed",m.title)}save();toast("Mission progress updated")});
document.querySelectorAll("[data-topic]").forEach(b=>b.addEventListener("click",()=>{state.infinityTopics=state.infinityTopics||[];const t=b.dataset.topic;state.infinityTopics=state.infinityTopics.includes(t)?state.infinityTopics.filter(x=>x!==t):[...state.infinityTopics,t];save()}));
document.getElementById("infGenerateTip")?.addEventListener("click",()=>{const goal=document.getElementById("infGoal").value,game=state.games.find(x=>x.favorite)||state.games[0];const tips={improve:`Pick one skill to focus on in ${game?game.name:"your favorite game"}. Play a short session, review what felt difficult, then choose one adjustment for next time.`,squad:state.friends.length?`Set a simple team objective with ${state.friends[0].name} and agree on a game before the session.`:"Add a friend in Squad HQ, then create a mission objective for your next session.",variety:`Try a game in your library you haven't played recently${game?" instead of defaulting to "+game.name:""}. Set a low-pressure goal: explore one mode or feature.`,organize:"Choose a realistic session window, pick one game and one goal, then leave room for breaks and other plans."};const box=document.getElementById("infTip");if(box)box.textContent=tips[goal]||tips.improve});

function renderDominion(){
  const net=navigator.onLine;const n=document.getElementById("domNetwork");if(n)n.textContent=net?"ONLINE":"OFFLINE";
  const st=document.getElementById("domStorage");if(st)st.textContent="READY";
  const gc=document.getElementById("domGames");if(gc)gc.textContent=state.games.length;
  const tc=document.getElementById("domTournamentCount");if(tc)tc.textContent=`${(state.tournaments||[]).length} SAVED BRACKETS`;
  const items=[{id:"crimson",name:"Crimson Operator Frame",desc:"A sharp red profile-card frame."},{id:"ice",name:"Cryo Neon Theme",desc:"Cool blue visual treatment."},{id:"violet",name:"Void Profile Frame",desc:"Purple creator-card styling."}];
  const host=document.getElementById("marketplaceItems");if(host)host.innerHTML=items.map(x=>`<div class="market-item"><div class="market-swatch ${x.id}"></div><div class="market-copy"><b>${x.name}</b><small>${x.desc}</small></div><button class="text-btn" data-claim-cosmetic="${x.id}">${(state.cosmetics||[]).includes(x.id)?"CLAIMED":"CLAIM FREE"}</button></div>`).join("");
  const cards=document.getElementById("creatorCardList");if(cards)cards.innerHTML=(state.creatorCards||[]).map((c,i)=>`<article class="creator-card ${c.style}"><div class="eyebrow">NEXUS PLAYER CARD · ${escapeHTML(state.playerName||"PLAYER 001")}</div><h3>${escapeHTML(c.title)}</h3><p>${escapeHTML(c.tagline||"PLAYER SIGNATURE")}</p><button class="text-btn" data-delete-creator="${i}">REMOVE CARD</button></article>`).join("")||'<div class="empty-state">Your generated player cards will appear here.</div>';
  const reports=document.getElementById("moderationReports");if(reports)reports.innerHTML=(state.moderationReports||[]).map(r=>`<div class="report-item"><b>${escapeHTML(r.type)}</b><small>${escapeHTML(r.note||"No details added")} · SAVED LOCALLY</small></div>`).join("")||'<div class="empty-state">No local reports saved.</div>';
  for(const [id,visible] of Object.entries(state.dashboardWidgets||{})){const el=document.getElementById(id);if(el){const section=el.closest(".section-heading")?.nextElementSibling;el.style.display=visible?"":"none";if(section&&section.id===id)section.style.display=visible?"":"none";}}
  document.querySelectorAll("[data-widget-toggle]").forEach(input=>input.checked=state.dashboardWidgets?.[input.dataset.widgetToggle]!==false);
}
function runGlobalSearch(){const q=(document.getElementById("globalSearch")?.value||"").trim().toLowerCase(),host=document.getElementById("globalSearchResults");if(!host)return;if(!q){host.innerHTML='<div class="empty-state">Search across your saved NEXUS content.</div>';return}const rows=[];const add=(type,items,get)=>items.forEach(x=>{const label=get(x);if(label.toLowerCase().includes(q))rows.push({type,label})});add("GAME",state.games,x=>x.name);add("FRIEND",state.friends,x=>x.name);add("SQUAD",state.squads,x=>x.game+" "+(x.note||""));add("TEAM",state.teams,x=>x.name+" "+x.game);add("POST",state.pulse,x=>x.text);add("EVENT",state.events,x=>x.name+" "+x.game);add("HIGHLIGHT",state.highlights,x=>x.title);host.innerHTML=rows.slice(0,30).map(x=>`<div class="search-result"><div><b>${escapeHTML(x.label)}</b><small>${x.type}</small></div></div>`).join("")||'<div class="empty-state">No matching saved items.</div>'}
document.getElementById("globalSearch")?.addEventListener("input",runGlobalSearch);
document.getElementById("marketplaceItems")?.addEventListener("click",e=>{const b=e.target.closest("[data-claim-cosmetic]");if(!b)return;const id=b.dataset.claimCosmetic;if(!state.cosmetics.includes(id)){state.cosmetics.push(id);addNotification("Cosmetic claimed",`${id.toUpperCase()} style added to your local collection`);save();toast("Cosmetic claimed locally")} });
document.getElementById("createPlayerCard")?.addEventListener("click",()=>{const title=document.getElementById("creatorCardTitle").value.trim(),tagline=document.getElementById("creatorCardTagline").value.trim(),style=document.getElementById("creatorCardStyle").value;if(!title){toast("Add a card title first");return}state.creatorCards.unshift({title,tagline,style,at:Date.now()});state.creatorCards=state.creatorCards.slice(0,12);document.getElementById("creatorCardTitle").value="";document.getElementById("creatorCardTagline").value="";save();toast("Player card created")});
document.getElementById("creatorCardList")?.addEventListener("click",e=>{const b=e.target.closest("[data-delete-creator]");if(!b)return;state.creatorCards.splice(Number(b.dataset.deleteCreator),1);save();toast("Card removed")});
document.getElementById("voicePreview")?.addEventListener("click",()=>toast("Voice lounge preview only — no microphone or live audio is active"));
document.querySelectorAll("[data-widget-toggle]").forEach(input=>input.addEventListener("change",()=>{state.dashboardWidgets=state.dashboardWidgets||{};state.dashboardWidgets[input.dataset.widgetToggle]=input.checked;save();toast("Dashboard layout saved")}));
document.getElementById("resetDashboard")?.addEventListener("click",()=>{state.dashboardWidgets={featuredGames:true,achievementGrid:true,activityFeed:true};save();toast("Dashboard layout reset")});
document.getElementById("submitModeration")?.addEventListener("click",()=>{const type=document.getElementById("moderationType").value,note=document.getElementById("moderationNote").value.trim();state.moderationReports.unshift({type,note,at:Date.now()});state.moderationReports=state.moderationReports.slice(0,20);document.getElementById("moderationNote").value="";save();toast("Report saved on this device")});
renderDominion();
renderInfinity();

render();
// V13 bridge: the cloud module can safely read and restore the current app state.
window.NEXUS_APP = {
  getState: () => structuredClone(state),
  applyCloudState: (remoteState) => {
    if (!remoteState || typeof remoteState !== "object" || Array.isArray(remoteState)) return false;
    state = {
      ...structuredClone(defaultState),
      ...remoteState,
      notifications: Array.isArray(remoteState.notifications) ? remoteState.notifications : [],
      eliteIdentity: { ...defaultState.eliteIdentity, ...(remoteState.eliteIdentity || {}) },
      privacy: { ...defaultState.privacy, ...(remoteState.privacy || {}) },
      dashboardWidgets: { ...defaultState.dashboardWidgets, ...(remoteState.dashboardWidgets || {}) },
      games: Array.isArray(remoteState.games) ? remoteState.games : defaultState.games,
      quests: Array.isArray(remoteState.quests) ? remoteState.quests : defaultState.quests,
      squads: Array.isArray(remoteState.squads) ? remoteState.squads : [],
      friends: Array.isArray(remoteState.friends) ? remoteState.friends : [],
      messages: Array.isArray(remoteState.messages) ? remoteState.messages : [],
      gameStats: Array.isArray(remoteState.gameStats) ? remoteState.gameStats : [],
      tournaments: Array.isArray(remoteState.tournaments) ? remoteState.tournaments : [],
      pulse: Array.isArray(remoteState.pulse) ? remoteState.pulse : [],
      dms: Array.isArray(remoteState.dms) ? remoteState.dms : [],
      teams: Array.isArray(remoteState.teams) ? remoteState.teams : [],
      events: Array.isArray(remoteState.events) ? remoteState.events : [],
      highlights: Array.isArray(remoteState.highlights) ? remoteState.highlights : [],
      blocked: Array.isArray(remoteState.blocked) ? remoteState.blocked : [],
      cosmetics: Array.isArray(remoteState.cosmetics) ? remoteState.cosmetics : [],
      creatorCards: Array.isArray(remoteState.creatorCards) ? remoteState.creatorCards : [],
      moderationReports: Array.isArray(remoteState.moderationReports) ? remoteState.moderationReports : [],
      infinityMissions: Array.isArray(remoteState.infinityMissions) ? remoteState.infinityMissions : [],
      infinityTopics: Array.isArray(remoteState.infinityTopics) ? remoteState.infinityTopics : []
    };
    localStorage.setItem(KEY, JSON.stringify(state));
    render(); renderDominion(); renderInfinity();
    return true;
  }
};
window.addEventListener("nexus-cloud-restore", (event) => {
  if (window.NEXUS_APP?.applyCloudState(event.detail)) {
    localStorage.setItem("nexusGG.v13.localUpdatedAt", String(Date.now()));
  }
});
if("serviceWorker" in navigator && location.protocol.startsWith("http")){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}))}
