import {parseAudio, prepareAudio} from "./audio.mjs";
import {approvedZip} from "./zip.mjs";
const MAX=700000, VERSION="2026-11-29-v2";
const headers={"Cache-Control":"no-store","X-Content-Type-Options":"nosniff","Referrer-Policy":"no-referrer","Permissions-Policy":"microphone=(self)","Content-Security-Policy":"default-src 'none'; script-src 'self' 'unsafe-inline' https://challenges.cloudflare.com; style-src 'unsafe-inline'; connect-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; media-src blob:; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'"};
const json=(value,status=200)=>new Response(JSON.stringify(value),{status,headers:{...headers,"Content-Type":"application/json"}});
const html=(body)=>new Response(body,{headers:{...headers,"Content-Type":"text/html; charset=utf-8"}});
const page=(title,body,script)=>'<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style> *{box-sizing:border-box}body{margin:0;background:#17251f;color:#f7f3e8;font:17px/1.55 system-ui,sans-serif}main{max-width:620px;margin:auto;padding:28px 18px 60px}h1{font-size:clamp(38px,9vw,65px);line-height:1;margin:12px 0}h2{line-height:1.2}small{display:block;color:#c4cfc6}section{background:#24382e;border:1px solid #486052;border-radius:18px;padding:20px;margin:18px 0}button,input,select{font:inherit}button{background:#e5c985;color:#18251f;border:0;border-radius:10px;padding:12px 18px;font-weight:750;cursor:pointer;min-height:48px}button:disabled{opacity:.45;cursor:default}button.secondary{background:#42584a;color:white}#record{background:#b93636;color:white;width:100%;font-size:22px}input:not([type=checkbox]):not([type=radio]),select{width:100%;padding:10px;border-radius:8px;border:1px solid #aeb9ad;background:#f7f3e8;color:#17251f}label{display:block;margin:12px 0}fieldset{border:0;padding:0;margin:0}legend{font-weight:bold}.teams{display:flex;gap:12px;flex-wrap:wrap}.teams label{flex:1;background:#354b56;padding:15px;border-radius:10px;min-width:120px}.teams label+label{background:#783e35}audio{width:100%;margin:12px 0}a{color:#e5c985}.play-link{display:inline-flex;align-items:center;min-height:48px;padding:12px 18px;border-radius:10px;background:#e5c985;color:#18251f;font-weight:750;text-decoration:none}.play-link:focus-visible,#receipt:focus-visible{outline:3px solid white;outline-offset:3px}#status{min-height:2em;overflow-wrap:anywhere}#clock{font-variant-numeric:tabular-nums;text-align:center;font-size:27px}input[type=checkbox],input[type=radio]{width:20px;height:20px;vertical-align:middle;margin-right:7px}.actions{display:flex;gap:8px;flex-wrap:wrap}.eyebrow{letter-spacing:3px;color:#e5c985;font-weight:750}button:focus-visible,input:focus-visible{outline:3px solid white;outline-offset:3px}</style></head><body><main>'+body+'</main><script>'+script+'</script></body></html>';
function publicPage(sitekey,open){
const body='<p class="eyebrow">ORKNEY • THE GAME</p><h1>BA’ BATTLE</h1><h2>Your voice. Your team.</h2><p>Be part of the game! Give us your best Ba’ shout, roar or cheer. Keep it short, loud and good-natured.</p>'+(open?'<section><fieldset><legend>1. Choose your team</legend><div class="teams"><label><input type="radio" name="team" value="uppies">Uppies</label><label><input type="radio" name="team" value="doonies">Doonies</label></div><label><input type="radio" name="team" value="neutral">General crowd / either team</label></fieldset></section><section><h2>2. Record your shout</h2><p>Up to 15 seconds. If you’re in Facebook and the mic won’t start, tap the three dots and choose Open in browser. If that option is missing, copy the page link and paste it into Safari on iPhone or Chrome on Android.</p><button id="record">Start recording</button><p id="clock">00:00 / 00:15</p><audio id="audio" controls hidden></audio><button id="again" class="secondary" hidden>Delete and record again</button><label>Or choose an existing short audio recording<input id="file" type="file" accept="audio/*,.m4a,.webm,.ogg,.wav"></label><small>Only your own voice, please. No music, other people, offensive or threatening content. Choose a playable clip up to 15 seconds and 2 MB. Your browser sends a mono WAV copy.</small><p id="capture-status" aria-live="polite"></p></section><section><h2>3. Send it to us</h2><label>Name or nickname (optional; not published)<input id="nickname" maxlength="60" autocomplete="off"></label><label><input id="adult" type="checkbox">I am 18 or over and this is my own recording.</label><label><input id="permission" type="checkbox">I give Hay Digital Solutions permission, without payment, to edit, reproduce and distribute my shout as part of the commercial Ba’ Battle game and its updates. I understand other players may hear it.</label><label><input id="consent" type="checkbox">I consent to Hay Digital Solutions storing and reviewing my recording and using approved recordings in Ba’ Battle as described below.</label><div class="cf-turnstile" data-sitekey="'+sitekey+'" data-action="ba-shout"></div><button id="submit" disabled>Submit my shout</button><p id="status" role="status" aria-live="polite"></p></section><section id="receipt" hidden tabindex="-1" aria-labelledby="receipt-title"><h2 id="receipt-title">Thanks! We’ve received your shout.</h2><p>Your submission reference is <strong id="reference"></strong>. Keep it for your records.</p><p>Play Ba’ Battle now. When community shouts make it into a future update, listen out for yours and see if you can guess who’s shouting.</p><a class="play-link" href="https://apps.apple.com/gb/app/ba-battle/id6838813804">Play Ba’ Battle on the App Store</a></section>':'<section><h2>Submissions are currently closed.</h2><p>Please check back later.</p></section>')+'<details><summary>Privacy and recording permissions</summary><p>Hay Digital Solutions uses your voice recording, optional nickname, team, permission record and submission reference to review and select game audio, on the basis of your consent. Cloudflare hosts the service and runs the security check. We use a short-lived code derived from your IP address to limit spam and protect the service. Only authorised reviewers can access submissions. Nicknames will not be published. We use clips only for Ba’ Battle and never for AI voice cloning. Selected recordings may be included in game downloads worldwide. Unselected recordings are intended to be removed within 90 days; selected recordings and permission records are retained while needed for the game and rights administration. You can withdraw consent or request access or deletion by contacting <a href="mailto:hello@haydigitalsolutions.co.uk">hello@haydigitalsolutions.co.uk</a> with your submission reference. We will review removal from future updates and copies we control. Players may still have copies already downloaded. Withdrawal does not affect prior lawful processing. You may complain to the <a href="https://ico.org.uk/make-a-complaint/">ICO</a>. See our <a href="https://www.haydigitalsolutions.co.uk/privacy.html">privacy notice</a>.</p></details>';
const script=open?'const prepareAudio = '+prepareAudio.toString()+';'+String.raw`
const $=id=>document.getElementById(id);let recorder,stream,timer,timeout,blob,url,started=0,busy=false;
const status=t=>{$("status").textContent=t;$("capture-status").textContent=t;};
const release=()=>{clearInterval(timer);clearTimeout(timeout);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;};
function refresh(){ $("submit").disabled=busy||!blob||!document.querySelector('input[name=team]:checked')||!$("adult").checked||!$("permission").checked||!$("consent").checked;}
function clear(){blob=null;if(url)URL.revokeObjectURL(url);url=null;$("audio").removeAttribute("src");$("audio").hidden=true;$("again").hidden=true;$("clock").textContent="00:00 / 00:15";refresh();}
async function prepare(file,recorded){
  clear();
  $("record").disabled=$("file").disabled=true;
  try{use(await prepareAudio(file,recorded));}
  catch(e){status(e.name==="EncodingError"?"This file could not be played. Try recording directly.":e.message);}
  finally{$("record").disabled=$("file").disabled=false;}
}
function use(b){if(!b||!b.size||b.size>500000){clear();status("Recording is empty or too large. Try a shorter shout.");return;}clear();blob=b;url=URL.createObjectURL(b);$("audio").src=url;$("audio").hidden=false;$("again").hidden=false;status("Listen back, then submit when ready.");refresh();}
function stop(){if(recorder&&recorder.state==="recording")recorder.stop();release();}
$("record").onclick=async()=>{if(recorder&&recorder.state==="recording"){stop();return;}clear();status("");$("record").disabled=true;$("file").disabled=true;try{if(!navigator.mediaDevices||!window.MediaRecorder)throw Error();stream=await navigator.mediaDevices.getUserMedia({audio:true});const types=["audio/mp4","audio/webm;codecs=opus","audio/ogg;codecs=opus"];const mime=types.find(t=>MediaRecorder.isTypeSupported(t));recorder=new MediaRecorder(stream,mime?{mimeType:mime,audioBitsPerSecond:64000}:{audioBitsPerSecond:64000});let parts=[];recorder.ondataavailable=e=>{if(e.data.size)parts.push(e.data);};recorder.onstop=()=>{release();$("record").textContent="Start recording";$("file").disabled=false;prepare(new Blob(parts,{type:recorder.mimeType||parts[0]?.type}),true);};recorder.onerror=()=>{release();$("record").textContent="Start recording";$("file").disabled=false;status("Recording failed. Try Safari or Chrome.");};recorder.start();started=Date.now();timer=setInterval(()=>$("clock").textContent="00:"+String(Math.min(15,Math.floor((Date.now()-started)/1000))).padStart(2,"0")+" / 00:15",200);timeout=setTimeout(stop,15000);$("record").textContent="Stop recording";}catch(e){release();$("file").disabled=false;status("Microphone unavailable. Open in Safari or Chrome, allow microphone access, or choose an audio file.");}finally{$("record").disabled=false;}};
$("again").onclick=()=>{clear();$("file").value="";status("Ready to record again.");};
$("file").onchange=()=>{const f=$("file").files[0];$("file").value="";if(f)prepare(f,false);};
document.querySelectorAll("input").forEach(i=>i.addEventListener("change",refresh));
$("submit").onclick=async()=>{const token=document.querySelector('[name="cf-turnstile-response"]')?.value;if(!token){status("Complete the security check first.");return;}busy=true;$("receipt").hidden=true;refresh();status("Sending your shout…");try{const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result.split(",")[1]);r.onerror=reject;r.readAsDataURL(blob);});const res=await fetch("/api/shouts",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({audio:data,team:document.querySelector('input[name=team]:checked').value,nickname:$("nickname").value,adult:$("adult").checked,permission:$("permission").checked,consent:$("consent").checked,token})});const out=await res.json();if(!res.ok)throw Error(out.error||"Submission failed");clear();$("file").value="";$("nickname").value="";$("adult").checked=$("permission").checked=$("consent").checked=false;status("");$("reference").textContent=out.id;$("receipt").hidden=false;$("receipt").focus();}catch(e){status(e.message||"Could not send. Please try again.");}finally{busy=false;window.turnstile?.reset();refresh();}};
window.addEventListener("pagehide",release);
const ts=document.createElement("script");ts.src="https://challenges.cloudflare.com/turnstile/v0/api.js";ts.async=true;ts.defer=true;document.head.append(ts);
`:"";
return page("Ba’ Battle | Your voice",body,script);
}
function adminPage(){return page("Ba’ Battle | Review shouts",'<p class="eyebrow">PRIVATE REVIEW</p><h1>Shouts</h1><section><label>Admin access token<input id="key" type="password" autocomplete="off"></label><button id="load">Load submissions</button><p id="msg" role="status"></p></section><section id="controls" hidden><label>Team filter<select id="team"><option value="">All teams</option><option value="uppies">Uppies</option><option value="doonies">Doonies</option><option value="neutral">General crowd</option></select></label><div class="actions" id="tools"></div></section><div id="list"></div>',String.raw`
const $=id=>document.getElementById(id);let key="";const players=new Set();
async function api(path,method="GET"){const r=await fetch(path,{method,headers:{Authorization:"Bearer "+key}});if(!r.ok)throw Error("Request failed ("+r.status+")");return r;}
function button(label,fn){const b=document.createElement("button");b.textContent=label;b.className="secondary";b.onclick=async()=>{b.disabled=true;try{await fn();}catch(e){$("msg").textContent=e.message;}finally{b.disabled=false;}};return b;}
async function download(path,name){const r=await api(path),url=URL.createObjectURL(await r.blob()),a=document.createElement("a");a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000);}
async function load(){
  const r=await api("/api/admin"),out=await r.json(),team=$("team").value;
  for(const url of players)URL.revokeObjectURL(url);
  players.clear();
  $("list").replaceChildren();
  $("controls").hidden=false;
  $("tools").replaceChildren(button(out.open?"Close campaign":"Open campaign",async()=>{
    await api("/api/admin/campaign/"+(out.open?"close":"open"),"POST");await load();
  }),button("Download approved ZIP",()=>download("/api/admin/approved.zip","ba-battle-approved.zip")));
  $("msg").textContent=out.items.length+" submissions in total. Campaign "+(out.open?"open.":"closed.");
  for(const item of out.items.filter(item=>!team||item.team===team)){const box=document.createElement("section"),title=document.createElement("h2"),meta=document.createElement("p"),actions=document.createElement("div");title.textContent=({uppies:"Uppies",doonies:"Doonies",neutral:"General crowd"})[item.team]+" — "+(item.nickname||"Anonymous");meta.textContent=item.created+" | "+item.state+" | "+item.id+" | permission "+item.version;actions.className="actions";let u;const player=document.createElement("audio");player.controls=true;player.hidden=true;actions.append(button("Listen",async()=>{if(u){URL.revokeObjectURL(u);players.delete(u);}u=URL.createObjectURL(await (await api("/api/admin/"+item.id+"/audio")).blob());players.add(u);player.src=u;player.hidden=false;}),button("Download",()=>download("/api/admin/"+item.id+"/audio",item.team+"-"+item.id+"."+item.ext)),button("Approve",async()=>{await api("/api/admin/"+item.id+"/approve","POST");await load();}),button("Reject",async()=>{await api("/api/admin/"+item.id+"/reject","POST");await load();}),button("Delete",async()=>{if(confirm("Permanently delete this recording?")){await api("/api/admin/"+item.id,"DELETE");await load();}}));box.append(title,meta,player,actions);$("list").append(box);}}
$("team").onchange=()=>load().catch(e=>$("msg").textContent=e.message);
$("load").onclick=async()=>{key=$("key").value;$("key").value="";try{await load();}catch(e){$("msg").textContent=e.message;}};
`);}
async function bounded(request){const r=request.body?.getReader();if(!r)throw Error("Missing body");const chunks=[];let n=0;while(true){const {value,done}=await r.read();if(done)break;n+=value.length;if(n>MAX){await r.cancel();throw Error("Too large");}chunks.push(value);}const b=new Uint8Array(n);let p=0;for(const c of chunks){b.set(c,p);p+=c.length;}return JSON.parse(new TextDecoder().decode(b));}
async function isAdmin(req,env){const a=req.headers.get("Authorization")||"",b="Bearer "+(env.ADMIN_TOKEN||"");if(!env.ADMIN_TOKEN||env.ADMIN_TOKEN.length<32||a.length!==b.length)return false;let x=0;for(let i=0;i<a.length;i++)x|=a.charCodeAt(i)^b.charCodeAt(i);return x===0;}
async function purge(env){
  await env.DB.batch([
    env.DB.prepare("DELETE FROM shouts WHERE state != 'approved' AND created < datetime('now','-90 days')"),
    env.DB.prepare("DELETE FROM shout_rate WHERE day < date('now','-1 day')")
  ]);
}

