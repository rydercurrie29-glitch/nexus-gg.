import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";
const $ = (id) => document.getElementById(id);
const STORAGE = "nexusGG.auth.session.v1";
let session = null;
try { session = JSON.parse(localStorage.getItem(STORAGE) || "null"); } catch { session = null; }
const headers = (token) => ({"Content-Type":"application/json", "apikey":SUPABASE_PUBLISHABLE_KEY, ...(token ? {"Authorization":`Bearer ${token}`} : {})});
function message(text){ const el=$("accountMessage"); if(el) el.textContent=text; }
function paint(){
 const status=$("cloudStatus"), signIn=$("nexusSignIn"), signUp=$("nexusSignUp"), signOut=$("nexusSignOut");
 if(!status)return;
 const logged=!!(session && session.access_token);
 status.textContent=logged?"ACCOUNT CONNECTED":"NOT CONNECTED";
 if(signIn)signIn.hidden=logged; if(signUp)signUp.hidden=logged; if(signOut)signOut.hidden=!logged;
 if(logged)message(`Signed in as ${session.user?.email || "NEXUS player"}. Your account is connected.`);
}
async function auth(path, body){
 const response=await fetch(`${SUPABASE_URL}/auth/v1/${path}`,{method:"POST",headers:headers(),body:JSON.stringify(body)});
 const data=await response.json().catch(()=>({}));
 if(!response.ok)throw new Error(data.msg || data.message || data.error_description || data.error || `Request failed (${response.status})`);
 return data;
}
async function submit(kind){
 const email=$("nexusEmail")?.value.trim(), password=$("nexusPassword")?.value;
 if(!email || !password){message("Enter your email and password first.");return;}
 if(password.length<8){message("Use a password with at least 8 characters.");return;}
 const buttons=[$("nexusSignIn"),$("nexusSignUp")]; buttons.forEach(b=>{if(b)b.disabled=true;});
 try{
  if(kind==="signup"){
   const data=await auth("signup",{email,password});
   if(data.access_token){session=data;localStorage.setItem(STORAGE,JSON.stringify(session));message("Account created and signed in."); window.dispatchEvent(new Event("nexus-auth-changed"));}
   else message("Account created! Check your email for the confirmation link, then return here and sign in.");
  } else {
   session=await auth("token?grant_type=password",{email,password});
   localStorage.setItem(STORAGE,JSON.stringify(session));
   message("You're signed in to NEXUS.GG."); window.dispatchEvent(new Event("nexus-auth-changed"));
  }
  paint();
 }catch(e){message(`Could not ${kind==="signup"?"create account":"sign in"}: ${e.message}`);}
 finally{buttons.forEach(b=>{if(b)b.disabled=false;});}
}
$("nexusSignIn")?.addEventListener("click",()=>submit("signin"));
$("nexusSignUp")?.addEventListener("click",()=>submit("signup"));
$("nexusSignOut")?.addEventListener("click",async()=>{
 try{if(session?.access_token)await fetch(`${SUPABASE_URL}/auth/v1/logout`,{method:"POST",headers:headers(session.access_token)});}catch{}
 session=null;localStorage.removeItem(STORAGE);paint();message("Signed out of NEXUS.GG on this device.");window.dispatchEvent(new Event("nexus-auth-changed"));
});
paint();
