
"use strict";
/* ============ Settings. These two are public by design: the database rules protect your data. ============ */
const SUPABASE_URL = "https://znbvwiceinmjcvcjlrin.supabase.co";
const SUPABASE_KEY = "sb_publishable_4kAyux-hQI1LD2SJ1xHQ9g_ese7tlKB";
const BUCKET = "memories", MAX_BYTES = 50 * 1024 * 1024, FREE_BYTES = 1024 * 1024 * 1024;
const MIME = {jpg:"image/jpeg",jpeg:"image/jpeg",png:"image/png",webp:"image/webp",heic:"image/heic",mp4:"video/mp4",mov:"video/quicktime"};

/* ============ helpers ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ext = n => (String(n).includes(".") ? String(n).split(".").pop() : "").toLowerCase();
const uuid = () => crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, c => (c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> c / 4).toString(16));
const fmtDate = d => new Date(d).toLocaleDateString(undefined, {day:"numeric", month:"short", year:"numeric"});
const fmtDateTime = d => new Date(d).toLocaleString(undefined, {day:"numeric", month:"short", year:"numeric", hour:"2-digit", minute:"2-digit"});
const fmtBytes = b => b < 1024 ? b + " B" : b < 1048576 ? Math.ceil(b / 1024) + " KB" : b < 1073741824 ? (b / 1048576).toFixed(1) + " MB" : (b / 1073741824).toFixed(2) + " GB";
const pad2 = n => String(n).padStart(2, "0");
const localDay = d => { const x = new Date(d); return `${x.getFullYear()}-${pad2(x.getMonth() + 1)}-${pad2(x.getDate())}`; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const store = { get(k){ try { return localStorage.getItem(k); } catch { return null; } }, set(k, v){ try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch {} } };
function applyTheme(){const value=store.get("memory.theme")||"berry";const active=value==="auto"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"berry"):value==="rose"?"berry":value;document.documentElement.dataset.theme=active;const size=store.get("memory.textSize")||"16";document.documentElement.style.setProperty("--reader-size",`${size}px`);}
applyTheme();
const localeWords={gu:{"Home":"હોમ","Friends":"મિત્રો","Add":"ઉમેરો","Albums":"આલ્બમ","Profile":"પ્રોફાઇલ","Notifications":"સૂચનાઓ","All":"બધું","Photos":"ફોટા","Videos":"વિડિયો","Notes":"નોંધો","Favourites":"મનપસંદ","Timeline":"સમયરેખા","Places":"સ્થળો","Select":"પસંદ કરો","Done selecting":"પસંદગી પૂરી","Share with…":"આની સાથે શેર કરો…","Download":"ડાઉનલોડ","Clear selection":"પસંદગી સાફ કરો","Search captions, notes, places, dates":"કેપ્શન, નોંધ, સ્થળ, તારીખ શોધો","Add a memory":"યાદ ઉમેરો","Choose photos or videos":"ફોટા અથવા વિડિયો પસંદ કરો","Save memories":"યાદો સાચવો","Write a note":"નોંધ લખો","Today's question":"આજનો પ્રશ્ન","Share something with":"આની સાથે કંઈક શેર કરો","Chat":"ચેટ","Shared":"શેર કરેલી","Open shared memory":"શેર કરેલી યાદ ખોલો","Send":"મોકલો","Cancel":"રદ કરો","Close":"બંધ કરો","Previous":"પહેલાં","Next":"આગળ","Storage":"સ્ટોરેજ","Backup & restore":"બેકઅપ અને પુનઃસ્થાપિત","Waiting to upload":"અપલોડ માટે રાહમાં","Remove friend":"મિત્ર દૂર કરો","Nickname":"હુલામણું નામ","Add a friend":"મિત્ર ઉમેરો","Ask me first before connecting":"જોડાય તે પહેલાં મને પૂછો","Appearance":"દેખાવ","Colour theme":"રંગ થીમ","Text size":"લખાણનું કદ","Normal · 16 px":"સામાન્ય · 16 px","Large · 18 px":"મોટું · 18 px","Extra large · 20 px":"વધુ મોટું · 20 px","Huge · 24 px":"ખૂબ મોટું · 24 px","Save":"સાચવો","Reply":"જવાબ","Replying to":"જવાબ આપો","Send a small photo":"નાનો ફોટો મોકલો","Choose a photo":"ફોટો પસંદ કરો","Share selected memories":"પસંદ કરેલી યાદો શેર કરો","Delete":"કાઢી નાખો","Approve":"મંજૂર કરો","Decline":"નકારો","No memories yet":"હજુ યાદો નથી","Private one-to-one chats":"ખાનગી એક-થી-એક ચેટ"},hi:{"Home":"होम","Friends":"दोस्त","Add":"जोड़ें","Albums":"एल्बम","Profile":"प्रोफ़ाइल","Notifications":"सूचनाएँ","All":"सभी","Photos":"फ़ोटो","Videos":"वीडियो","Notes":"नोट्स","Favourites":"पसंदीदा","Timeline":"समयरेखा","Places":"जगहें","Select":"चुनें","Done selecting":"चयन पूरा","Share with…":"इनके साथ साझा करें…","Download":"डाउनलोड","Clear selection":"चयन हटाएँ","Search captions, notes, places, dates":"कैप्शन, नोट, जगह, तारीख खोजें","Add a memory":"याद जोड़ें","Choose photos or videos":"फ़ोटो या वीडियो चुनें","Save memories":"यादें सेव करें","Write a note":"नोट लिखें","Today's question":"आज का सवाल","Chat":"चैट","Shared":"साझा","Open shared memory":"साझा याद खोलें","Send":"भेजें","Cancel":"रद्द करें","Close":"बंद करें","Previous":"पिछला","Next":"अगला","Storage":"स्टोरेज","Backup & restore":"बैकअप और रीस्टोर","Waiting to upload":"अपलोड की प्रतीक्षा","Remove friend":"दोस्त हटाएँ","Nickname":"उपनाम","Add a friend":"दोस्त जोड़ें","Ask me first before connecting":"जुड़ने से पहले मुझसे पूछें","Appearance":"दिखावट","Colour theme":"रंग थीम","Text size":"अक्षर का आकार","Normal · 16 px":"सामान्य · 16 px","Large · 18 px":"बड़ा · 18 px","Extra large · 20 px":"और बड़ा · 20 px","Huge · 24 px":"बहुत बड़ा · 24 px","Save":"सेव करें","Reply":"जवाब","Send a small photo":"छोटी फ़ोटो भेजें","Share selected memories":"चुनी यादें साझा करें","Delete":"हटाएँ","Approve":"मंज़ूर करें","Decline":"अस्वीकार करें","Private one-to-one chats":"निजी आमने-सामने चैट"}};
Object.assign(localeWords.gu,{"Your Little World":"તમારી નાની દુનિયા","All your favourite moments in one place.":"તમારી બધી યાદગાર પળો એક જ જગ્યાએ.","Your friends":"તમારા મિત્રો","See all":"બધા જુઓ","Invite a friend":"મિત્રને આમંત્રિત કરો","Every friend gets a private one-to-one connection.":"દરેક મિત્ર સાથેની જોડાણ ખાનગી રહેશે.","Back up your memories":"તમારી યાદોનો બેકઅપ લો","You have not made a backup yet":"તમે હજી બેકઅપ લીધો નથી","Private, one-to-one chats":"ખાનગી, એક-થી-એક ચેટ","Your private chat and shared memories":"તમારી ખાનગી ચેટ અને શેર કરેલી યાદો","Say hello to":"ને હેલો કહો","Only the two of you can see this chat.":"આ ચેટ ફક્ત તમે બંને જોઈ શકો છો.","Download chat":"ચેટ ડાઉનલોડ કરો","Send a memory":"યાદ મોકલો","Message":"સંદેશ","Download":"ડાઉનલોડ કરો","Share something with":"સાથે કંઈક શેર કરો","From me":"મારી તરફથી","From":"તરફથી","Play slideshow":"સ્લાઇડશો ચલાવો","Who can see this?":"આ કોણ જોઈ શકે?","Only you":"ફક્ત તમે","Save memories":"યાદો સાચવો","Caption":"કેપ્શન","Location":"સ્થળ","Date":"તારીખ","Add to album":"આલ્બમમાં ઉમેરો","Share selected memories":"પસંદ કરેલી યાદો શેર કરો","Choose at least one friend":"ઓછામાં ઓછો એક મિત્ર પસંદ કરો","Add your first friend":"તમારા પહેલા મિત્રને ઉમેરો","Nothing shared yet":"હજી કંઈ શેર કર્યું નથી","No memories yet":"હજી કોઈ યાદો નથી","Send reply":"જવાબ મોકલો","Write a reply":"જવાબ લખો","Private to you and":"ફક્ત તમારા અને","Colour theme":"રંગ થીમ","Text size":"લખાણનું કદ","Language / ભાષા / भाषा":"ભાષા","Choose photos or videos":"ફોટા અથવા વિડિયો પસંદ કરો","Save space: make very large photos smaller":"જગ્યા બચાવો: મોટા ફોટા નાના કરો","Ask me first before connecting":"જોડતાં પહેલાં મને પૂછો","Remove friend":"મિત્રને દૂર કરો","Keep friend":"મિત્રને રાખો","Confirm removal":"દૂર કરવાની પુષ્ટિ કરો","React":"પ્રતિક્રિયા આપો"});
Object.assign(localeWords.hi,{"Your Little World":"आपकी छोटी सी दुनिया","All your favourite moments in one place.":"आपकी सभी पसंदीदा यादें एक जगह।","Your friends":"आपके दोस्त","See all":"सभी देखें","Invite a friend":"दोस्त को आमंत्रित करें","Every friend gets a private one-to-one connection.":"हर दोस्त से आपका निजी, अलग कनेक्शन होगा।","Back up your memories":"अपनी यादों का बैकअप लें","You have not made a backup yet":"आपने अभी बैकअप नहीं लिया है","Private, one-to-one chats":"निजी, आमने-सामने चैट","Your private chat and shared memories":"आपकी निजी चैट और साझा यादें","Say hello to":"को नमस्ते कहें","Only the two of you can see this chat.":"यह चैट सिर्फ आप दोनों देख सकते हैं।","Download chat":"चैट डाउनलोड करें","Send a memory":"याद साझा करें","Message":"संदेश","Download":"डाउनलोड करें","Share something with":"के साथ कुछ साझा करें","From me":"मेरी ओर से","From":"की ओर से","Play slideshow":"स्लाइडशो चलाएँ","Who can see this?":"इसे कौन देख सकता है?","Only you":"केवल आप","Save memories":"यादें सेव करें","Caption":"कैप्शन","Location":"जगह","Date":"तारीख","Add to album":"एल्बम में जोड़ें","Share selected memories":"चुनी हुई यादें साझा करें","Choose at least one friend":"कम से कम एक दोस्त चुनें","Add your first friend":"अपना पहला दोस्त जोड़ें","Nothing shared yet":"अभी कुछ साझा नहीं किया","No memories yet":"अभी कोई यादें नहीं","Send reply":"जवाब भेजें","Write a reply":"जवाब लिखें","Private to you and":"सिर्फ आपके और","Colour theme":"रंग थीम","Text size":"अक्षरों का आकार","Language / ભાષા / भाषा":"भाषा","Choose photos or videos":"फ़ोटो या वीडियो चुनें","Save space: make very large photos smaller":"जगह बचाएँ: बड़ी फ़ोटो छोटी करें","Ask me first before connecting":"जुड़ने से पहले मुझसे पूछें","Remove friend":"दोस्त हटाएँ","Keep friend":"दोस्त को रखें","Confirm removal":"हटाने की पुष्टि करें","React":"प्रतिक्रिया दें"});
function applyLocale(root=document){const lang=store.get("memory.language")||"en",dict=localeWords[lang];document.documentElement.lang=lang==="gu"?"gu":lang==="hi"?"hi":"en";if(!dict)return;const translate=value=>{if(!value)return value;if(dict[value])return dict[value];if(value.startsWith("Message "))return `${dict.Message||"Message"} ${value.slice(8)}`;if(value.startsWith("Replying to: "))return `${lang==="gu"?"જવાબમાં":"जवाब में"}: ${value.slice(13)}`;if(value.startsWith("Say hello to "))return `${dict["Say hello to"]||"Say hello to"} ${value.slice(13)}`;if(value.startsWith("Private to you and "))return `${dict["Private to you and"]||"Private to you and"} ${value.slice(19)}`;return value};const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while((n=walker.nextNode())){const raw=n.nodeValue,trim=raw.trim(),translated=translate(trim);if(translated!==trim)n.nodeValue=raw.replace(trim,translated)}root.querySelectorAll?.("[placeholder],[aria-label],[title]").forEach(el=>["placeholder","aria-label","title"].forEach(k=>{const old=el.getAttribute(k),next=translate(old);if(next!==old)el.setAttribute(k,next)}))}
const b64 = u8 => btoa(String.fromCharCode(...u8)), unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const b64url = u8 => b64(u8).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
async function pkceChallenge(verifier){ return b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier)))); }
function googleAuthorizeUrl(redirectTo, challenge){
  const u = new URL(SUPABASE_URL + "/auth/v1/authorize");
  u.searchParams.set("provider", "google");
  u.searchParams.set("redirect_to", redirectTo);
  u.searchParams.set("code_challenge", challenge);
  u.searchParams.set("code_challenge_method", "s256");
  return u.href;
}
const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
async function sha256(buf){ try { return hex(await crypto.subtle.digest("SHA-256", buf)); } catch { return null; } }
function toast(msg){ const t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 3800); }
function undoable(message,commit,onUndo){const t=document.createElement("div");t.className="toast undo-toast";t.setAttribute("role","status");t.innerHTML=`<span>${esc(message)}</span><button type="button" class="btn alt sm">Undo</button>`;document.body.append(t);let undone=false;const timer=setTimeout(async()=>{t.remove();if(!undone)try{await commit()}catch(e){toast(nice(e))}},6000);$("button",t).onclick=()=>{undone=true;clearTimeout(timer);t.remove();onUndo?.()};}
const isPhone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
const nice = e => {
  const m = String(e?.message || e);
  if (/invalid_code/.test(m)) return "That code is not valid. It may have expired or been used.";
  if (/already_connected/.test(m)) return "One of you is already connected to someone.";
  if (/own_code/.test(m)) return "That is your own code. Send it to the other person.";
  if (/too_many_tries/.test(m)) return "Too many tries. Wait 15 minutes before trying another code.";
  if (/Failed to fetch|NetworkError|Load failed/i.test(m)) return "No response from the MEMORY service. Check the project URL and browser or network restrictions, then try again.";
  return m;
};

/* ============ dialogs (nicer than the browser's alert/prompt) ============ */
function ask({title = "", message = "", input = null, ok = "OK", cancel = "Cancel", danger = false, value = "", type = "text", multiline = false} = {}){
  return new Promise(resolve => {
    const d = document.createElement("div"); d.className = "dlg"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = `<div class="box">${title ? `<h3>${esc(title)}</h3>` : ""}<p>${esc(message)}</p>
      ${input ? (multiline ? `<textarea id="dv" rows="4" placeholder="${esc(input)}" aria-label="${esc(input)}"></textarea>` : `<input id="dv" type="${type}" placeholder="${esc(input)}" aria-label="${esc(input)}" autocomplete="off">`) : ""}
      <div class="acts">${cancel ? `<button class="btn alt sm" id="dc">${esc(cancel)}</button>` : ""}<button class="btn ${danger ? "danger" : ""} sm" id="dok">${esc(ok)}</button></div></div>`;
    document.body.append(d); const v = $("#dv", d); if (v) { v.value = value; v.focus(); } else $("#dok", d).focus();
    const done = r => { document.removeEventListener("keydown", key, true); d.remove(); resolve(r); };
    const key = e => { if (e.key === "Escape") { e.stopPropagation(); done(input ? null : false); } else if (e.key === "Enter" && v && !multiline) { e.preventDefault(); done(v.value); } };
    document.addEventListener("keydown", key, true);
    $("#dok", d).onclick = () => done(input ? v.value : true);
    const c = $("#dc", d); if (c) c.onclick = () => done(input ? null : false);
  });
}
const confirmBox = (message, ok = "OK", danger = false) => ask({message, ok, danger});

/* ============ modal stack (the phone's Back button closes the top one) ============ */
const modals = []; let ignorePops = 0, backTimer = null;
const sentinelOn = () => { clearTimeout(backTimer); if (!(history.state && history.state.modal)) { try { history.pushState({modal:1}, ""); } catch {} } };
const sentinelOff = () => { clearTimeout(backTimer); backTimer = setTimeout(() => { if (!modals.length && history.state && history.state.modal) { ignorePops++; try { history.back(); } catch { ignorePops--; } } }, 80); };
function modal(html, {onClose} = {}){
  const m = document.createElement("div"); m.className = "modal"; m.setAttribute("role", "dialog"); m.setAttribute("aria-modal", "true");
  m.innerHTML = `<div class="in">${html}</div>`; document.body.append(m);applyLocale(m);
  const entry = {el:m, onClose, closed:false};
  entry.close = fromPop => { if (entry.closed) return; entry.closed = true; modals.splice(modals.indexOf(entry), 1); m.remove(); try { onClose && onClose(); } catch {} if (modals.length) { if (fromPop) sentinelOn(); } else if (!fromPop) sentinelOff(); };
  modals.push(entry); sentinelOn();
  m.close = () => entry.close(false);
  const f = $("button,input,textarea", m); if (f && !isPhone) f.focus();
  return m;
}
window.addEventListener("popstate", () => { if (ignorePops > 0) { ignorePops--; return; } const top = modals[modals.length - 1]; if (top) top.close(true); });
document.addEventListener("keydown", e => { if (e.key === "Escape" && !$(".dlg") && !$(".lock")) { const top = modals[modals.length - 1]; if (top) top.close(false); } });

/* ============ local database (IndexedDB) with an in-memory fallback ============ */
const DB = (() => {
  let db = null, mem = {jobs:new Map(), notes:new Map(), kv:new Map(), files:new Map(), messages:new Map()}, ready = null, persistent = false;
  const open = () => ready ||= new Promise(res => {
    try {
      const r = indexedDB.open("memory-local", 2);
      r.onupgradeneeded = () => { for (const n of ["jobs", "notes", "kv", "files", "messages"]) if (!r.result.objectStoreNames.contains(n)) r.result.createObjectStore(n, {keyPath:"id"}); };
      r.onsuccess = () => { db = r.result; persistent = true; res(); };
      r.onerror = r.onblocked = () => res();
    } catch { res(); }
  });
  const tx = (s, mode, fn) => new Promise((res, rej) => { const t = db.transaction(s, mode), q = fn(t.objectStore(s)); t.oncomplete = () => res(q && q.result); t.onerror = t.onabort = () => rej(t.error); });
  return {
    get persistent(){ return persistent; },
    async all(s){ await open(); return db ? (await tx(s, "readonly", o => o.getAll())) || [] : [...mem[s].values()]; },
    async get(s, id){ await open(); return db ? await tx(s, "readonly", o => o.get(id)) : mem[s].get(id); },
    async put(s, v){ await open(); if (db) await tx(s, "readwrite", o => o.put(v)); else mem[s].set(v.id, v); },
    async del(s, id){ await open(); if (db) await tx(s, "readwrite", o => o.delete(id)); else mem[s].delete(id); },
    async clear(s2){ await open(); for (const s of s2 ? [s2] : ["jobs", "notes", "kv", "files", "messages"]) { if (db) await tx(s, "readwrite", o => o.clear()); else mem[s].clear(); } },
  };
})();

// Chat retry queue uses a stable client_id so a timeout after server acceptance cannot duplicate a message.
async function queueChatMessage(connectionId, body){
  const item={id:uuid(),kind:"message",client_id:uuid(),connection_id:connectionId,body,queued_at:new Date().toISOString()};
  await DB.put("messages",item);return item;
}
async function flushChatQueue(){
  if(!navigator.onLine||!session)return;
  const queued=(await DB.all("messages")).sort((a,b)=>a.queued_at.localeCompare(b.queued_at));
  for(const item of queued){try{if(item.kind==="reply")await rest("POST","replies","",{id:item.id,memory_id:item.memory_id,thread_user_id:item.thread_user_id,author_id:uid(),body:item.body},"return=minimal,resolution=ignore-duplicates");else await rest("POST","messages","",{client_id:item.client_id,connection_id:item.connection_id,sender_id:uid(),body:item.body},"return=minimal,resolution=ignore-duplicates");await DB.del("messages",item.id)}catch{break}}
  if(queued.length)load(true).catch(()=>{});
}
window.addEventListener("online",flushChatQueue);