async function campaignOpen(env) {
  return (await env.DB.prepare("SELECT open FROM campaign WHERE id=1").first())?.open === 1;
}

async function rateAllowed(request, env) {
  const day = new Date().toISOString().slice(0,10);
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw",encoder.encode(env.RATE_SECRET),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  const signature = await crypto.subtle.sign("HMAC",key,encoder.encode(day+"|"+(request.headers.get("CF-Connecting-IP")||"unknown")));
  const bucket = btoa(String.fromCharCode(...new Uint8Array(signature)));
  const result = await env.DB.prepare(
    "INSERT INTO shout_rate(bucket,day,count) VALUES(?,?,1) ON CONFLICT(bucket) DO UPDATE SET count=count+1 WHERE count<8"
  ).bind(bucket,day).run();
  return result.meta.changes === 1;
}

export default {async scheduled(event,env,ctx){if(env.DB)ctx.waitUntil(purge(env));},async fetch(req,env){try{const u=new URL(req.url),p=u.pathname,m=req.method;
const configured=env.OPEN==="yes"&&!!env.DB&&!!env.TURNSTILE_SECRET&&env.RATE_SECRET?.length>=32&&/^[A-Za-z0-9_-]+$/.test(env.TURNSTILE_SITEKEY||"");
if(p==="/"&&m==="GET")return html(publicPage(env.TURNSTILE_SITEKEY,configured&&await campaignOpen(env)));
if(p==="/admin"&&m==="GET")return html(adminPage());
if(p==="/api/shouts"&&m==="POST"){
if(!configured||!await campaignOpen(env))return json({error:"Submissions are closed."},503);
if(req.headers.get("Origin")!==u.origin)return json({error:"Invalid origin."},403);
if(!req.headers.get("Content-Type")?.startsWith("application/json"))return json({error:"Invalid request."},415);
let d;try{d=await bounded(req);}catch{return json({error:"Invalid or oversized recording."},400);}
if(!d||!["uppies","doonies","neutral"].includes(d.team)||d.adult!==true||d.permission!==true||d.consent!==true||typeof d.nickname!=="string"||d.nickname.length>60||typeof d.token!=="string"||d.token.length>2048)return json({error:"Complete all required fields."},400);

const verify=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:d.token})});const v=await verify.json();if(!v.success||v.hostname!==u.hostname||v.action!=="ba-shout")return json({error:"Security check failed. Please retry."},403);
if(!await rateAllowed(req,env))return json({error:"Daily submission limit reached. Try tomorrow."},429);
if(!parseAudio(d.audio))return json({error:"Invalid audio. Please choose or record up to 15 seconds."},400);
const id=crypto.randomUUID();const result=await env.DB.prepare("INSERT INTO shouts(id,team,nickname,audio,mime,ext,version,state) SELECT ?,?,?,?,?,?,?,'pending' WHERE (SELECT count(*) FROM shouts)<200 AND (SELECT open FROM campaign WHERE id=1)=1").bind(id,d.team,d.nickname.trim(),d.audio,"audio/wav","wav",VERSION).run();if(result.meta.changes!==1)return json({error:"Collection is full. Please try later."},503);return json({id},201);
}
if(p.startsWith("/api/admin")){if(!await isAdmin(req,env))return json({error:"Unauthorised"},401);if(!env.DB)return json({error:"Storage unavailable"},503);
if(p==="/api/admin"&&m==="GET"){const r=await env.DB.prepare("SELECT id,team,nickname,mime,ext,version,state,created FROM shouts ORDER BY created DESC LIMIT 200").all();return json({items:r.results,open:configured&&await campaignOpen(env)});}
if(m==="POST"&&(p==="/api/admin/campaign/open"||p==="/api/admin/campaign/close")){
  const enabled=p.endsWith("/open");
  if(enabled&&!configured)return json({error:"Intake configuration is incomplete."},503);
  await env.DB.prepare("UPDATE campaign SET open=? WHERE id=1").bind(Number(enabled)).run();
  return json({ok:true});
}
if(m==="GET"&&p==="/api/admin/approved.zip"){
  const {results}=await env.DB.prepare("SELECT id FROM shouts WHERE state='approved' ORDER BY created,id").all();
  const iterator=approvedZip(env.DB,results);
  const body=new ReadableStream({
    async pull(controller){const part=await iterator.next();if(part.done)controller.close();else controller.enqueue(part.value);},
    async cancel(){await iterator.return();}
  });
  return new Response(body,{headers:{...headers,"Content-Type":"application/zip","Content-Disposition":"attachment; filename=ba-battle-approved.zip"}});
}
const match=p.match(/^\/api\/admin\/([a-f0-9-]{36})(?:\/(audio|approve|reject))?$/);if(!match)return json({error:"Not found"},404);const [,id,action]=match;
if(m==="GET"&&action==="audio"){const r=await env.DB.prepare("SELECT audio,mime,ext FROM shouts WHERE id=?").bind(id).first();if(!r)return json({error:"Not found"},404);const a=Uint8Array.from(atob(r.audio),c=>c.charCodeAt(0));return new Response(a,{headers:{...headers,"Content-Type":r.mime,"Content-Disposition":"attachment; filename="+id+"."+r.ext}});}
if(m==="POST"&&(action==="approve"||action==="reject")){const r=await env.DB.prepare("UPDATE shouts SET state=? WHERE id=?").bind(action==="approve"?"approved":"rejected",id).run();return json({ok:r.meta.changes===1},r.meta.changes===1?200:404);}
if(m==="DELETE"&&!action){const r=await env.DB.prepare("DELETE FROM shouts WHERE id=?").bind(id).run();return json({ok:r.meta.changes===1},r.meta.changes===1?200:404);}
}
return json({error:"Not found"},404);
}catch{return json({error:"Service unavailable. Please try again later."},503);}}};
