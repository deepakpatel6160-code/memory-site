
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
const isPhone = /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
const nice = e => {
  const m = String(e?.message || e);
  if (/invalid_code/.test(m)) return "That code is not valid. It may have expired or been used.";
  if (/already_connected/.test(m)) return "One of you is already connected to someone.";
  if (/own_code/.test(m)) return "That is your own code. Send it to the other person.";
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
  m.innerHTML = `<div class="in">${html}</div>`; document.body.append(m);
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
  let db = null, mem = {jobs:new Map(), notes:new Map(), kv:new Map(), files:new Map()}, ready = null, persistent = false;
  const open = () => ready ||= new Promise(res => {
    try {
      const r = indexedDB.open("memory-local", 1);
      r.onupgradeneeded = () => { for (const n of ["jobs", "notes", "kv", "files"]) r.result.createObjectStore(n, {keyPath:"id"}); };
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
    async clear(s2){ await open(); for (const s of s2 ? [s2] : ["jobs", "notes", "kv", "files"]) { if (db) await tx(s, "readwrite", o => o.clear()); else mem[s].clear(); } },
  };
})();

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
const S = {tab:"home", filter:"all", memories:[], albums:[], notifs:[], backups:[], profile:null, partner:null, connId:null, loading:false, error:null, offline:false, search:"", jobs:[], pendingNotes:[]};
const urls = new Map();   // storage path -> blob url (photos)
const signed = new Map(); // storage path -> {url, exp} (videos stream through signed links)
const uid = () => session.user.id;
const isMine = m => m.owner_id === uid();
const isFav = m => (m.favourites || []).some(f => f.user_id === uid());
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
  const my = ++loadSeq;
  if (!quiet) { S.loading = true; S.error = null; if (!isTyping()) render(); }
  try {
    const [profile, members, memories, albums, notifs, backups] = await Promise.all([
      rest("GET", "profiles", `?id=eq.${uid()}`),
      rest("GET", "connection_members", "?select=connection_id,user_id,profiles(display_name)"),
      fetchAll("memories", "?select=*,notes(title,body),shares(connection_id),favourites(user_id),memory_captions(user_id,body)&order=taken_at.desc,id.asc"),
      rest("GET", "albums", "?select=*,album_members(memory_id)&order=created_at.desc"),
      rest("GET", "notifications", "?order=created_at.desc&limit=50"),
      rest("GET", "backup_records", "?order=created_at.desc&limit=5"),
    ]);
    if (my !== loadSeq) return;
    S.profile = profile[0] || {display_name:"", notify_shared:true, notify_albums:true};
    const other = members.find(m => m.user_id !== uid());
    S.partner = other ? other.profiles?.display_name || "Partner" : null; S.connId = other ? other.connection_id : null;
    Object.assign(S, {memories, albums, notifs, backups, error:null, offline:false});
    DB.put("kv", {id:"snapshot", user:uid(), saved:Date.now(), data:{profile:S.profile, partner:S.partner, connId:S.connId, memories, albums, notifs, backups}}).catch(() => {});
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
  const job = {id, name:file.name, ext:e, blob:new Blob([buf], {type:MIME[e]}), size:file.size, sha:hash, caption:o.caption || "", location:o.location || null, takenAt:o.takenAt || new Date().toISOString(), share:!!o.share, status:"waiting", error:null, added:Date.now()};
  await DB.put("jobs", job); S.jobs.push(job); Q.onChange();
  return job;
}
async function uploadJob(job){
  const path = `${uid()}/${job.id}.${job.ext}`, mime = MIME[job.ext];
  await call("POST", `/storage/v1/object/${BUCKET}/${path}`, {body:job.blob, headers:{"content-type":mime, "x-upsert":"true"}, onProgress:p => { Q.prog[job.id] = p; Q.onChange(); }});
  try {
    await rest("POST", "memories", "?on_conflict=id", {id:job.id, owner_id:uid(), kind:mime.startsWith("video") ? "video" : "photo", caption:job.caption, storage_path:path, mime_type:mime, size_bytes:job.size, sha256:job.sha, location:job.location, taken_at:job.takenAt}, "return=minimal,resolution=ignore-duplicates");
  } catch (err) { if (!isRetryable(err)) await removeFiles([path]).catch(() => {}); throw err; }
  if (job.share && S.connId) await shareMemory(job.id);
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
async function createNoteRemote(id, title, body, takenAt){
  await rest("POST", "memories", "?on_conflict=id", {id, owner_id:uid(), kind:"note", caption:title, taken_at:takenAt}, "return=minimal,resolution=ignore-duplicates");
  await rest("POST", "notes", "?on_conflict=memory_id", {memory_id:id, title, body}, "return=minimal,resolution=merge-duplicates");
}
const NoteMoves = {};
async function pushNote(n){
  const version = n.v; let bases = null, notice = null;
  if (!n.created) {
    await createNoteRemote(n.id, n.title, n.body, n.takenAt);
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
      await createNoteRemote(id2, title2, n.body, n.takenAt);
      const c2 = await rest("GET", "memories", `?id=eq.${id2}&select=updated_at`);
      await DB.del("notes", n.id);
      await DB.put("notes", {...(typedMore ? f0 : n), id:id2, created:true, shared:false, share:false, dirty:typedMore, error:null, baseUpdated:c2[0]?.updated_at || null, baseTitle:title2, baseBody:n.body, title:typedMore ? f0.title : title2, v:typedMore ? f0.v : version});
      NoteMoves[n.id] = id2; toast("A note changed on another device, so your version was saved as a separate copy.");
      return;
    } else if (sameAsMine) bases = {baseUpdated:c.updated_at, baseTitle:n.title, baseBody:n.body};
    else {
      const r = await rest("PATCH", "memories", `?id=eq.${n.id}`, {caption:n.title, updated_at:new Date().toISOString()}, "return=representation");
      await rest("POST", "notes", "?on_conflict=memory_id", {memory_id:n.id, title:n.title, body:n.body}, "return=minimal,resolution=merge-duplicates");
      bases = {baseUpdated:r[0]?.updated_at || null, baseTitle:n.title, baseBody:n.body};
    }
  }
  if (n.share && !n.shared && S.connId) { await shareMemory(n.id); n.shared = true; }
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
const OPENERS = {queue:() => openQueue(), backup:() => openBackup(), storage:() => openStorage(), notifications:() => openNotifications(), calendar:() => openCalendar(), security:() => openSecurity()};
document.addEventListener("click", e => {
  const o = e.target.closest("[data-open]"); if (o) { OPENERS[o.dataset.open](); return; }
  if (e.target.closest("[data-act=retry]")) { load(); return; }
  const q = e.target.closest("[data-qa]"); if (q) { const [a, id] = q.dataset.qa.split(":"); if (a === "retry") retryJob(id); else dropJob(id); }
});
const unreadCount = () => S.notifs.filter(n => !n.read_at).length;

function render(){
  if (!session) { if (!$("#authform")) renderAuth(); return; }
  const y = window.scrollY;
  app.innerHTML = `<main class="wrap" id="view"></main><nav aria-label="Main">
    ${[["home","🏠","Home"],["shared","💞","Shared"],["add","＋","Add"],["albums","📔","Albums"],["profile","👤","Profile"]].map(([k,i,l]) =>
      k === "add" ? `<button class="plus" data-tab="add" aria-label="Add a memory">+</button>`
      : `<button class="${S.tab===k?"on":""}" data-tab="${k}" ${S.tab===k?'aria-current="page"':""}><span class="ic" aria-hidden="true">${i}</span>${l}</button>`).join("")}</nav>`;
  $$("nav button").forEach(b => b.onclick = () => { S.tab = b.dataset.tab; render(); window.scrollTo(0, 0); });
  ({home:renderHome, shared:renderShared, add:renderAdd, albums:renderAlbums, profile:renderProfile})[S.tab]($("#view"));
  updateQueueUI(); window.scrollTo(0, y);
}

function banner(){
  let h = "";
  if (S.offline) h += `<div class="err" role="status">Could not reach the MEMORY service. Saved copies remain available, and new items wait until the service responds.</div>`;
  const waiting = S.jobs.length + S.pendingNotes.length;
  if (waiting) h += `<button class="item" data-open="queue" style="margin-bottom:8px"><span style="font-size:22px" aria-hidden="true">⏳</span><span class="grow"><b>${waiting} waiting to upload</b><span class="muted">Tap to see progress</span></span></button>`;
  if (S.error) h += `<div class="err">${esc(S.error)} <button class="btn alt sm" data-act="retry">Retry</button></div>`;
  else if (S.loading && !S.memories.length) h += `<p class="muted">Loading…</p>`;
  const last = S.backups[0];
  if (S.memories.some(isMine) && (!last || Date.now() - new Date(last.created_at) > 30 * 864e5))
    h += `<button class="item" data-open="backup" style="margin-bottom:8px"><span style="font-size:22px" aria-hidden="true">🛟</span><span class="grow"><b>Back up your memories</b><span class="muted">${last ? "Your last backup was " + fmtDate(last.created_at) : "You have not made a backup yet"}</span></span></button>`;
  return h;
}

/* ============ sign in ============ */
function renderAuth(){
  let mode = "login", remembered = store.get("memory.email");
  const draw = (msg = "") => {
    const quick = mode === "login" && remembered;
    app.innerHTML = `<main class="wrap"><div class="logo" aria-hidden="true">📖</div><h1 class="center">MEMORY</h1><p class="center muted">Your moments, forever.</p>
    <div class="card" style="margin-top:20px"><form id="authform">
      ${mode==="signup" ? `<label for="name">Display name</label><input id="name" required maxlength="60" autocomplete="name">` : ""}
      ${quick ? `<p class="center" style="margin:0 0 8px"><b>Welcome back 💞</b><br><span class="muted">${esc(remembered)}</span></p><input id="email" type="hidden" value="${esc(remembered)}">`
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
        setSession(toSession(j)); store.set("memory.email", email); S.tab = "home"; await startApp();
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
    return (S.filter === "all" || (S.filter === "fav" ? isFav(m) : m.kind === S.filter)) &&
      (!q || [m.caption, n?.title, n?.body, m.location, localDay(m.taken_at)].join(" ").toLowerCase().includes(q));
  });
}
function card(m, extra = ""){
  const n = noteOf(m), label = m.caption || n?.title || fmtDate(m.taken_at);
  const t = m.kind === "note" ? `<div class="thumb note"><b>${esc(n?.title || "Untitled")}</b><br>${esc((n?.body || "").slice(0, 120))}</div>`
    : m.kind === "video" ? `<div class="thumb shim" data-vpath="${esc(m.storage_path)}"><span class="play" aria-hidden="true">▶ Video</span></div>`
    : `<div class="thumb shim" data-path="${esc(m.storage_path)}"></div>`;
  return `<div><button class="mem" data-id="${m.id}" aria-label="${esc(m.kind + ", " + label)}" style="width:100%">${t}<div class="cap"><b>${esc(label)}</b><span class="muted">${fmtDate(m.taken_at)} ${isFav(m)?'<span class="heart" aria-label="favourite">♥</span>':""} ${(m.shares||[]).length?"💞":""} ${m.pending?"⏳":""}</span></div></button>${extra}</div>`;
}
const cards = (list, empty = `Nothing here yet.<br>Add a memory with the + button.`) => list.length ? `<div class="grid">${list.map(m => card(m)).join("")}</div>` : `<div class="empty">${empty}</div>`;
const lazy = new IntersectionObserver(es => es.forEach(async e => {
  if (!e.isIntersecting) return; lazy.unobserve(e.target); const t = e.target;
  try {
    if (t.dataset.path) { const u = await fileUrl(t.dataset.path); t.classList.remove("shim"); t.innerHTML = `<img src="${u}" alt="" loading="lazy">`; }
    else if (t.dataset.vpath) { const u = await signedUrl(t.dataset.vpath); t.classList.remove("shim"); t.insertAdjacentHTML("afterbegin", `<video muted playsinline preload="metadata" src="${u}#t=0.1" aria-hidden="true"></video>`); }
  } catch { t.classList.remove("shim"); t.insertAdjacentHTML("afterbegin", "☁️"); }
}), {rootMargin:"250px"});
function wireCards(root, onOpen = openMemory){
  $$(".mem", root).forEach(c => c.onclick = () => onOpen(c.dataset.id));
  $$(".thumb[data-path],.thumb[data-vpath]", root).forEach(t => lazy.observe(t));
}

function renderHome(v){
  const mine = mems().filter(isMine);
  const hour = new Date().getHours(), greet = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  v.innerHTML = `<div class="hdr"><h2>${greet}${S.profile?.display_name ? ", " + esc(S.profile.display_name) : ""}</h2>
    <div class="row fit"><button class="iconbtn" data-open="calendar" aria-label="Calendar">📅</button><button class="iconbtn" data-open="notifications" aria-label="Notifications${unreadCount() ? ", " + unreadCount() + " new" : ""}">🔔${unreadCount() ? `<span class="badge">${unreadCount()}</span>` : ""}</button></div></div>
  <div class="card" style="background:var(--light)"><h3>Your Little World</h3><p class="muted" style="margin:2px 0 12px">All your favourite moments in one place.</p>
  <div class="row center"><div><h2>${mine.length}</h2>Memories</div><div><h2>${mine.filter(m=>m.kind==="photo").length}</h2>Photos</div><div><h2>${mine.filter(m=>m.kind==="video").length}</h2>Videos</div><div><h2>${mine.filter(m=>m.kind==="note").length}</h2>Notes</div></div></div>
  ${banner()}
  <input id="q" type="search" placeholder="Search captions, notes, places, dates" aria-label="Search" value="${esc(S.search)}">
  <div class="chips" role="group" aria-label="Filter">${[["all","All"],["photo","Photos"],["video","Videos"],["note","Notes"],["fav","Favourites"]].map(([k,l]) => `<button class="chip ${S.filter===k?"on":""}" data-f="${k}" aria-pressed="${S.filter===k}">${l}</button>`).join("")}</div>
  <div id="list">${cards(visible())}</div>`;
  $$(".chip", v).forEach(c => c.onclick = () => { S.filter = c.dataset.f; render(); });
  $("#q", v).oninput = e => { S.search = e.target.value; $("#list").innerHTML = cards(visible()); wireCards($("#list")); };
  wireCards(v);
}
function renderShared(v){
  if (!S.connId) { v.innerHTML = `<div class="empty"><h2>Just you, for now</h2><p>Connect with one person you trust to share selected memories.</p><button class="btn" id="c" style="max-width:260px;margin:0 auto">Connect</button></div>`; $("#c").onclick = () => { S.tab = "profile"; render(); }; return; }
  const list = mems().filter(m => !isMine(m) || (m.shares || []).length);
  v.innerHTML = `<h2>You &amp; ${esc(S.partner)}</h2><p class="muted">To share something you already have, open it and tap Share.</p>${banner()}${cards(list, "Nothing shared yet.")}`;
  wireCards(v);
}

/* ============ add ============ */
function queueHtml(){
  if (!S.jobs.length && !S.pendingNotes.length) return `<p class="muted">Nothing is waiting. Everything is saved.</p>`;
  return `<div class="list">${S.jobs.map(j => {
    const p = Math.round((Q.prog[j.id] || 0) * 100), st = j.status === "uploading" ? `Uploading ${p}%` : j.status === "failed" ? "Failed" : "Waiting";
    return `<div class="item" style="cursor:default"><span class="grow"><b>${esc(j.name)}</b><span class="muted">${fmtBytes(j.size)} · ${st}${j.error ? " · " + esc(j.error) : ""}</span>${j.status === "uploading" ? `<div class="bar"><div style="width:${p}%"></div></div>` : ""}</span>
      ${j.status === "failed" ? `<button class="btn alt sm" data-qa="retry:${j.id}">Retry</button>` : ""}${j.status !== "uploading" ? `<button class="btn danger sm" data-qa="drop:${j.id}" aria-label="Remove ${esc(j.name)}">Remove</button>` : ""}</div>`;
  }).join("")}${S.pendingNotes.map(n => `<div class="item" style="cursor:default"><span class="grow"><b>📝 ${esc(n.title || "Untitled note")}</b><span class="muted">${n.error ? "Not synced: " + esc(n.error) : "Saved on this phone, waiting to sync"}</span></span></div>`).join("")}</div>`;
}
function updateQueueUI(){
  $$(".qbox").forEach(b => b.innerHTML = queueHtml());
  const waiting = S.jobs.length + S.pendingNotes.length, bn = $$("[data-open=queue] b");
  bn.forEach(b => b.textContent = `${waiting} waiting to upload`);
}
Q.onChange = updateQueueUI;
const flushNow = async () => { while (Q.running) await sleep(150); await flush(); };

function renderAdd(v){
  v.innerHTML = `<h2>Add a memory</h2>
  <div class="card"><h3>Photos &amp; videos</h3>
  <label for="files">Choose files</label><input id="files" type="file" accept="image/*,video/*" multiple>
  <label for="cap">Caption</label><textarea id="cap" rows="2" maxlength="2000"></textarea>
  <label for="loc">Location (optional)</label><input id="loc" autocomplete="off">
  <label for="date">Date (leave empty to use each file's own date)</label><input id="date" type="date">
  ${S.connId ? `<label class="check"><input type="checkbox" id="share"> Share with ${esc(S.partner)} (otherwise private)</label>` : `<p class="muted">Connect with your person in Profile to share.</p>`}
  <label class="check"><input type="checkbox" id="small"> Save space: make very large photos smaller</label>
  <p class="muted" style="margin:0 0 8px">Off by default: photos are kept exactly as they are. Videos are never changed. Each file can be up to 50 MB.</p>
  <button class="btn" id="up">Save</button><div class="qbox" style="margin-top:12px" aria-live="polite"></div></div>
  <div class="card"><h3>Write a note</h3><p class="muted">A diary page. It saves on this phone as you type, then syncs.</p><button class="btn alt" id="nn">Open diary</button></div>`;
  $("#nn").onclick = () => openNote(null);
  $("#up").onclick = async () => {
    const files = [...$("#files").files]; if (!files.length) return toast("Choose photos or videos first");
    const btn = $("#up"); btn.disabled = true; let ok = 0; const bad = [];
    const date = $("#date").value, small = $("#small").checked;
    for (const orig of files) {
      try {
        const f = small ? await shrink(orig) : orig;
        await enqueue(f, {caption:$("#cap").value.trim(), location:$("#loc").value.trim() || null, share:$("#share")?.checked,
          takenAt:date ? new Date(date + "T12:00:00").toISOString() : new Date(orig.lastModified || Date.now()).toISOString()});
        ok++;
      } catch (e) { bad.push(`${orig.name}: ${nice(e)}`); }
    }
    $("#files").value = ""; btn.disabled = false;
    if (bad.length) { const box = document.createElement("div"); box.className = "err"; box.textContent = `${bad.length} not added:\n` + bad.join("\n"); $("#up").after(box); }
    if (ok) { toast(`${ok} added. Uploading…`); await flushNow(); await load(true); if (!bad.length && !S.jobs.length) { toast("All saved ✓"); S.tab = "home"; render(); } }
  };
}

/* ============ one memory ============ */
async function shareMemory(id){ if (!S.connId) throw new Error("Connect with your person first"); await rest("POST", "shares", "?on_conflict=memory_id,connection_id", {memory_id:id, connection_id:S.connId}, "return=minimal,resolution=ignore-duplicates"); }
const pickable = () => S.albums;

async function openMemory(id, ctx = {}){
  const m = memById(id); if (!m) return;
  const mine = isMine(m), n = noteOf(m), fav = isFav(m), shared = (m.shares || []).length > 0, local = !!m.local;
  const mo = modal(`<p><button class="btn alt sm" id="x">← Back</button></p>
    ${m.kind === "note" ? `<div class="card"><h2>${esc(n?.title || "Untitled")}</h2><p class="muted">${fmtDate(m.taken_at)}</p><div style="white-space:pre-wrap;line-height:1.7">${esc(n?.body)}</div></div>` : `<div id="media" class="shim" style="height:50vh;border-radius:18px"></div>`}
    <h3 style="margin-top:16px">${esc(m.kind !== "note" ? m.caption : "")}</h3>
    ${(m.memory_captions || []).map(c => `<p>“${esc(c.body)}” — ${c.user_id === uid() ? "you" : esc(S.partner)}</p>`).join("")}
    <p class="muted">📅 ${fmtDate(m.taken_at)}${m.location ? " · 📍 " + esc(m.location) : ""}${local ? "" : `<br>☁️ Uploaded ${fmtDate(m.created_at)}`}<br>${local ? "⏳ Saved on this phone. It will sync when you are online." : (mine ? "Owned by you" : "Shared by " + esc(S.partner)) + " · " + (shared ? "Shared between you two" : "Private to you")}${m.size_bytes ? " · " + fmtBytes(m.size_bytes) : ""}</p>
    ${local ? "" : `<div class="row wraprow" style="margin-top:12px">
      <button class="btn alt sm" id="fav" aria-pressed="${fav}">${fav ? "♥ Favourited" : "♡ Favourite"}</button>
      <button class="btn alt sm" id="cap">${mine ? "Edit caption" : "My caption"}</button>
      ${mine && S.connId ? `<button class="btn alt sm" id="sh">${shared ? "Stop sharing" : "Share with " + esc(S.partner)}</button>` : ""}
      ${!mine ? `<button class="btn sm" id="save">Save a copy</button>` : ""}
      <button class="btn alt sm" id="alb">Add to album</button>
      ${ctx.albumId ? `<button class="btn alt sm" id="rm">Remove from album</button>` : ""}
      ${m.storage_path ? `<button class="btn alt sm" id="dl">${isPhone ? "Save / Share" : "Download"}</button>` : ""}
      ${mine && m.kind === "note" ? `<button class="btn alt sm" id="ed">Edit note</button>` : ""}
      ${mine ? `<button class="btn danger sm" id="del">Delete</button>` : ""}</div>`}
    ${local ? `<div class="row wraprow" style="margin-top:12px"><button class="btn alt sm" id="ed">Edit note</button><button class="btn danger sm" id="del">Delete</button></div>` : ""}`);
  const close = () => mo.close(), act = async (fn, msg) => { try { await fn(); if (msg) toast(msg); close(); await load(true); } catch (e) { toast(nice(e)); } };
  $("#x", mo).onclick = close;
  if (m.kind !== "note") {
    const box = $("#media", mo), show = html => { box.classList.remove("shim"); box.style.height = ""; box.innerHTML = html; };
    (m.kind === "video" ? signedUrl(m.storage_path).then(u => show(`<video class="big" controls playsinline preload="metadata" src="${u}"></video>`)) : fileUrl(m.storage_path).then(u => show(`<img class="big" src="${u}" alt="${esc(m.caption)}">`)))
      .catch(e => { box.classList.remove("shim"); box.textContent = "Could not load: " + nice(e); });
  }
  const on = (sel, fn) => { const b = $(sel, mo); if (b) b.onclick = fn; };
  on("#fav", () => act(() => fav ? rest("DELETE", "favourites", `?user_id=eq.${uid()}&memory_id=eq.${id}`) : rest("POST", "favourites", "?on_conflict=user_id,memory_id", {user_id:uid(), memory_id:id}, "return=minimal,resolution=ignore-duplicates")));
  on("#cap", async () => {
    const current = mine ? m.caption : ((m.memory_captions || []).find(c => c.user_id === uid())?.body || "");
    const t = await ask({title:mine ? "Edit caption" : "Your caption", input:"Caption", value:current, multiline:true, ok:"Save"}); if (t == null) return;
    act(() => mine ? rest("PATCH", "memories", `?id=eq.${id}`, {caption:t.trim()}) : !t.trim() ? rest("DELETE", "memory_captions", `?memory_id=eq.${id}&user_id=eq.${uid()}`) : rest("POST", "memory_captions", "?on_conflict=memory_id,user_id", {memory_id:id, user_id:uid(), body:t.trim()}, "return=minimal,resolution=merge-duplicates"));
  });
  on("#sh", async () => { if (await confirmBox(shared ? `${S.partner} will no longer see it. Copies they already saved stay with them.` : `${S.partner} will be able to see it and save a copy.`, shared ? "Stop sharing" : "Share")) act(() => shared ? rest("DELETE", "shares", `?memory_id=eq.${id}`) : shareMemory(id), shared ? "Sharing stopped" : "Shared"); });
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
  if (m.kind === "note") await rest("POST", "notes", "", {memory_id:id, title:n?.title || "", body:n?.body || ""}, "return=minimal");
  await rest("POST", "saved_memories", "", {memory_id:id, user_id:uid(), source_memory_id:m.id}, "return=minimal");
}

/* ============ diary ============ */
async function openNote(existing){
  const id = existing?.id || uuid(), n0 = existing ? noteOf(existing) : null; let rec = await DB.get("notes", id);
  if (!rec || !rec.dirty) rec = {id, title:n0?.title || "", body:n0?.body || "", takenAt:existing?.taken_at || new Date().toISOString(), created:!!existing && !existing.local, baseUpdated:existing?.updated_at || null, baseTitle:n0?.title || "", baseBody:n0?.body || "", share:false, shared:(existing?.shares || []).length > 0, v:0, dirty:false};
  let timer, syncing = Promise.resolve();
  const mo = modal(`<p><button class="btn alt sm" id="x">Done</button></p><div class="card">
    <p class="muted">${fmtDate(rec.takenAt)}</p><input class="title" id="t" placeholder="Title" aria-label="Title" maxlength="200" value="${esc(rec.title)}">
    <textarea class="diary" id="b" placeholder="Dear diary…" aria-label="Your note">${esc(rec.body)}</textarea>
    ${S.connId && !rec.shared ? `<label class="check"><input type="checkbox" id="s" ${rec.share ? "checked" : ""}> Share with ${esc(S.partner)}</label>` : ""}
    <p class="muted" id="st" role="status">${rec.dirty ? "Not synced yet" : "Saved automatically"}</p></div>`, {onClose:() => { clearTimeout(timer); }});
  const st = t => { const e = $("#st", mo); if (e) e.textContent = t; };
  const local = async () => {
    if (NoteMoves[rec.id]) { const r2 = await DB.get("notes", NoteMoves[rec.id]); if (r2) { rec = r2; $("#t", mo).value = r2.title; } }
    const title = $("#t", mo).value, body = $("#b", mo).value; if (!title.trim() && !body.trim() && !rec.created) return false;
    rec.title = title; rec.body = body; rec.share = !!$("#s", mo)?.checked; await saveNoteLocal(rec); return true;
  };
  const sync = () => { syncing = syncing.then(async () => {
    const f = await DB.get("notes", rec.id); if (!f || !f.dirty) { st("Saved ✓"); return; }
    if (!navigator.onLine) { st("Saved on this phone. It will sync when you are online."); return; }
    st("Syncing…"); await flushNow(); const g = await DB.get("notes", NoteMoves[rec.id] || rec.id);
    st(!g || !g.dirty ? "Saved ✓" : g.error ? "Saved on this phone. Not synced: " + g.error : "Saved on this phone. It will sync when you are online.");
  }); return syncing; };
  const queue = () => { clearTimeout(timer); st("Typing…"); timer = setTimeout(async () => { if (await local()) { st("Saved on this phone"); sync(); } else st("Saved automatically"); }, 700); };
  ["#t", "#b", "#s"].forEach(s => { const el = $(s, mo); if (el) el.oninput = el.onchange = queue; });
  $("#x", mo).onclick = async () => { clearTimeout(timer); await local(); await sync(); mo.close(); load(true); };
  if (!isPhone) $("#b", mo).focus();
}

/* ============ albums ============ */
const albumItems = a => (a.album_members || []).map(x => memById(x.memory_id)).filter(Boolean);
function albumCover(a){ const c = a.cover_memory_id ? memById(a.cover_memory_id) : albumItems(a).find(m => m.kind === "photo"); return c && c.kind === "photo" ? c.storage_path : null; }
function renderAlbums(v){
  v.innerHTML = `<div class="hdr"><h2>Albums</h2><button class="btn sm" id="na">+ New album</button></div>${banner()}
  ${S.albums.length ? `<div class="list" style="margin-top:12px">${S.albums.map(a => { const cov = albumCover(a);
    return `<button class="item" data-alb="${a.id}"><span class="cov" ${cov ? `data-path="${esc(cov)}"` : ""} aria-hidden="true">${cov ? "" : "📔"}</span><span class="grow"><b>${esc(a.name)}</b><span class="muted">${(a.album_members || []).length} memories ${a.connection_id ? "· 💞 shared" : "· private"}${a.owner_id !== uid() ? " · by " + esc(S.partner) : ""}</span></span><span aria-hidden="true">›</span></button>`; }).join("")}</div>`
  : `<div class="empty">No albums yet.<br>Group your favourite moments together.</div>`}`;
  $$("[data-alb]", v).forEach(b => b.onclick = () => openAlbum(b.dataset.alb));
  $$(".cov[data-path]", v).forEach(c => lazy.observe(c));
  $("#na", v).onclick = () => editAlbum(null);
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
  const mo = modal(`<p><button class="btn alt sm" id="x">← Back</button></p><h2>${esc(a.name)}</h2><p class="muted">${esc(a.description)}</p>
    <p class="muted">${items.length} memories · ${shared ? "💞 shared album" : "private album"}${owner ? "" : " · by " + esc(S.partner)}</p>
    <div class="row wraprow" style="margin:10px 0 14px"><button class="btn sm" id="add">+ Add memories</button>${owner ? `<button class="btn alt sm" id="ed">Edit</button><button class="btn danger sm" id="del">Delete album</button>` : ""}</div>
    ${items.length ? `<div class="grid">${items.map(m => card(m, `<div class="row" style="margin-top:6px"><button class="btn alt sm" data-rm="${m.id}" style="flex:1">Remove</button>${owner && m.kind === "photo" ? `<button class="btn alt sm" data-cv="${m.id}" style="flex:1" ${a.cover_memory_id === m.id ? "disabled" : ""}>${a.cover_memory_id === m.id ? "Cover ✓" : "Make cover"}</button>` : ""}</div>`)).join("")}</div>` : `<div class="empty">This album is empty.</div>`}`);
  const refresh = async () => { await load(true); mo.close(); openAlbum(id); };
  $("#x", mo).onclick = () => mo.close();
  wireCards(mo, mid => openMemory(mid, {albumId:id}));
  $$("[data-rm]", mo).forEach(b => b.onclick = async () => { try { await rest("DELETE", "album_members", `?album_id=eq.${id}&memory_id=eq.${b.dataset.rm}`); toast("Removed. The memory itself is not deleted."); refresh(); } catch (e) { toast(nice(e)); } });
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
        const t = m.kind === "note" ? `<div class="thumb note"><b>${esc(n?.title || "Untitled")}</b></div>` : m.kind === "video" ? `<div class="thumb shim" data-vpath="${esc(m.storage_path)}"><span class="play">▶ Video</span></div>` : `<div class="thumb shim" data-path="${esc(m.storage_path)}"></div>`;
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
      ${S.albums.length ? `<div class="list">${S.albums.map(a => `<button class="item" data-a="${a.id}"><span class="grow"><b>${esc(a.name)}</b><span class="muted">${a.connection_id ? "💞 shared" : "private"}</span></span></button>`).join("")}</div>` : `<div class="empty">You have no albums yet. Create one in the Albums tab.</div>`}`, {onClose:() => resolve(chosen)});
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
    return n.type === "shared_memory" ? `${esc(S.partner || "Your person")} shared ${m ? "“" + esc(m.caption || noteOf(m)?.title || fmtDate(m.taken_at)) + "”" : "a memory"} with you`
      : n.type === "invitation_accepted" ? `You are now connected with ${esc(S.partner || "your person")} 💞` : "An album you share was updated";
  };
  const mo = modal(`<p class="row"><button class="btn alt sm fit" id="x">← Back</button><button class="btn alt sm fit" id="all">Mark all read</button></p><h2>Notifications</h2>
    <p class="muted">Alerts show here while MEMORY is open. A web app cannot send alerts to a locked phone.</p>
    <div class="list" style="margin-top:12px" id="nl"></div>`);
  const draw = () => { $("#nl", mo).innerHTML = S.notifs.length ? S.notifs.map(n => `<button class="item ${n.read_at ? "" : "unread"}" data-n="${n.id}"><span class="grow"><b style="white-space:normal">${text(n)}</b><span class="muted">${fmtDateTime(n.created_at)}</span></span>${n.read_at ? "" : '<span class="pill">new</span>'}</button>`).join("") : `<div class="empty">Nothing yet.</div>`;
    $$("[data-n]", mo).forEach(b => b.onclick = async () => { const n = S.notifs.find(x => x.id === b.dataset.n); if (!n.read_at) { n.read_at = new Date().toISOString(); rest("PATCH", "notifications", `?id=eq.${n.id}`, {read_at:n.read_at}).catch(() => {}); }
      if (n.type === "shared_memory" && memById(n.entity_id)) openMemory(n.entity_id); else draw(); }); };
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
  const cached = (await DB.all("files").catch(() => [])).reduce((s, f) => s + (f.size || 0), 0), pct = Math.min(100, total / FREE_BYTES * 100);
  let persisted = null; try { persisted = await navigator.storage?.persisted?.(); } catch {}
  const big = [...mine].filter(m => m.storage_path).sort((a, b) => b.size_bytes - a.size_bytes).slice(0, 5);
  const mo = modal(`<p><button class="btn alt sm" id="x">← Back</button></p><h2>Storage</h2>
    <div class="card"><h3>Your files in the cloud</h3><p style="font-size:22px;margin:6px 0"><b>${fmtBytes(total)}</b> <span class="muted">of the free 1 GB that you and your partner share</span></p>
      <div class="bar" role="progressbar" aria-valuenow="${Math.round(pct)}" aria-valuemin="0" aria-valuemax="100"><div style="width:${pct}%"></div></div>
      <div class="stat"><span>Photos</span><b>${fmtBytes(bytes("photo"))}</b></div><div class="stat"><span>Videos</span><b>${fmtBytes(bytes("video"))}</b></div><p class="muted">Your partner's files count towards the same 1 GB, so the real total is higher.</p></div>
    ${big.length ? `<div class="card"><h3>Biggest files</h3><div class="list" style="margin-top:8px">${big.map(m => `<button class="item" data-b="${m.id}"><span class="grow"><b>${esc(m.caption || fmtDate(m.taken_at))}</b><span class="muted">${m.kind} · ${fmtDate(m.taken_at)}</span></span><b>${fmtBytes(m.size_bytes)}</b></button>`).join("")}</div></div>` : ""}
    <div class="card"><h3>Saved on this phone</h3><p class="muted">Pictures you opened are kept here so they load fast and work offline: <b>${fmtBytes(cached)}</b>. This is only a copy. Clearing it never deletes a memory.</p>
      <button class="btn alt" id="cc">Clear saved pictures</button>
      <p class="muted" style="margin-top:12px">${persisted ? "✓ Your browser promises to keep this app's data." : persisted === false ? "The browser may clear this app's data when the phone is short on space. Your memories stay safe in the cloud." : ""}</p>
      ${persisted === false && navigator.storage?.persist ? `<button class="btn alt" id="ps">Ask the browser to keep it</button>` : ""}</div>`);
  $("#x", mo).onclick = () => mo.close();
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
      pin = ""; msg = r.message || "Try again"; draw();
    };
    const press = k => { if (busy) return; if (k === "back") pin = pin.slice(0, -1); else if (k === "ok") return submit(); else if (pin.length < 6) pin += k; draw(); };
    const key = e => { if (/^\d$/.test(e.key)) press(e.key); else if (e.key === "Backspace") press("back"); else if (e.key === "Enter") submit(); else if (e.key === "Escape" && cancel) done(null); };
    const draw = () => {
      el.innerHTML = `<div class="logo" style="margin:0 auto 8px" aria-hidden="true">🔒</div><h2>${esc(title)}</h2><p class="muted" role="status" style="min-height:20px;text-align:center">${esc(msg)}</p>
        <div class="dots" aria-label="${pin.length} digits entered">${Array.from({length:Math.max(4, pin.length)}, (_, i) => `<i class="${i < pin.length ? "f" : ""}"></i>`).join("")}</div>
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
  v.innerHTML = `<div class="center"><div class="logo" style="margin:8px auto" aria-hidden="true">👤</div><h2>${esc(S.profile?.display_name)}</h2><p>${esc(session.user.email)}</p><p class="muted">Member since ${fmtDate(session.user.created_at)}</p></div>${banner()}
  <div class="card"><h3>Connection</h3>${S.connId ? `<p>💞 Connected with <b>${esc(S.partner)}</b>. Only the two of you can be in this connection.</p><button class="btn danger" id="dis">Disconnect</button>` : `
    <p class="muted">The code works once and expires after 24 hours. Send it only to them.</p><button class="btn" id="mk">Create invitation code</button><div id="code"></div>
    <hr style="border:0;border-top:1px solid var(--border);margin:16px 0"><label for="ic">Have a code?</label><input id="ic" autocapitalize="characters" autocomplete="off" placeholder="Invitation code"><button class="btn alt" id="jn">Continue</button>`}</div>
  <div class="card"><h3>Notifications</h3><label class="check"><input type="checkbox" id="n1" ${S.profile?.notify_shared !== false ? "checked" : ""}> When ${esc(S.partner || "my person")} shares a memory</label><label class="check"><input type="checkbox" id="n2" ${S.profile?.notify_albums !== false ? "checked" : ""}> When a shared album changes</label><p class="muted">They appear under the 🔔 on Home.</p></div>
  <div class="card"><h3>Your data</h3><div class="list">
    <button class="item" data-open="security"><span class="grow"><b>🔒 PIN lock</b><span class="muted">${Pin.has ? "On" : "Off"}</span></span>›</button>
    <button class="item" data-open="storage"><span class="grow"><b>💾 Storage</b><span class="muted">How much space you use</span></span>›</button>
    <button class="item" data-open="backup"><span class="grow"><b>🛟 Backup &amp; restore</b><span class="muted">${S.backups[0] ? "Last backup " + fmtDate(S.backups[0].created_at) : "No backup yet"}</span></span>›</button>
    <button class="item" data-open="queue"><span class="grow"><b>⏳ Waiting to upload</b><span class="muted">${S.jobs.length + S.pendingNotes.length} items</span></span>›</button></div></div>
  <div class="card"><h3>Account</h3><button class="btn alt" id="nm">Change display name</button><button class="btn alt" id="pw">Change password</button><button class="btn" id="out">Log out</button><button class="btn danger" id="delacc" style="margin-top:16px">Delete my account</button></div>
  <p class="muted center">Photos are private to you until you share them. They are stored privately but not end-to-end encrypted.</p>`;
  const run = async fn => { try { await fn(); } catch (e) { toast(nice(e)); } };
  const mk = $("#mk", v); if (mk) mk.onclick = () => run(async () => { const c = await rpc("create_invitation"); $("#code", v).innerHTML = `<div class="code">${esc(c)}</div><button class="btn alt sm" id="cp">Copy code</button>`; $("#cp").onclick = () => navigator.clipboard?.writeText(c).then(() => toast("Copied")); });
  const jn = $("#jn", v); if (jn) jn.onclick = () => run(async () => {
    const code = $("#ic", v).value.trim(); if (!code) return;
    const name = await rpc("preview_invitation", {p_code:code});
    if (await ask({title:`Invitation from ${name}`, message:"Connecting does not share anything by itself. You choose each memory you share.", ok:"Accept", cancel:"Not now"})) { await rpc("accept_invitation", {p_code:code}); toast("Connected 💞"); await load(true); }
    else if (await ask({message:"Reject this invitation?", ok:"Reject", danger:true})) { await rpc("reject_invitation", {p_code:code}); toast("Rejected"); }
  });
  const dis = $("#dis", v); if (dis) dis.onclick = () => run(async () => { if (await confirmBox("Disconnect? Sharing stops for both of you. Each keeps their own memories and saved copies.", "Disconnect", true)) { await rpc("disconnect"); await load(true); } });
  const prefs = () => run(async () => { await rest("PATCH", "profiles", `?id=eq.${uid()}`, {notify_shared:$("#n1", v).checked, notify_albums:$("#n2", v).checked}); S.profile.notify_shared = $("#n1", v).checked; S.profile.notify_albums = $("#n2", v).checked; });
  $("#n1", v).onchange = $("#n2", v).onchange = prefs;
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
  await DB.clear(); Object.assign(S, {memories:[], albums:[], notifs:[], backups:[], profile:null, partner:null, connId:null, jobs:[], pendingNotes:[], tab:"home"});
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
  render(); load(); try { navigator.storage?.persist?.(); } catch {}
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
  await completeGoogleCallback();
  await refreshLocal().catch(() => {});
  if (session) { if (Pin.has && crypto.subtle) { Lock.locked = false; lockNow(); } render(); load(); flush(); try { navigator.storage?.persist?.(); } catch {} }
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