/* ============ Supabase client ============ */
let session = null; try { session = JSON.parse(store.get("memory.session") || "null"); } catch {}
let oauthCallbackError = "";
function setSession(s){ session = s; store.set("memory.session", s ? JSON.stringify(s) : null); }
class ApiError extends Error { constructor(status, msg, code){ super(msg); this.status = status; this.code = code; } }
let refreshing = null;
function toSession(j){ return {access_token:j.access_token, refresh_token:j.refresh_token, expires_at:Date.now() + j.expires_in * 1000, user:{id:j.user.id, email:j.user.email, created_at:j.user.created_at}}; }
async function refreshIfNeeded(){
  if (!session || session.expires_at - Date.now() > 60000) return;
  refreshing ||= (async () => {
    try {
      let r; try { r = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=refresh_token`, {method:"POST", headers:{apikey:SUPABASE_KEY, "content-type":"application/json"}, body:JSON.stringify({refresh_token:session.refresh_token})}); }
      catch { throw new ApiError(0, "No response from the MEMORY service. Check the project URL and browser or network restrictions, then try again."); }
      if (r.status === 400 || r.status === 401) { setSession(null); throw new ApiError(401, "Please log in again"); }
      if (!r.ok) throw new ApiError(r.status, "Could not refresh your login. Try again.");
      setSession(toSession(await r.json()));
    } finally { refreshing = null; }
  })();
  await refreshing;
}
async function call(method, path, {body, headers = {}, auth = true, raw = false, onProgress, signal} = {}){
  if (auth) await refreshIfNeeded();
  const h = {apikey:SUPABASE_KEY, ...headers};
  if (auth && session) h.authorization = "Bearer " + session.access_token;
  let payload = body;
  if (body !== undefined && body !== null && !(body instanceof Blob) && !(body instanceof ArrayBuffer) && !(body instanceof Uint8Array)) { payload = JSON.stringify(body); h["content-type"] = "application/json"; }
  const res = await new Promise((resolve, reject) => {
    const x = new XMLHttpRequest(); x.open(method, SUPABASE_URL + path); x.responseType = "arraybuffer";
    for (const k in h) x.setRequestHeader(k, h[k]);
    if (onProgress) x.upload.onprogress = e => e.lengthComputable && onProgress(e.loaded / e.total);
    x.onload = () => resolve({status:x.status, body:x.response, type:x.getResponseHeader("content-type") || "", length:+x.getResponseHeader("content-length") || null, range:x.getResponseHeader("content-range")});
    x.onerror = () => reject(new ApiError(0, "No response from the MEMORY service. Check the project URL and browser or network restrictions, then try again."));
    x.ontimeout = () => reject(new ApiError(0, "Timed out. Try again."));
    x.timeout = 10 * 60 * 1000;
    x.send(payload ?? null);
  });
  if (res.status >= 400) {
    let msg = "Request failed (" + res.status + ")", code;
    try { const j = JSON.parse(new TextDecoder().decode(res.body)); msg = j.msg || j.message || j.error_description || j.error || msg; code = j.code || j.error_code; } catch {}
    if (res.status === 401 && auth) { setSession(null); }
    throw new ApiError(res.status, msg, code);
  }
  if (raw) return res;
  const text = new TextDecoder().decode(res.body);
  return text ? JSON.parse(text) : null;
}
const rest = (m, table, q = "", body, prefer, headers = {}) => call(m, `/rest/v1/${table}${q}`, {body, headers:{...(prefer ? {prefer} : {}), ...headers}});
const rpc = (fn, args = {}) => call("POST", `/rest/v1/rpc/${fn}`, {body: args});
const removeFiles = paths => paths.length ? call("DELETE", `/storage/v1/object/${BUCKET}`, {body:{prefixes:paths}}) : Promise.resolve();
const isNetwork = e => e instanceof ApiError && e.status === 0;
const isRetryable = e => e instanceof ApiError && (e.status === 0 || e.status >= 500 || e.status === 408 || e.status === 429);

/* ============ app state ============ */
const S = {tab:"home", filter:"all", moodFilter:"", memories:[], albums:[], notifs:[], backups:[], profile:null, partner:null, partnerProfile:null, connId:null, friends:[], activeConnection:null, friendTab:"chat", friendFilter:"all", messages:[], reactions:[], pendingMessages:[], invitations:[], invitation:null, inviteCode:null, shareTargets:[], selecting:false,selectedIds:[],loading:false, error:null, offline:false, search:"", chatSearch:"", chatPreviewKey:"", chatPreviewLoading:false, jobs:[], pendingNotes:[]};
const urls = new Map();   // storage path -> blob url (photos)
const signed = new Map(); // storage path -> {url, exp} (videos stream through signed links)
const uid = () => session.user.id;
function restoreChatRoute(){try{const route=JSON.parse(store.get("memory.chatRoute")||"null");if(route?.user===uid()&&route.connection){S.tab="shared";S.activeConnection=route.connection;S.friendTab="chat"}else store.set("memory.chatRoute",null)}catch{store.set("memory.chatRoute",null)}}
const isMine = m => m.owner_id === uid();
const isFav = m => (m.favourites || []).some(f => f.user_id === uid());
const pinnedIds=()=>{try{return JSON.parse(store.get("memory.pins")||"[]")}catch{return[]}};
const setPinnedIds=ids=>store.set("memory.pins",JSON.stringify([...new Set(ids)].slice(0,6)));
const noteOf = m => Array.isArray(m.notes) ? m.notes[0] : m.notes;

/* memories as shown: the server's list + notes that are only on this phone so far */
function mems(){
  const local = new Map(S.pendingNotes.map(n => [n.id, n]));
  const out = S.memories.map(m => { const n = local.get(m.id); if (!n) return m; local.delete(m.id); return {...m, caption:n.title, notes:{title:n.title, body:n.body}, pending:true}; });
  for (const n of local.values()) out.unshift({id:n.id, owner_id:uid(), kind:"note", caption:n.title, taken_at:n.takenAt, created_at:n.takenAt, notes:{title:n.title, body:n.body}, shares:[], favourites:[], memory_captions:[], local:true, pending:true});
  return out;
}
const memById = id => mems().find(m => m.id === id);

/* ============ pictures ============ */
async function fileUrl(path){
  if (urls.has(path)) return urls.get(path);
  let blob = null;
  try { const c = await DB.get("files", path); if (c) blob = c.blob; } catch {}
  if (!blob) {
    const r = await call("GET", `/storage/v1/object/authenticated/${BUCKET}/${path}`, {raw:true});
    blob = new Blob([r.body], {type: MIME[ext(path)] || r.type});
    DB.put("files", {id:path, blob, size:blob.size, saved:Date.now()}).catch(() => {});
  }
  const u = URL.createObjectURL(blob); urls.set(path, u); return u;
}
async function fileBytes(path){
  const c = await DB.get("files", path).catch(() => null);
  if (c) return new Uint8Array(await c.blob.arrayBuffer());
  const r = await call("GET", `/storage/v1/object/authenticated/${BUCKET}/${path}`, {raw:true});
  return new Uint8Array(r.body);
}
async function signedUrl(path){
  const c = signed.get(path); if (c && c.exp > Date.now() + 60000) return c.url;
  const j = await call("POST", `/storage/v1/object/sign/${BUCKET}/${path}`, {body:{expiresIn:3600}});
  const rel = j.signedURL.startsWith("/storage/v1") ? j.signedURL : "/storage/v1" + j.signedURL;
  const url = SUPABASE_URL + rel; signed.set(path, {url, exp:Date.now() + 3500000}); return url;
}

/* ============ loading ============ */
async function fetchAll(table, q){
  const out = [];
  for (let o = 0; ; o += 1000) { const r = await rest("GET", table, `${q}&limit=1000&offset=${o}`); out.push(...r); if (r.length < 1000) break; }
  return out;
}
let loadSeq = 0;
async function load(quiet = false){
  if (!session) return;
  if(navigator.onLine)flushChatQueue();
  const my = ++loadSeq;
  if (!quiet) { S.loading = true; S.error = null; if (!isTyping()) render(); }
  try {
    const [profile, members, memories, albums, notifs, backups, invites, messages, reactions] = await Promise.all([
      rest("GET", "profiles", `?id=eq.${uid()}`),
      rest("GET", "connection_members", "?select=connection_id,user_id,profiles(display_name,birth_day,anniversary_date)"),
      fetchAll("memories", "?select=*,notes(title,body,mood),shares(connection_id),favourites(user_id),memory_captions(user_id,body)&order=taken_at.desc,id.asc"),
      rest("GET", "albums", "?select=*,album_members(memory_id)&order=created_at.desc"),
      rest("GET", "notifications", "?order=created_at.desc&limit=50"),
      rest("GET", "backup_records", "?order=created_at.desc&limit=5"),
      rest("GET", "invitations", "?select=id,expires_at,status,created_at,ask_first,approval_status&status=eq.pending&order=created_at.desc&limit=5"),
      rest("GET", "messages", "?select=id,connection_id,sender_id,body,memory_id,created_at,read_at,quoted_message_id,quoted_message:messages!quoted_message_id(id,body,sender_id)&order=created_at.desc&limit=500"),
      fetchAll("message_reactions", "?select=message_id,user_id,emoji&order=created_at.asc"),
    ]);
    if (my !== loadSeq) return;
    S.pendingMessages = await DB.all("messages");
    S.profile = profile[0] || {display_name:"", notify_shared:true, notify_albums:true};
    S.invitations=invites; S.invitation=invites[0]||null; S.inviteRequests=await rpc("list_invitation_requests").catch(()=>[]);
    const otherMembers = members.filter(m => m.user_id !== uid());
    S.friends = otherMembers.map(m => ({connection_id:m.connection_id,user_id:m.user_id,profile:m.profiles||{}}));
    const other = S.friends[0];
    S.partner = other ? other.profile.display_name || "Friend" : null; S.partnerProfile = other?.profile || null; S.connId = other?.connection_id || null;
    Object.assign(S, {memories, albums, notifs, backups, messages, reactions, error:null, offline:false});
    DB.put("kv", {id:"snapshot", user:uid(), saved:Date.now(), data:{profile:S.profile, partner:S.partner, partnerProfile:S.partnerProfile, connId:S.connId, memories, albums, notifs, backups}}).catch(() => {});
  } catch (e) {
    if (e.status === 401) { setSession(null); S.memories = []; }
    else if (isNetwork(e) || e.status === 0) {
      S.offline = true;
      if (!S.memories.length) { // show the last copy saved on this phone
        const snap = await DB.get("kv", "snapshot").catch(() => null);
        if (snap && snap.user === uid()) Object.assign(S, snap.data);
      }
      S.error = null;
    } else S.error = nice(e);
  }
  S.loading = false; await refreshLocal();
  if (!quiet || !isTyping()) render();
}
const isTyping = () => { const a = document.activeElement; return a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName) && !!$(".modal") || (a && a.id === "q"); };
async function refreshLocal(){
  S.jobs = (await DB.all("jobs")).sort((a, b) => a.added - b.added);
  S.pendingNotes = (await DB.all("notes")).filter(n => n.dirty);
}

/* ============ upload queue (photos and videos survive reloads and offline) ============ */
const Q = {running:false, prog:{}, current:null, offlineHit:false, onChange(){}};
async function shrink(file){ // optional: smaller photos so the free 1 GB lasts longer
  if (!file.type.startsWith("image/")) return file;
  try {
    const bmp = await createImageBitmap(file), scale = Math.min(1, 2400 / Math.max(bmp.width, bmp.height));
    if (scale === 1 && file.size < 1500000) return file;
    const c = document.createElement("canvas"); c.width = Math.round(bmp.width * scale); c.height = Math.round(bmp.height * scale);
    c.getContext("2d").drawImage(bmp, 0, 0, c.width, c.height);
    const blob = await new Promise(r => c.toBlob(r, "image/jpeg", 0.88));
    return blob && blob.size < file.size ? new File([blob], file.name.replace(/\.\w+$/, ".jpg"), {type:"image/jpeg", lastModified:file.lastModified}) : file;
  } catch { return file; }
}
function checkFile(name, bytes){
  if (!MIME[ext(name)]) return "This file type is not supported";
  if (!bytes) return "This file is empty";
  if (bytes > MAX_BYTES) return "This file is larger than 50 MB";
  return null;
}
async function enqueue(file, o){
  const problem = checkFile(file.name, file.size); if (problem) throw new Error(problem);
  const buf = await file.arrayBuffer(), hash = await sha256(buf);
  if (hash && (S.memories.some(m => isMine(m) && m.sha256 === hash) || S.jobs.some(j => j.sha === hash))) throw new Error("You already saved this file");
  const id = o.id || uuid(), e = ext(file.name);
  const job = {id, name:file.name, ext:e, blob:new Blob([buf], {type:MIME[e]}), size:file.size, sha:hash, caption:o.caption || "", location:o.location || null, takenAt:o.takenAt || new Date().toISOString(), shareConnections:o.shareConnections|| (o.share&&S.connId?[S.connId]:[]), chatConnectionId:o.chatConnectionId||null, chatOnly:!!o.chatOnly, status:"waiting", error:null, added:Date.now()};
  await DB.put("jobs", job); S.jobs.push(job); Q.onChange();
  return job;
}
async function uploadJob(job){
  const path = `${uid()}/${job.id}.${job.ext}`, mime = MIME[job.ext];
  await call("POST", `/storage/v1/object/${BUCKET}/${path}`, {body:job.blob, headers:{"content-type":mime, "x-upsert":"true"}, onProgress:p => { Q.prog[job.id] = p; Q.onChange(); }});
  try {
    await rest("POST", "memories", "?on_conflict=id", {id:job.id, owner_id:uid(), kind:mime.startsWith("video") ? "video" : "photo", caption:job.caption, storage_path:path, mime_type:mime, size_bytes:job.size, sha256:job.sha, location:job.location, taken_at:job.takenAt,chat_only:!!job.chatOnly}, "return=minimal,resolution=ignore-duplicates");
  } catch (err) { if (!isRetryable(err)) await removeFiles([path]).catch(() => {}); throw err; }
  for(const cid of (job.shareConnections|| (job.share&&S.connId?[S.connId]:[]))) await shareMemory(job.id,cid);
  if(job.chatConnectionId) await rest("POST","messages","",{client_id:job.id,connection_id:job.chatConnectionId,sender_id:uid(),body:"Shared a memory",memory_id:job.id},"return=minimal,resolution=ignore-duplicates");
}
async function flush(){
  if (Q.running || !session) return; Q.running = true; let did = false;
  try {
    try { await flushNotes(); } catch (e) { if (isRetryable(e)) throw e; }
    for (const job of (await DB.all("jobs")).sort((a, b) => a.added - b.added)) {
      if (job.status === "failed") continue;
      Q.current = job.id; job.status = "uploading"; job.error = null; Q.onChange();
      try { await uploadJob(job); await DB.del("jobs", job.id); did = true; delete Q.prog[job.id]; }
      catch (e) {
        if (isRetryable(e)) { job.status = "waiting"; job.error = "Waiting for the MEMORY service"; await DB.put("jobs", job); throw e; }
        job.status = "failed"; job.error = /23505|duplicate/i.test(e.code + e.message) ? "You already saved this file" : nice(e); await DB.put("jobs", job);
      }
      await refreshLocal();
    }
  } catch (e) { if (!isRetryable(e)) console.error(e); }
  finally { Q.running = false; Q.current = null; await refreshLocal(); Q.onChange(); }
  if (did) await load(true);
}
const retryJob = async id => { const j = await DB.get("jobs", id); if (j) { j.status = "waiting"; j.error = null; await DB.put("jobs", j); } await refreshLocal(); Q.onChange(); flush(); };
const dropJob = async id => { await DB.del("jobs", id); delete Q.prog[id]; await refreshLocal(); Q.onChange(); };

/* ============ diary notes (written on this phone first, then synced) ============ */
async function createNoteRemote(id, title, body, takenAt, mood=null){
  await rest("POST", "memories", "?on_conflict=id", {id, owner_id:uid(), kind:"note", caption:title, taken_at:takenAt}, "return=minimal,resolution=ignore-duplicates");
  await rest("POST", "notes", "?on_conflict=memory_id", {memory_id:id, title, body, mood}, "return=minimal,resolution=merge-duplicates");
}
const NoteMoves = {};
async function pushNote(n){
  const version = n.v; let bases = null, notice = null;
  if (!n.created) {
    await createNoteRemote(n.id, n.title, n.body, n.takenAt,n.mood||null);
    const cur = await rest("GET", "memories", `?id=eq.${n.id}&select=updated_at`);
    bases = {baseUpdated:cur[0]?.updated_at || null, baseTitle:n.title, baseBody:n.body};
  } else {
    const cur = await rest("GET", "memories", `?id=eq.${n.id}&select=updated_at,notes(title,body)`);
    if (!cur.length) { n.created = false; await DB.put("notes", n); return pushNote(n); } // deleted elsewhere: write it again
    const c = cur[0], cn = noteOf(c) || {title:"", body:""};
    const sameAsMine = cn.title === n.title && cn.body === n.body, sameAsBase = cn.title === n.baseTitle && cn.body === n.baseBody;
    if (!sameAsMine && !sameAsBase && c.updated_at !== n.baseUpdated) {
      // changed on another device meanwhile: keep both, never overwrite. The editor carries on in the copy.
      const id2 = uuid(), f0 = await DB.get("notes", n.id), typedMore = !!f0 && f0.v !== version, title2 = (n.title || "Untitled") + " (conflicted copy)";
      await createNoteRemote(id2, title2, n.body, n.takenAt,n.mood||null);
      const c2 = await rest("GET", "memories", `?id=eq.${id2}&select=updated_at`);
      await DB.del("notes", n.id);
      await DB.put("notes", {...(typedMore ? f0 : n), id:id2, created:true, shared:false, share:false,shareConnections:[], dirty:typedMore, error:null, baseUpdated:c2[0]?.updated_at || null, baseTitle:title2, baseBody:n.body, title:typedMore ? f0.title : title2, v:typedMore ? f0.v : version});
      NoteMoves[n.id] = id2; toast("A note changed on another device, so your version was saved as a separate copy.");
      return;
    } else if (sameAsMine) bases = {baseUpdated:c.updated_at, baseTitle:n.title, baseBody:n.body};
    else {
      const r = await rest("PATCH", "memories", `?id=eq.${n.id}`, {caption:n.title, updated_at:new Date().toISOString()}, "return=representation");
      await rest("POST", "notes", "?on_conflict=memory_id", {memory_id:n.id, title:n.title, body:n.body,mood:n.mood||null}, "return=minimal,resolution=merge-duplicates");
      bases = {baseUpdated:r[0]?.updated_at || null, baseTitle:n.title, baseBody:n.body};
    }
  }
  if (n.shareConnections?.length) { for(const cid of n.shareConnections) await shareMemory(n.id,cid); n.shared=true; }
  else if (n.share && !n.shared && S.connId) { await shareMemory(n.id,S.connId); n.shared = true; }
  const fresh = await DB.get("notes", n.id);
  if (fresh) { Object.assign(fresh, bases, {created:true, shared:n.shared || fresh.shared, error:null}); if (fresh.v === version) fresh.dirty = false; await DB.put("notes", fresh); }
  if (notice) toast(notice);
}
async function flushNotes(){
  for (const n of (await DB.all("notes")).filter(x => x.dirty)) {
    try { await pushNote(n); }
    catch (e) { if (isRetryable(e)) throw e; const f = await DB.get("notes", n.id); if (f) { f.error = nice(e); await DB.put("notes", f); } }
  }
  await refreshLocal();
}
async function saveNoteLocal(n){ n.v = (n.v || 0) + 1; n.dirty = true; n.error = null; await DB.put("notes", n); await refreshLocal(); }

/* ============ PIN lock ============ */
const Pin = {
  get has(){ return !!store.get("memory.pin"); },
  async derive(pin, salt){ const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, ["deriveBits"]); return new Uint8Array(await crypto.subtle.deriveBits({name:"PBKDF2", hash:"SHA-256", salt, iterations:100000}, k, 256)); },
  async create(pin){ const salt = crypto.getRandomValues(new Uint8Array(16)); return b64(salt) + ":" + b64(await this.derive(pin, salt)); },
  async verify(pin){
    const [s, h] = (store.get("memory.pin") || ":").split(":"); if (!s || !h) return false;
    const got = await this.derive(pin, unb64(s)), want = unb64(h); let d = got.length ^ want.length;
    for (let i = 0; i < got.length && i < want.length; i++) d |= got[i] ^ want[i];
    return d === 0;
  },
  lockout: f => f < 5 ? 0 : 30 * 2 ** Math.min(f - 5, 6),
};
const Lock = {locked:false, lastUse:Date.now(), hiddenAt:0};

/* ============ ZIP (write and read) ============ */
const crcTable = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u8){ let c = 0xFFFFFFFF; for (let i = 0; i < u8.length; i++) c = crcTable[(c ^ u8[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
const toDos = d => ({time:(d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), day:((Math.max(d.getFullYear(), 1980) - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()});
const fromDos = (day, time) => new Date(((day >> 9) & 127) + 1980, ((day >> 5) & 15) - 1 || 0, day & 31 || 1, time >> 11, (time >> 5) & 63, (time & 31) * 2);
class ZipWriter {
  constructor(){ this.parts = []; this.entries = []; this.offset = 0; }
  add(name, u8, date = new Date()){
    if (this.entries.length >= 65000 || this.offset + u8.length > 4000000000) throw new Error("This export is too big for one ZIP. Export in smaller parts.");
    const nm = new TextEncoder().encode(name), crc = crc32(u8), {time, day} = toDos(date), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, time, true); h.setUint16(12, day, true);
    h.setUint32(14, crc, true); h.setUint32(18, u8.length, true); h.setUint32(22, u8.length, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
    this.parts.push(h.buffer, nm, u8); this.entries.push({nm, crc, size:u8.length, time, day, offset:this.offset}); this.offset += 30 + nm.length + u8.length;
  }
  finish(){
    const cd = []; let cdSize = 0;
    for (const e of this.entries) {
      const h = new DataView(new ArrayBuffer(46));
      h.setUint32(0, 0x02014b50, true); h.setUint16(4, 20, true); h.setUint16(6, 20, true); h.setUint16(8, 0x0800, true); h.setUint16(10, 0, true); h.setUint16(12, e.time, true); h.setUint16(14, e.day, true);
      h.setUint32(16, e.crc, true); h.setUint32(20, e.size, true); h.setUint32(24, e.size, true); h.setUint16(28, e.nm.length, true); h.setUint32(42, e.offset, true);
      cd.push(h.buffer, e.nm); cdSize += 46 + e.nm.length;
    }
    const t = new DataView(new ArrayBuffer(22));
    t.setUint32(0, 0x06054b50, true); t.setUint16(8, this.entries.length, true); t.setUint16(10, this.entries.length, true); t.setUint32(12, cdSize, true); t.setUint32(16, this.offset, true);
    return new Blob([...this.parts, ...cd, t.buffer], {type:"application/zip"});
  }
}
async function readZip(file){
  const size = file.size, tailLen = Math.min(size, 65557), tail = new DataView(await file.slice(size - tailLen).arrayBuffer());
  let i = tailLen - 22; while (i >= 0 && tail.getUint32(i, true) !== 0x06054b50) i--;
  if (i < 0) throw new Error("This does not look like a ZIP file");
  const count = tail.getUint16(i + 10, true), cdSize = tail.getUint32(i + 12, true), cdOff = tail.getUint32(i + 16, true);
  if (count === 0xFFFF || cdOff === 0xFFFFFFFF) throw new Error("This ZIP is larger than 4 GB. Ask for the export in smaller parts or a shorter date range.");
  const cd = new DataView(await file.slice(cdOff, cdOff + cdSize).arrayBuffer()), dec = new TextDecoder(), items = []; let p = 0;
  for (let n = 0; n < count; n++) {
    if (cd.getUint32(p, true) !== 0x02014b50) break;
    const method = cd.getUint16(p + 10, true), time = cd.getUint16(p + 12, true), day = cd.getUint16(p + 14, true), csize = cd.getUint32(p + 20, true), usize = cd.getUint32(p + 24, true);
    const nl = cd.getUint16(p + 28, true), el = cd.getUint16(p + 30, true), cl = cd.getUint16(p + 32, true), off = cd.getUint32(p + 42, true);
    const name = dec.decode(new Uint8Array(cd.buffer, p + 46, nl));
    if (!name.endsWith("/")) items.push({name, method, csize, size:usize, off, modified:fromDos(day, time)});
    p += 46 + nl + el + cl;
  }
  return {items, file};
}
async function zipBytes(z, item){
  const lh = new DataView(await z.file.slice(item.off, item.off + 30).arrayBuffer());
  const start = item.off + 30 + lh.getUint16(26, true) + lh.getUint16(28, true), raw = z.file.slice(start, start + item.csize);
  if (item.method === 0) return new Uint8Array(await raw.arrayBuffer());
  if (item.method === 8) {
    if (typeof DecompressionStream === "undefined") throw new Error("This browser cannot open compressed ZIP files. Use Chrome, or iOS 16.4 or newer.");
    return new Uint8Array(await new Response(raw.stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
  }
  throw new Error("Unsupported ZIP compression");
}

/* read a Snapchat "My Data" export, or a MEMORY backup (manifest.json) */
function planImport(items, json){
  const plan = {entries:[], skipped:{}, linksOnly:false, notes:[]}, manifest = {}, history = [];
  for (const [name, text] of Object.entries(json)) {
    try {
      const j = JSON.parse(text);
      if (name.endsWith("manifest.json") && j.app === "MEMORY") { for (const m of j.memories) { if (m.file) manifest[m.file] = m; else if (m.kind === "note") plan.notes.push(m); } }
      else if (name.endsWith("memories_history.json")) history.push(...(j["Saved Media"] || []));
    } catch { plan.skipped[name] = "Could not read this metadata file"; }
  }
  for (const item of items) {
    const base = item.name.split("/").pop();
    if (!base || base.startsWith(".") || item.name.startsWith("__MACOSX") || base.endsWith(".json")) continue;
    if (/-overlay\./.test(base)) { plan.skipped[item.name] = "Sticker/text overlay layer (not merged)"; continue; }
    const problem = checkFile(base, item.size);
    if (problem) { if (!base.endsWith(".html")) plan.skipped[item.name] = problem; continue; }
    const own = manifest[item.name];
    if (own) { plan.entries.push({item, takenAt:new Date(own.taken_at), location:own.location, caption:own.caption || ""}); continue; }
    let takenAt = item.modified, location = null;
    const day = (/^(\d{4}-\d{2}-\d{2})/.exec(base) || [])[1];
    if (day) {
      const t = new Date(day + "T12:00:00Z"); if (!isNaN(t)) takenAt = t;
      const video = MIME[ext(base)].startsWith("video");
      const same = history.filter(h => String(h.Date).startsWith(day) && (String(h["Media Type"]).toLowerCase() === "video") === video);
      if (same.length === 1) {
        const d = new Date(String(same[0].Date).replace(" UTC", "Z").replace(" ", "T")); if (!isNaN(d)) takenAt = d;
        const loc = String(same[0].Location || "").split(":").pop().trim(); if (loc && loc !== "0.0, 0.0") location = loc;
      }
    }
    plan.entries.push({item, takenAt, location, caption:""});
  }
  plan.linksOnly = !plan.entries.length && history.length > 0;
  return plan;
}

/* ============ shell ============ */
const app = $("#app");
const INVITE_PENDING_KEY="memory.pendingInvite", INVITE_SEEN_KEY="memory.pendingInviteSeen";
function captureInviteLink(){try{const m=/^#join=([A-Za-z0-9-]+)$/i.exec(location.hash);if(m){sessionStorage.setItem(INVITE_PENDING_KEY,m[1].replace(/[^A-Za-z0-9]/g,"").toUpperCase());sessionStorage.removeItem(INVITE_SEEN_KEY);history.replaceState(null,"",location.pathname+location.search)}}catch{}}
async function resumeInviteLink(){let code=null;try{code=sessionStorage.getItem(INVITE_PENDING_KEY)}catch{}if(!session||!code)return;try{if(sessionStorage.getItem(INVITE_SEEN_KEY)==="1")return;sessionStorage.setItem(INVITE_SEEN_KEY,"1");const inviter=await rpc("preview_invitation",{p_code:code});if(inviter==="__TOO_MANY_TRIES__")throw new Error("Too many tries. Wait 15 minutes before trying another code.");if(inviter==="__INVALID_CODE__")throw new Error("This invitation has ended or does not match. Ask them to send a new one.");if(await ask({title:`${inviter} wants to connect with you`,message:"Connecting does not share anything by itself. You choose each memory you share.",ok:"Accept",cancel:"Not now"})){const accepted=await rpc("accept_invitation",{p_code:code});sessionStorage.removeItem(INVITE_PENDING_KEY);sessionStorage.removeItem(INVITE_SEEN_KEY);toast(accepted?"Connected":"Request sent. You will connect after they approve.");await load(true)}}catch(e){toast(nice(e));try{sessionStorage.removeItem(INVITE_PENDING_KEY);sessionStorage.removeItem(INVITE_SEEN_KEY)}catch{}}}
const svgPaths = {
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  shared:'<path d="M12 20s-8-4.5-8-10a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5.5-8 10-8 10Z"/><path d="M5 12h3l2-3 3 6 2-3h4"/>',
  book:'<path d="M12 7v14"/><path d="M3 5.5A2.5 2.5 0 0 1 5.5 3H12v18H5.5A2.5 2.5 0 0 0 3 23z"/><path d="M21 5.5A2.5 2.5 0 0 0 18.5 3H12v18h6.5A2.5 2.5 0 0 1 21 23z"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M16 3v4M8 3v4M3 10h18"/>',
  bell:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/>',
  upload:'<path d="M12 16V4m-5 5 5-5 5 5"/><path d="M4 16v4a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-4"/>',
  lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  storage:'<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v7c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12v7c0 1.7 3.6 3 8 3s8-1.3 8-3v-7"/>',
  backup:'<path d="M20 7v5h-5"/><path d="M4.9 19a9 9 0 1 0-.5-12L3 12"/><path d="M12 8v4l3 2"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
  pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
  play:'<path d="m9 6 10 6-10 6z"/>',
  cloud:'<path d="M7 18a5 5 0 1 1 1-9.9A6 6 0 0 1 20 11a3.5 3.5 0 0 1-.5 7H7Z"/>',
  heart:'<path d="M20.8 8.8c0 5.1-8.8 10.2-8.8 10.2S3.2 13.9 3.2 8.8a4.7 4.7 0 0 1 8.8-2.3 4.7 4.7 0 0 1 8.8 2.3Z"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  person:'<circle cx="9" cy="8" r="4"/><path d="M2 21a7 7 0 0 1 14 0M16 4a4 4 0 0 1 0 8m2 3a6 6 0 0 1 4 6"/>'
  ,send:'<path d="m22 2-7 20-4-9-9-4 20-7Z"/><path d="M22 2 11 13"/>'
};
const icon = (name, cls="") => `<svg class="icon ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${svgPaths[name] || svgPaths.book}</svg>`;
const brandMark = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M8 15c9-3 17-1 24 5v32c-7-6-15-8-24-5z" fill="#FFF8EF"/><path d="M56 15c-9-3-17-1-24 5v32c7-6 15-8 24-5z" fill="#FFF8EF"/><path d="M32 20v32" fill="none" stroke="#9B4D6E" stroke-width="2"/><path d="M20 27c-4-5-10-1-7 4l7 7 7-7c3-4-3-9-7-4Z" fill="#E49AB2"/></svg>`;
const emptyArt = (scene="book") => `<div class="empty-art art-${scene}" aria-hidden="true"><span class="art-paper"></span><span class="art-page"></span><span class="art-heart">${icon("heart")}</span></div>`;
let justSignedUp=false;
async function showIntro(){
  const key=`memory.intro.${uid()}`;if(store.get(key)==="1")return;
  const slides=[{title:"Your private world",body:"Only you see your memories until you choose to share them.",art:"book"},{title:"Share with one person",body:"Connect with someone special. You stay in control of every memory.",art:"shared"},{title:"Safe in the cloud",body:"Your moments sync privately and wait here when you are offline.",art:"upload"}];let index=0;
  const mo=modal(`<section class="intro-sheet"><div class="intro-brand">${brandMark}<b>MEMORY</b></div><div id="intro-content"></div><div class="intro-dots" id="intro-dots"></div><div class="intro-actions"><button class="btn ghost" id="intro-skip">Skip</button><button class="btn" id="intro-next">Next</button></div></section>`);
  const draw=()=>{const s=slides[index];$("#intro-content",mo).innerHTML=`${emptyArt(s.art)}<h2>${s.title}</h2><p>${s.body}</p>`;$("#intro-dots",mo).innerHTML=slides.map((_,i)=>`<i class="${i===index?"on":""}"></i>`).join("");$("#intro-next",mo).textContent=index===slides.length-1?"Add a memory":"Next"};
  const finish=add=>{store.set(key,"1");mo.close();if(add){S.tab="add";render()}};
  $("#intro-skip",mo).onclick=()=>finish(false);$("#intro-next",mo).onclick=()=>{if(index<slides.length-1){index++;draw()}else finish(true)};draw();
}
function petalMoment(){if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;const layer=document.createElement("div");layer.className="petal-burst";layer.setAttribute("aria-hidden","true");const colors=["#F6B8C8","#FFD9C2","#D9CCF0"];for(let i=0;i<12;i++){const p=document.createElement("i");p.style.setProperty("--x",`${Math.round(Math.random()*100)}vw`);p.style.setProperty("--d",`${Math.random()*.5}s`);p.style.setProperty("--c",colors[i%3]);layer.append(p)}document.body.append(layer);setTimeout(()=>layer.remove(),2200)}
function firstMemoryMoment(){const key=`memory.firstMoment.${uid()}`;if(store.get(key)==="1")return;store.set(key,"1");toast("Your first memory is safe");petalMoment()}
const OPENERS = {queue:() => openQueue(), backup:() => openBackup(), storage:() => openStorage(), notifications:() => openNotifications(), calendar:() => openCalendar(), security:() => openSecurity()};
document.addEventListener("click", e => {
  const emptyAdd=e.target.closest(".empty-action[data-tab='add']");if(emptyAdd){S.tab="add";render();window.scrollTo(0,0);return;}
  if(e.target.closest("[data-invite-later]")){store.set("memory.inviteLater","1");render();return;}
  if(e.target.closest("[data-go-profile]")){S.tab="profile";render();window.scrollTo(0,0);return;}
  const o = e.target.closest("[data-open]"); if (o) { OPENERS[o.dataset.open](); return; }
  if (e.target.closest("[data-act=retry]")) { load(); return; }
  const q = e.target.closest("[data-qa]"); if (q) { const [a, id] = q.dataset.qa.split(":"); if (a === "retry") retryJob(id); else dropJob(id); }
});
const unreadCount = () => S.notifs.filter(n => !n.read_at).length;

function render(){
  if (!session) { if (!$("#authform")) renderAuth(); return; }
  if(S.activeConnection&&S.friendTab==="chat"&&S.tab==="home")S.tab="shared";
  const y = window.scrollY;
  clearInterval(S.messageTimer); S.messageTimer=null;
  app.innerHTML = `<main class="wrap" id="view"></main><nav class="${S.tab==="shared"&&S.activeConnection?"nav-chat-hidden":""}" aria-label="Main">
    ${[["home","home","Home"],["shared","shared","Friends"],["add","add","Add"],["albums","book","Albums"],["profile","user","Profile"]].map(([k,i,l]) =>
      k === "add" ? `<button class="plus" data-tab="add" aria-label="Add a memory">+</button>`
      : `<button class="${S.tab===k?"on":""}" data-tab="${k}" ${S.tab===k?'aria-current="page"':""}>${icon(i,"ic")}<span>${l}</span></button>`).join("")}${`<button class="rail-bell" data-open="notifications">${icon("bell","ic")}<span>Notifications</span>${unreadCount()?`<i>${unreadCount()}</i>`:""}</button>`}</nav>`;
  $$("nav button").forEach(b => b.onclick = () => { if(b.dataset.tab!=="shared"){S.activeConnection=null;store.set("memory.chatRoute",null);clearInterval(S.messageTimer)} S.tab = b.dataset.tab; render(); window.scrollTo(0, 0); });
  ({home:renderHome, shared:renderShared, add:renderAdd, albums:renderAlbums, profile:renderProfile})[S.tab]($("#view"));
  applyLocale(app);updateQueueUI(); window.scrollTo(0, y);
}

function banner(){
  let h = "";
  if (S.offline) h += `<div class="offline" role="status">You are offline. New items wait here and upload when you are back.</div>`;
  const waiting = S.jobs.length + S.pendingNotes.length;
  if (waiting) h += `<button class="item notice-row" data-open="queue">${icon("cloud","notice-icon")}<span class="grow"><b>${waiting} waiting to upload</b><span class="muted">Tap to see progress</span></span></button>`;
  if (S.error) h += `<div class="err" role="status">Something went wrong. Try again. <button class="btn alt sm" data-act="retry">Retry</button></div>`;
  else if (S.loading && !S.memories.length) h += `<div class="grid skeleton-grid" aria-label="Loading memories">${Array.from({length:4},()=>'<div class="skeleton-card"><div class="shim"></div><div class="shim line"></div></div>').join("")}</div>`;
  const last = S.backups[0];
  const usedBytes=S.memories.filter(m=>isMine(m)&&!m.local).reduce((n,m)=>n+(+m.size_bytes||0),0),quota=(Number(store.get("memory.storageQuotaGB"))||1)*1024**3,storagePct=usedBytes/quota;
  if(storagePct>=.9)h+=`<button class="item notice-row" data-open="storage"><span class="badge">!</span><span class="grow"><b>Storage is almost full (${Math.floor(storagePct*100)}%)</b><span class="muted">Download a backup and review your biggest files.</span></span></button>`;
  else if(storagePct>=.7)h+=`<button class="item notice-row" data-open="storage"><span class="grow"><b>Storage is ${Math.floor(storagePct*100)}% full</b><span class="muted">Review large videos and make a backup before adding more.</span></span></button>`;
  if (S.memories.some(isMine) && (!last || Date.now() - new Date(last.created_at) > 30 * 864e5))
    h += `<button class="item notice-row" data-open="backup">${icon("backup","notice-icon")}<span class="grow"><b>Back up your memories</b><span class="muted">${last ? "Your last backup was " + fmtDate(last.created_at) : "You have not made a backup yet"}</span></span></button>`;
  return h;
}

/* ============ sign in ============ */
function renderAuth(){
  let mode = "login", remembered = store.get("memory.email");
  const draw = (msg = "") => {
    const quick = mode === "login" && remembered;
    app.innerHTML = `<main class="wrap auth-wrap"><div class="logo" aria-hidden="true">${brandMark}</div><h1 class="center wordmark">MEMORY</h1><p class="center muted auth-tagline">Your moments, forever.</p>
    <div class="card auth-card"><form id="authform">
      ${mode==="signup" ? `<label for="name">Display name</label><input id="name" required maxlength="60" autocomplete="name">` : ""}
    ${quick ? `<p class="center welcome-back"><b>Welcome back</b><br><span class="muted">${esc(remembered)}</span></p><input id="email" type="hidden" value="${esc(remembered)}">`
        : `<label for="email">Email</label><input id="email" type="email" required autocomplete="email" inputmode="email" value="${mode === "login" ? esc(remembered || "") : ""}">`}
      <label for="pw">Password</label><input id="pw" type="password" required minlength="8" autocomplete="${mode==="login"?"current-password":"new-password"}">
      ${mode==="signup" ? `<label for="pw2">Confirm password</label><input id="pw2" type="password" required autocomplete="new-password">` : ""}
      <div id="msg" role="alert">${msg ? `<div class="err">${esc(msg)}</div>` : ""}</div>
      <button class="btn" id="go">${mode==="login"?"Log in":"Sign up"}</button></form>
      <div class="auth-divider" aria-hidden="true">or</div>
      <button class="btn google" id="google" type="button"><span class="google-mark" aria-hidden="true">G</span>Continue with Google</button>
      ${mode==="login" ? `<p class="center" style="margin:8px 0 0"><button class="btn ghost" id="fg" type="button">Forgot password?</button>${quick ? `<button class="btn ghost" id="other" type="button">Not you?</button>` : ""}</p>` : ""}</div>
      <p class="center"><button class="btn ghost" id="diag" type="button">Test connection</button></p>
      <div id="dg" role="status"></div>
      <p class="center"><button class="btn alt sm" id="sw" type="button">${mode==="login"?"Create an account":"I have an account"}</button></p></main>`;
    $("#diag").onclick = async () => {
      const out = $("#dg"), button = $("#diag");
      button.disabled = true;
      out.innerHTML = `<div class="note-ok">Checking browser and service endpoints…</div>`;
      const lines = [
        `Page: ${location.protocol}//${location.host || "(file on this device)"}`,
        ...(location.protocol === "file:" ? ["This page is opened from file://; browser restrictions may apply. Use HTTPS hosting or a local web server for reliable operation."] : []),
        `Browser online indicator: ${navigator.onLine ? "connected" : "offline (may be inaccurate)"}`,
        `Supabase configuration: ${/^https:\/\//.test(SUPABASE_URL) && !!SUPABASE_KEY ? "present" : "missing or invalid"}`,
        `Session: ${session?.access_token ? "saved locally; checking with Auth" : "signed out"}`,
      ];
      const probe = async (label, url, options = {}) => {
        const controller = new AbortController(), timer = setTimeout(() => controller.abort(), 7000);
        try {
          const r = await fetch(url, {...options, cache:"no-store", signal:controller.signal});
          lines.push(`${label}: ${r.type === "opaque" ? "request completed (opaque response)" : `endpoint answered (HTTP ${r.status})`}`);
          if (r.status === 401 || r.status === 403) lines.push(`  The service is reachable; it denied this diagnostic request.`);
        } catch (e) {
          lines.push(`${label}: no response (${e.name === "AbortError" ? "timed out" : "network request blocked or failed"})`);
        } finally { clearTimeout(timer); }
      };
      try {
        if (/^https:\/\//.test(SUPABASE_URL) && SUPABASE_KEY) {
          const headers = {apikey:SUPABASE_KEY};
          if (session?.access_token) headers.authorization = "Bearer " + session.access_token;
          const checks = [
            probe("General network reachability", "https://www.gstatic.com/generate_204", {mode:"no-cors"}),
            probe("Supabase Auth service", SUPABASE_URL + "/auth/v1/health", {headers}),
            probe("Supabase REST / database endpoint", SUPABASE_URL + "/rest/v1/", {headers}),
            probe("Supabase Storage endpoint", SUPABASE_URL + "/storage/v1/bucket", {headers}),
          ];
          if (session?.access_token) {
            checks.push(probe("Authentication session", SUPABASE_URL + "/auth/v1/user", {headers}));
            checks.push(probe("Database permission (your profile)", SUPABASE_URL + `/rest/v1/profiles?select=id&id=eq.${encodeURIComponent(uid())}&limit=1`, {headers}));
            lines.push("Storage endpoint reachability is checked; access to a specific private file is not tested here.");
          } else {
            lines.push("Database and private-file permissions are not checked until you sign in.");
          }
          await Promise.all(checks);
        }
        lines.push("A failed browser request cannot by itself distinguish DNS, TLS, CORS, an extension, a firewall, or network restrictions.");
        lines.push("If Supabase answers with an error, check the project URL/key and whether the project is paused. Database permission errors require checking its policies while signed in.");
        const failures = lines.some(x => /no response|missing or invalid|offline \(/.test(x));
        out.innerHTML = `<div class="${failures ? "err" : "note-ok"}" style="white-space:pre-wrap">${esc(lines.join("\n"))}</div>`;
      } finally { button.disabled = false; }
    };
    $("#google").onclick = async () => {
      const button = $("#google"); button.disabled = true;
      try {
        if (!crypto.subtle || !window.isSecureContext) throw new Error("Google sign-in requires HTTPS (or localhost).");
        const verifier = b64url(crypto.getRandomValues(new Uint8Array(32)));
        const challenge = await pkceChallenge(verifier);
        sessionStorage.setItem("memory.pkce.verifier", verifier);
        const redirectTo = location.origin + location.pathname;
        location.assign(googleAuthorizeUrl(redirectTo, challenge));
      } catch (e) {
        try { sessionStorage.removeItem("memory.pkce.verifier"); } catch {}
        button.disabled = false;
        draw(e.message || "Could not start Google sign-in.");
      }
    };
    const ot = $("#other"); if (ot) ot.onclick = () => { remembered = null; store.set("memory.email", null); draw(); };
    $("#sw").onclick = () => { mode = mode === "login" ? "signup" : "login"; draw(); };
    const fg = $("#fg"); if (fg) fg.onclick = async () => {
      const email = await ask({title:"Reset password", message:"We will email you a reset link.", input:"Your email", type:"email", ok:"Send link", value:$("#email").value}); if (!email) return;
      try { await call("POST", "/auth/v1/recover", {auth:false, body:{email:email.trim()}}); toast("If that account exists, a reset email is on its way."); } catch (e) { toast(nice(e)); }
    };
    $("#authform").onsubmit = async ev => {
      ev.preventDefault(); const go = $("#go"); go.disabled = true;
      const email = $("#email").value.trim(), pw = $("#pw").value;
      try {
        if (mode === "signup") {
          if (!/[A-Za-z]/.test(pw) || !/[0-9]/.test(pw)) throw new Error("Use at least 8 characters with a letter and a number");
          if (pw !== $("#pw2").value) throw new Error("Passwords do not match");
          await call("POST", "/auth/v1/signup", {auth:false, body:{email, password:pw, data:{display_name:$("#name").value.trim()}}});
        }
        const j = await call("POST", "/auth/v1/token?grant_type=password", {auth:false, body:{email, password:pw}});
        setSession(toSession(j)); store.set("memory.email", email); justSignedUp=mode==="signup"; S.tab = "home"; await startApp();
      } catch (e) {
        draw(/not confirmed/i.test(e.message) ? "Email confirmation is on. In Supabase open Authentication > Sign In / Providers > Email and turn 'Confirm email' off. Then try again." : /invalid login/i.test(e.message) ? "Wrong email or password." : nice(e));
      }
    };
  };
  draw(oauthCallbackError); oauthCallbackError = "";
}

/* ============ lists ============ */
function visible(){
  const q = S.search.trim().toLowerCase();
  return mems().filter(m => {
    const n = noteOf(m);
    return !m.chat_only && (S.filter === "all" || (S.filter === "fav" ? isFav(m) : m.kind === S.filter)) && (!S.moodFilter||n?.mood===S.moodFilter) &&
      (!q || [m.caption, n?.title, n?.body, m.location, localDay(m.taken_at),...(m.memory_captions||[]).map(c=>c.body),...S.friends.map(f=>f.profile?.display_name)].join(" ").toLowerCase().includes(q));
  });
}
function card(m, extra = ""){
  const n = noteOf(m), label = m.caption || n?.title || fmtDate(m.taken_at);
  const t = m.kind === "note" ? `<div class="thumb note"><b>${esc(n?.title || "Untitled")}</b>${n?.mood?` <span class="mood-tag">${esc(n.mood)}</span>`:""}<br>${esc((n?.body || "").slice(0, 120))}</div>`
    : m.kind === "video" ? `<div class="thumb shim" data-vpath="${esc(m.storage_path)}"><span class="play" aria-label="Video">${icon("play")}<span>Video</span></span></div>`
    : `<div class="thumb shim" data-path="${esc(m.storage_path)}"></div>`;
  return `<div class="memory-cell">${S.selecting?`<label class="bulk-check"><input type="checkbox" data-bulk-memory="${m.id}" ${S.selectedIds.includes(m.id)?"checked":""}><span>Select memory</span></label>`:""}<button class="mem" data-id="${m.id}" aria-label="${esc(m.kind + ", " + label)}">${pinnedIds().includes(m.id)?'<span class="pin-mark" aria-label="Pinned">Pinned</span>':""}${t}<div class="cap"><b>${esc(label)}</b><span class="muted">${fmtDate(m.taken_at)} <span class="cap-status">${isFav(m)?icon("heart","heart-fill"):""}<span class="pill ${(m.shares||[]).length?"shared-pill":"private-pill"}">${(m.shares||[]).length?"Shared":"Only you"}</span> ${m.pending?'<span class="pill">Waiting</span>':""}</span></span></div></button>${extra}</div>`;
}
const cards = (list, empty = "") => {
  if(list.length)return `<div class="grid">${list.map(m=>card(m)).join("")}</div>`;
  const kind=S.filter==="fav"?"Favorites":S.filter==="note"?"Notes":S.filter==="photo"?"Photos":S.filter==="video"?"Videos":"Memories";
  return `<div class="empty">${emptyArt(S.filter==="note"?"diary":S.filter==="shared"?"shared":"book")}<h3>${S.search?"No matches yet":`No ${kind.toLowerCase()} yet`}</h3><p>${empty|| (S.search?"Try a different word or clear the search.":"Add a photo, video or note to start your private memory book.")}</p><button class="btn empty-action" data-tab="add">Add a memory</button></div>`;
};
function homeMemoryList(list,mode){
  if(mode==="all")return cards(list);
  const groups=new Map();for(const m of list){const label=mode==="places"?(m.location?.trim()||"No place added"):new Date(m.taken_at).toLocaleDateString(undefined,{month:"long",year:"numeric"});if(!groups.has(label))groups.set(label,[]);groups.get(label).push(m)}
  return groups.size?[...groups].map(([label,items])=>`<section class="memory-group"><h3>${esc(label)}</h3><div class="grid">${items.map(m=>card(m)).join("")}</div></section>`).join(""):cards(list);
}
const lazy = new IntersectionObserver(es => es.forEach(async e => {
  if (!e.isIntersecting) return; lazy.unobserve(e.target); const t = e.target;
  try {
    if (t.dataset.path) { const u = await fileUrl(t.dataset.path); t.classList.remove("shim"); t.innerHTML = `<img src="${u}" alt="${esc(t.closest('.mem')?.getAttribute('aria-label') || 'Photo memory')}" loading="lazy">`; }
    else if (t.dataset.vpath) { const u = await signedUrl(t.dataset.vpath); t.classList.remove("shim"); t.insertAdjacentHTML("afterbegin", `<video muted playsinline preload="metadata" src="${u}#t=0.1" aria-hidden="true"></video>`); }
  } catch { t.classList.remove("shim"); t.insertAdjacentHTML("afterbegin", `<span class="cloud-fallback">${icon("cloud")}</span>`); }
}), {rootMargin:"250px"});
function wireCards(root, onOpen = openMemory){
  $$(".mem", root).forEach(c => c.onclick = () => onOpen(c.dataset.id));
  $$(".thumb[data-path],.thumb[data-vpath]", root).forEach(t => lazy.observe(t));
}

function renderHome(v){
  const mine = mems().filter(isMine);
  const hour = new Date().getHours(), greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const now=new Date(), onThisDay=mine.filter(m=>{const d=new Date(m.taken_at);return d.getFullYear()<now.getFullYear()&&d.getMonth()===now.getMonth()&&d.getDate()===now.getDate()}).sort((a,b)=>new Date(b.taken_at)-new Date(a.taken_at))[0];
  const featured=onThisDay||mine.slice().sort((a,b)=>new Date(b.taken_at)-new Date(a.taken_at))[0]||null;
  const years=featured?Math.max(1,now.getFullYear()-new Date(featured.taken_at).getFullYear()):0;
  const featuredTitle=onThisDay?`${years} ${years===1?"year":"years"} ago today`:"A moment to keep close";
  const featuredCaption=featured?(featured.caption||noteOf(featured)?.title||fmtDate(featured.taken_at)):"Your next favourite memory starts here";
  const featuredMedia=featured?.kind==="photo"&&featured.storage_path?`<div class="home-feature-media" data-path="${esc(featured.storage_path)}" role="img" aria-label="${esc(featuredCaption)}"></div>`:featured?.kind==="video"&&featured.storage_path?`<div class="home-feature-media" data-vpath="${esc(featured.storage_path)}" role="img" aria-label="${esc(featuredCaption)}"></div>`:featured?.kind==="note"?`<div class="home-feature-note"><span>✦</span><p>${esc((noteOf(featured)?.body||featuredCaption).slice(0,150))}</p></div>`:`<div class="home-feature-art" aria-hidden="true"><span>✦</span><i>♡</i><b>MEMORY</b></div>`;
  const todayKey=`${pad2(now.getMonth()+1)}-${pad2(now.getDate())}`;
  const birthdayOwner=S.profile?.birth_day===todayKey?S.profile.display_name:null;
  const birthdayPartner=S.partnerProfile?.birth_day===todayKey?S.partner:null;
  const anniversary=S.connId&&S.profile?.anniversary_date&&S.partnerProfile?.anniversary_date&&S.profile.anniversary_date===S.partnerProfile.anniversary_date?S.profile.anniversary_date:null;
  const anniversaryToday=anniversary?.slice(5)===todayKey;
  const togetherDay=anniversary?Math.max(1,Math.floor((new Date(`${localDay(now)}T12:00:00`)-new Date(`${anniversary}T12:00:00`))/864e5)):0;
  v.innerHTML = `<header class="home-header"><div class="home-topline"><div class="home-brand"><span class="home-greeting">${greet}${S.profile?.display_name ? ", " + esc(S.profile.display_name) : ""}</span><h1>MEMORY</h1></div>
    <div class="header-actions"><button class="iconbtn" data-open="calendar" aria-label="Calendar">${icon("calendar")}</button><button class="iconbtn" data-open="notifications" aria-label="Notifications${unreadCount() ? ", " + unreadCount() + " new" : ""}">${icon("bell")}${unreadCount() ? `<span class="badge">${unreadCount()}</span>` : ""}</button></div></div>
    ${S.friends.length?`<section class="home-friends home-friends-in-header"><div class="home-friend-strip">${S.friends.slice(0,8).map(f=>`<button class="home-friend" data-home-friend="${f.connection_id}">${friendAvatar(f)}<span>${esc(f.profile?.display_name||"Friend")}</span>${S.notifs.some(n=>!n.read_at&&n.actor_id===f.user_id)?'<i class="unread-dot" aria-label="New activity"></i>':""}</button>`).join("")}</div></section>`:""}
  </header><main class="home-sheet">
  ${birthdayOwner||birthdayPartner?`<div class="birthday-line"><span aria-hidden="true">★</span> Happy birthday ${esc([birthdayOwner,birthdayPartner].filter(Boolean).join(" & "))}</div>`:""}
  ${anniversaryToday?`<section class="anniversary-card"><span class="eyebrow">A day to keep close</span><h3>${togetherDay===1?"Day 1":"Day "+togetherDay} together</h3><p>${new Date(`${anniversary}T12:00:00`).toLocaleDateString(undefined,{day:"numeric",month:"long"})} · a little more us, every year</p></section>`:""}
  ${hour>=22&&(store.get("memory.theme")||"auto")!=="dark"&&!((store.get("memory.theme")||"auto")==="auto"&&matchMedia("(prefers-color-scheme: dark)").matches)?`<button class="late-night-offer" id="late-theme"><span>${icon("moon")}</span><span><b>A softer look for late nights?</b><small>Try Midnight Rose. You can switch back anytime.</small></span><span aria-hidden="true">›</span></button>`:""}
  ${featured?`<section class="home-feature" data-home-feature="${esc(featured.id)}"><div class="home-feature-image">${featuredMedia}${featured.location?`<span class="home-feature-place">${icon("pin")}${esc(featured.location)}</span>`:""}</div><div class="home-feature-copy"><span class="eyebrow">${onThisDay?"On this day":"A memory from your collection"}</span><div class="home-feature-title">${esc(featuredTitle)}</div><p>${esc(featuredCaption)}</p><button class="home-feature-open" type="button" data-open-feature="${esc(featured.id)}">Relive <span aria-hidden="true">›</span></button></div></section>`:`<section class="home-feature home-feature-empty"><div class="home-feature-art" aria-hidden="true"><span>✦</span><i>♡</i><b>MEMORY</b></div><div class="home-feature-copy"><span class="eyebrow">Your little world</span><div class="home-feature-title">Your first moment is waiting</div><p>Keep a photo, a note or a tiny everyday story.</p><button class="home-feature-open" type="button" data-go-add>Save a memory <span aria-hidden="true">›</span></button></div></section>`}
  <div class="home-section-title"><div><h2>Your Little World</h2><p>All your favourite moments in one place.</p></div><span class="home-count">${mine.length} ${mine.length===1?"memory":"memories"}</span></div>
  ${pinnedIds().length?`<section class="pinned-section"><h3>Pinned memories</h3><div class="grid">${pinnedIds().map(id=>memById(id)).filter(Boolean).map(m=>card(m)).join("")}</div></section>`:""}
  ${S.friends.length<50&&!S.invitation&&store.get("memory.inviteLater")!=="1"?`<section class="invite-teaser"><div class="invite-mark">${icon("shared")}</div><div><h3>Invite a friend</h3><p>Every friend gets a private one-to-one connection.</p></div><button class="btn sm" data-go-profile>Invite</button><button class="btn ghost sm" data-invite-later aria-label="Later">Later</button></section>`:""}
  ${banner()}
  <div class="search-wrap">${icon("search")}<input id="q" type="search" placeholder="Search captions, notes, places, dates" aria-label="Search" value="${esc(S.search)}"></div>
  <div class="chips" role="group" aria-label="Filter">${[["all","All"],["photo","Photos"],["video","Videos"],["note","Notes"],["fav","Favourites"]].map(([k,l]) => `<button class="chip ${S.filter===k?"on":""}" data-f="${k}" aria-pressed="${S.filter===k}">${l}</button>`).join("")}<select id="mood-filter" aria-label="Filter by mood"><option value="">Any mood</option>${["happy","calm","grateful","excited","tired","sad","thoughtful"].map(x=>`<option value="${x}" ${S.moodFilter===x?"selected":""}>${x[0].toUpperCase()+x.slice(1)}</option>`).join("")}</select></div>
  <div class="row home-view-switch"><div class="chips" aria-label="Memory view">${[["all","All memories"],["timeline","Timeline"],["places","Places"]].map(([key,label])=>`<button class="chip ${(store.get("memory.homeView")||"all")==key?"on":""}" data-home-view="${key}">${label}</button>`).join("")}</div><button class="btn alt sm" id="toggle-select">${S.selecting?"Done selecting":"Select"}</button></div>${S.selecting?`<div class="bulk-actions"><b id="bulk-count">${S.selectedIds.length} selected</b><button class="btn sm" id="bulk-share" ${S.selectedIds.length?"":"disabled"}>Share with…</button><button class="btn alt sm" id="bulk-album" ${S.selectedIds.length?"":"disabled"}>Add to album</button><button class="btn alt sm" id="bulk-download" ${S.selectedIds.length?"":"disabled"}>Download</button><button class="btn ghost sm" id="bulk-clear">Clear selection</button></div>`:""}<div id="list">${homeMemoryList(visible(),store.get("memory.homeView")||"all")}</div></main>`;
  $$('.home-feature-media[data-path],.home-feature-media[data-vpath]',v).forEach(el=>lazy.observe(el));
  $('[data-open-feature]',v)?.addEventListener("click",e=>{e.stopPropagation();openMemory(e.currentTarget.dataset.openFeature)});
  $('[data-go-add]',v)?.addEventListener("click",()=>{S.tab="add";render()});
  $$(".chip", v).forEach(c => c.onclick = () => { S.filter = c.dataset.f; render(); });
  $("#mood-filter",v).onchange=e=>{S.moodFilter=e.target.value;render()};
  $$('[data-home-view]',v).forEach(b=>b.onclick=()=>{store.set("memory.homeView",b.dataset.homeView);render()});
  $("#toggle-select",v).onclick=()=>{S.selecting=!S.selecting;if(!S.selecting)S.selectedIds=[];render()};
  $$('[data-bulk-memory]',v).forEach(c=>c.onchange=()=>{if(c.checked&&!S.selectedIds.includes(c.dataset.bulkMemory))S.selectedIds.push(c.dataset.bulkMemory);if(!c.checked)S.selectedIds=S.selectedIds.filter(id=>id!==c.dataset.bulkMemory);const n=$("#bulk-count",v);if(n)n.textContent=`${S.selectedIds.length} selected`;for(const id of ["bulk-share","bulk-album","bulk-download"])if($("#"+id,v))$("#"+id,v).disabled=!S.selectedIds.length});
  $("#bulk-clear",v)?.addEventListener("click",()=>{S.selectedIds=[];render()});
  $("#bulk-share",v)?.addEventListener("click",async()=>{if(!S.friends.length)return toast("Add a friend first.");const box=modal(`<h2>Share selected memories</h2>${sharePickerMarkup([])}<div class="row"><button class="btn alt sm" id="bulk-cancel">Cancel</button><button class="btn sm" id="bulk-confirm">Share</button></div>`);wireSharePicker(box,[]);$("#bulk-cancel",box).onclick=()=>box.close();$("#bulk-confirm",box).onclick=async()=>{const targets=[...S.shareTargets];if(!targets.length)return toast("Choose at least one friend.");try{for(const mid of S.selectedIds)for(const cid of targets)await shareMemory(mid,cid);box.close();S.selecting=false;S.selectedIds=[];await load(true);render();toast("Selected memories shared")}catch(e){toast(nice(e))}}});
  $("#bulk-album",v)?.addEventListener("click",async()=>{const album=await pickAlbum();if(!album)return;let ok=0,bad=0;for(const memory_id of S.selectedIds){try{await rest("POST","album_members","?on_conflict=album_id,memory_id",{album_id:album.id,memory_id},"return=minimal,resolution=ignore-duplicates");ok++}catch{bad++}}toast(`${ok} added to ${album.name}${bad?` · ${bad} not allowed`:""}`);S.selecting=false;S.selectedIds=[];await load(true);render()});
  $("#bulk-download",v)?.addEventListener("click",async()=>{try{const zip=new ZipWriter();for(const id of S.selectedIds){const m=memById(id),n=noteOf(m);if(!m)continue;if(m.kind==="note"){zip.add(`${m.id}.txt`,new TextEncoder().encode(`${n?.title||"Untitled"}\n\n${n?.body||""}`));continue}if(!m.storage_path)continue;const u=await fileUrl(m.storage_path),r=await fetch(u);if(!r.ok)throw new Error("A selected file could not be downloaded");zip.add(`${m.id}.${ext(m.storage_path)}`,new Uint8Array(await r.arrayBuffer()))}download(zip.finish(),`memory-selection-${localDay(new Date())}.zip`)}catch(e){toast(nice(e))}});
  $("[data-open-friends]",v)?.addEventListener("click",()=>{S.tab="shared";S.activeConnection=null;render()});$$('[data-home-friend]',v).forEach(b=>b.onclick=()=>{S.tab="shared";S.activeConnection=b.dataset.homeFriend;S.friendTab="chat";render()});
  $("#q", v).oninput = e => { S.search = e.target.value; $("#list").innerHTML = homeMemoryList(visible(),store.get("memory.homeView")||"all"); wireCards($("#list")); };
  wireCards(v);
  const lateTheme=$("#late-theme",v);if(lateTheme)lateTheme.onclick=()=>{store.set("memory.theme","dark");applyTheme();render()};
  if(anniversaryToday){const key=`memory.anniversary.${S.connId}.${anniversary}.${now.getFullYear()}`;if(store.get(key)!=="1"){store.set(key,"1");petalMoment()}}
}
const friendFor = cid => S.friends.find(f=>f.connection_id===cid);
const friendName = cid => {let names={};try{names=JSON.parse(store.get("memory.friend-nicknames")||"{}")}catch{}return names[cid]||friendFor(cid)?.profile?.display_name||"Friend"};
async function downloadChat(connectionId,name){const rows=await fetchAll("messages",`?select=sender_id,body,created_at,quoted_message_id&connection_id=eq.${connectionId}&order=created_at.asc`);const text=rows.map(m=>`${new Date(m.created_at).toLocaleString()} · ${m.sender_id===uid()?"You":name}\n${m.body||"[Shared a memory]"}${m.quoted_message_id?"\n[Reply to an earlier message]":""}`).join("\n\n");download(new Blob([text||"No messages yet."],{type:"text/plain;charset=utf-8"}),`memory-chat-${String(name).replace(/[^a-z0-9-]/gi,"-").toLowerCase()}.txt`)}
const CHAT_REACTIONS=["❤️","😂","🥰","😮","🙏"];
function chatRowsMarkup(rows){let previousDay="";return rows.map(m=>{const day=localDay(m.created_at),separator=day!==previousDay?`<div class="chat-day" role="separator"><span>${esc(fmtDate(m.created_at))}</span></div>`:"";previousDay=day;const quoted=m.quoted_message?.body;const items=S.reactions.filter(r=>r.message_id===m.id);const reactions=m.queued?"":CHAT_REACTIONS.map(emoji=>{const count=items.filter(r=>r.emoji===emoji).length,mine=items.some(r=>r.emoji===emoji&&r.user_id===uid());return `<button type="button" class="chat-reaction ${mine?"mine":""}" data-react-message="${esc(m.id||"")}" data-react-emoji="${emoji}" aria-label="React ${emoji}${count?`, ${count} reactions`:""}" aria-pressed="${mine}">${emoji}${count?` <span>${count}</span>`:""}</button>`}).join("");return `${separator}<article class="chat-bubble ${m.sender_id===uid()?"mine":"theirs"}" data-msg="${esc(m.id||"")}">${m.quoted_message_id?`<div class="quoted-preview"><small>Replying to</small><span>${esc(quoted||"Earlier message")}</span></div>`:""}<p>${esc(m.body||"")}</p>${m.memory_id?`<button class="chat-memory-link" data-chat-memory="${esc(m.memory_id)}">Open shared memory</button>`:""}<small>${m.queued?"Waiting for connection · queued":`${fmtDateTime(m.created_at)} ${m.sender_id===uid()?(m.read_at?"· Seen":"· Sent"):""}`}</small>${reactions?`<div class="chat-reactions" aria-label="Message reactions">${reactions}</div>`:""}<button class="msg-quote" data-quote-message="${esc(m.id||"")}">Reply</button>${m.sender_id===uid()&&!m.queued?`<button class="msg-delete" data-delete-message="${esc(m.id)}" aria-label="Delete your message">···</button>`:""}</article>`}).join("")}
function wireReactions(root,connectionId){$$('[data-react-message]',root).forEach(b=>b.onclick=async()=>{const message_id=b.dataset.reactMessage,emoji=b.dataset.reactEmoji,existing=S.reactions.find(r=>r.message_id===message_id&&r.user_id===uid()&&r.emoji===emoji);b.disabled=true;try{if(existing)await rest("DELETE","message_reactions",`?message_id=eq.${message_id}&user_id=eq.${uid()}&emoji=eq.${encodeURIComponent(emoji)}`);else await rest("POST","message_reactions","",{message_id,user_id:uid(),emoji},"return=minimal");await load(true);S.activeConnection=connectionId;S.friendTab="chat";render()}catch(e){toast(nice(e));b.disabled=false}})}
const friendAvatar = f => {
  const key=String(f.user_id||f.connection_id||f.profile?.display_name||"memory"),hash=[...key].reduce((a,c)=>((a*31)+c.charCodeAt(0))>>>0,7),tones=["#FFB7C9","#A9D5EF","#B9DDB5","#FFD3A6","#D4C5F2","#FFE39B","#B9D6D0","#E6BDD8"],skin=["#E8A987","#B97E5B","#D9A07C","#8F5E49","#F0C19D"][hash%5],hair=["#2A1630","#3A1E2E","#1E1410","#4A2418"][Math.floor(hash/5)%4],shirt=["#7443BD","#17619A","#2D7543","#AD4610","#B02E66"][Math.floor(hash/11)%5],style=Math.floor(hash/17)%4,name=f.profile?.display_name||"Friend";
  const hairPath=["M29 43q-2-25 21-25t21 25q-9-13-21-13t-21 13z","M27 43q0-27 23-27q24 0 23 27q-8-7-11-17q-12 12-35 17z","M27 42q0-24 23-24t23 24v8H27z","M28 43q-1-25 22-25t22 25q-8-10-13-10q-3 11-17 12z"][style];
  const glasses=style===3?`<g fill="none" stroke="${hair}" stroke-width="2.5"><circle cx="41" cy="45" r="8"/><circle cx="59" cy="45" r="8"/><path d="M49 45h2"/></g>`:"";
  return `<span class="friend-avatar" style="--friend-tone:${tones[hash%tones.length]}" role="img" aria-label="${esc(name)} avatar"><svg viewBox="0 0 100 100" aria-hidden="true"><rect width="100" height="100" rx="50" fill="var(--friend-tone)"/><path d="M12 100q3-31 38-31t38 31" fill="${shirt}"/><path d="M42 57h16v17q-8 8-16 0z" fill="${skin}"/><ellipse cx="50" cy="46" rx="22" ry="25" fill="${skin}"/><path d="${hairPath}" fill="${hair}"/><circle cx="41" cy="46" r="2.5" fill="#28182D"/><circle cx="59" cy="46" r="2.5" fill="#28182D"/><path d="M43 57q7 7 14 0" fill="none" stroke="#7A2E3E" stroke-width="2.5" stroke-linecap="round"/><circle cx="35" cy="54" r="4" fill="#E8657F" opacity=".32"/><circle cx="65" cy="54" r="4" fill="#E8657F" opacity=".32"/>${glasses}</svg></span>`;
};
function openSlideshow(items,title){
  if(!items.length)return;let index=0,paused=false,timer;const mo=modal(`<section class="slideshow"><button class="btn alt sm" id="slide-close">Close</button><div class="slide-stage" id="slide-stage" role="button" tabindex="0" aria-label="Pause or resume slideshow"></div><div class="row"><button class="btn alt sm" id="slide-prev">Previous</button><span id="slide-count"></span><button class="btn alt sm" id="slide-next">Next</button></div><h2 id="slide-title"></h2><p class="muted">${esc(title)} · tap the picture to pause or resume</p></section>`,{onClose:()=>clearInterval(timer)});const stage=$("#slide-stage",mo);const show=async()=>{const m=items[index],n=noteOf(m);$("#slide-title",mo).textContent=m.caption||n?.title||fmtDate(m.taken_at);$("#slide-count",mo).textContent=`${index+1} of ${items.length}`;if(m.kind==="photo"&&m.storage_path){try{const src=await fileUrl(m.storage_path);stage.innerHTML=`<img src="${src}" alt="${esc(m.caption||n?.title||"Shared memory")}">`}catch{stage.textContent="This photo could not be opened."}}else if(m.kind==="video"&&m.storage_path){try{const src=await signedUrl(m.storage_path);stage.innerHTML=`<video src="${src}" controls playsinline></video>`}catch{stage.textContent="This video could not be opened."}}else stage.innerHTML=`<blockquote>${esc(n?.body||m.caption||"A memory to keep")}</blockquote>`};const step=d=>{index=(index+d+items.length)%items.length;show()};$("#slide-close",mo).onclick=()=>mo.close();$("#slide-prev",mo).onclick=()=>step(-1);$("#slide-next",mo).onclick=()=>step(1);stage.onclick=()=>{paused=!paused;stage.classList.toggle("paused",paused)};show();timer=setInterval(()=>{if(!paused)step(1)},4000);
}
function renderShared(v){
  const f=friendFor(S.activeConnection);
  if(!f){
    const key=S.friends.map(x=>x.connection_id).sort().join(",");
    if(key&&S.chatPreviewKey!==key&&!S.chatPreviewLoading){S.chatPreviewLoading=true;rest("GET","messages",`?select=id,connection_id,sender_id,body,created_at,read_at&connection_id=in.(${key})&order=created_at.desc&limit=500`).then(rows=>{S.messages=rows;S.chatPreviewKey=key}).catch(()=>{S.chatPreviewKey=key}).finally(()=>{S.chatPreviewLoading=false;if(S.tab==="shared"&&!S.activeConnection)render()})}
    const messageFor=x=>S.messages.filter(m=>m.connection_id===x.connection_id).sort((a,b)=>new Date(b.created_at)-new Date(a.created_at))[0]||S.pendingMessages.filter(m=>m.connection_id===x.connection_id).sort((a,b)=>new Date(b.queued_at)-new Date(a.queued_at))[0]||null;
    const friendRows=S.friends.map(x=>{const last=messageFor(x),unread=S.messages.filter(m=>m.connection_id===x.connection_id&&m.sender_id!==uid()&&!m.read_at).length,name=x.profile?.display_name||"Friend",preview=last?(last.body||"Shared a memory"):(S.memories.some(m=>(m.shares||[]).some(s=>s.connection_id===x.connection_id))?"Your shared moments are here":"Start a private chat");return {x,last,unread,name,preview}}).filter(r=>`${r.name} ${r.preview}`.toLowerCase().includes((S.chatSearch||"").trim().toLowerCase()));
    const rows=friendRows.map(({x,last,unread,name,preview})=>`<button class="chat-list-row" data-friend="${x.connection_id}">${friendAvatar(x)}<span class="chat-list-copy"><span class="chat-list-top"><b>${esc(name)}</b><time>${last?new Date(last.created_at||last.queued_at).toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"}):""}</time></span><span class="chat-list-bottom"><span class="chat-list-preview">${last&&last.sender_id===uid()?`<b>You:</b> `:""}${esc(preview)}</span>${unread?`<span class="chat-unread">${unread>99?"99+":unread}</span>`:""}</span></span><span class="chat-list-chevron" aria-hidden="true">›</span></button>`).join("");
    const stories=S.friends.map(x=>`<button class="chat-story" data-friend="${x.connection_id}">${friendAvatar(x)}<span>${esc(x.profile?.display_name||"Friend")}</span></button>`).join("");
    v.innerHTML=`<header class="chats-header"><div class="chats-heading"><h1>Chats</h1><div class="chats-actions"><button class="iconbtn" id="chat-search-focus" aria-label="Search chats">${icon("search")}</button><button class="iconbtn chat-invite" id="add-friend" aria-label="Add a friend">${icon("user")}</button></div></div><label class="chat-search"><span class="sr-only">Search conversations</span>${icon("search")}<input id="chat-search-input" type="search" placeholder="Search friends or messages" value="${esc(S.chatSearch||"")}"></label>${stories?`<div class="chat-stories" aria-label="Your friends">${stories}</div>`:""}</header><main class="chats-sheet">${banner()}<div class="chats-sheet-top"><h2>Your conversations</h2><span>${S.friends.length} ${S.friends.length===1?"friend":"friends"}</span></div>${rows?`<section class="chat-list" aria-label="Chats">${rows}</section>`:`<div class="chat-empty-state">${emptyArt("shared")}<h2>${S.chatSearch?"No chats found":"Your chats start here"}</h2><p>${S.chatSearch?"Try another name or message.":"Every conversation stays private between you and one friend."}</p>${S.friends.length?"":`<button class="btn" id="add-friend-empty">Add a friend</button>`}</div>`}${S.invitations.length?`<button class="chat-invite-note" data-go-profile><span>${icon("user")}</span><b>${S.invitations.length} friend request${S.invitations.length===1?"":"s"}</b><span>Review ›</span></button>`:""}</main>`;
    const add=()=>{S.tab="profile";render();};$("#add-friend",v)?.addEventListener("click",add);$("#add-friend-empty",v)?.addEventListener("click",add);$('[data-go-profile]',v)?.addEventListener("click",add);
    const search=$("#chat-search-input",v);search.oninput=()=>{S.chatSearch=search.value;const at=search.selectionStart;renderShared(v);const next=$("#chat-search-input",v);next.focus();next.setSelectionRange(at,at)};$("#chat-search-focus",v).onclick=()=>search.focus();
    $$('[data-friend]',v).forEach(b=>b.onclick=()=>{S.activeConnection=b.dataset.friend;S.friendTab="chat";render();});return;
  }
  const label=esc(f.profile?.display_name||"Friend");
  if(S.friendTab==="chat"){
    const chatItems=[...S.messages.filter(m=>m.connection_id===f.connection_id),...S.pendingMessages.filter(m=>m.connection_id===f.connection_id).map(m=>({...m,sender_id:uid(),created_at:m.queued_at,queued:true}))].sort((a,b)=>new Date(a.created_at)-new Date(b.created_at));
    v.innerHTML=`<header class="friend-chat-head"><button class="chat-back" id="friends-back" aria-label="Back to chats">‹</button><div class="chat-head-person">${friendAvatar(f)}<span><b>${label}</b><small>Private one-to-one chat</small></span></div><button class="chat-space-button" id="open-shared"><span aria-hidden="true">♡</span> Our space</button><button class="btn ghost sm" id="download-chat">Download chat</button></header><main class="chat-page"><div class="chat-thread" id="chat-thread" aria-live="polite" aria-label="Conversation with ${label}">${chatRowsMarkup(chatItems)||`<div class="chat-empty-state"><div class="chat-empty-doodle" aria-hidden="true">♡　✧　⌁</div><h3>Say hello to ${label}</h3><p>Only you two can see this chat.</p></div>`}</div><form id="chat-form" class="chat-compose"><button type="button" class="chat-attach-button" id="chat-memory" aria-label="Send a memory">＋</button><textarea id="chat-text" maxlength="2000" rows="1" placeholder="Message ${label}" aria-label="Message ${label}"></textarea><button class="chat-send-button" id="chat-send" type="submit" aria-label="Send message">${icon("send")}</button></form><p class="muted chat-privacy">Private to you and ${label}. Not end-to-end encrypted.</p></main>`;
    const thread=$("#chat-thread",v);thread.scrollTop=thread.scrollHeight;
    $("#friends-back",v).onclick=()=>{S.activeConnection=null;store.set("memory.chatRoute",null);render()};$("#open-shared",v).onclick=()=>{store.set("memory.chatRoute",null);S.friendTab="shared";render()};
    $("#download-chat",v).onclick=()=>downloadChat(f.connection_id,friendName(f.connection_id)).catch(e=>toast(nice(e)));
    const form=$("#chat-form",v),input=$("#chat-text",v),send=$("#chat-send",v);let quotedId=null;const keepChatOpen=()=>{S.tab="shared";S.activeConnection=f.connection_id;S.friendTab="chat";store.set("memory.chatRoute",JSON.stringify({user:uid(),connection:f.connection_id}))};const wireQuotes=root=>$$("[data-quote-message]",root).forEach(b=>b.onclick=()=>{quotedId=b.dataset.quoteMessage;const m=S.messages.find(x=>x.id===quotedId);input.placeholder=`Replying to: ${(m?.body||"").slice(0,90)}`;input.focus()});wireQuotes(thread);wireReactions(thread,f.connection_id);$("[data-chat-memory]",thread).forEach(b=>b.onclick=()=>openMemory(b.dataset.chatMemory));form.onsubmit=async e=>{e.preventDefault();e.stopPropagation();const body=input.value.trim();if(!body)return;send.disabled=true;keepChatOpen();try{if(!navigator.onLine)throw new ApiError(0,"offline");const created=await rest("POST","messages","",{connection_id:f.connection_id,sender_id:uid(),body,quoted_message_id:quotedId},"return=representation");if(Array.isArray(created)&&created.length)S.messages=[...S.messages,...created];input.value="";quotedId=null;input.placeholder=`Message ${label}`;keepChatOpen();render()}catch(err){if(!navigator.onLine||err.status===0){try{await queueChatMessage(f.connection_id,body);S.pendingMessages=await DB.all("messages");input.value="";keepChatOpen();toast("Message queued. It will send when you are back online.");await flushChatQueue();keepChatOpen();render()}catch{keepChatOpen();toast("Could not save this message on this device.");send.disabled=false}}else{keepChatOpen();toast(nice(err));send.disabled=false}}};
    $$('[data-delete-message]',v).forEach(b=>b.onclick=async()=>{const id=b.dataset.deleteMessage;if(!await confirmBox("Delete this message for both of you?","Delete message",true))return;try{await rest("DELETE","messages",`?id=eq.${id}&sender_id=eq.${uid()}`);await load(true);S.activeConnection=f.connection_id;S.friendTab="chat";render()}catch(err){toast(nice(err))}});
    $("#chat-memory",v).onclick=()=>{S.tab="add";S.activeConnection=f.connection_id;S.chatAttachConnection=f.connection_id;S.shareTargets=[f.connection_id];render()};
    const refresh=async()=>{try{const rows=await rest("GET","messages",`?select=id,connection_id,sender_id,body,created_at,read_at,quoted_message_id,quoted_message:messages!quoted_message_id(id,body,sender_id)&connection_id=eq.${f.connection_id}&order=created_at.asc&limit=250`);const ids=rows.map(m=>m.id),reactions=[];for(let i=0;i<ids.length;i+=50)reactions.push(...await rest("GET","message_reactions",`?select=message_id,user_id,emoji&message_id=in.(${ids.slice(i,i+50).join(",")})`));const oldReactions=S.reactions.filter(r=>!ids.includes(r.message_id));const changed=JSON.stringify(rows)!==JSON.stringify(S.messages.filter(m=>m.connection_id===f.connection_id))||JSON.stringify(reactions)!==JSON.stringify(S.reactions.filter(r=>ids.includes(r.message_id)));if(changed){const old=S.messages.filter(m=>m.connection_id!==f.connection_id);S.messages=[...old,...rows];S.reactions=[...oldReactions,...reactions];const pos=thread.scrollTop,nearBottom=thread.scrollHeight-thread.clientHeight-pos<100;thread.innerHTML=chatRowsMarkup(rows)||`<div class="empty chat-empty"><h3>Say hello to ${label}</h3><p>Only the two of you can see this chat.</p></div>`;wireQuotes(thread);wireReactions(thread,f.connection_id);$("[data-chat-memory]",thread).forEach(b=>b.onclick=()=>openMemory(b.dataset.chatMemory));if(nearBottom)thread.scrollTop=thread.scrollHeight;const incoming=rows.some(m=>m.sender_id!==uid()&&!m.read_at);if(incoming)rpc("mark_messages_read",{p_connection:f.connection_id}).then(()=>load(true)).catch(()=>{});}}catch{}};
    refresh();S.messageTimer=setInterval(refresh,5000);return;
  }
  const shared=mems().filter(m=>!m.chat_only&&(m.shares||[]).some(s=>s.connection_id===f.connection_id));
  const visible=shared.filter(m=>S.friendFilter==="all"||(S.friendFilter==="from"&&!isMine(m))||(S.friendFilter==="mine"&&isMine(m)));
  v.innerHTML=`<div class="friend-chat-head"><button class="btn alt sm" id="friends-back">‹ Friends</button><div>${friendAvatar(f)}<h2>You &amp; ${label}</h2></div><button class="btn alt sm" id="open-chat">Chat</button></div><div class="chips"><button class="chip ${S.friendFilter==="all"?"on":""}" data-ff="all">All</button><button class="chip ${S.friendFilter==="from"?"on":""}" data-ff="from">From ${label}</button><button class="chip ${S.friendFilter==="mine"?"on":""}" data-ff="mine">From me</button></div><button class="btn sm" id="share-something">Share something with ${label}</button>${visible.length?`<button class="btn alt sm" id="play-slideshow">▶ Play slideshow</button><div class="grid">${visible.map(m=>card(m,`<span class="who-added">${isMine(m)?"You":"From "+label}</span>`)).join("")}</div>`:`<div class="empty"><h3>Nothing shared yet</h3><p>Share a memory just with ${label}, or say hello in chat.</p></div>`}`;
  $("#friends-back",v).onclick=()=>{S.activeConnection=null;render()};$("#open-chat",v).onclick=()=>{S.friendTab="chat";render()};$("#share-something",v).onclick=()=>{S.tab="add";S.shareTargets=[f.connection_id];render()};$("#play-slideshow",v)?.addEventListener("click",()=>openSlideshow(visible,friendName(f.connection_id)));$$('[data-ff]',v).forEach(b=>b.onclick=()=>{S.friendFilter=b.dataset.ff;render()});wireCards(v);
}

/* ============ add ============ */
function queueHtml(){
  if (!S.jobs.length && !S.pendingNotes.length) return `<p class="muted">Nothing is waiting. Everything is saved.</p>`;
  return `<div class="list">${S.jobs.map(j => {
    const p = Math.round((Q.prog[j.id] || 0) * 100), st = j.status === "uploading" ? `Uploading ${p}%` : j.status === "failed" ? "Failed" : "Waiting";
    return `<div class="item" style="cursor:default"><span class="grow"><b>${esc(j.name)}</b><span class="muted">${fmtBytes(j.size)} · ${st}${j.error ? " · " + esc(j.error) : ""}</span>${j.status === "uploading" ? `<div class="bar"><div style="width:${p}%"></div></div>` : ""}</span>
      ${j.status === "failed" ? `<button class="btn alt sm" data-qa="retry:${j.id}">Retry</button>` : ""}${j.status !== "uploading" ? `<button class="btn danger sm" data-qa="drop:${j.id}" aria-label="Remove ${esc(j.name)}">Remove</button>` : ""}</div>`;
  }).join("")}${S.pendingNotes.map(n => `<div class="item" style="cursor:default">${icon("book","notice-icon")}<span class="grow"><b>${esc(n.title || "Untitled note")}</b><span class="muted">${n.error ? "Not synced yet. Try again when online." : "Saved on this phone, waiting to sync"}</span></span></div>`).join("")}</div>`;
}
function updateQueueUI(){
  $$(".qbox").forEach(b => b.innerHTML = queueHtml());
  const waiting = S.jobs.length + S.pendingNotes.length, bn = $$("[data-open=queue] b");
  bn.forEach(b => b.textContent = `${waiting} waiting to upload`);
}
Q.onChange = updateQueueUI;
const flushNow = async () => { while (Q.running) await sleep(150); await flush(); };

function sharePickerMarkup(selected=[]){
  const picked=new Set(selected||[]);
  return `<details class="share-picker"><summary>Who can see this? <span class="muted" data-share-summary>${picked.size?`Shared with ${picked.size}`:"Only you"}</span></summary>${S.friends.length?`<div class="share-picker-tools"><button type="button" class="btn alt sm" data-select-all> Select all</button><button type="button" class="btn ghost sm" data-select-none>Clear</button></div><div class="share-picker-list">${S.friends.map(f=>`<label class="check share-target-row">${friendAvatar(f)}<input type="checkbox" data-share-target="${f.connection_id}" ${picked.has(f.connection_id)?"checked":""}><span>${esc(f.profile?.display_name||"Friend")}</span></label>`).join("")}</div>`:`<p class="muted">Add your first friend to share a memory.</p>`}<p class="privacy-hint">Nothing is shared unless you select a person.</p></details>`;
}
function wireSharePicker(root, initial=[]){
  const update=()=>{S.shareTargets=$$('[data-share-target]:checked',root).map(e=>e.dataset.shareTarget);const el=$('[data-share-summary]',root);if(el)el.textContent=S.shareTargets.length?`Shared with ${S.shareTargets.length}`:"Only you";};
  $$('[data-share-target]',root).forEach(e=>e.onchange=update);
  root.querySelector('[data-select-all]')?.addEventListener('click',()=>{$$('[data-share-target]',root).forEach(e=>e.checked=true);update()});
  root.querySelector('[data-select-none]')?.addEventListener('click',()=>{$$('[data-share-target]',root).forEach(e=>e.checked=false);update()});
  S.shareTargets=[...(initial||[])];update();
}
function renderAdd(v){
  const dailyQuestions=["What made you smile today?","Who made today easier for you?","What is one tiny moment you want to remember?","What are you looking forward to?","What did you learn about yourself today?"],dailyQuestion=dailyQuestions[Math.floor(Date.now()/864e5)%dailyQuestions.length];
  v.innerHTML = `<section class="add-hero" aria-hidden="true"><svg viewBox="0 0 390 230" preserveAspectRatio="xMidYMid slice"><defs><linearGradient id="memorySky" x2="0" y2="1"><stop stop-color="#88B9E5"/><stop offset="1" stop-color="#F3A9A0"/></linearGradient></defs><rect width="390" height="230" fill="url(#memorySky)"/><circle cx="92" cy="102" r="44" fill="#FFF0B7"/><path d="M0 178h390v52H0z" fill="#533963"/><path d="M0 169h62v-28h44v28h42v-57h54v57h48v-41h42v41h98v61H0z" fill="#533963"/><path d="M84 168v-27m0-54 22 22-22 22-22-22z" fill="#B02E66"/><path d="M85 108q-8 22-1 34" fill="none" stroke="#2B1B2E" stroke-width="2"/><path d="M238 165V48m0-30 35 35-35 35-35-35z" fill="#E4567E"/><path d="M238 88q-18 42 0 78" fill="none" stroke="#7443BD" stroke-width="2"/><path d="M322 170v-92m0-32 28 28-28 28-28-28z" fill="#3986B8"/><path d="M322 102q18 33 0 68" fill="none" stroke="#17619A" stroke-width="2"/><g fill="#FFE9B8"><path d="M38 163h11v14H38zM174 142h12v15h-12zM274 153h12v13h-12zM355 160h12v12h-12z"/></g></svg></section><main class="add-sheet"><div class="add-title-row"><div><span class="eyebrow">Keep it close</span><h1>${S.chatAttachConnection?"Send a memory":"New memory"}</h1></div><button type="button" class="iconbtn" data-add-cancel aria-label="Close">×</button></div>${S.chatAttachConnection?`<p class="muted">This photo will be shared with ${esc(friendName(S.chatAttachConnection))} and kept out of your Home memories.</p>`:""}
  <div class="add-kind-tabs" role="tablist" aria-label="Memory type"><button type="button" class="on" data-add-kind="photo" role="tab" aria-selected="true">${icon("photo")} Photo</button><button type="button" data-add-kind="video" role="tab" aria-selected="false">${icon("play")} Video</button>${S.chatAttachConnection?"":`<button type="button" data-add-kind="note" role="tab" aria-selected="false">${icon("book")} Note</button>`}</div>
  <div class="card add-card"><label class="drop-zone" for="files"><input id="files" class="drop-input" type="file" accept="image/*" ${S.chatAttachConnection?"":"multiple"}><span class="drop-icon">${icon("upload")}</span><b>Choose ${S.chatAttachConnection?"a photo":"photos"}</b><span class="muted">Select moments from your device</span></label>
  <div class="preview-strip" id="previews" aria-live="polite"></div>
  <label for="cap">Caption</label><textarea id="cap" rows="2" maxlength="2000" placeholder="Add a little note about this moment"></textarea>
  <label for="loc">Location (optional)</label><div class="field-icon">${icon("pin")}<input id="loc" autocomplete="off" placeholder="Where was this?" /></div>
  <label for="date">Date <span class="muted">(optional)</span></label><input id="date" type="date">
  ${sharePickerMarkup(S.shareTargets)}
  <label class="check"><input type="checkbox" id="small" ${S.chatAttachConnection?"checked":""}> ${S.chatAttachConnection?"Send small · resize photo for chat":"Save space: make very large photos smaller"}</label>
  <p class="muted" style="margin:0 0 8px">Off by default: photos are kept exactly as they are. Videos are never changed. Each file can be up to 50 MB.</p>
  <button class="btn" id="up">Save memories</button><div class="qbox" style="margin-top:12px" aria-live="polite"></div></div>
  ${store.get("memory.dailyQuestion")!=="off"?`<button class="card note-invite daily-question" id="daily-question"><span class="note-invite-icon">✦</span><span><b>Today's question</b><small>${esc(dailyQuestion)}</small></span><span class="chevron">›</span></button>`:""}
  <button class="card note-invite" id="nn"><span class="note-invite-icon">${icon("book")}</span><span><b>Write a note</b><small>A diary page, saved as you write.</small></span><span class="chevron">›</span></button></main>`;
  $("#nn").onclick = () => openNote(null);
  $("#daily-question")?.addEventListener("click",()=>openNote({kind:"note",local:true,notes:{title:dailyQuestion,body:""}}));
  wireSharePicker(v,S.shareTargets);
  const fileInput = $("#files"), previewBox = $("#previews"), saveButton = $("#up"), dropZone=$(".drop-zone",v);let previewUrls=[];
  $$('[data-add-kind]',v).forEach(tab=>tab.onclick=()=>{const type=tab.dataset.addKind;if(type==="note"){openNote(null);return}$$('[data-add-kind]',v).forEach(x=>{x.classList.toggle("on",x===tab);x.setAttribute("aria-selected",String(x===tab))});fileInput.accept=type==="video"?"video/*":"image/*";dropZone.querySelector("b").textContent=`Choose ${S.chatAttachConnection?"a photo":type==="video"?"videos":"photos"}`});
  $('[data-add-cancel]',v).onclick=()=>{S.chatAttachConnection=null;S.shareTargets=[];S.tab="home";render()};
  const drawPreviews = () => {
    previewUrls.forEach(URL.revokeObjectURL);previewUrls=[];
    previewBox.innerHTML = [...fileInput.files].map((f,i) => {const u=f.type.startsWith("image/")?URL.createObjectURL(f):null;if(u)previewUrls.push(u);return `<div class="preview-tile"><span class="preview-thumb">${u ? `<img src="${u}" alt="Selected photo ${i+1}">` : icon("play")}</span><button class="preview-remove" type="button" data-remove-file="${i}" aria-label="Remove ${esc(f.name)}">×</button><span class="preview-name">${esc(f.name)}</span></div>`}).join("");
    previewBox.classList.toggle("visible",fileInput.files.length>0);
    saveButton.textContent = fileInput.files.length ? `Save ${fileInput.files.length} ${fileInput.files.length===1?"memory":"memories"}` : "Save memories";
    $$("[data-remove-file]",previewBox).forEach(b=>b.onclick=()=>{const dt=new DataTransfer();[...fileInput.files].forEach((f,i)=>{if(i!==Number(b.dataset.removeFile))dt.items.add(f)});fileInput.files=dt.files;drawPreviews()});
  };
  fileInput.onchange = drawPreviews;
  ["dragenter","dragover"].forEach(type=>dropZone.addEventListener(type,e=>{e.preventDefault();dropZone.classList.add("dragging")}));
  ["dragleave","drop"].forEach(type=>dropZone.addEventListener(type,e=>{e.preventDefault();dropZone.classList.remove("dragging")}));
  dropZone.addEventListener("drop",e=>{const dt=new DataTransfer();[...e.dataTransfer.files].filter(f=>f.type.startsWith("image/")||f.type.startsWith("video/")).forEach(f=>dt.items.add(f));fileInput.files=dt.files;drawPreviews()});
  $("#up").onclick = async () => {
    const files = [...$("#files").files]; if (!files.length) return toast("Choose photos or videos first");const hadMemories=mems().some(isMine),attachmentIds=[];
    const btn = $("#up"); btn.disabled = true; let ok = 0; const bad = [];
    const date = $("#date").value, small = $("#small").checked, targets=[...(S.shareTargets||[])];
    for (const orig of files) {
      try {
        const f = small ? await shrink(orig) : orig;
        const job=await enqueue(f, {caption:$("#cap").value.trim(), location:S.chatAttachConnection?null:$("#loc").value.trim() || null, shareConnections:targets,chatConnectionId:S.chatAttachConnection||null,chatOnly:!!S.chatAttachConnection,
          takenAt:date ? new Date(date + "T12:00:00").toISOString() : new Date(orig.lastModified || Date.now()).toISOString()});
        if(S.chatAttachConnection)attachmentIds.push(job.id);ok++;
      } catch (e) { bad.push(`${orig.name}: ${nice(e)}`); }
    }
    $("#files").value = ""; drawPreviews(); btn.disabled = false;S.shareTargets=[];
    if (bad.length) { const box = document.createElement("div"); box.className = "err"; box.textContent = `${bad.length} not added:\n` + bad.join("\n"); $("#up").after(box); }
    if (ok) { toast(`${ok} added. Uploading…`); await flushNow(); await load(true); S.chatAttachConnection=null; if (!bad.length && !S.jobs.length) { if(!hadMemories)firstMemoryMoment();else toast("All saved"); S.tab = "home"; render(); } }
  };
}

/* ============ one memory ============ */
async function shareMemory(id,connectionId=S.connId){ if (!connectionId) throw new Error("Choose a friend first"); await rest("POST", "shares", "?on_conflict=memory_id,connection_id", {memory_id:id, connection_id:connectionId}, "return=minimal,resolution=ignore-duplicates"); }
async function editMemorySharing(m){
  const before=(m.shares||[]).map(s=>s.connection_id), mo=modal(`<div class="card"><p><button class="btn alt sm" id="x">Cancel</button></p><h2>Who can see this?</h2>${sharePickerMarkup(before)}<button class="btn" id="save-sharing">Save sharing</button></div>`);
  wireSharePicker(mo,before);$("#x",mo).onclick=()=>mo.close();
  $("#save-sharing",mo).onclick=async()=>{const after=[...(S.shareTargets||[])],removed=before.filter(c=>!after.includes(c)),added=after.filter(c=>!before.includes(c));if(removed.length&&!await confirmBox(`${removed.map(friendName).join(", ")} will no longer see this memory or the replies about it. Any copies already saved stay with them.`,"Stop sharing",true))return;try{for(const cid of removed)undoable(`Unsharing with ${friendName(cid)}`,()=>rest("DELETE","shares",`?memory_id=eq.${m.id}&connection_id=eq.${cid}`).then(()=>load(true)),()=>toast("Sharing kept"));for(const cid of added)await shareMemory(m.id,cid);mo.close();S.shareTargets=[];await load(true);toast("Sharing updated. You can Undo for 6 seconds.")}catch(e){toast(nice(e))}};
}
const pickable = () => S.albums;

async function openMemory(id, ctx = {}){
  const m = memById(id); if (!m) return;
  const mine = isMine(m), n = noteOf(m), fav = isFav(m), shared = (m.shares || []).length > 0, local = !!m.local;
  const pinned=pinnedIds().includes(m.id);
  const replyFriends=mine?(m.shares||[]).map(s=>friendFor(s.connection_id)).filter(Boolean):[];
  let replyTarget=mine?(replyFriends.find(f=>f.user_id===S.replyFriendId)?.user_id||replyFriends.find(f=>f.connection_id===S.activeConnection)?.user_id||replyFriends[0]?.user_id||null):uid();S.replyFriendId=null;
  const replyThread=()=>mine&&replyFriends.length>1?`<div class="reply-tabs">${replyFriends.map(f=>`<button class="chip ${replyTarget===f.user_id?"on":""}" data-reply-friend="${f.user_id}">${esc(f.profile?.display_name||"Friend")}</button>`).join("")}</div>`:"";
  const replySection=shared?`<section class="reply-section"><h3>${mine?"Replies":"Replies with "+esc(S.partner||"your friend")}</h3>${replyThread()}<div class="reply-list" id="reply-list"><p class="muted">Loading replies…</p></div><div class="quick-replies">${[["❤️","Heart"],["😂","Laugh"],["🫂","Hug"],["Miss you","Miss you"],["Send more","Send more"]].map(([body,label])=>`<button class="chip" type="button" data-quick-reply="${esc(body)}">${esc(label)}</button>`).join("")}</div><form class="reply-compose" id="reply-form"><textarea id="reply-body" maxlength="1000" rows="2" placeholder="Reply to ${mine?esc(replyTarget?friendName(replyFriends.find(f=>f.user_id===replyTarget)?.connection_id):"your friend"):esc(S.partner||"your friend")}" aria-label="Write a reply"></textarea><div class="row"><small id="reply-count">0 / 1000</small><button class="btn sm" id="reply-send" disabled>Send reply</button></div></form></section>`:"";
  const privacy = shared ? `<span class="pill shared-pill">Shared with ${mine?(m.shares||[]).map(s=>esc(friendName(s.connection_id))).join(", "):esc(S.partner||"Friend")}</span>` : `<span class="pill privacy-pill">${icon("lock")} Only you</span>`;
  const mo = modal(`<div class="viewer-sheet"><div class="viewer-head"><button class="iconbtn" id="x" aria-label="Back">‹</button><span class="viewer-kicker">${m.kind === "note" ? "A page from your diary" : "A moment to keep"}</span><button class="iconbtn" id="more" aria-label="More options">···</button></div>
    ${m.kind === "note" ? `<div class="card note-view"><h2>${esc(n?.title || "Untitled")}</h2><p class="muted">${fmtDate(m.taken_at)}</p><div class="diary-copy">${esc(n?.body)}</div></div>` : `<div id="media" class="media-stage shim"></div>`}
    <section class="viewer-details"><h3 class="viewer-caption">${esc(m.kind !== "note" ? (m.caption || "A lovely moment") : "")}</h3>
    ${(m.memory_captions || []).map(c => `<div class="quote-bubble"><span class="quote-avatar">${icon("user")}</span><p>“${esc(c.body)}”</p><small>${c.user_id === uid() ? "You" : esc(S.partner)}</small></div>`).join("")}
    <p class="viewer-meta">${m.location ? `<span>${icon("pin")}${esc(m.location)}</span>` : ""}<span>${icon("calendar")}${fmtDate(m.taken_at)}</span></p>
    <div class="privacy-line">${privacy}${local ? `<span class="muted">Saved on this phone. It will sync when online.</span>` : ""}${m.size_bytes ? `<span class="muted">${fmtBytes(m.size_bytes)}</span>` : ""}</div>
    ${local ? `<div class="action-row"><button class="action-button" id="ed">${icon("book")}<span>Edit note</span></button><button class="action-button action-danger" id="del">${icon("cloud")}<span>Delete</span></button></div>` : `<div class="action-row">
      <button class="action-button ${fav?"selected":""}" id="fav" aria-pressed="${fav}">${icon("heart")}<span>${fav ? "Favourited" : "Favourite"}</span></button>
      <button class="action-button ${pinned?"selected":""}" id="pin" aria-pressed="${pinned}"><span aria-hidden="true">⌖</span><span>${pinned?"Unpin":"Pin to Home"}</span></button>
      <button class="action-button" id="cap">${icon("book")}<span>${mine ? "Caption" : "My caption"}</span></button>
      ${mine && S.friends.length ? `<button class="action-button" id="sh">${icon("shared")}<span>Who can see this?</span></button>` : ""}
      ${!mine ? `<button class="action-button" id="save">${icon("backup")}<span>Save a copy</span></button>` : ""}
      <button class="action-button" id="alb">${icon("book")}<span>Album</span></button>
      ${ctx.albumId ? `<button class="action-button" id="rm">${icon("cloud")}<span>Remove</span></button>` : ""}
      ${m.storage_path ? `<button class="action-button" id="dl">${icon("backup")}<span>${isPhone ? "Save" : "Download"}</span></button>` : ""}
      ${mine && m.kind === "note" ? `<button class="action-button" id="ed">${icon("book")}<span>Edit</span></button>` : ""}
      ${mine ? `<button class="action-button action-danger" id="del">${icon("cloud")}<span>Delete</span></button>` : ""}</div>`}${replySection}</section></div>`);
  const close = () => mo.close(), act = async (fn, msg) => { try { await fn(); if (msg) toast(msg); close(); await load(true); } catch (e) { toast(nice(e)); } };
  $("#x", mo).onclick = close;
  $("#more", mo).onclick = () => $(".action-row",mo)?.classList.toggle("actions-open");
  if(shared){
    const list=$("#reply-list",mo),input=$("#reply-body",mo),send=$("#reply-send",mo),count=$("#reply-count",mo);
    const drawReplies=async()=>{if(!replyTarget||!list)return;try{const rows=await rest("GET","replies",`?memory_id=eq.${id}&thread_user_id=eq.${replyTarget}&order=created_at.asc&limit=300`);list.innerHTML=rows.length?rows.map(r=>`<article class="reply-bubble ${r.author_id===uid()?"mine":"theirs"}"><p>${esc(r.body)}</p><small>${fmtDateTime(r.created_at)}</small>${r.author_id===uid()?`<button class="reply-delete" data-delete-reply="${r.id}" aria-label="Delete your reply">×</button>`:""}</article>`).join(""):`<p class="muted">No replies yet. Say something kind.</p>`;list.scrollTop=list.scrollHeight;$$("[data-delete-reply]",list).forEach(b=>b.onclick=async()=>{if(!await confirmBox("Delete this reply?","Delete reply",true))return;const row=b.closest(".reply-bubble");row?.remove();undoable("Reply removed",async()=>{await rest("DELETE","replies",`?id=eq.${b.dataset.deleteReply}&author_id=eq.${uid()}`);drawReplies()},drawReplies)})}catch(e){list.innerHTML=`<p class="muted">Could not load replies. Try again.</p>`}};
    drawReplies();
    $$('[data-reply-friend]',mo).forEach(b=>b.onclick=()=>{replyTarget=b.dataset.replyFriend;$$('[data-reply-friend]',mo).forEach(x=>x.classList.toggle("on",x===b));input.placeholder=`Replying to ${friendName(replyFriends.find(f=>f.user_id===replyTarget)?.connection_id)}`;drawReplies()});
    const sendReply=async body=>{if(!body.trim()||!replyTarget)return;try{if(!navigator.onLine)throw new ApiError(0,"offline");await rest("POST","replies","",{memory_id:id,thread_user_id:replyTarget,author_id:uid(),body:body.trim()},"return=representation");if(input)input.value="";if(count)count.textContent="0 / 1000";if(send)send.disabled=true;await drawReplies();await load(true)}catch(e){if(!navigator.onLine||e.status===0){const item={id:uuid(),kind:"reply",memory_id:id,thread_user_id:replyTarget,body:body.trim(),queued_at:new Date().toISOString()};await DB.put("messages",item);if(input)input.value="";toast("Reply queued. It will send when you are back online.");drawReplies()}else toast(nice(e))}};
    if(input){input.oninput=()=>{if(count)count.textContent=`${input.value.length} / 1000`;if(send)send.disabled=!input.value.trim()};$("#reply-form",mo).onsubmit=e=>{e.preventDefault();sendReply(input.value)};$$('[data-quick-reply]',mo).forEach(b=>b.onclick=()=>sendReply(b.dataset.quickReply));}
  }
  let lastTap = 0;
  if (m.kind !== "note") {
    const box = $("#media", mo), show = html => { box.classList.remove("shim"); box.innerHTML = html; };
    (m.kind === "video" ? signedUrl(m.storage_path).then(u => show(`<video class="big" controls playsinline preload="metadata" src="${u}" aria-label="${esc(m.caption || 'Video memory')}"></video>`)) : fileUrl(m.storage_path).then(u => show(`<img class="big" src="${u}" alt="${esc(m.caption || 'Photo from ' + fmtDate(m.taken_at))}">`)))
      .catch(() => { box.classList.remove("shim"); box.innerHTML = `<div class="media-error">${icon("cloud")}<span>Could not load this moment. Check your connection and try again.</span></div>`; });
    if (m.kind === "photo") box.onclick = e => { const now=Date.now(); if(now-lastTap<320){ const heart=document.createElement("div");heart.className="double-heart";heart.innerHTML=icon("heart");box.append(heart);setTimeout(()=>heart.remove(),550);if(!fav)$("#fav",mo).click();}lastTap=now; };
  }
  const on = (sel, fn) => { const b = $(sel, mo); if (b) b.onclick = fn; };
  on("#fav", () => act(() => fav ? rest("DELETE", "favourites", `?user_id=eq.${uid()}&memory_id=eq.${id}`) : rest("POST", "favourites", "?on_conflict=user_id,memory_id", {user_id:uid(), memory_id:id}, "return=minimal,resolution=ignore-duplicates")));
  on("#pin",()=>{let ids=pinnedIds();if(ids.includes(id))ids=ids.filter(x=>x!==id);else if(ids.length>=6){toast("You can pin up to 6 memories. Unpin one first.");return}else ids.unshift(id);setPinnedIds(ids);close();render()});
  on("#cap", async () => {
    const current = mine ? m.caption : ((m.memory_captions || []).find(c => c.user_id === uid())?.body || "");
    const t = await ask({title:mine ? "Edit caption" : "Your caption", input:"Caption", value:current, multiline:true, ok:"Save"}); if (t == null) return;
    act(() => mine ? rest("PATCH", "memories", `?id=eq.${id}`, {caption:t.trim()}) : !t.trim() ? rest("DELETE", "memory_captions", `?memory_id=eq.${id}&user_id=eq.${uid()}`) : rest("POST", "memory_captions", "?on_conflict=memory_id,user_id", {memory_id:id, user_id:uid(), body:t.trim()}, "return=minimal,resolution=merge-duplicates"));
  });
  on("#sh", () => editMemorySharing(m));
  on("#save", () => act(() => saveCopy(m), "Saved to your memories"));
  on("#alb", async () => { const a = await pickAlbum(); if (a) { try { await rest("POST", "album_members", "?on_conflict=album_id,memory_id", {album_id:a.id, memory_id:id}, "return=minimal,resolution=ignore-duplicates"); toast(`Added to ${a.name}`); load(true); } catch (e) { toast(/policy|violates/i.test(e.message) ? "Only memories you have shared can go in a shared album." : nice(e)); } } });
  on("#rm", () => act(() => rest("DELETE", "album_members", `?album_id=eq.${ctx.albumId}&memory_id=eq.${id}`), "Removed from album"));
  on("#dl", async () => {
    try {
      const u = await fileUrl(m.storage_path), name = `memory-${id.slice(0, 8)}.${ext(m.storage_path)}`;
      const file = new File([await (await fetch(u)).blob()], name, {type:MIME[ext(name)]});
      if (isPhone && navigator.canShare && navigator.canShare({files:[file]})) { try { await navigator.share({files:[file]}); return; } catch (e) { if (e.name === "AbortError") return; } }
      const a = document.createElement("a"); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove();
    } catch (e) { toast(nice(e)); }
  });
  on("#ed", () => { close(); openNote(m); });
  on("#del", async () => {
    if (!await confirmBox("Delete this memory? It is removed from MEMORY for good. The original in your gallery is not touched.", "Delete", true)) return;
    act(async () => { if (local) { await DB.del("notes", id); await refreshLocal(); return; } await rest("DELETE", "memories", `?id=eq.${id}`); await DB.del("notes", id); if (m.storage_path) { await removeFiles([m.storage_path]); DB.del("files", m.storage_path).catch(() => {}); } }, "Deleted");
  });
}
async function saveCopy(m){
  if (isMine(m)) return;
  const have = await rest("GET", "saved_memories", `?user_id=eq.${uid()}&source_memory_id=eq.${m.id}`); if (have.length) return;
  const id = uuid(), n = noteOf(m), path = m.storage_path ? `${uid()}/${id}.${ext(m.storage_path)}` : null;
  if (path) await call("POST", "/storage/v1/object/copy", {body:{bucketId:BUCKET, sourceKey:m.storage_path, destinationKey:path}});
  try { await rest("POST", "memories", "", {id, owner_id:uid(), kind:m.kind, caption:m.caption, storage_path:path, mime_type:m.mime_type, size_bytes:m.size_bytes, sha256:m.sha256, location:m.location, taken_at:m.taken_at}, "return=minimal"); }
  catch (e) { if (path) await removeFiles([path]).catch(() => {}); if (e.code === "23505") throw new Error("You already have this one"); throw e; }
  if (m.kind === "note") await rest("POST", "notes", "", {memory_id:id, title:n?.title || "", body:n?.body || "",mood:n?.mood||null}, "return=minimal");
  await rest("POST", "saved_memories", "", {memory_id:id, user_id:uid(), source_memory_id:m.id}, "return=minimal");
}

/* ============ diary ============ */
async function openNote(existing){
  const id = existing?.id || uuid(), n0 = existing ? noteOf(existing) : null; let rec = await DB.get("notes", id);
  if (!rec || !rec.dirty) rec = {id, title:n0?.title || "", body:n0?.body || "",mood:n0?.mood||null, takenAt:existing?.taken_at || new Date().toISOString(), created:!!existing && !existing.local, baseUpdated:existing?.updated_at || null, baseTitle:n0?.title || "", baseBody:n0?.body || "", share:false,shareConnections:(existing?.shares||[]).map(s=>s.connection_id), shared:(existing?.shares || []).length > 0, v:0, dirty:false};
  let timer, syncing = Promise.resolve();
  const mo = modal(`<section class="diary-sheet"><div class="diary-top"><button class="btn alt sm done-pill" id="x">Done</button><span class="diary-save" id="st" role="status">${rec.dirty ? "Not synced yet" : "Saved"}</span></div><div class="diary-paper">
    <p class="muted diary-date">${fmtDate(rec.takenAt)}</p><input class="title" id="t" placeholder="A title for today" aria-label="Title" maxlength="200" value="${esc(rec.title)}"><label class="mood-control" for="mood">How are you feeling?</label><select id="mood"><option value="">Choose a mood</option>${["happy","calm","grateful","excited","tired","sad","thoughtful"].map(x=>`<option value="${x}" ${rec.mood===x?"selected":""}>${x[0].toUpperCase()+x.slice(1)}</option>`).join("")}</select>
    <textarea class="diary" id="b" placeholder="Dear diary…" aria-label="Your note">${esc(rec.body)}</textarea>
    <div class="diary-bottom">${sharePickerMarkup(rec.shareConnections||[])}<span class="char-count" id="cc">${rec.body.length} characters</span></div></div></section>`, {onClose:() => { clearTimeout(timer); }});
  wireSharePicker(mo,rec.shareConnections||[]);
  const st = t => { const e = $("#st", mo); if (e) e.textContent = t.replace("Saved ✓","Saved"); };
  const local = async () => {
    if (NoteMoves[rec.id]) { const r2 = await DB.get("notes", NoteMoves[rec.id]); if (r2) { rec = r2; $("#t", mo).value = r2.title; } }
    const title = $("#t", mo).value, body = $("#b", mo).value; if (!title.trim() && !body.trim() && !rec.created) return false;
    rec.title = title; rec.body = body;rec.mood=$("#mood",mo).value||null; rec.shareConnections=[...(S.shareTargets||[])];rec.share=rec.shareConnections.length>0; await saveNoteLocal(rec); return true;
  };
  const sync = () => { syncing = syncing.then(async () => {
    const f = await DB.get("notes", rec.id); if (!f || !f.dirty) { st("Saved ✓"); return; }
    if (!navigator.onLine) { st("Saved on this phone. It will sync when you are online."); return; }
    st("Syncing…"); await flushNow(); const g = await DB.get("notes", NoteMoves[rec.id] || rec.id);
    st(!g || !g.dirty ? "Saved ✓" : g.error ? "Saved on this phone. Not synced: " + g.error : "Saved on this phone. It will sync when you are online.");
  }); return syncing; };
  const queue = () => { clearTimeout(timer); const cc=$("#cc",mo);if(cc)cc.textContent=`${$("#b",mo).value.length} characters`;st("Saving…"); timer = setTimeout(async () => { if (await local()) { st("Saved on this phone"); sync(); } else st("Saved"); }, 700); };
  ["#t", "#b","#mood"].forEach(s => { const el = $(s, mo); if (el) el.oninput = el.onchange = queue; });
  $("#x", mo).onclick = async () => { clearTimeout(timer); await local(); await sync(); mo.close(); load(true); };
  if (!isPhone) $("#b", mo).focus();
}

/* ============ albums ============ */
const albumItems = a => (a.album_members || []).map(x => memById(x.memory_id)).filter(Boolean);
function albumCover(a){ const c = a.cover_memory_id ? memById(a.cover_memory_id) : albumItems(a).find(m => m.kind === "photo"); return c && c.kind === "photo" ? c.storage_path : null; }
function renderAlbums(v){
  v.innerHTML = `<div class="hdr"><h2>Albums</h2><button class="btn sm" id="na">+ New album</button></div>${banner()}
  ${S.albums.length ? `<div class="list" style="margin-top:12px">${S.albums.map(a => { const cov = albumCover(a);
    return `<button class="item album-row" data-alb="${a.id}"><span class="cov" ${cov ? `data-path="${esc(cov)}"` : ""} aria-hidden="true">${cov ? "" : icon("book")}${cov?'<i class="washi-tape"></i>':""}</span><span class="grow"><b>${esc(a.name)}</b><span class="muted">${(a.album_members || []).length} memories</span></span><span class="pill ${a.connection_id?"shared-pill":"private-pill"}">${a.connection_id ? "Shared" : "Private"}</span></button>`; }).join("")}</div>`
  : `<div class="empty">${emptyArt("album")}<h3>Your albums start here</h3><p>Bring favourite memories together in one place.</p><button class="btn empty-action" id="empty-new-album">Create an album</button></div>`}`;
  $$("[data-alb]", v).forEach(b => b.onclick = () => openAlbum(b.dataset.alb));
  $$(".cov[data-path]", v).forEach(c => lazy.observe(c));
  $("#na", v).onclick = () => editAlbum(null);
  const emptyNew=$("#empty-new-album",v);if(emptyNew)emptyNew.onclick=()=>editAlbum(null);
}
async function editAlbum(a){
  const mo = modal(`<p><button class="btn alt sm" id="x">Cancel</button></p><div class="card"><h2>${a ? "Edit album" : "New album"}</h2>
    <label for="an">Name</label><input id="an" maxlength="80" value="${esc(a?.name)}" required>
    <label for="ad">Description (optional)</label><textarea id="ad" rows="3" maxlength="500">${esc(a?.description)}</textarea>
    ${S.connId && !a ? `<label class="check"><input type="checkbox" id="as"> Shared album: you and ${esc(S.partner)} can both add memories you have shared</label>` : ""}
    <div id="m" role="alert"></div><button class="btn" id="ok">Save</button></div>`);
  $("#x", mo).onclick = () => mo.close();
  $("#ok", mo).onclick = async () => {
    const name = $("#an", mo).value.trim(), description = $("#ad", mo).value.trim(); if (!name) { $("#m", mo).innerHTML = `<div class="err">Give the album a name</div>`; return; }
    try {
      if (a) { await rest("PATCH", "albums", `?id=eq.${a.id}`, {name, description}); mo.close(); await load(true); if (modals.length) { const top = modals[modals.length - 1]; top.close(false); } openAlbum(a.id); }
      else { const r = await rest("POST", "albums", "", {name, description, owner_id:uid(), connection_id:$("#as", mo)?.checked ? S.connId : null}, "return=representation"); mo.close(); await load(true); openAlbum(r[0].id); }
    } catch (e) { $("#m", mo).innerHTML = `<div class="err">${esc(nice(e))}</div>`; }
  };
}
async function openAlbum(id){
  const a = S.albums.find(x => x.id === id); if (!a) return;
  const owner = a.owner_id === uid(), items = albumItems(a), shared = !!a.connection_id;
  const cov=albumCover(a);
  const mo = modal(`<div class="album-page"><div class="viewer-head"><button class="iconbtn" id="x" aria-label="Back">‹</button><span></span></div><div class="album-cover ${cov?"has-cover":""}" ${cov?`data-cover-path="${esc(cov)}"`:""}>${cov?'<i class="washi-tape"></i>':icon("book")}</div><h2>${esc(a.name)}</h2><p class="muted">${esc(a.description)}</p>
    <p class="muted">${items.length} memories · <span class="pill ${shared?"shared-pill":"private-pill"}">${shared ? "Shared album" : "Private album"}</span></p>
    <div class="row wraprow" style="margin:10px 0 14px"><button class="btn sm" id="add">+ Add memories</button>${owner ? `<button class="btn alt sm" id="ed">Edit</button><button class="btn danger sm" id="del">Delete album</button>` : ""}</div>
    ${items.length ? `<div class="grid">${items.map(m => card(m, `<div class="row album-tile-actions" style="margin-top:6px"><button class="btn alt sm" data-rm="${m.id}" style="flex:1">Remove</button>${owner && m.kind === "photo" ? `<button class="btn alt sm" data-cv="${m.id}" style="flex:1" ${a.cover_memory_id === m.id ? "disabled" : ""}>${a.cover_memory_id === m.id ? "Cover" : "Make cover"}</button>` : ""}</div>`)).join("")}</div>` : `<div class="empty">${emptyArt("album")}<h3>No memories in this album</h3><p>Add a few favourites to keep them together.</p></div>`}</div>`);
  const coverEl=$(".album-cover[data-cover-path]",mo);if(coverEl){const u=await fileUrl(cov).catch(()=>null);if(u)coverEl.style.backgroundImage=`url("${u}")`;}
  const refresh = async () => { await load(true); mo.close(); openAlbum(id); };
  $("#x", mo).onclick = () => mo.close();
  wireCards(mo, mid => openMemory(mid, {albumId:id}));
  $$("[data-rm]", mo).forEach(b => b.onclick = async () => { const row=b.closest(".item");row?.remove();undoable("Removed from album",async()=>{await rest("DELETE","album_members",`?album_id=eq.${id}&memory_id=eq.${b.dataset.rm}`);refresh()},refresh); });
  $$("[data-cv]", mo).forEach(b => b.onclick = async () => { try { await rest("PATCH", "albums", `?id=eq.${id}`, {cover_memory_id:b.dataset.cv}); refresh(); } catch (e) { toast(nice(e)); } });
  $("#add", mo).onclick = async () => {
    const have = new Set(items.map(m => m.id));
    const pool = mems().filter(m => !m.local && !have.has(m.id) && (shared ? (m.shares || []).length > 0 || !isMine(m) : isMine(m) || !isMine(m)));
    const ids = await pickMemories(pool, shared ? "Only memories you have shared can go in a shared album." : ""); if (!ids || !ids.length) return;
    let ok = 0, bad = 0;
    for (const mid of ids) { try { await rest("POST", "album_members", "?on_conflict=album_id,memory_id", {album_id:id, memory_id:mid}, "return=minimal,resolution=ignore-duplicates"); ok++; } catch { bad++; } }
    toast(`${ok} added${bad ? `, ${bad} could not be added` : ""}`); refresh();
  };
  const ed = $("#ed", mo); if (ed) ed.onclick = () => editAlbum(a);
  const del = $("#del", mo); if (del) del.onclick = async () => { if (await confirmBox("Delete this album? The memories inside are not deleted.", "Delete album", true)) { try { await rest("DELETE", "albums", `?id=eq.${id}`); mo.close(); await load(true); toast("Album deleted"); } catch (e) { toast(nice(e)); } } };
}
function pickMemories(pool, hint){
  return new Promise(resolve => {
    let chosen = null;
    const mo = modal(`<p class="row"><button class="btn alt sm fit" id="x">Cancel</button><button class="btn sm fit" id="ok">Add selected</button></p><h2>Choose memories</h2><p class="muted">${esc(hint)}</p>
      ${pool.length ? `<div class="grid">${pool.map(m => { const n = noteOf(m), label = m.caption || n?.title || fmtDate(m.taken_at);
        const t = m.kind === "note" ? `<div class="thumb note"><b>${esc(n?.title || "Untitled")}</b></div>` : m.kind === "video" ? `<div class="thumb shim" data-vpath="${esc(m.storage_path)}"><span class="play">${icon("play")}<span>Video</span></span></div>` : `<div class="thumb shim" data-path="${esc(m.storage_path)}"></div>`;
        return `<label class="mem" style="position:relative"><input type="checkbox" class="sr" value="${m.id}">${t}<div class="cap"><b>${esc(label)}</b><span class="muted">${fmtDate(m.taken_at)}</span></div><span class="tick" aria-hidden="true">✓</span></label>`; }).join("")}</div>` : `<div class="empty">Nothing to add right now.</div>`}`, {onClose:() => resolve(chosen)});
    $$(".thumb[data-path],.thumb[data-vpath]", mo).forEach(t => lazy.observe(t));
    $("#x", mo).onclick = () => mo.close();
    $("#ok", mo).onclick = () => { chosen = $$("input:checked", mo).map(i => i.value); mo.close(); };
  });
}
function pickAlbum(){
  return new Promise(resolve => {
    let chosen = null;
    const mo = modal(`<p><button class="btn alt sm" id="x">Cancel</button></p><h2>Add to album</h2>
      ${S.albums.length ? `<div class="list">${S.albums.map(a => `<button class="item" data-a="${a.id}"><span class="grow"><b>${esc(a.name)}</b><span class="muted">${a.connection_id ? "Shared" : "Private"}</span></span></button>`).join("")}</div>` : `<div class="empty">${emptyArt("album")}<h3>No albums yet</h3><p>Create an album to keep favorite moments together.</p></div>`}`, {onClose:() => resolve(chosen)});
    $("#x", mo).onclick = () => mo.close();
    $$("[data-a]", mo).forEach(b => b.onclick = () => { chosen = S.albums.find(a => a.id === b.dataset.a); mo.close(); });
  });
}

/* ============ calendar ============ */
function openCalendar(){
  const now = new Date(); let y = now.getFullYear(), mo_ = now.getMonth(), sel = localDay(now);
  const mo = modal(`<p><button class="btn alt sm" id="x">← Back</button></p><div id="cv"></div>`);
  $("#x", mo).onclick = () => mo.close();
  const draw = () => {
    const by = {}; mems().forEach(m => (by[localDay(m.taken_at)] ||= []).push(m));
    const first = new Date(y, mo_, 1).getDay(), days = new Date(y, mo_ + 1, 0).getDate(), today = localDay(now);
    const cells = [...Array(first).fill(null), ...Array.from({length:days}, (_, i) => `${y}-${pad2(mo_ + 1)}-${pad2(i + 1)}`)];
    const list = by[sel] || [], md = sel.slice(5), older = mems().filter(m => localDay(m.taken_at).slice(5) === md && localDay(m.taken_at) !== sel && !(by[sel] || []).includes(m));
    $("#cv", mo).innerHTML = `<div class="hdr"><button class="iconbtn" id="pv" aria-label="Previous month">‹</button><h2>${new Date(y, mo_, 1).toLocaleDateString(undefined, {month:"long", year:"numeric"})}</h2><button class="iconbtn" id="nx" aria-label="Next month">›</button></div>
    <div class="cal" style="margin:12px 0" role="grid">${["S","M","T","W","T","F","S"].map(d => `<div class="dow">${d}</div>`).join("")}${cells.map(c => c ? `<button data-d="${c}" class="${by[c] ? "has" : ""} ${c === sel ? "sel" : ""} ${c === today ? "today" : ""}" aria-label="${fmtDate(c + "T12:00:00")}${by[c] ? ", " + by[c].length + " memories" : ""}">${+c.slice(8)}${by[c] ? '<span class="dot"></span>' : ""}</button>` : `<button class="blank" tabindex="-1" aria-hidden="true"></button>`).join("")}</div>
    <p><button class="btn alt sm" id="td">Today</button></p>
    <h3>${fmtDate(sel + "T12:00:00")}</h3>${list.length ? `<div class="grid" style="margin-top:8px">${list.map(m => card(m)).join("")}</div>` : `<p class="muted">No memories on this day.</p>`}
    ${older.length ? `<h3 style="margin-top:20px">On this day in other years</h3><div class="grid" style="margin-top:8px">${older.map(m => card(m)).join("")}</div>` : ""}`;
    $("#pv", mo).onclick = () => { mo_--; if (mo_ < 0) { mo_ = 11; y--; } draw(); };
    $("#nx", mo).onclick = () => { mo_++; if (mo_ > 11) { mo_ = 0; y++; } draw(); };
    $("#td", mo).onclick = () => { y = now.getFullYear(); mo_ = now.getMonth(); sel = today; draw(); };
    $$("[data-d]", mo).forEach(b => b.onclick = () => { sel = b.dataset.d; draw(); });
    wireCards($("#cv", mo));
  };
  draw();
}

/* ============ notifications (inside the app) ============ */
async function openNotifications(){
  const text = n => {
    const m = n.entity_id ? memById(n.entity_id) : null;
    const from=friendName(n.connection_id)||"Your friend";
    return n.type === "shared_memory" ? `${esc(from)} shared ${m ? "“" + esc(m.caption || noteOf(m)?.title || fmtDate(m.taken_at)) + "”" : "a memory"} with you`
      : n.type === "reply" ? `${esc(from)} replied to a memory`
      : n.type === "message" ? `New message from ${esc(from)}`
      : n.type === "invitation_accepted" ? `You are now connected with ${esc(S.friends.find(f=>f.user_id===n.actor_id)?.profile?.display_name||"a friend")}` : "An album you share was updated";
  };
  const mo = modal(`<p class="row"><button class="btn alt sm fit" id="x">← Back</button><button class="btn alt sm fit" id="all">Mark all read</button></p><h2>Notifications</h2>
    <p class="muted">Alerts show here while MEMORY is open. A web app cannot send alerts to a locked phone.</p>
    <div class="list" style="margin-top:12px" id="nl"></div>`);
  const draw = () => { $("#nl", mo).innerHTML = S.notifs.length ? S.notifs.map(n => `<button class="item ${n.read_at ? "" : "unread"}" data-n="${n.id}"><span class="grow"><b style="white-space:normal">${text(n)}</b><span class="muted">${fmtDateTime(n.created_at)}</span></span>${n.read_at ? "" : '<span class="pill">new</span>'}</button>`).join("") : `<div class="empty">Nothing yet.</div>`;
    $$("[data-n]", mo).forEach(b => b.onclick = async () => { const n = S.notifs.find(x => x.id === b.dataset.n); if (!n.read_at) { n.read_at = new Date().toISOString(); rest("PATCH", "notifications", `?id=eq.${n.id}`, {read_at:n.read_at}).catch(() => {}); }
      if(n.type==="message"&&n.connection_id){mo.close();S.tab="shared";S.activeConnection=n.connection_id;S.friendTab="chat";render()}
      else if((n.type==="shared_memory"||n.type==="reply")&&memById(n.entity_id)){mo.close();S.activeConnection=n.connection_id||S.activeConnection;S.replyFriendId=n.actor_id;openMemory(n.entity_id)}else draw(); }); };
  draw();
  $("#x", mo).onclick = () => { mo.close(); render(); };
  $("#all", mo).onclick = async () => { const t = new Date().toISOString(); S.notifs.forEach(n => n.read_at ||= t); draw(); try { await rest("PATCH", "notifications", `?user_id=eq.${uid()}&read_at=is.null`, {read_at:t}); } catch (e) { toast(nice(e)); } };
}

/* ============ queue, storage ============ */
function openQueue(){
  const mo = modal(`<p><button class="btn alt sm" id="x">← Back</button></p><h2>Waiting to upload</h2><p class="muted">Items stay here until they are safely in the cloud. They upload by themselves when you are online.</p><div class="qbox" style="margin:12px 0" aria-live="polite"></div><button class="btn" id="go">Try now</button>`);
  $("#x", mo).onclick = () => mo.close(); updateQueueUI();
  $("#go", mo).onclick = async () => { await DB.all("jobs").then(async js => { for (const j of js) if (j.status === "failed") { j.status = "waiting"; await DB.put("jobs", j); } }); await refreshLocal(); flush(); };
}
async function openStorage(){
  const mine = mems().filter(m => isMine(m) && !m.local), bytes = k => mine.filter(m => !k || m.kind === k).reduce((s, m) => s + (+m.size_bytes || 0), 0), total = bytes();
  const quotaGB=Number(store.get("memory.storageQuotaGB"))||1,quotaBytes=quotaGB*1024**3,cached = (await DB.all("files").catch(() => [])).reduce((s, f) => s + (f.size || 0), 0), pct = Math.min(100, total / quotaBytes * 100);
  let persisted = null; try { persisted = await navigator.storage?.persisted?.(); } catch {}
  const big = [...mine].filter(m => m.storage_path).sort((a, b) => b.size_bytes - a.size_bytes).slice(0, 5);
  const mo = modal(`<p><button class="btn alt sm" id="x">← Back</button></p><h2>Storage</h2>
    <div class="card"><h3>Your files in the cloud</h3><p style="font-size:22px;margin:6px 0"><b>${fmtBytes(total)}</b> <span class="muted">of the ${quotaGB} GB quota shown for this project</span></p>
      <div class="bar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><div style="width:${pct}%"></div></div>
      <div class="stat"><span>Photos</span><b>${fmtBytes(bytes("photo"))}</b></div><div class="stat"><span>Videos</span><b>${fmtBytes(bytes("video"))}</b></div><p class="muted">This total covers your files only; your friends' files may use the same project quota.</p><label for="quota-choice">Project storage quota</label><select id="quota-choice"><option value="1" ${quotaGB===1?"selected":""}>Free plan · 1 GB</option><option value="100" ${quotaGB===100?"selected":""}>Pro plan · 100 GB</option></select><small class="muted">Choose the plan your project owner actually enabled; this changes the estimate only.</small></div>
    ${pct>=.7?`<div class="card"><h3>Need more space?</h3><p class="muted">The Supabase Free plan includes 1 GB. Pro includes 100 GB and is listed at US$25/month, with possible usage charges beyond its included quotas. Only the project owner can change billing. Back up first and check the current terms before upgrading.</p><a class="btn alt sm" href="https://supabase.com/pricing" target="_blank" rel="noopener">View Supabase plans</a></div>`:""}
    ${big.length ? `<div class="card"><h3>Biggest files</h3><div class="list" style="margin-top:8px">${big.map(m => `<button class="item" data-b="${m.id}"><span class="grow"><b>${esc(m.caption || fmtDate(m.taken_at))}</b><span class="muted">${m.kind} · ${fmtDate(m.taken_at)}</span></span><b>${fmtBytes(m.size_bytes)}</b></button>`).join("")}</div></div>` : ""}
    <div class="card"><h3>Saved on this phone</h3><p class="muted">Pictures you opened are kept here so they load fast and work offline: <b>${fmtBytes(cached)}</b>. This is only a copy. Clearing it never deletes a memory.</p>
      <button class="btn alt" id="cc">Clear saved pictures</button>
      <p class="muted" style="margin-top:12px">${persisted ? "✓ Your browser promises to keep this app's data." : persisted === false ? "The browser may clear this app's data when the phone is short on space. Your memories stay safe in the cloud." : ""}</p>
      ${persisted === false && navigator.storage?.persist ? `<button class="btn alt" id="ps">Ask the browser to keep it</button>` : ""}</div>`);
  $("#x", mo).onclick = () => mo.close();
  $("#quota-choice",mo).onchange=e=>{store.set("memory.storageQuotaGB",e.target.value);mo.close();openStorage()};
  $$("[data-b]", mo).forEach(b => b.onclick = () => openMemory(b.dataset.b));
  $("#cc", mo).onclick = async () => { await DB.clear("files"); urls.forEach(u => URL.revokeObjectURL(u)); urls.clear(); toast("Cleared"); mo.close(); openStorage(); };
  const ps = $("#ps", mo); if (ps) ps.onclick = async () => { toast(await navigator.storage.persist() ? "Done ✓" : "The browser did not agree. Installing the app to your Home Screen helps."); mo.close(); openStorage(); };
}

/* ============ backup, restore, import ============ */
const download = (blob, name) => { const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
async function verifyRemote(path, size){
  const r = await call("HEAD", `/storage/v1/object/authenticated/${BUCKET}/${path}`, {raw:true});
  if (r.length != null && r.length !== size) throw new Error("the cloud copy has a different size");
}
function openBackup(){
  const mo = modal(`<p><button class="btn alt sm" id="x">← Back</button></p><h2>Backup &amp; restore</h2>
    <div class="card"><h3>Back up</h3><p class="muted">Saves all <b>your</b> memories (originals and diary notes) into one ZIP file on this device. Keep it somewhere safe, like your computer or Google Drive. A big library may be too large for a phone: use a computer for that.</p>
      <button class="btn" id="ex">Create backup ZIP</button><div class="bar" id="eb" hidden><div></div></div><p class="muted" id="es" role="status"></p>
      ${S.backups.length ? `<p class="muted" style="margin-top:8px">Earlier backups:</p>${S.backups.map(b => `<div class="stat"><span>${fmtDateTime(b.created_at)}</span><span>${b.item_count} items · ${fmtBytes(b.total_bytes)} · ${b.status}</span></div>`).join("")}` : ""}</div>
    <div class="card"><h3>Restore or import</h3><p class="muted">Choose a MEMORY backup ZIP, or your Snapchat “My Data” export. Files you already have are skipped, and nothing is ever deleted.</p>
      <input id="zf" type="file" accept=".zip,application/zip"><button class="btn alt" id="an">Look inside</button><div id="plan"></div></div>`);
  $("#x", mo).onclick = () => mo.close();
  $("#ex", mo).onclick = async () => {
    const btn = $("#ex", mo), bar = $("#eb", mo), st = $("#es", mo), mine = mems().filter(m => isMine(m) && !m.local); btn.disabled = true; bar.hidden = false;
    if (!mine.length) { st.textContent = "You have no memories yet."; btn.disabled = false; bar.hidden = true; return; }
    let status = "complete", count = 0, bytes = 0; const zip = new ZipWriter(), manifest = [], failed = [];
    try {
      for (let i = 0; i < mine.length; i++) {
        const m = mine[i], n = noteOf(m); let file = null;
        if (m.storage_path) {
          try { const b = await fileBytes(m.storage_path); file = `media/${m.id}.${ext(m.storage_path)}`; zip.add(file, b, new Date(m.taken_at)); bytes += b.length; }
          catch (e) { if (/ZIP/.test(e.message)) throw e; failed.push(`${m.caption || m.id}: ${nice(e)}`); status = "partial"; continue; }
        }
        manifest.push({file, kind:m.kind, caption:m.caption, title:n?.title, body:n?.body, location:m.location, taken_at:new Date(m.taken_at).toISOString()}); count++;
        bar.firstChild.style.width = Math.round((i + 1) / mine.length * 100) + "%"; st.textContent = `Exporting ${i + 1} of ${mine.length}…`;
      }
      zip.add("manifest.json", new TextEncoder().encode(JSON.stringify({app:"MEMORY", memories:manifest}, null, 1)));
      const blob = zip.finish(); download(blob, `memory-backup-${localDay(new Date())}.zip`);
      st.textContent = `${count} items saved to the ZIP (${fmtBytes(blob.size)}). Check your Downloads.` + (failed.length ? `\n${failed.length} could not be included:\n` + failed.slice(0, 5).join("\n") : "");
    } catch (e) { status = "failed"; st.textContent = "Backup failed: " + nice(e); }
    try { await rest("POST", "backup_records", "", {item_count:count, total_bytes:bytes, status}, "return=minimal"); await load(true); } catch {}
    btn.disabled = false; bar.hidden = true;
  };
  $("#an", mo).onclick = async () => {
    const f = $("#zf", mo).files[0], box = $("#plan", mo); if (!f) return toast("Choose a ZIP file first");
    box.innerHTML = `<p class="muted">Reading…</p>`;
    try {
      const z = await readZip(f), json = {};
      for (const it of z.items.filter(i => i.name.endsWith(".json") && i.size < 50e6)) json[it.name] = new TextDecoder().decode(await zipBytes(z, it));
      const plan = planImport(z.items, json);
      if (plan.linksOnly) { box.innerHTML = `<div class="err">This export contains only download links. In Snapchat, request your data again and include the Memories files.</div>`; return; }
      const skipped = Object.entries(plan.skipped);
      box.innerHTML = `<p><b>${plan.entries.length}</b> files and <b>${plan.notes.length}</b> notes can be imported${skipped.length ? `, ${skipped.length} will be skipped` : ""}.</p>
        ${skipped.length ? `<pre class="log">${esc(skipped.slice(0, 15).map(([k, v]) => k.split("/").pop() + ": " + v).join("\n"))}</pre>` : ""}
        <button class="btn" id="im" ${plan.entries.length + plan.notes.length ? "" : "disabled"}>Import now</button><div class="bar" id="ib" hidden><div></div></div><pre class="log" id="il" hidden></pre>`;
      $("#im", box).onclick = () => runImport(z, plan, box);
    } catch (e) { box.innerHTML = `<div class="err">${esc(nice(e))}</div>`; }
  };
}
async function runImport(z, plan, box){
  const btn = $("#im", box), bar = $("#ib", box), log = $("#il", box); btn.disabled = true; bar.hidden = false; log.hidden = false;
  const known = new Set(mems().filter(isMine).map(m => m.sha256).filter(Boolean)), failed = []; let added = 0, dup = 0;
  for (let i = 0; i < plan.entries.length; i++) {
    const e = plan.entries[i], name = e.item.name.split("/").pop(); log.textContent = `Importing ${i + 1} of ${plan.entries.length}: ${name}`;
    try {
      const bytes = await zipBytes(z, e.item), hash = await sha256(bytes);
      if (hash && known.has(hash)) { dup++; }
      else {
        const id = uuid(); await enqueue(new File([bytes], name, {type:MIME[ext(name)]}), {id, takenAt:e.takenAt.toISOString(), location:e.location, caption:e.caption});
        await flushNow(); const left = (await DB.get("jobs", id));
        if (left) throw new Error(left.error || "not uploaded yet");
        await verifyRemote(`${uid()}/${id}.${ext(name)}`, bytes.length);
        if (hash) known.add(hash); added++;
      }
    } catch (err) { failed.push(`${name}: ${nice(err)}`); const m = e.item.name; if (S.jobs.length) { for (const j of S.jobs.filter(j => j.name === name && j.status === "failed")) await dropJob(j.id); } }
    bar.firstChild.style.width = Math.round((i + 1) / Math.max(1, plan.entries.length) * 100) + "%";
  }
  const have = new Set(mems().filter(m => m.kind === "note").map(m => `${noteOf(m)?.title}\u0000${noteOf(m)?.body}`));
  for (const n of plan.notes) {
    if (have.has(`${n.title}\u0000${n.body}`)) continue;
    try { await createNoteRemote(uuid(), n.title || "", n.body || "", n.taken_at); added++; } catch (err) { failed.push(`note ${n.title || ""}: ${nice(err)}`); }
  }
  await load(true);
  log.textContent = `${added} imported and checked, ${dup} already there, ${failed.length} failed, ${Object.keys(plan.skipped).length} skipped.\n` + failed.slice(0, 10).join("\n") + (failed.length === 0 && added ? "\nYou may remove the originals if you wish. MEMORY never deletes them." : "");
  bar.hidden = true; btn.disabled = false;
}

/* ============ lock ============ */
function pinPad({title, sub = "", cancel = false, extra = null, check}){
  return new Promise(resolve => {
    const el = document.createElement("div"); el.className = "lock"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true");
    let pin = "", msg = sub, busy = false;
    const done = r => { document.removeEventListener("keydown", key, true); el.remove(); resolve(r); };
    const submit = async () => {
      if (busy) return; if (pin.length < 4) { msg = "Use 4 to 6 digits"; draw(); return; }
      busy = true; const r = await check(pin); busy = false;
      if (r.ok) return done(pin);
      pin = ""; msg = r.message || "Try again"; el.classList.remove("pin-shake"); void el.offsetWidth; el.classList.add("pin-shake"); draw();
    };
    const press = k => { if (busy) return; if (k === "back") pin = pin.slice(0, -1); else if (k === "ok") return submit(); else if (pin.length < 6) pin += k; draw(); };
    const key = e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("back"); else if (e.key === "Enter") submit(); else if (e.key === "Escape" && cancel) done(null); };
    const draw = () => {
      el.innerHTML = `<div class="logo" style="margin:0 auto 8px" aria-hidden="true">${brandMark}</div><h2>${esc(title)}</h2><p class="muted" role="status" style="min-height:20px;text-align:center">${esc(msg)}</p>
        <div class="dots" aria-label="${pin.length} digits entered">${Array.from({length:6}, (_, i) => `<i class="${i < pin.length ? "f" : ""}"></i>`).join("")}</div>
        <div class="pad">${[1,2,3,4,5,6,7,8,9].map(n => `<button data-k="${n}" aria-label="${n}">${n}</button>`).join("")}<button data-k="back" aria-label="Delete">⌫</button><button data-k="0" aria-label="0">0</button><button class="go" data-k="ok" aria-label="Confirm">OK</button></div>
        ${extra ? `<button class="btn ghost" id="ex">${esc(extra.label)}</button>` : ""}${cancel ? `<button class="btn ghost" id="cx">Cancel</button>` : ""}`;
      $$("[data-k]", el).forEach(b => b.onclick = () => press(b.dataset.k));
      const ex = $("#ex", el); if (ex) ex.onclick = async () => { if (await extra.onClick()) done(null); };
      const cx = $("#cx", el); if (cx) cx.onclick = () => done(null);
    };
    document.addEventListener("keydown", key, true); document.body.append(el); draw();
  });
}
async function lockNow(){
  if (Lock.locked || !session || !Pin.has || !crypto.subtle) return; Lock.locked = true;
  await pinPad({title:"Enter your PIN", check:async p => {
      const wait = +store.get("memory.pinUntil") - Date.now();
      if (wait > 0) return {ok:false, message:`Too many tries. Wait ${Math.ceil(wait / 1000)} seconds.`};
      if (await Pin.verify(p)) { store.set("memory.pinFail", null); store.set("memory.pinUntil", null); return {ok:true}; }
      const f = (+store.get("memory.pinFail") || 0) + 1; store.set("memory.pinFail", String(f)); const w = Pin.lockout(f);
      if (w) store.set("memory.pinUntil", String(Date.now() + w * 1000));
      return {ok:false, message:w ? `Wrong PIN. Wait ${w} seconds.` : "Wrong PIN"};
    },
    extra:{label:"Forgot PIN? Log out", onClick:async () => { if (await confirmBox("Logging out removes the PIN and anything not yet uploaded on this phone. Your memories stay in the cloud.", "Log out", true)) { await doLogout(true); return true; } return false; }}});
  Lock.locked = false; Lock.lastUse = Date.now(); if (session) render();
}
async function openSecurity(){
  const mo = modal(`<p><button class="btn alt sm" id="x">← Back</button></p><h2>PIN lock</h2>
    <div class="card"><p class="muted">The PIN keeps people who pick up your phone out of MEMORY. It locks after 1 minute away or 5 minutes without a touch. It is a lock for this phone, not encryption of your files.</p>
    <p>${Pin.has ? "✓ A PIN is set on this phone." : "No PIN is set."}</p>
    <button class="btn" id="set">${Pin.has ? "Change PIN" : "Set a PIN"}</button>${Pin.has ? `<button class="btn danger" id="rm">Remove PIN</button>` : ""}</div>`);
  $("#x", mo).onclick = () => mo.close();
  if (!crypto.subtle) { $("#set", mo).disabled = true; toast("The PIN needs a secure (https) page."); }
  const newPin = async () => {
    const first = await pinPad({title:"New PIN", sub:"4 to 6 digits", cancel:true, check:async () => ({ok:true})}); if (!first) return null;
    const again = await pinPad({title:"Repeat the PIN", cancel:true, check:async p => p === first ? {ok:true} : {ok:false, message:"The PINs did not match"}}); return again;
  };
  $("#set", mo).onclick = async () => {
    if (Pin.has) { const cur = await pinPad({title:"Current PIN", cancel:true, check:async p => await Pin.verify(p) ? {ok:true} : {ok:false, message:"Wrong PIN"}}); if (!cur) return; }
    const p = await newPin(); if (!p) return; store.set("memory.pin", await Pin.create(p)); store.set("memory.pinFail", null); toast("PIN saved"); mo.close(); openSecurity();
  };
  const rm = $("#rm", mo); if (rm) rm.onclick = async () => { const cur = await pinPad({title:"Current PIN", cancel:true, check:async p => await Pin.verify(p) ? {ok:true} : {ok:false, message:"Wrong PIN"}}); if (!cur) return; store.set("memory.pin", null); toast("PIN removed"); mo.close(); openSecurity(); };
}

/* ============ profile ============ */
function renderProfile(v){
  clearInterval(S.inviteTimer);S.inviteCode=null;S.inviteCodeId=null;try{S.inviteCode=sessionStorage.getItem("memory.inviteCode");S.inviteCodeId=sessionStorage.getItem("memory.inviteId")}catch{}
  const invite=S.invitations.find(x=>x.id===S.inviteCodeId)||S.invitation, inviteHasCode=!!S.inviteCode&&S.inviteCodeId===invite?.id, displayedCode=inviteHasCode?S.inviteCode.match(/.{1,4}/g).join("-"):null;
  v.innerHTML = `<div class="profile-hero center"><div class="avatar-tile" aria-hidden="true">${icon("user")}</div><h2>${esc(S.profile?.display_name)}</h2><p class="muted">${esc(session.user.email)}</p><p class="muted">Member since ${fmtDate(session.user.created_at)}</p></div>${banner()}
  <div class="card"><div class="hdr"><h3>Friends</h3><span class="pill">${S.friends.length} / 50</span></div><p class="muted">Each friendship stays between those two people. Sharing a memory is always your choice. Nicknames are private on this device.</p>${S.friends.length?`<div class="list">${S.friends.map(f=>`<div class="item friend-row">${friendAvatar(f)}<span class="grow"><b>${esc(friendName(f.connection_id))}</b><span class="muted">Private one-to-one connection</span></span><button class="btn alt sm" data-nickname="${f.connection_id}">Nickname</button><button class="btn danger sm" data-disconnect="${f.connection_id}">Remove friend</button></div>`).join("")}</div>`:""}<label class="check share-toggle invite-approval-toggle"><input type="checkbox" id="ask-first"><span class="toggle-ui"></span><span>Ask me first before connecting</span></label><p class="muted">Invitation codes do not expire. Anyone with a code can request to connect until you cancel it.</p><button class="btn" id="mk" ${S.friends.length>=50?"disabled":""}>Add a friend</button>
    ${invite?`<div class="invite-code-card"><span class="eyebrow">Latest invitation code</span><div class="code">${displayedCode||"Available on the device where it was created"}</div><p class="muted">Works once, until accepted or cancelled.</p><div class="invite-actions">${displayedCode?`<button class="btn sm" id="share-invite">Share link</button><button class="btn alt sm" id="copy-link">Copy link</button><button class="btn alt sm" id="copy-code">Copy code</button><button class="btn alt sm" id="show-qr">Show QR</button>`:""}</div></div>`:""}
    ${S.inviteRequests?.length?`<h4>Connection requests</h4><div class="list">${S.inviteRequests.map(r=>`<div class="item"><span class="grow"><b>${esc(r.requester_name)} wants to connect</b><span class="muted">Nothing is shared until you approve.</span></span><button class="btn sm" data-approve-invite="${r.invitation_id}">Approve</button><button class="btn alt sm" data-decline-invite="${r.invitation_id}">Decline</button></div>`).join("")}</div>`:""}${S.invitations.length?`<h4>Waiting for answers</h4><div class="list">${S.invitations.map(i=>`<div class="item"><span class="grow"><b>Invitation sent</b><span class="muted">${fmtDateTime(i.created_at)} · one use</span></span><button class="btn danger sm" data-cancel-invite="${i.id}">Cancel</button></div>`).join("")}</div>`:""}
    <div class="manual-invite"><label for="ic">Have a code?</label><input id="ic" autocapitalize="characters" autocomplete="off" placeholder="XXXX-XXXX-XXXX"><button class="btn alt" id="jn">Continue</button></div></div>
  <div class="card"><h3>Appearance</h3><label for="language-choice">Language / ભાષા / भाषा</label><select id="language-choice">${[["en","English"],["gu","ગુજરાતી"],["hi","हिन्दी"]].map(([k,l])=>`<option value="${k}" ${(store.get("memory.language")||"en")===k?"selected":""}>${l}</option>`).join("")}</select><label for="theme-choice">Colour theme</label><select id="theme-choice">${[["auto","Use device setting"],["berry","Berry"],["ocean","Ocean"],["forest","Forest"],["sunset","Sunset"],["lavender","Lavender"],["dark","Midnight"]].map(([k,l])=>`<option value="${k}" ${(store.get("memory.theme")||"berry")==k?"selected":""}>${l}</option>`).join("")}</select><label for="text-size">Text size</label><select id="text-size">${[["16","Normal · 16 px"],["18","Large · 18 px"],["20","Extra large · 20 px"],["24","Huge · 24 px"]].map(([k,l])=>`<option value="${k}" ${(store.get("memory.textSize")||"16")==k?"selected":""}>${l}</option>`).join("")}</select><p class="muted">After 10 pm, Home can gently offer Midnight.</p></div>
  <div class="card"><h3>Special dates</h3><p class="muted">Dates stay on your profile. To celebrate your anniversary together, set the same date on both profiles.</p><label for="birth-date">Birthday (month and day only)</label><input type="date" id="birth-date" value="${S.profile?.birth_day?`2000-${esc(S.profile.birth_day)}`:""}" max="2000-12-31"><label for="anniversary-date">Our anniversary</label><input type="date" id="anniversary-date" value="${esc(S.profile?.anniversary_date||"")}" ${S.connId?"":"disabled"}><p class="muted">A birthday greeting appears only on the day. Your birth year is not collected. Anniversary confetti plays once each year.</p></div>
  <div class="card"><h3>Notifications &amp; prompts</h3><label class="check share-toggle"><input type="checkbox" id="n1" ${S.profile?.notify_shared !== false ? "checked" : ""}><span class="toggle-ui"></span><span>When ${esc(S.partner || "my person")} shares a memory</span></label><label class="check share-toggle"><input type="checkbox" id="n2" ${S.profile?.notify_albums !== false ? "checked" : ""}><span class="toggle-ui"></span><span>When a shared album changes</span></label><label class="check share-toggle"><input type="checkbox" id="daily-enabled" ${store.get("memory.dailyQuestion")!=="off"?"checked":""}><span class="toggle-ui"></span><span>Show a kind daily question on Add</span></label><p class="muted">Updates appear in Notifications on Home.</p></div>
  <div class="card"><h3>Your data</h3><div class="list">
    <button class="item data-row" data-open="security">${icon("lock","data-icon")}<span class="grow"><b>PIN lock</b><span class="muted">${Pin.has ? "On" : "Off"}</span></span><span class="chevron">›</span></button>
    <button class="item data-row" data-open="storage">${icon("storage","data-icon")}<span class="grow"><b>Storage</b><span class="muted">How much space you use</span></span><span class="chevron">›</span></button>
    <button class="item data-row" data-open="backup">${icon("backup","data-icon")}<span class="grow"><b>Backup &amp; restore</b><span class="muted">${S.backups[0] ? "Last backup " + fmtDate(S.backups[0].created_at) : "No backup yet"}</span></span><span class="chevron">›</span></button>
    <button class="item data-row" data-open="queue">${icon("cloud","data-icon")}<span class="grow"><b>Waiting to upload</b><span class="muted">${S.jobs.length + S.pendingNotes.length} items</span></span><span class="chevron">›</span></button></div></div>
  <div class="card"><h3>Account</h3><button class="btn alt" id="nm">Change display name</button><button class="btn alt" id="pw">Change password</button><button class="btn" id="out">Log out</button><button class="btn danger" id="delacc" style="margin-top:16px">Delete my account</button></div>
  <p class="muted center">Photos are private to you until you share them. They are stored privately but not end-to-end encrypted.</p>`;
  const run = async fn => { try { await fn(); } catch (e) { toast(nice(e)); } };
  $$('[data-nickname]',v).forEach(b=>b.onclick=async()=>{let names={};try{names=JSON.parse(store.get("memory.friend-nicknames")||"{}")}catch{};const cid=b.dataset.nickname;const name=await ask({title:"Private nickname",message:"Only you see this name on this device.",input:"Nickname (blank to clear)",value:names[cid]||"",ok:"Save"});if(name===null)return;if(name.trim())names[cid]=name.trim().slice(0,40);else delete names[cid];store.set("memory.friend-nicknames",JSON.stringify(names));render()});
  const mk = $("#mk", v); if (mk) mk.onclick = () => run(async () => { const c = await rpc("create_invitation",{p_ask_first:$("#ask-first",v).checked}); try{sessionStorage.setItem("memory.inviteCode",c)}catch{};await load(true);const newest=S.invitations[0];if(newest){try{sessionStorage.setItem("memory.inviteId",newest.id)}catch{};S.inviteCode=c;S.inviteCodeId=newest.id;render()} });
  const inviteUrl=()=>`${location.origin}${location.pathname}#join=${encodeURIComponent(inviteHasCode?S.inviteCode:"")}`;
  const shareInvite=$("#share-invite",v);if(shareInvite)shareInvite.onclick=async()=>{try{if(navigator.share)await navigator.share({title:"Join me on MEMORY",text:`${S.profile?.display_name||"Your person"} invited you to MEMORY.`,url:inviteUrl()});else{await navigator.clipboard.writeText(inviteUrl());toast("Invite link copied")}}catch(e){if(e.name!=="AbortError")toast("Could not share the link. Try copying it instead.")}};
  const copyLink=$("#copy-link",v);if(copyLink)copyLink.onclick=async()=>{try{await navigator.clipboard.writeText(inviteUrl());toast("Invite link copied")}catch{toast("Could not copy the invite link on this device")}};
  const copyCode=$("#copy-code",v);if(copyCode)copyCode.onclick=async()=>{try{await navigator.clipboard.writeText(S.inviteCode);toast("Code copied")}catch{toast("Could not copy the code on this device")}};
  const showQr=$("#show-qr",v);if(showQr)showQr.onclick=()=>{try{const qr=qrcode(0,"M");qr.addData(inviteUrl());qr.make();const svg=qr.createSvgTag({cellSize:6,margin:4,scalable:true});const box=modal(`<section class="qr-sheet"><h2>Scan to join MEMORY</h2><p class="muted">This QR opens your private invitation link.</p><div class="qr-code">${svg}</div><div class="code">${displayedCode}</div><button class="btn alt" id="qr-close">Done</button></section>`);$("#qr-close",box).onclick=()=>box.close()}catch{toast("Could not make the QR code. Copy the invite link instead.")}};
  $('[data-approve-invite],[data-decline-invite]',v).forEach(b=>b.onclick=async()=>{const approve=!!b.dataset.approveInvite;try{await rpc("decide_invitation",{p_invitation:b.dataset.approveInvite||b.dataset.declineInvite,p_approve:approve});toast(approve?"Friend connected":"Request declined");await load(true);render()}catch(e){toast(nice(e))}});
  $('[data-cancel-invite]',v).forEach(b=>b.onclick=()=>run(async()=>{if(!await confirmBox("Cancel this invitation? The link will stop working.","Cancel invitation",true))return;await rpc("cancel_invitation",{p_invitation:b.dataset.cancelInvite});if(b.dataset.cancelInvite===S.inviteCodeId){try{sessionStorage.removeItem("memory.inviteCode");sessionStorage.removeItem("memory.inviteId")}catch{}}await load(true)}));
  const inviteInput=$("#ic",v);if(inviteInput){try{inviteInput.value=(sessionStorage.getItem(INVITE_PENDING_KEY)||"").match(/.{1,4}/g)?.join("-")||""}catch{};inviteInput.oninput=()=>{const code=inviteInput.value.replace(/[^A-Za-z0-9]/g,"").toUpperCase().slice(0,12);inviteInput.value=code.match(/.{1,4}/g)?.join("-")||""}}
  const jn = $("#jn", v); if (jn) jn.onclick = () => run(async () => {
    const code = $("#ic", v).value.replace(/[^A-Za-z0-9]/g,"").toUpperCase(); if (!code) return;
    const name = await rpc("preview_invitation", {p_code:code});
    if(name==="__TOO_MANY_TRIES__")throw new Error("Too many tries. Wait 15 minutes before trying another code.");
    if(name==="__INVALID_CODE__")throw new Error("That code does not match or has expired. Check it with the sender.");
    if (await ask({title:`${name} wants to connect with you`, message:"Connecting does not share anything by itself. You choose each memory you share.", ok:"Accept", cancel:"Not now"})) { const accepted=await rpc("accept_invitation", {p_code:code}); try{sessionStorage.removeItem(INVITE_PENDING_KEY);sessionStorage.removeItem(INVITE_SEEN_KEY)}catch{};toast(accepted?"Connected":"Request sent. You will connect after they approve."); await load(true); }
    else {try{sessionStorage.setItem(INVITE_PENDING_KEY,code);sessionStorage.setItem(INVITE_SEEN_KEY,"1")}catch{};}
  });
  $$('[data-disconnect]',v).forEach(b=>b.onclick=()=>run(async()=>{const cid=b.dataset.disconnect,f=friendFor(cid),name=f?.profile?.display_name||"this friend";if(!f)return;const choice=await ask({title:`Remove ${name}?`,message:`Before disconnecting, download your chat with ${name}. Removing the friend clears this chat and removes access to memories shared in this connection. Your own memories are not deleted.`,ok:"Download chat and continue",cancel:"Keep friend"});if(choice!==true)return;try{await downloadChat(cid,friendName(cid));}catch(e){toast(`Chat download failed: ${nice(e)}`);return}if(await confirmBox(`Your chat download has started. Remove ${name} now? This cannot be undone.`,"Confirm removal",true)){await rpc("disconnect",{p_connection:cid});await load(true)}}));
  const prefs = () => run(async () => { await rest("PATCH", "profiles", `?id=eq.${uid()}`, {notify_shared:$("#n1", v).checked, notify_albums:$("#n2", v).checked}); S.profile.notify_shared = $("#n1", v).checked; S.profile.notify_albums = $("#n2", v).checked; });
  $("#n1", v).onchange = $("#n2", v).onchange = prefs;
  const saveDate=field=>$(field,v).onchange=()=>run(async()=>{const selected=$(field,v).value||null,key=field==="#birth-date"?"birth_day":"anniversary_date",value=selected?(field==="#birth-date"?selected.slice(5):selected):null;await rest("PATCH","profiles",`?id=eq.${uid()}`,{[key]:value});S.profile[key]=value;render()});
  saveDate("#birth-date");saveDate("#anniversary-date");
  $("#theme-choice",v).onchange=()=>{store.set("memory.theme",$("#theme-choice",v).value);applyTheme();render()};
  $("#language-choice",v).onchange=()=>{store.set("memory.language",$("#language-choice",v).value);render()};
  $("#daily-enabled",v).onchange=e=>{store.set("memory.dailyQuestion",e.target.checked?"on":"off")};
  $("#text-size",v).onchange=()=>{store.set("memory.textSize",$("#text-size",v).value);applyTheme();render()};
  $("#nm", v).onclick = () => run(async () => { const t = await ask({title:"Display name", input:"Your name", value:S.profile?.display_name || "", ok:"Save"}); if (t?.trim()) { await rest("PATCH", "profiles", `?id=eq.${uid()}`, {display_name:t.trim().slice(0, 60)}); await load(true); } });
  $("#pw", v).onclick = () => run(async () => { const t = await ask({title:"New password", message:"At least 8 characters, with a letter and a number.", input:"New password", type:"password", ok:"Change"}); if (!t) return; if (t.length < 8 || !/[A-Za-z]/.test(t) || !/[0-9]/.test(t)) throw new Error("Use at least 8 characters with a letter and a number"); await call("PUT", "/auth/v1/user", {body:{password:t}}); toast("Password changed"); });
  $("#out", v).onclick = () => run(async () => {
    const waiting = S.jobs.length + S.pendingNotes.length;
    if (await confirmBox(waiting ? `${waiting} items are not uploaded yet. Logging out removes them from this phone.` : "Log out of MEMORY on this phone?", "Log out", !!waiting)) await doLogout();
  });
  $("#delacc", v).onclick = () => run(deleteAccount);
}
async function doLogout(skipServer){
  if (!skipServer) { try { await call("POST", "/auth/v1/logout?scope=local"); } catch {} }
  setSession(null); store.set("memory.pin", null); store.set("memory.pinFail", null); store.set("memory.pinUntil", null);
  try{sessionStorage.removeItem("memory.inviteCode")}catch{}
  await DB.clear(); Object.assign(S, {memories:[], albums:[], notifs:[], backups:[], profile:null, partner:null, partnerProfile:null, connId:null, invitation:null, inviteCode:null, jobs:[], pendingNotes:[], tab:"home"});
  urls.forEach(u => URL.revokeObjectURL(u)); urls.clear(); signed.clear(); Lock.locked = false; modals.slice().forEach(m => m.close(true)); $$(".lock,.dlg").forEach(e => e.remove()); render();
}
async function deleteAccount(){
  const t = await ask({title:"Delete my account", message:`This permanently deletes your account and everything you saved: ${mems().filter(m => isMine(m) && !m.local).length} memories, albums and files. Your partner keeps copies they saved themselves. It cannot be undone.\n\nMake a backup first if you want to keep anything. Type DELETE to confirm.`, input:"Type DELETE", ok:"Delete everything", danger:true});
  if (t !== "DELETE") { if (t != null) toast("Not deleted: you did not type DELETE"); return; }
  toast("Deleting…");
  const paths = (await fetchAll("memories", `?select=storage_path&owner_id=eq.${uid()}&storage_path=not.is.null&order=id.asc`)).map(r => r.storage_path);
  for (let i = 0; i < paths.length; i += 100) await removeFiles(paths.slice(i, i + 100));
  await rpc("delete_my_account"); store.set("memory.email", null); await doLogout(true); toast("Your account was deleted");
}

/* ============ start ============ */
async function startApp(){
  restoreChatRoute();render(); await load(); if(justSignedUp){await showIntro();justSignedUp=false;} await resumeInviteLink(); try { navigator.storage?.persist?.(); } catch {}
  flush();
}
async function completeGoogleCallback(){
  const callback = new URL(location.href);
  const code = callback.searchParams.get("code");
  const providerError = callback.searchParams.get("error_description") || callback.searchParams.get("error");
  if (!code && !providerError) return;
  let verifier = null;
  try { verifier = sessionStorage.getItem("memory.pkce.verifier"); sessionStorage.removeItem("memory.pkce.verifier"); } catch {}
  callback.searchParams.delete("code");
  callback.searchParams.delete("error");
  callback.searchParams.delete("error_description");
  callback.searchParams.delete("error_code");
  history.replaceState(null, "", callback.pathname + callback.search + callback.hash);
  try {
    if (providerError) throw new Error(providerError);
    if (!verifier) throw new Error("Google sign-in could not be resumed in this browser tab. Please try again.");
    const j = await call("POST", "/auth/v1/token?grant_type=pkce", {
      auth:false,
      body:{auth_code:code, code_verifier:verifier},
    });
    setSession(toSession(j));
    store.set("memory.email", j.user.email || "");
  } catch (e) {
    oauthCallbackError = nice(e);
  }
}
async function boot(){
  if("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("./sw.js?v=memorychatroute20261225",{scope:"./"}).catch(()=>{});
  captureInviteLink();
  await completeGoogleCallback();
  await refreshLocal().catch(() => {});
  if (session) { if (Pin.has && crypto.subtle) { Lock.locked = false; lockNow(); } render(); await load(); await resumeInviteLink(); flush(); try { navigator.storage?.persist?.(); } catch {} }
  else render();
}
window.addEventListener("online", () => { S.offline = false; flush(); load(true); });
window.addEventListener("offline", () => { S.offline = true; if (session && !$(".modal")) render(); });
["pointerdown", "keydown", "touchstart"].forEach(ev => document.addEventListener(ev, () => { Lock.lastUse = Date.now(); }, {passive:true, capture:true}));
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") { Lock.hiddenAt = Date.now(); return; }
  if (!session) return;
  if (Pin.has && Lock.hiddenAt && Date.now() - Lock.hiddenAt > 60000) lockNow();
  load(true); flush();
});
setInterval(() => {
  if (!session || Lock.locked) return;
  if (Pin.has && Date.now() - Lock.lastUse > 5 * 60000) { lockNow(); return; }
  if (document.visibilityState === "visible") { flush(); if (!$(".modal") && !isTyping()) load(true); }
}, 60000);
boot();

