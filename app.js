/*
 MEMORY UI kit  (design is final; the data is fake)
 ---------------------------------------------------
 What this file is: MEMORY's English web app. Account and friend data come from Supabase.
 How it is built (no framework, no build step):
   S        the app state loaded from Supabase.
   save()   writes only local display preferences.
   SC.*     one function per screen. Each returns an HTML string. render() puts it on the page.
   A.*      one function per button. A button says data-a="name" and A.name(value) runs.
   t(key)   every visible word is in the W dictionary (English only).
   PHOTOS   person id -> picture URL. Fill it from Supabase signed URLs. No photo = a drawn face made from the id.
 Do NOT change the look: colours, spacing, fonts and shapes are decided. Replace only what S / save() / A.* do.
 CHATGPT_BRIEF.md (in the zip) lists, for every A.* action, which database call replaces it.
*/
'use strict';
/* ---------- words ---------- */
const W={
en:{home:'Home',friends:'Friends',albums:'Albums',profile:'Profile',chats:'Chats',hello:'Hello',all:'All',photos:'Photos',notes:'Notes',favs:'Favourites',relive:'Relive',ago:'On this day',agoSub:'A memory from this date',newMem:'New memory',photo:'Photo',note:'Note',choose:'Choose from phone',caption:'Write something to remember…',who:'Who can see this?',selAll:'Select all',only:'Only you can see this',shared:'Shared with {n}',saveMe:'Save for me only',saveShare:'Save and share with {n}',search:'Search',invite:'Add a friend',typing:'typing…',msg:'Message',space:'Our space',saveOur:'Save to our memories',saved:'Saved to memories',reply:'Reply',copy:'Copy',star:'Star',edit:'Edit',delMe:'Delete for me',delBoth:'Delete for both',cancel:'Cancel',undo:'Undo',deleted:'Deleted',seen:'Seen',theme:'Theme',size:'Text size',lang:'Language',pin:'PIN lock',setPin:'Set a 4-digit PIN',lockNow:'Lock now',hide:'Hide message previews',reset:'Reset',intro:'Show intro again',create:'Create your account',next:'Next',h1:'Keep every moment, with the people who were there.',h2:'Chat privately. Turn any photo into a memory.',h3:'You choose who sees each memory. Nobody else.',notif:'Notifications',code:'Your invite code',newCode:'Make a new code',ask:'Ask me first',waiting:'Waiting for answers',sim:'Share this code with a friend',approve:'Approve',decline:'Decline',wants:'wants to connect with you',connected:'You are connected with {n}',you:'You',from:'From {n}',del:'Delete',fav:'Favourite',replies:'Replies',gallery:'Shared memories',starred:'Starred messages',wall:'Chat wallpaper',block:'Block and remove',empty:'Nothing here yet. Make today the first one.',only2:'Each chat is between you and one friend',newMsg:'New message',enterPin:'Enter your PIN',wrong:'That PIN is not right',save:'Save',name:'Your name',pickOne:'Choose a photo first',close:'Close',unshared:'{n} can no longer see this',morn:'Good morning',aft:'Good afternoon',eve:'Good evening',day:'On this day',swipe:'Swipe the photo for more'}};
Object.assign(W.en,{googleSignIn:'Continue with Google',haveAcc:'I have an account',privLine:'Private by design. Each friend link is only between two people.',wantsN:'{n} wants to connect',usedCode:'Used your code. Nothing is shared yet.',usedCodeN:'{n} used your code {c}.',review:'Review',nFriends:'{n} friends',connectedAgo:'Connected {n}',nShared:'{n} shared',nothingYet:'Nothing yet',nobodySees:'Nobody can see who else you are friends with',noFriends:'No friends yet',noFriendsSub:'Add your first friend with an invite code.',friendsSince:'Friends since {n}',shareSomething:'Share memory',fromThem:'From them',fromMe:'From me',removeFriend:'Remove friend',removeQ:'Remove {n}?',removeTxt:'You will stop seeing each other’s shared memories and messages. Your own memories stay with you.',remove:'Remove',shareBtn:'Share',makeCode:'Make a new code',askSub:'Nobody connects until you approve them.',careful:'Be careful.',warn:'Anyone who has this code can ask to connect until you cancel it. Send it only to the person you mean.',nOpen:'{n} open',madeAgo:'Made {n}',haveCode:'Have a friend’s code?',codePh:'XXXX-XXXX-XXXX',connect:'Connect',badCode:'That code did not work. Check it and try again.',tooMany:'Too many tries. Please wait an hour and try again.',joinWants:'{n} wants to connect with you',joinSub:'Connecting shares nothing by itself. You choose what to share, one memory at a time.',reqSent:'Request sent',reqSentSub:'{n} needs to approve it. Nothing is shared until then.',oldestCancelled:'Your oldest code was cancelled. Up to 5 codes can be open.',codeCopied:'Code copied',linkCopied:'Link copied',codeCancelled:'Code cancelled',qrHint:'Your friend scans this with the phone camera.',shareText:'Join me on memory. This link is only for you.',notNow:'Not now',blockB:'Block',blockedN:'{n} was blocked',approveNote:'Connecting shares nothing by itself. You choose what to share, one memory at a time. {n} never sees your other friends.',yourPhoto:'Your profile photo',cropHint:'Drag to move. Slide to zoom. Saved as a small square picture.',zoom:'Zoom',takePhoto:'Take photo',choosePhoto:'Choose photo',savePhoto:'Save photo',removePhoto:'Remove photo, use drawn face',photoSaved:'Photo saved',photoRemoved:'Photo removed',photoBig:'That picture is too big. Choose one under 25 MB.',photoBad:'That picture could not be opened. Try a JPG or PNG.',onlyFriendsPhoto:'Only friends see your photo',changePhoto:'Change profile photo',appLock:'App lock (PIN)',off:'Off',on:'On',online:'Show when I am online',onlineSub:'Off. Only inside one chat, never in lists.',typingSeen:'Typing and seen',typingSub:'Visible only to that one friend.',alertsT:'Phone alerts',alertsSub:'A ping for new messages and shared memories',storage:'Storage',storageUsed:'{a} MB of {b} GB used',privacyT:'Privacy and safety',signOut:'Sign out',delAcct:'Delete my account',resetKit:'Reset sample data (UI kit only)',privP1:'Only you and the friends you choose can see your memories. Each friend link is between exactly two people.',privP2:'Nobody can see who else you are friends with.',privP3:'Messages are protected on their way and when stored, but they are not end-to-end encrypted. The person who runs this app’s database could technically read them.',privP4:'You can remove a friend, block someone or delete your account whenever you want.',delTitle:'Delete your account?',delTxt:'Your memories, messages and photos are deleted for good. Type DELETE to confirm.',delGo:'Delete everything',alertsTitle:'Turn on phone alerts',alertsS1:'1. Open this site in Safari, tap Share, then Add to Home Screen.',alertsS2:'2. Open memory from your Home Screen.',alertsS3:'3. Tap the button below and allow notifications.',alertsGo:'Allow alerts',alertsDone:'Alerts are on',alertsBlocked:'Alerts are blocked on this phone. Open Settings, then Notifications, then memory, and turn them on.',createTitle:'Create your account',suName:'Your name',suEmail:'Email',suPass:'Password (8 or more characters)',createGo:'Create account',haveAccLink:'I already have an account',passShort:'Use at least 8 characters.',emailBad:'Enter a valid email.',nameNeed:'Enter your name.',joinAfter:'After you sign up we will open the invite you received.',emailOnly:'Your email is only used to sign in.',welcomeBack:'Welcome back',notYou:'Not you?',password:'Password',show:'Show',hideP:'Hide',signIn:'Sign in',forgot:'Forgot password?',cantConnect:'Cannot connect?',testConn:'Test connection',testConnSub:'tells you if the server is reachable.',forgotTitle:'Reset your password',forgotSend:'Send reset link',forgotDone:'If that email has an account, a link is on its way.',connOk:'Server reached. Sign-in should work.',connChecking:'Checking…',offlineB:'You are offline. Messages will send when you are back.',noChats:'No chats yet',noChatsSub:'Add a friend to start chatting.',create:'Create my account'});
const t=(k,n)=>(W[S.lang][k]||W.en[k]).replace('{n}',n);

/* ---------- themes ---------- */
const TH={Berry:['#FFF7F9','#FFFFFF','#2B1B2E','#6E5A72','#B02E66','#7443BD','#FFFFFF','#F3EAF2','#2A1336'],
Ocean:['#F4F9FD','#FFFFFF','#10263A','#4F6578','#14619F','#0B7075','#FFFFFF','#E6F0F8','#0E2A44'],
Forest:['#F5FAF4','#FFFFFF','#17301C','#536A57','#2B6E3D','#176B5E','#FFFFFF','#E7F1E5','#15321D'],
Sunset:['#FFF8F2','#FFFFFF','#33200F','#75604E','#AD4610','#B0305C','#FFFFFF','#F8EBE0','#3A1D10'],
Lavender:['#F8F6FF','#FFFFFF','#231B3D','#615980','#6440C4','#9B368F','#FFFFFF','#EDE9FA','#241A47'],
Midnight:['#121118','#1E1C27','#F1EEF8','#AFA9C2','#B9A4FF','#F29AC2','#17122B','#2A2736','#221F2E']};

/* ---------- drawings ---------- */
let gid=0;const id=()=>'g'+(gid++);
const svg=(vb,i,label)=>`<svg width="100%" height="100%" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" style="display:block" ${label?`role="img" aria-label="${label}"`:'aria-hidden="true"'}>${i}</svg>`;
const stars=a=>a.map(([x,y,r],i)=>`<circle class="tw" style="animation-delay:${-i*.7}s" cx="${x}" cy="${y}" r="${r}" fill="#FFF1C9"/>`).join('');
const grd=(i,stops)=>`<linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1">${stops.map(([o,c])=>`<stop offset="${o}" stop-color="${c}"/>`).join('')}</linearGradient>`;
const ART={
sunset(){const a=id(),b=id();return svg('0 0 360 240',`<defs>${grd(a,[[0,'#3B2470'],[.45,'#B4508C'],[.75,'#F48A7A'],[1,'#FFD29A']])}${grd(b,[[0,'#8A4C8C'],[1,'#33204F']])}</defs><rect width="360" height="240" fill="url(#${a})"/>${stars([[30,24,1.5],[130,20,1.5],[300,30,1]])}<g class="sun"><circle cx="244" cy="128" r="62" fill="#FFE3A8" opacity=".28"/><circle cx="244" cy="128" r="42" fill="#FFEAB5"/></g><g class="fly" fill="none" stroke="#2A1640" stroke-width="2" stroke-linecap="round"><path d="M0 58q7-7 14 0q7-7 14 0M36 74q5-5 10 0q5-5 10 0"/></g><path d="M0 134q50-30 96-2q30-18 60 2z" fill="#5E2F6E"/><rect y="132" width="360" height="108" fill="url(#${b})"/><g stroke="#FFD09A" stroke-width="4" stroke-linecap="round"><path class="shim" d="M204 142h80"/><path class="shim" style="animation-delay:-1s" d="M218 154h52"/><path class="shim" style="animation-delay:-2s" d="M232 167h26"/><path class="shim" style="animation-delay:-.5s" d="M196 182h40"/></g><path d="M0 196q90-34 200-6t160-8v58H0z" fill="#24123A"/><g fill="#160A26"><circle cx="112" cy="138" r="13"/><path d="M92 194q0-40 20-40t20 40z"/><circle cx="148" cy="142" r="12"/><path d="M130 194q0-36 18-36t18 36z"/></g>`,'Friends watching a sunset')},
tent(){const a=id();return svg('0 0 240 240',`<defs>${grd(a,[[0,'#17153F'],[1,'#4B3A86']])}</defs><rect width="240" height="240" fill="url(#${a})"/>${stars([[24,30,2],[62,58,1.5],[100,22,2],[214,86,2],[40,96,1.5]])}<circle cx="156" cy="46" r="19" fill="#FFF1C9"/><circle cx="165" cy="40" r="17" fill="#241F55"/><path d="M-10 170l70-64l50 46l44-36l96 70v60H-10z" fill="#332C68"/><path d="M0 184q100-24 240 0v56H0z" fill="#141231"/><path d="M44 196l58-86l60 86z" fill="#F07C62"/><path d="M102 134l-22 62h44z" fill="#FFD58A"/><path d="M176 200l24-9M176 191l24 9" stroke="#8A5A3C" stroke-width="5" stroke-linecap="round"/><circle class="tw" cx="188" cy="182" r="30" fill="#FFB14A" opacity=".2"/><path class="fire" d="M188 192c-15-6-6-20 0-30c2 12 18 18 0 30z" fill="#FFB14A"/><path class="fire" style="animation-delay:-.2s" d="M188 192c-6-3-3-9 0-14c1 5 8 8 0 14z" fill="#FFE7A8"/><path class="shoot" d="M222 14l-26 17" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,'Tent under a starry sky')},
chai(){return svg('0 0 200 200',`<rect width="200" height="200" fill="#F7CBA4"/><circle cx="160" cy="44" r="40" fill="#FFE1B8"/><rect y="130" width="200" height="70" fill="#9E5A3A"/><path d="M34 104h56l-7 46q-2 8-10 8H51q-8 0-10-8z" fill="#FFF6EC"/><ellipse cx="62" cy="105" rx="28" ry="7" fill="#B9773F"/><path d="M112 112h56l-7 46q-2 8-10 8h-22q-8 0-10-8z" fill="#E0657F"/><ellipse cx="140" cy="113" rx="28" ry="7" fill="#C48449"/><path class="steam" d="M54 88q-10-13 0-25t0-22M72 90q-8-11 0-21M138 94q-10-13 0-25t0-22" fill="none" stroke="#FFF6EC" stroke-width="4" stroke-linecap="round"/>`,'Two cups of chai')},
kites(){const a=id();return svg('0 0 300 300',`<defs>${grd(a,[[0,'#7FB6E6'],[.6,'#F7B7B0'],[1,'#FFDFAE']])}</defs><rect width="300" height="300" fill="url(#${a})"/><circle cx="66" cy="170" r="36" fill="#FFF0B8"/><g class="sway"><path d="M170 50l34 36l-34 42l-34-42z" fill="#D24C74"/><path d="M170 128q-28 44 8 80t-16 50" fill="none" stroke="#7B2748" stroke-width="1.6"/></g><g class="sway" style="animation-delay:-1.2s"><path d="M252 110l22 25l-22 28l-22-28z" fill="#3E72B0"/></g><g class="sway" style="animation-delay:-2.1s"><path d="M80 60l17 19l-17 21l-17-21z" fill="#3E8A6A"/></g><path d="M0 300v-60h40v-22h34v32h32v-48h28v40h40v-24h44v36h30v-50h34v34h18v62z" fill="#5A3568"/>`,'Kites over the city')},
mount(){return svg('0 0 200 200',`<rect width="200" height="200" fill="#A9D8EE"/><circle cx="152" cy="46" r="20" fill="#FFF2B8"/><path d="M-10 160L66 58l74 102z" fill="#3F6C94"/><path d="M66 58l-22 30l12-5l9 9l11-10l11 7z" fill="#F4FAFF"/><path d="M64 170l76-92l80 92z" fill="#2C5378"/><rect y="156" width="200" height="44" fill="#2F6F55"/><path d="M26 188l14-36l14 36zM146 192l16-42l16 42z" fill="#1D4A39"/>${[[20,30],[60,10],[96,52],[128,22],[170,70],[44,78],[186,16],[112,96]].map(([x,y],i)=>`<circle class="snow" style="animation-delay:${-i*.6}s" cx="${x}" cy="${y}" r="2.4" fill="#fff"/>`).join('')}`,'Snowy mountains')}};
const PEOPLE={Aanya:['#FFB7C9','#2A1630','#E8A987','long','#7443BD'],Kabir:['#A9D3F0','#231A1E','#C98E68','short','#14619F'],Riya:['#BFE3CF','#4A2418','#EDB796','bun','#2B6E3D'],Dev:['#FFD3A6','#1E1410','#B97E5B','curly','#AD4610'],Meera:['#D4C5F2','#3A1E2E','#D9A07C','bob','#B02E66'],Me:['#FFE3A8','#1C1418','#D39A74','short','#2A1336'],Neel:['#BDE4E8','#2B1A10','#CF9670','curly','#0B7075']};
/* DATA: PHOTOS maps a person id (or name) to a picture URL. The real app fills it from Supabase signed URLs. Without a photo, a drawn face is made from a hash of the id, so every person always looks the same. */
const PHOTOS={};
function hashOf(x){let h=2166136261;for(const c of String(x)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function faceFor(x){const h=hashOf(x),pick=(a,k)=>a[(h>>>k)%a.length];return [pick(['#FFB7C9','#A9D3F0','#BFE3CF','#FFD3A6','#D4C5F2','#BDE4E8','#FFE3A8'],0),pick(['#2A1630','#231A1E','#4A2418','#1E1410','#3A1E2E','#2B1A10'],3),pick(['#E8A987','#C98E68','#EDB796','#B97E5B','#D9A07C','#CF9670','#D39A74'],6),pick(['long','short','bun','curly','bob'],9),pick(['#7443BD','#14619F','#2B6E3D','#AD4610','#B02E66','#0B7075'],12)]}
function av(n,s){const url=n==='Me'?S.avatar:PHOTOS[n];if(url)return `<span class="av" style="width:${s}px;height:${s}px"><img src="${esc(url)}" alt="" style="width:100%;height:100%;object-fit:cover;display:block"></span>`;const [bg,hr,sk,st,cl]=PEOPLE[n]||(n==='Me'?PEOPLE.Me:faceFor(n));
const back={long:`<path d="M22 46q0-34 28-34t28 34v36H22z" fill="${hr}"/>`,bob:`<path d="M24 46q0-32 26-32t26 32v22H24z" fill="${hr}"/>`,bun:`<circle cx="50" cy="14" r="11" fill="${hr}"/>`}[st]||'';
const front=st==='curly'?[[33,32],[39,23],[50,20],[61,23],[67,32]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="9" fill="${hr}"/>`).join(''):`<path d="M29 42q-1-25 22-25t21 24q-10-10-19-13q-9 11-24 14z" fill="${hr}"/>`;
return `<span class="av" style="width:${s}px;height:${s}px">${svg('0 0 100 100',`<rect width="100" height="100" fill="${bg}"/>${back}<path d="M16 100q2-30 34-30t34 30z" fill="${cl}"/><path d="M43 58h14v14q-7 7-14 0z" fill="${sk}"/><ellipse cx="50" cy="45" rx="21" ry="23" fill="${sk}"/>${front}<circle cx="41" cy="45" r="2.6" fill="#2A1630"/><circle cx="59" cy="45" r="2.6" fill="#2A1630"/><path d="M42 55q8 8 16 0" fill="none" stroke="#7A2E3E" stroke-width="2.6" stroke-linecap="round"/>`)}</span>`}
const ring=(n,s)=>`<span class="ring"><span>${av(n,s)}</span></span>`;
const IC={search:'M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15 15l5 5',home:'M3 11l9-8l9 8v9a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z',chat:'M21 12a8 8 0 0 1-11.6 7.1L4 20l1.3-4.6A8 8 0 1 1 21 12z',plus:'M12 5v14M5 12h14',album:'M4 7h16v13H4zM7 3.500h10M4 17l5-5l4 4l3-3l4 4',user:'M12 4a4 4 0 1 0 .01 0M4 21c1-6 15-6 16 0',bell:'M6 9a6 6 0 0 1 12 0c0 6 2 7 2 7H4s2-1 2-7M10 20a2 2 0 0 0 4 0',back:'M15 5l-7 7l7 7',close:'M6 6l12 12M18 6L6 18',invite:'M9 4a4 4 0 1 0 .01 0M2 21c1-6 13-6 14 0M19 8v6M16 11h6',send:'M4 12l16-8l-6 16l-3-7z',mic:'M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 11a7 7 0 0 0 14 0M12 18v3',image:'M4 5h16v14H4zM4 16l5-5l4 4l3-3l4 4M9 9h.01',heart:'M12 20C2 13 4 5 9 5q2 0 3 2q1-2 3-2c5 0 7 8-3 15z',play:'M7 4l13 8l-13 8z',trash:'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',lock:'M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4',check:'M5 12l5 5l9-10'};
Object.assign(IC,{camera:'M3 9a2 2 0 0 1 2-2h2l1.500-2h7L17 7h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM12 10a3.500 3.500 0 1 0 .01 0',share:'M12 15V3M8 7l4-4 4 4M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6',qr:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2M14 18h2v2h4v-4',shield:'M12 3l8 3v6c0 5-3.5 8-8 9c-4.500-1-8-4-8-9V6z',globe:'M12 3a9 9 0 1 0 .01 0M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18',cloud:'M7 18a4 4 0 0 1-.5-8A6 6 0 0 1 18 9a4.500 4.500 0 0 1 0 9z',search:'M11 4a7 7 0 1 0 .01 0M16 16l5 5',logout:'M10 4H5v16h5M15 8l4 4l-4 4M9 12h10',info:'M12 3a9 9 0 1 0 .01 0M12 11v6M12 7.500h.01',copy:'M9 9h11v11H9zM5 15V4h11'});
const ic=(n,s=22,fill)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IC[n]}"/></svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- data ---------- */
function chime(){const r=8000,n=r*2,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,s)=>[...s].forEach((c,i)=>b[o+i]=c.charCodeAt(0));
w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,r,true);v.setUint32(28,r,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);
[523,659,784,1047].forEach((f,k)=>{for(let i=0;i<r/2;i++)b[44+k*r/2+i]=128+Math.sin(2*Math.PI*f*i/r)*70*Math.exp(-i/1400)});
let s='';b.forEach(x=>s+=String.fromCharCode(x));return 'data:audio/wav;base64,'+btoa(s)}
const now=()=>Date.now();
function seed(){return{lang:'en',theme:'Berry',size:16,pin:'',hide:false,name:'',intro:false,ask:true,avatar:'',avatarPath:null,email:'',online:false,typingOn:true,reducedMotion:false,wrong:0,friends:[],since:{},connIds:{},wall:{},codes:[],requests:[],requestIds:{},requesterUsers:{},friendIds:{},chats:{},unread:{},mems:[],albums:[],notifications:[]}}
const SB_URL='https://znbvwiceinmjcvcjlrin.supabase.co',SB_KEY='sb_publishable_4kAyux-hQI1LD2SJ1xHQ9g_ese7tlKB';
const VAPID_PUBLIC_KEY=window.MEMORY_CONFIG?.vapidPublicKey||'';
const readJson=(k,fallback)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??fallback}catch{return fallback}};
let session=readJson('memory.auth.session',null),tokenRefresh=null,memOnly=false,avatarUrls=new Map(),bootBusy=false;
const authStore=s=>{session=s;try{if(s)localStorage.setItem('memory.auth.session',JSON.stringify(s));else localStorage.removeItem('memory.auth.session')}catch{}};
class SBError extends Error{constructor(status,message,code){super(message||`Request failed (${status})`);this.status=status;this.code=code}}
async function refreshAuth(){if(!session?.refresh_token||session.expires_at>Date.now()+60000)return;if(tokenRefresh)return tokenRefresh;tokenRefresh=(async()=>{const r=await fetch(`${SB_URL}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:{apikey:SB_KEY,'content-type':'application/json'},body:JSON.stringify({refresh_token:session.refresh_token})});const j=await r.json().catch(()=>({}));if(!r.ok){authStore(null);throw new SBError(r.status,j.msg||j.message||'Please sign in again',j.code)}authStore({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()+(j.expires_in||3600)*1000,user:j.user})})();try{await tokenRefresh}finally{tokenRefresh=null}}
async function sb(path,{method='GET',body,headers={},auth=true,raw=false}={}){if(auth)await refreshAuth();const h={apikey:SB_KEY,...headers};if(auth&&session?.access_token)h.authorization=`Bearer ${session.access_token}`;if(body!==undefined&&!(body instanceof Blob)&&!(body instanceof ArrayBuffer)){h['content-type']='application/json';body=JSON.stringify(body)}let r;try{r=await fetch(SB_URL+path,{method,headers:h,body})}catch(e){throw new SBError(0,'Cannot reach Supabase. Check internet, DNS, or mobile data.')}if(raw)return r;const text=await r.text();let data=null;try{data=text?JSON.parse(text):null}catch{data=text}if(!r.ok)throw new SBError(r.status,data?.msg||data?.message||data?.error_description||data?.error||`Request failed (${r.status})`,data?.code||data?.error_code);return data}
const rest=(table,query='',options={})=>sb(`/rest/v1/${table}${query}`,options),rpc=(name,args={})=>sb(`/rest/v1/rpc/${name}`,{method:'POST',body:args});
function save(){try{localStorage.setItem('memory.ui.settings',JSON.stringify({lang:S.lang,theme:S.theme,size:S.size,pin:S.pin||'',hide:!!S.hide,ask:S.ask!==false,online:!!S.online,typingOn:S.typingOn!==false,reducedMotion:!!S.reducedMotion,wall:S.wall||{}}))}catch(e){if(!memOnly){memOnly=true;toast('Storage is full or blocked: settings may not stay after closing this page')}}}
let S=Object.assign(seed(),readJson('memory.ui.settings',{}),{friends:[],since:{},wall:readJson('memory.ui.settings',{}).wall||{},codes:[],requests:[],chats:{},unread:{},mems:[],avatar:'',friendIds:{},requestIds:{},chatPrefs:{}});
let R={v:session?'home':'welcome'},O=null,filter='all',q='',draft=readJson('memory.chat.drafts',{}),replyTo=null,editing=null,typing={},add={type:'photo',src:'',art:'',x:'',mood:'',with:{}},pinbuf='';
const CHIME=chime();
let seg='chats',spaceTab='all',chatFilter='all',auth={},ph=null,pendingJoin='',onlineNow={};
const uid=()=>crypto.randomUUID?crypto.randomUUID():`${now()}-${Math.random().toString(16).slice(2)}`;
const currentUserId=()=>session?.user?.id||null;
const b64bytes=b=>btoa(String.fromCharCode(...b));
async function derivePin(pin,salt){const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(pin),'PBKDF2',false,['deriveBits']);return new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt,iterations:150000},key,256))}
async function hashPin(pin){const salt=crypto.getRandomValues(new Uint8Array(16)),hash=await derivePin(pin,salt);return `pbkdf2:${b64bytes(salt)}:${b64bytes(hash)}`}
async function verifyPin(pin,stored){if(!stored)return false;if(/^\d{4}$/.test(stored))return pin===stored;try{const [kind,s,h]=stored.split(':');if(kind!=='pbkdf2')return false;const salt=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),expected=Uint8Array.from(atob(h),c=>c.charCodeAt(0)),actual=await derivePin(pin,salt);return expected.length===actual.length&&expected.every((v,i)=>v===actual[i])}catch{return false}}
const errText=e=>e?.status===0?'Cannot reach Supabase. Check internet, DNS, or mobile data.':e?.message||'Something went wrong. Please try again.';
async function signOutRemote(){try{await sb('/auth/v1/logout',{method:'POST',headers:{},body:null})}catch{}authStore(null);S.friends=[];S.since={};S.codes=[];S.requests=[];S.chats={};S.mems=[];S.avatar='';S.name='';S.email='';Object.keys(PHOTOS).forEach(k=>delete PHOTOS[k]);R={v:'welcome'};render()}
async function signedAvatar(path,force=false){
 if(!path)return '';
 const cached=avatarUrls.get(path);if(!force&&cached&&cached.until>Date.now()+60000)return cached.url;
 const r=await sb(`/storage/v1/object/sign/memories/${path.split('/').map(encodeURIComponent).join('/')}`,{method:'POST',body:{expiresIn:3600}});
 const raw=r.signedURL||r.signedUrl||'';if(!raw)throw new Error('Media link could not be loaded.');
 const base=SB_URL.replace(/\/$/,'');
 const url=/^https?:\/\//i.test(raw)?raw:base+(raw.startsWith('/storage/v1/')?raw:'/storage/v1/'+raw.replace(/^\/+/,''));
 avatarUrls.set(path,{url,until:Date.now()+3500000});return url;
}
async function uploadAvatar(blob){const old=S.avatarPath,path=`${currentUserId()}/avatar-${crypto.randomUUID()}.jpg`;const res=await sb(`/storage/v1/object/memories/${path.split('/').map(encodeURIComponent).join('/')}`,{method:'POST',headers:{'content-type':'image/jpeg','x-upsert':'true'},body:blob,raw:true});if(!res.ok)throw new SBError(res.status,'Could not upload the profile photo');await rest('profiles',`?id=eq.${currentUserId()}`,{method:'PATCH',body:{avatar_path:path},headers:{Prefer:'return=minimal'}});S.avatarPath=path;S.avatar=URL.createObjectURL(blob);if(old&&old!==path)sb(`/storage/v1/object/memories/${old.split('/').map(encodeURIComponent).join('/')}`,{method:'DELETE'}).catch(()=>{});return S.avatar}
async function removeAvatar(){const old=S.avatarPath;await rest('profiles',`?id=eq.${currentUserId()}`,{method:'PATCH',body:{avatar_path:null},headers:{Prefer:'return=minimal'}});S.avatarPath=null;S.avatar='';if(old)await sb(`/storage/v1/object/memories/${old.split('/').map(encodeURIComponent).join('/')}`,{method:'DELETE'}).catch(()=>{});}
async function loadAccount(){if(!session)return;const me=currentUserId();S.email=session.user?.email||S.email||'';const [profiles,members,invites,reqs]=await Promise.all([rest('profiles',`?id=eq.${me}&select=id,display_name,avatar_path,invite_approval,show_online,typing_seen`),rest('connection_members',`?select=connection_id,user_id,slot&user_id=eq.${me}`),rest('invitations',`?select=id,created_at,status,expires_at,approval_status&inviter_id=eq.${me}&status=eq.pending&approval_status=eq.none&order=created_at.desc`),rpc('list_invitation_requests')]);const p=profiles[0];if(!p)throw new Error('Your profile was not created in Supabase. Check the on_new_user trigger.');const meta=session.user?.user_metadata||{},fallback=meta.display_name||meta.full_name||meta.name||S.email.split('@')[0]||'Me';S.name=p.display_name==='Me'?String(fallback).slice(0,60):p.display_name;if(S.name!==p.display_name)rest('profiles',`?id=eq.${me}`,{method:'PATCH',body:{display_name:S.name},headers:{Prefer:'return=minimal'}}).catch(()=>{});S.avatarPath=p.avatar_path;S.ask=p.invite_approval!==false;S.online=!!p.show_online;S.typingOn=p.typing_seen!==false;S.friends=[];S.friendIds={};S.connIds={};S.since={};S.requests=[];S.requestIds={};S.requesterUsers={};const avatarJobs=[];const conns=[...new Set(members.map(x=>x.connection_id))];if(conns.length){const [allMembers,connections]=await Promise.all([rest('connection_members',`?select=connection_id,user_id&connection_id=in.(${conns.join(',')})`),rest('connections',`?select=id,created_at&id=in.(${conns.join(',')})`)]);const ids=allMembers.filter(x=>x.user_id!==me).map(x=>x.user_id);const friends=ids.length?await rest('profiles',`?select=id,display_name,avatar_path&id=in.(${ids.join(',')})`):[];const byId=Object.fromEntries(friends.map(x=>[x.id,x])),when=Object.fromEntries(connections.map(c=>[c.id,c.created_at]));const links=allMembers.filter(x=>x.user_id!==me);for(const link of links){const profile=byId[link.user_id];if(!profile)continue;let name=profile.display_name||'Friend';if(S.friendIds[name])name=`${name} · ${link.user_id.slice(0,4)}`;S.friends.push(name);S.friendIds[name]=link.user_id;S.connIds[name]=link.connection_id;S.since[name]=new Date(when[link.connection_id]||Date.now()).getTime()}avatarJobs.push(...S.friends.map(async name=>{try{PHOTOS[name]=await signedAvatar(byId[S.friendIds[name]]?.avatar_path)}catch{PHOTOS[name]=''}}))}if(S.avatarPath)avatarJobs.push((async()=>{try{S.avatar=await signedAvatar(S.avatarPath)}catch{S.avatar=''}})());Promise.all(avatarJobs).then(()=>{if(!accountLoading&&!document.activeElement?.matches('input,textarea,[contenteditable="true"]'))render()});S.requests=reqs.map(r=>({n:r.requester_name||'Friend',id:r.invitation_id,at:new Date(r.requested_at).getTime()}));S.requestIds=Object.fromEntries(S.requests.map(r=>[r.n,r.id]));S.requesterUsers=Object.fromEntries(S.requests.map((r,i)=>[r.n,reqs[i]?.requester_id]));const localCodes=readJson('memory.invite.codes',{});S.codes=invites.map(i=>({id:i.id,c:localCodes[i.id]||maskc('XXXXXXXXXXXX'),at:new Date(i.created_at).getTime(),visible:!!localCodes[i.id]}));if(!S.avatarPath)S.avatar='';}
async function authExchangeCode(){const u=new URL(location.href),code=u.searchParams.get('code');if(!code)return false;const verifier=sessionStorage.getItem('memory.pkce');if(!verifier)throw new Error('Google sign-in could not be completed. Start again.');const j=await sb('/auth/v1/token?grant_type=pkce',{method:'POST',auth:false,body:{auth_code:code,code_verifier:verifier}});sessionStorage.removeItem('memory.pkce');authStore({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()+(j.expires_in||3600)*1000,user:j.user});u.searchParams.delete('code');history.replaceState(null,'',u.pathname+u.search+u.hash);return true}
async function beginGoogle(){const verifier=[...crypto.getRandomValues(new Uint8Array(48))].map(x=>x.toString(16).padStart(2,'0')).join('');const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier));const challenge=btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');sessionStorage.setItem('memory.pkce',verifier);if(pendingJoin)localStorage.setItem('memory.pending.join',pendingJoin);const redirect=location.origin+location.pathname;const u=new URL(SB_URL+'/auth/v1/authorize');u.searchParams.set('provider','google');u.searchParams.set('redirect_to',redirect);u.searchParams.set('code_challenge',challenge);u.searchParams.set('code_challenge_method','s256');location.assign(u.toString())}
let needsInitialRefresh=false,accountLoading=false;
async function loadSignedIn(){
 if(!session){R={v:'welcome'};render();return}
 try{
  await refreshAuth();
  accountLoading=true;S.name='';S.avatar='';S.avatarPath=null;S.mems=[];S.chats={};S.friends=[];S.friendIds={};S.connIds={};S.albums=[];S.notifications=[];S.requests=[];S.unread={};S.intro=true;R={v:S.pin?'lock':'home'};history.replaceState({memoryNav:'home'},'');render();
  try{
   await loadAccount();await loadUserData();await restoreOutgoingMessages();accountLoading=false;
   if(R.v==='chat')refreshFocusedChat();else render();
   await loadChatMeta();
   const joined=localStorage.getItem('memory.pending.join');
   if(joined&&R.v==='home'){localStorage.removeItem('memory.pending.join');pendingJoin=joined;joinPreview(joined)}
  }catch(e){accountLoading=false;needsInitialRefresh=true;if(R.v==='home')render();toast('Could not load all memories yet. Retrying in the background.')}
  finally{startSync()}
 }catch(e){R={v:'signin'};render();const out=$('#e-s');if(out)out.textContent=errText(e)}
}
function refreshFocusedChat(){
 const n=R.n,box=$('#msgs');if(R.v!=='chat'||!box)return;
 const atBottom=box.scrollHeight-box.clientHeight-box.scrollTop<70;
 const existing=new Set([...box.querySelectorAll('[data-m]')].map(e=>e.dataset.m));let added=false;
 box.querySelector('.dots')?.remove();
 const list=chatDisplayMessages(n);
 for(let i=0;i<list.length;i++){
  const m=list[i];
  if(existing.has(m.i)){
   const label=box.querySelector(`[data-read-id="${m.i}"]`);if(label)label.textContent=receiptText(m);
   continue;
  }
  if(i===0||new Date(m.at).toDateString()!==new Date(list[i-1].at).toDateString())
   box.insertAdjacentHTML('beforeend',`<div class="muted center" style="padding:12px 0 4px;font-size:.75rem">${dayLabel(m.at)}</div>`);
  box.insertAdjacentHTML('beforeend',bubble(n,m));existing.add(m.i);added=true;
 }
 if(typing[n])box.insertAdjacentHTML('beforeend',`<div class="m them dots" aria-label="${t('typing')}"><i></i><i></i><i></i></div>`);
 const typ=$('#typ');if(typ)typ.textContent=typing[n]?t('typing'):onlineNow[n]?'Online':'';
 if(atBottom)box.scrollTop=box.scrollHeight;else if(added){const latest=$('#chat-latest');if(latest)latest.hidden=false}
}
const markedReads=new Set();let readWriteBusy=false,receiptReadBusy=false;
const receiptText=m=>m.seen===true?'Seen ✓✓':'Sent ✓';
function applyReadReceipts(reads){
 const byId=new Map();for(const r of reads){if(!byId.has(r.message_id))byId.set(r.message_id,new Set());byId.get(r.message_id).add(r.user_id)}
 for(const [n,list] of Object.entries(S.chats))for(const m of list)if(m.me&&S.friendIds[n]&&byId.get(m.i)?.has(S.friendIds[n])){
  m.seen=true;
  if(R.v==='chat'&&R.n===n){const label=document.querySelector(`[data-read-id="${m.i}"]`);if(label&&label.textContent!==receiptText(m))label.textContent=receiptText(m)}
 }
}
async function markVisibleChatRead(){
 if(!session||document.hidden||R.v!=='chat'||readWriteBusy)return;
 const n=R.n,me=currentUserId();if(!me)return;
 const list=(S.chats[n]||[]).filter(m=>!m.me&&!m.pending&&m.i);
 const incoming=list.filter(m=>!markedReads.has(me+':'+m.i));
 readWriteBusy=true;
 try{
  if(S.typingOn&&incoming.length){
   for(let i=0;i<incoming.length;i+=50){
    const batch=incoming.slice(i,i+50);
    await rest('message_reads','',{method:'POST',body:batch.map(m=>({message_id:m.i,user_id:me})),headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}});
    batch.forEach(m=>markedReads.add(me+':'+m.i));
   }
  }
  const ids=S.notifications.filter(x=>x.type==='message'&&!x.read_at&&list.some(m=>m.i===x.entity_id)).map(x=>x.id);
  if(ids.length){await rest('notifications',`?id=in.(${ids.join(',')})&user_id=eq.${me}`,{method:'PATCH',body:{read_at:new Date().toISOString()},headers:{Prefer:'return=minimal'}})}
 }finally{readWriteBusy=false}
}
async function refreshVisibleReceipts(){
 if(!session||document.hidden||R.v!=='chat'||receiptReadBusy)return;
 const n=R.n,ids=(S.chats[n]||[]).filter(m=>m.me&&m.seen!==true&&!m.pending).slice(-50).map(m=>m.i);
 if(!ids.length)return;receiptReadBusy=true;
 try{const reads=await rest('message_reads',`?select=message_id,user_id&message_id=in.(${ids.join(',')})`);applyReadReceipts(reads)}
 finally{receiptReadBusy=false}
}
setInterval(()=>{markVisibleChatRead().catch(()=>{});refreshVisibleReceipts().catch(()=>{})},3000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){markVisibleChatRead().catch(()=>{});refreshVisibleReceipts().catch(()=>{})}});
let syncTimer=null,syncBusy=false,deferredInstall=null;function startSync(){if(syncTimer)return;let lastFullRefresh=Date.now();flushChatQueue().catch(()=>{});syncTimer=setInterval(async()=>{if(!session||document.hidden||syncBusy)return;syncBusy=true;try{await flushChatQueue();if(R.v==='chat'){if(S.online)await setPresence(R.n,false);await syncActiveChat();return}if(Date.now()-lastFullRefresh<30000)return;lastFullRefresh=Date.now();await loadAccount();await loadUserData();await loadChatMeta();if(needsInitialRefresh){needsInitialRefresh=false;if(R.v==='home')render()}else if(R.v==='chats'){const r=$('#rows');if(r)r.innerHTML=chatRows()}}catch{}finally{syncBusy=false}},10000)}
let pendingImport=null;function downloadFile(blob,name){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
async function createBackup(){const own=S.mems.filter(m=>m.ownerId===currentUserId()),zip=new MemoryZip.ZipWriter(),manifest=[];let bytes=0,failed=0;for(const m of own){let file=null;if(m.storagePath){try{const res=await sb(`/storage/v1/object/authenticated/memories/${m.storagePath.split('/').map(encodeURIComponent).join('/')}`,{raw:true});if(!res.ok)throw new Error('Could not download this memory for the backup.');const data=new Uint8Array(await res.arrayBuffer());const ext=m.storagePath.split('.').pop();file=`media/${m.i}.${ext}`;zip.add(file,data,new Date(m.at));bytes+=data.length}catch{failed++;continue}}manifest.push({file,kind:m.kind|| (m.note?'note':'photo'),caption:m.caption||'',title:m.note?(m.noteTitle||m.caption||''):undefined,body:m.note?m.x:undefined,taken_at:new Date(m.at).toISOString()})}zip.add('manifest.json',new TextEncoder().encode(JSON.stringify({app:'MEMORY',version:1,memories:manifest},null,1)));const blob=zip.finish();downloadFile(blob,`memory-backup-${new Date().toISOString().slice(0,10)}.zip`);try{await rest('backup_records','',{method:'POST',body:{item_count:manifest.length,total_bytes:bytes,status:failed?'partial':'complete'},headers:{Prefer:'return=minimal'}})}catch{}return{count:manifest.length,bytes:blob.size,failed}}
async function importBackup(){if(!pendingImport)return;const plan=pendingImport,seen=new Set((await rest('memories',`?owner_id=eq.${currentUserId()}&select=sha256`)).map(x=>x.sha256).filter(Boolean));let added=0,dupes=0,failed=[];for(const entry of plan.media){try{const data=await MemoryZip.bytes(plan.zip,entry.item),hash=await crypto.subtle.digest('SHA-256',data),sha=[...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('');if(seen.has(sha)){dupes++;continue}const f=new File([data],entry.name,{type:entry.mime}),id=uid(),path=`${currentUserId()}/${id}.${entry.name.split('.').pop().toLowerCase()}`,up=await sb(`/storage/v1/object/memories/${path.split('/').map(encodeURIComponent).join('/')}`,{method:'POST',headers:{'content-type':entry.mime,'x-upsert':'true'},body:f,raw:true});if(!up.ok)throw new Error('Upload failed');try{await rest('memories','',{method:'POST',body:{id,kind:entry.mime.startsWith('video/')?'video':'photo',caption:entry.caption,storage_path:path,mime_type:entry.mime,size_bytes:f.size,sha256:sha,taken_at:entry.taken,location:entry.location},headers:{Prefer:'return=minimal'}})}catch(e){await sb(`/storage/v1/object/memories/${path}`,{method:'DELETE'}).catch(()=>{});throw e}seen.add(sha);added++}catch(e){failed.push(`${entry.name}: ${errText(e)}`)}}for(const n of plan.notes){try{const bytes=new TextEncoder().encode((n.title||'')+'\u0000'+(n.body||'')),hash=await crypto.subtle.digest('SHA-256',bytes),sha=[...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join('');if(seen.has(sha)){dupes++;continue}const id=uid();await rest('memories','',{method:'POST',body:{id,kind:'note',caption:n.title||'',sha256:sha,taken_at:n.taken_at||new Date().toISOString()},headers:{Prefer:'return=minimal'}});try{await rest('notes','',{method:'POST',body:{memory_id:id,title:n.title||'',body:n.body||''},headers:{Prefer:'return=minimal'}})}catch(e){await rest('memories',`?id=eq.${id}`,{method:'DELETE'}).catch(()=>{});throw e}seen.add(sha);added++}catch(e){failed.push(`Note: ${errText(e)}`)}}pendingImport=null;await loadUserData();render();return{added,dupes,failed,skipped:plan.skipped.length}}
async function loadUserData(){if(!session)return;const me=currentUserId(),connToFriend=Object.fromEntries(S.friends.map(n=>[S.connIds[n],S.friendIds[n]])),connIds=Object.values(S.connIds);const [prefs,rows,shares,favs,notes,replies,albums,notifications,memoryReactions,messages,settings,hiddenRows]=await Promise.all([rest('profiles',`?id=eq.${me}&select=theme,text_size,reduced_motion`),
 rest('memories','?select=id,owner_id,kind,caption,mood,storage_path,mime_type,size_bytes,taken_at,created_at&order=taken_at.desc'),rest('shares','?select=memory_id,connection_id'),rest('favourites',`?select=memory_id&user_id=eq.${me}`),rest('notes','?select=memory_id,title,body'),rest('replies','?select=id,memory_id,thread_user_id,author_id,body,created_at&order=created_at.asc'),rest('albums','?select=id,owner_id,connection_id,name,description,cover_memory_id,created_at,album_members(memory_id)'),rest('notifications','?select=id,type,entity_id,created_at,read_at&order=created_at.desc&limit=100'),rest('memory_reactions','?select=memory_id,user_id,emoji'),connIds.length?rest('messages',`?select=id,connection_id,sender_id,kind,body,storage_path,file_name,quote_id,forwarded,expires_at,pinned_until,created_at,edited_at,deleted_at,message_reactions(user_id,emoji),message_stars(user_id)&connection_id=in.(${connIds.join(',')})&order=created_at.asc`):Promise.resolve([]),connIds.length?rest('chat_settings',`?select=user_id,connection_id,wallpaper,muted,hide_previews,pinned,archived,mute_until,disappearing_seconds&user_id=eq.${me}&connection_id=in.(${connIds.join(',')})`):Promise.resolve([]),connIds.length?rest('message_hidden',`?select=message_id&user_id=eq.${me}`):Promise.resolve([])]);
 const pref=prefs[0];if(pref){S.theme=pref.theme||'Berry';S.size=Number(pref.text_size)||16;S.reducedMotion=!!pref.reduced_motion}
 const noteMap=Object.fromEntries(notes.map(x=>[x.memory_id,x])),favSet=new Set(favs.map(x=>x.memory_id)),reactionMap={},sharesByMemory=new Map(),repliesByMemory=new Map();for(const r of memoryReactions)(reactionMap[r.memory_id]??=[]).push({userId:r.user_id,emoji:r.emoji});for(const share of shares){if(!sharesByMemory.has(share.memory_id))sharesByMemory.set(share.memory_id,[]);sharesByMemory.get(share.memory_id).push(share)}for(const reply of replies){if(!repliesByMemory.has(reply.memory_id))repliesByMemory.set(reply.memory_id,[]);repliesByMemory.get(reply.memory_id).push(reply)}S.mems=await Promise.all(rows.map(async m=>{const rel=sharesByMemory.get(m.id)||[],names=rel.map(s=>S.friends.find(n=>S.connIds[n]===s.connection_id)).filter(Boolean),ownerName=S.friends.find(n=>S.friendIds[n]===m.owner_id)||'Friend',note=noteMap[m.id];let src='';if(m.storage_path)try{src=await signedAvatar(m.storage_path)}catch{}const rep={};for(const r of repliesByMemory.get(m.id)||[]){const n=m.owner_id===me?(S.friends.find(x=>S.friendIds[x]===r.thread_user_id)||'Friend'):ownerName;(rep[n]??=[]).push({id:r.id,me:r.author_id===me,x:r.body,at:new Date(r.created_at).getTime()})}return{i:m.id,at:new Date(m.taken_at||m.created_at).getTime(),x:m.kind==='note'?note?.body||m.caption:m.caption,caption:m.caption,noteTitle:note?.title||'',note:m.kind==='note',src,storagePath:m.storage_path,kind:m.kind,ownerId:m.owner_id,from:m.owner_id===me?'':ownerName,with:names,rep,fav:favSet.has(m.id),mood:m.mood||'',reactions:reactionMap[m.id]||[],myReaction:(reactionMap[m.id]||[]).find(r=>r.userId===me)?.emoji||'',size:m.size_bytes}}));
 S.albums=albums;S.notifications=notifications;S.chats={};S.unread={};if(connIds.length){S.chatPrefs={};for(const st of settings){const n=S.friends.find(x=>S.connIds[x]===st.connection_id);if(n){S.wall[n]=st.wallpaper||'';S.chatPrefs[n]={pinned:!!st.pinned,archived:!!st.archived,muted:!!st.muted,muteUntil:st.mute_until||null,disappearing:Number(st.disappearing_seconds)||0}}}const messageById=new Map(messages.map(x=>[x.id,x])),hydrated=await Promise.all(messages.map(async row=>{const otherId=connToFriend[row.connection_id],n=S.friends.find(x=>S.friendIds[x]===otherId);if(!n)return null;let src='';if(row.storage_path)try{src=await signedAvatar(row.storage_path)}catch{}const quote=messageById.get(row.quote_id);return{n,m:{i:row.id,me:row.sender_id===me,senderId:row.sender_id,connectionId:row.connection_id,x:row.deleted_at?'Message removed':row.kind==='text'?row.body:row.body,src,storagePath:row.storage_path,fileName:row.file_name||'',kind:row.kind,forwarded:!!row.forwarded,expiresAt:row.expires_at?new Date(row.expires_at).getTime():0,pinnedUntil:row.pinned_until?new Date(row.pinned_until).getTime():0,audio:row.kind==='audio'?src:'',at:new Date(row.created_at).getTime(),re:quote?.id,quoteText:quote?.body,ed:!!row.edited_at,deletedAt:row.deleted_at,r:row.message_reactions?.[0]?.emoji||'',react:row.message_reactions?.[0]?.emoji||'',star:!!row.message_stars?.some(s=>s.user_id===me)}}}));for(const item of hydrated)if(item)(S.chats[item.n]??=[]).push(item.m);const hiddenIds=new Set(hiddenRows.map(h=>h.message_id));for(const n of S.friends)S.chats[n]=(S.chats[n]||[]).filter(m=>!hiddenIds.has(m.i));const incoming=S.notifications.filter(n=>n.type==='message'&&!n.read_at);for(const no of incoming){const m=messages.find(x=>x.id===no.entity_id);if(!m)continue;const friend=S.friends.find(n=>S.connIds[n]===connToFriend[m.connection_id]);if(friend)S.unread[friend]=(S.unread[friend]||0)+1}}
}
async function loadChatMeta(){if(!session)return;const me=currentUserId(),ids=Object.values(S.chats).flat().map(m=>m.i),connections=Object.values(S.connIds),friendIds=Object.values(S.friendIds);if(ids.length){const outgoing=Object.values(S.chats).flat().filter(m=>m.me).slice(-100);for(let i=0;i<outgoing.length;i+=50){const batch=outgoing.slice(i,i+50);if(!batch.length)continue;const reads=await rest('message_reads',`?select=message_id,user_id&message_id=in.(${batch.map(m=>m.i).join(',')})`);applyReadReceipts(reads)}}if(connections.length){const [presence,prefs]=await Promise.all([rest('chat_presence',`?select=user_id,connection_id,typing,online,updated_at&connection_id=in.(${connections.join(',')})`),rest('profiles',`?select=id,typing_seen,show_online&id=in.(${friendIds.join(',')})`)]);const pref=Object.fromEntries(prefs.map(x=>[x.id,x.typing_seen]));const onlinePref=Object.fromEntries(prefs.map(x=>[x.id,x.show_online]));for(const n of S.friends){const p=presence.find(x=>x.connection_id===S.connIds[n]&&x.user_id===S.friendIds[n]);typing[n]=!!(pref[S.friendIds[n]]!==false&&p?.typing&&Date.now()-new Date(p.updated_at).getTime()<15000);onlineNow[n]=!!(onlinePref[S.friendIds[n]]&&p?.online&&Date.now()-new Date(p.updated_at).getTime()<25000)}}}
async function syncActiveChat(){const n=R.n,connection_id=S.connIds[n],me=currentUserId();if(!session||!connection_id)return;const [rows,hiddenRows]=await Promise.all([rest('messages',`?select=id,connection_id,sender_id,kind,body,storage_path,file_name,quote_id,forwarded,expires_at,pinned_until,created_at,edited_at,deleted_at,message_reactions(user_id,emoji),message_stars(user_id)&connection_id=eq.${connection_id}&order=created_at.desc&limit=80`),rest('message_hidden',`?select=message_id&user_id=eq.${me}`)]);rows.reverse();const hidden=new Set(hiddenRows.map(x=>x.message_id)),existing=S.chats[n]||[],oldById=new Map(existing.map(x=>[x.i,x])),remoteIds=new Set(rows.map(x=>x.id)),quoteById=new Map(rows.map(x=>[x.id,x])),hydrated=await Promise.all(rows.filter(row=>!hidden.has(row.id)).map(async row=>{const old=oldById.get(row.id),quote=quoteById.get(row.quote_id)||oldById.get(row.quote_id);let src=old?.storagePath===row.storage_path?old.src||'':'';if(row.storage_path&&!src)try{src=await signedAvatar(row.storage_path)}catch{}return{i:row.id,me:row.sender_id===me,senderId:row.sender_id,connectionId:row.connection_id,x:row.deleted_at?'Message removed':row.body||'',src,storagePath:row.storage_path,fileName:row.file_name||'',kind:row.kind,forwarded:!!row.forwarded,expiresAt:row.expires_at?new Date(row.expires_at).getTime():0,pinnedUntil:row.pinned_until?new Date(row.pinned_until).getTime():0,audio:row.kind==='audio'?src:'',at:new Date(row.created_at).getTime(),re:row.quote_id,quoteText:quote?.body||old?.quoteText||'',ed:!!row.edited_at,deletedAt:row.deleted_at,r:row.message_reactions?.[0]?.emoji||'',react:row.message_reactions?.[0]?.emoji||'',star:!!row.message_stars?.some(s=>s.user_id===me)}}));const changed=hydrated.some(m=>{const old=oldById.get(m.i);return !old||old.x!==m.x||old.src!==m.src||old.ed!==m.ed||old.deletedAt!==m.deletedAt||old.r!==m.r||old.star!==m.star})||existing.some(m=>remoteIds.has(m.i)&&hidden.has(m.i));const kept=existing.filter(m=>m.pending||!remoteIds.has(m.i));S.chats[n]=[...kept,...hydrated].sort((a,b)=>a.at-b.at);await loadChatMeta();if(changed&&R.v==='chat'&&R.n===n)refreshFocusedChat();if(R.v==='chat'&&R.n===n)markVisibleChatRead().catch(()=>{})}
const presenceWriteTimes=new Map(),presenceWriteChains=new Map();
async function setPresence(name,isTyping,leaving=false){
 const connection_id=S.connIds[name],me=currentUserId();if(!session||!connection_id||!me||isTyping&&S.typingOn===false)return;
 const nowAt=Date.now(),last=presenceWriteTimes.get(connection_id)||0;
 if(isTyping&&nowAt-last<900)return;
 presenceWriteTimes.set(connection_id,nowAt);
 const previous=presenceWriteChains.get(connection_id)||Promise.resolve();
 const task=previous.catch(()=>{}).then(()=>rest('chat_presence','',{method:'POST',body:{user_id:me,connection_id,typing:leaving?false:isTyping,online:leaving?false:!!S.online,updated_at:new Date().toISOString()},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}}));
 presenceWriteChains.set(connection_id,task);
 try{await task}catch{}finally{if(presenceWriteChains.get(connection_id)===task)presenceWriteChains.delete(connection_id)}
}
let livePresenceBusy=false;
async function refreshLivePresence(){
 if(!session||document.hidden||R.v!=='chat'||livePresenceBusy)return;
 const name=R.n,connection_id=S.connIds[name],friend_id=S.friendIds[name];if(!connection_id||!friend_id)return;
 livePresenceBusy=true;
 try{
  const [rows,prefs]=await Promise.all([
   rest('chat_presence',`?select=user_id,typing,online,updated_at&connection_id=eq.${connection_id}&user_id=eq.${friend_id}`),
   rest('profiles',`?select=typing_seen,show_online&id=eq.${friend_id}`)
  ]);
  if(R.v!=='chat'||R.n!==name)return;
  const p=rows[0],pref=prefs[0],fresh=p&&Date.now()-new Date(p.updated_at).getTime()<12000;
  const was=!!typing[name],next=!!(pref?.typing_seen!==false&&fresh&&p.typing);
  typing[name]=next;onlineNow[name]=!!(pref?.show_online&&fresh&&p.online);
  if(was!==next){const label=$('#typ');if(label)label.textContent=next?t('typing'):onlineNow[name]?'Online':'';refreshFocusedChat()}
 }catch{}finally{livePresenceBusy=false}
}
setInterval(()=>{if(R.v==='chat')refreshLivePresence().catch(()=>{})},1800);
const mediaPath=m=>m.storagePath||'';
const media=m=>{
 const path=mediaPath(m),attr=path?` data-media-path="${esc(path)}"`:'';
 if(m.kind==='video'&&m.src)return `<video src="${esc(m.src)}"${attr} controls playsinline preload="metadata" aria-label="${esc(m.x||'Video memory')}"></video>`;
 if(m.src)return `<img src="${esc(m.src)}"${attr} alt="${esc(m.x||'Photo')}">`;
 if(path)return '<div class="media-unavailable">Media could not be loaded</div>';
 return ART[m.art]?ART[m.art]():'<div class="muted"></div>';
};
const mediaPreview=m=>m.kind==='video'?(
 m.src?`<span class="video-preview"><video src="${esc(m.src)}"${mediaPath(m)?` data-media-path="${esc(mediaPath(m))}"`:''} muted playsinline preload="metadata"></video><span class="video-play" aria-hidden="true">▶</span></span>`:media(m)
):media(m);

/* ---------- screens ---------- */
function nav(a){return `<nav aria-label="Main">${[['home','home','home'],['chats','chat','friends'],null,['albums','album','albums'],['profile','user','profile']].map(x=>x?`<button class="${a===x[0]?'on':''}" data-a="go" data-v="${x[0]}">${ic(x[1],21)}<span>${t(x[2])}</span></button>`:`<button class="plus" data-a="go" data-v="add" aria-label="${t('newMem')}">${ic('plus',28)}</button>`).join('')}</nav>`}
function tile(m){const tag=m.from?`<span class="tag">${esc(t('from',m.from))}</span>`:m.with.length?`<span class="tag">${esc(t('shared',m.with.length))}</span>`:'';
return `<button class="tile ${m.note?'note':''}" data-a="mem" data-v="${m.i}">${tag}${m.note?`<span class="tape"></span><span style="display:block;margin-top:14px">${esc(m.x)}</span>`:`<span class="fill">${mediaPreview(m)}</span>${m.x?`<span class="cap">${m.mood||''} ${esc(m.x)}</span>`:''}`}</button>`}
const SC={
welcome(){return `<div class="scr welcome-screen">
<header class="welcome-brand"><img src="mark.svg" alt="" width="40" height="40"><span>memory</span><small>PRIVATE SPACE</small></header>
<div class="slides welcome-slides" id="slides">${[1,2,3].map(n=>`<section class="slide welcome-slide">
<img class="welcome-art" src="welcome-${n}.svg" alt="" width="360" height="310">
<div class="welcome-copy"><div class="welcome-kicker">0${n} / 03</div><h1>${t('h'+n)}</h1></div></section>`).join('')}</div>
<div class="welcome-actions">
<div class="welcome-pagination" aria-label="Welcome pages">${[0,1,2].map(n=>`<button class="welcome-dot" data-a="slidego" data-v="${n}" aria-label="Page ${n+1}" ${n===0?'aria-current="true"':''}></button>`).join('')}</div>
<button class="btn wide welcome-primary" data-a="go" data-v="signup">${t('create')} <span aria-hidden="true">→</span></button>
<button class="btn wide welcome-secondary" data-a="go" data-v="signin">${t('haveAcc')}</button>
<div class="welcome-privacy">${ic('lock',13)} ${t('privLine')}</div>
</div></div>`},
home(){const list=S.mems.filter(m=>filter==='all'||(filter==='photos'&&!m.note)||(filter==='notes'&&m.note)||(filter==='favs'&&m.fav)).sort((a,b)=>b.at-a.at);
return `<div class="scr"><div class="scroll"><header class="hero col">
<div class="row">${av('Me',46)}<div class="grow"><div style="font-size:.75rem;opacity:.8">${t(hi())}, ${esc(S.name)}</div><h1 style="font-size:1.45rem">memory</h1></div><button class="ib glass" data-a="notif" aria-label="${t('notif')}">${ic('bell')}${S.requests.length||Object.keys(S.unread).length||S.notifications.some(n=>!n.read_at)?'<span class="dot"></span>':''}</button></div>
<div class="chips" style="gap:6px">${S.friends.map(n=>`<button class="story" data-a="story" data-v="${n}">${ring(n,50)}${n}</button>`).join('')}<button class="story" data-a="invite"><span class="ib" style="width:62px;height:62px;border:2px dashed #fff">${ic('plus')}</span>${t('invite').split(' ')[0]}</button></div></header>
<div class="sheet col">
<div class="row" style="justify-content:space-between"><h2>${t('day')}</h2></div>
<div class="deck" id="deck">${deck()}</div>
<div class="muted" style="text-align:center">${t('swipe')}</div>
<div class="chips">${['all','photos','notes','favs'].map(f=>`<button class="chip" aria-pressed="${filter===f}" data-a="filter" data-v="${f}">${t(f)}</button>`).join('')}</div>
${list.length?`<div class="grid">${list.map(tile).join('')}</div>`:`<div class="col" style="align-items:center;text-align:center;padding:30px"><div style="width:150px;height:110px;border-radius:20px;overflow:hidden">${ART.kites()}</div><p class="muted">${t('empty')}</p></div>`}
</div></div>${nav('home')}</div>`},
chats(){const fr=seg==='friends';
return `<div class="scr"><div class="scroll"><header class="hero col"><div class="row"><button class="ib glass" data-a="backnav" aria-label="Back">${ic('back')}</button><h1 class="grow">${fr?t('friends'):t('chats')}</h1><button class="ib" style="background:#fff;color:#2A1336" data-a="go" data-v="addfriend" aria-label="${t('invite')}">${ic('invite')}</button></div>
<div class="seg" role="tablist">${['chats','friends'].map(x=>`<button role="tab" aria-selected="${seg===x}" data-a="seg" data-v="${x}">${t(x)}${x==='friends'&&S.requests.length?'<span class="dot"></span>':''}</button>`).join('')}</div>
${fr?'':`<input id="q" class="field" style="border:0;color:var(--text)" placeholder="${t('search')}" aria-label="${t('search')}" value="${esc(q)}">`}</header>
<div class="sheet col">${fr?friendsBody():`<div class="chips" aria-label="Chat filters">${[['all','All'],['unread','Unread'],['pinned','Pinned'],['archived','Archived']].map(([key,label])=>`<button class="chip" aria-pressed="${chatFilter===key}" data-a="chatfilter" data-v="${key}">${label}</button>`).join('')}</div><div id="rows">${chatRows()}</div><div class="muted center">${ic('lock',15)} ${t('only2')}</div>`}</div></div>${nav('chats')}</div>`},
chat(){const n=R.n,list=chatDisplayMessages(n),w=S.wall[n]||'';
return `<div class="scr" style="${w?`background:linear-gradient(${w}33,${w}11),var(--page)`:''}">
<header class="row" style="padding:12px;background:var(--card);border-radius:0 0 26px 26px;box-shadow:0 8px 22px rgba(60,20,70,.12);z-index:2"><button class="ib" data-a="backnav" aria-label="Back">${ic('back')}</button>${av(n,44)}<div class="grow"><h2>${n}</h2><div id="typ" style="font-size:.88rem;font-weight:600;color:var(--primary)">${typing[n]?t('typing'):onlineNow[n]?'Online':''}</div></div><button class="ib soft" data-a="chatfind" aria-label="Search this chat">${ic('search',19)}</button><button class="ib soft" data-a="chatgallery" aria-label="Chat media">
${ic('image',19)}</button><button class="ib soft" data-a="chatoptions" aria-label="Chat options">⋯</button><button class="btn pri" data-a="space" data-v="${n}">${ic('heart',17)}${t('space')}</button></header>
${chatFindBar()}
<div class="msgs" id="msgs">${list.map((m,i)=>`${i===0||new Date(m.at).toDateString()!==new Date(list[i-1].at).toDateString()?`<div class="muted center" style="padding:12px 0 4px;font-size:.75rem">${dayLabel(m.at)}</div>`:``}${bubble(n,m)}`).join('')}${typing[n]?`<div class="m them dots" aria-label="${t('typing')}"><i></i><i></i><i></i></div>`:''}</div>
<button id="chat-latest" class="chat-latest" data-a="chatlatest" hidden>↓ New messages</button>
${replyTo||editing?`<div class="row soft" style="margin:0 14px 6px;border-radius:16px;padding:4px 4px 4px 14px;background:var(--bubble)"><div class="grow one muted">${editing?t('edit'):t('reply')}: ${esc(preview(editing||replyTo))}</div><button class="ib" data-a="noreply" aria-label="${t('cancel')}">${ic('close',18)}</button></div>`:''}
<div class="composer"><button class="ib soft" data-a="img" data-v="chat" aria-label="${t('photo')}">${ic('image')}</button><button class="ib soft" data-a="attach" aria-label="More attachments">
${ic('plus')}</button><textarea id="box" rows="1" maxlength="4000" placeholder="${t('msg')} ${n}" aria-label="${t('msg')} ${n}">${esc(draft[n]||'')}</textarea><button class="ib" data-a="stickers" aria-label="Stickers"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M8 14q4 5 8 0M8.5 9h.1m6.8 0h.1" stroke-width="2.5"/></svg></button><button class="ib" data-a="voice" aria-label="Voice note">${ic('mic')}</button><button class="ib pri" data-a="send" aria-label="Send">${ic('send')}</button></div></div>`},
add(){const names=S.friends,k=names.filter(n=>add.with[n]).length;
return `<div class="scr"><div class="scroll"><div style="position:relative;height:250px">${add.type==='note'?`<div class="note fill" style="padding:90px 30px;font-size:1.1rem"><span class="tape" style="top:56px"></span>${esc(add.x)||t('caption')}</div>`:`<div class="fill">${add.src?(add.kind==='video'?`<video src="${esc(add.src)}" controls playsinline></video>`:`<img src="${esc(add.src)}" alt="">`):ART[add.art||'kites']()}</div>`}
<button class="ib" style="position:absolute;left:14px;top:14px;background:#fff;color:#2A1336" data-a="go" data-v="home" aria-label="${t('close')}">${ic('close')}</button></div>
<div class="sheet col" style="padding-bottom:30px"><h1 style="font-size:1.35rem">${t('newMem')}</h1>
<div class="row">${['photo','note'].map(x=>`<button class="chip" style="flex:1" aria-pressed="${add.type===x}" data-a="type" data-v="${x}">${t(x)}</button>`).join('')}</div>
${add.type==='photo'?`<button class="btn soft wide" data-a="img" data-v="add">${ic('image',19)}${t('choose')}</button>`:''}
<input id="cap" class="field" maxlength="200" placeholder="${t('caption')}" aria-label="${t('caption')}" value="${esc(add.x)}">
<div class="chips">${['😊','🥰','😌','🤩','🥺'].map(e=>`<button class="chip" aria-label="Mood ${e}" aria-pressed="${add.mood===e}" data-a="mood" data-v="${e}">${e}</button>`).join('')}</div>
<div class="row"><h2 class="grow">${t('who')}</h2><button class="btn" style="color:var(--primary)" data-a="selall">${t('selAll')}</button></div>
<div class="chips">${names.map(n=>`<button class="pick" role="switch" aria-checked="${!!add.with[n]}" data-a="pick" data-v="${n}">${av(n,50)}${n}<span class="ck">${ic('check',13)}</span></button>`).join('')}</div>
<div class="muted" style="text-align:center">${ic('lock',14)} ${k?t('shared',k):t('only')}</div>
<button class="btn pri wide" data-a="savemem">${k?t('saveShare',k):t('saveMe')}</button></div></div></div>`},
albums(){return `<div class="scr"><div class="scroll"><header class="hero row"><h1 class="grow">${t('albums')}</h1><button class="ib glass" data-a="newalbum" aria-label="New album">${ic('plus')}</button></header><div class="sheet"><h2>Albums</h2><div class="grid">${S.albums.map(a=>{const ids=(a.album_members||[]).map(x=>x.memory_id),m=S.mems.find(x=>x.i===a.cover_memory_id)||S.mems.find(x=>ids.includes(x.i));return `<button class="card" style="padding:8px 8px 12px;text-align:left" data-a="openalbum" data-v="${a.id}"><div style="position:relative;aspect-ratio:1;border-radius:18px;overflow:hidden"><div class="fill">${m?media(m):ART.kites()}</div></div><div class="row" style="padding-top:10px"><span class="grow"><b>${esc(a.name)}</b><span class="muted">${ids.length} memories</span></span></div></button>`}).join('')||'<p class="muted">No albums yet.</p>'}</div><div class="row" style="justify-content:space-between;margin-top:18px"><h2>${t('gallery')}</h2></div><div class="grid">${S.friends.map(n=>{const l=shared(n).filter(m=>!m.note);return `<button class="card" style="padding:8px 8px 12px;text-align:left" data-a="space" data-v="${n}"><div style="position:relative;aspect-ratio:1;border-radius:18px;overflow:hidden"><div class="fill">${l[0]?media(l[0]):ART.kites()}</div></div><div class="row" style="padding-top:10px">${av(n,30)}<div><b style="font-size:.85rem">${n}</b><div class="muted">${shared(n).length} · ${t('gallery')}</div></div></div></button>`}).join('')}</div></div></div>${nav('albums')}</div>`},
space(){const n=R.n,all=shared(n),l=all.filter(m=>spaceTab==='all'||(spaceTab==='them'&&m.from===n)||(spaceTab==='me'&&m.from!==n)),st=(S.chats[n]||[]).filter(m=>m.star);
return `<div class="scr"><div class="scroll"><header class="hero col" style="align-items:center"><div class="row" style="width:100%"><button class="ib glass" data-a="go" data-v="chats" aria-label="Back">${ic('back')}</button><div class="grow"></div></div>${ring(n,84)}<h1>${n}</h1><div style="font-size:.8rem;opacity:.85">${t('friendsSince',new Date(S.since[n]||now()).toLocaleDateString(S.lang,{month:'short',year:'numeric'}))}</div>
<div class="row" style="width:100%"><button class="btn pri grow" data-a="open" data-v="${n}">${ic('chat',18)}${t('msg')}</button><button class="btn grow" style="background:#fff;color:#2A1336" data-a="shareto" data-v="${n}">${ic('plus',18)}${t('shareSomething')}</button></div></header>
<div class="sheet col" style="padding-bottom:30px"><div class="chips">${[['all',t('all')],['them',t('fromThem')],['me',t('fromMe')]].map(([k,l2])=>`<button class="chip" aria-pressed="${spaceTab===k}" data-a="stab" data-v="${k}">${l2}</button>`).join('')}</div>
${l.length?`<div class="grid">${l.map(tile).join('')}</div>`:`<p class="muted">${t('empty')}</p>`}
<h2>${t('starred')}</h2>${st.length?st.map(m=>`<div class="card" style="padding:14px">${esc(preview(m))}</div>`).join(''):'<p class="muted">—</p>'}
<h2>${t('wall')}</h2><div class="row">${['','#FF6F91','#4C9BE8','#3FA66B','#E58A2E','#8B6CE0'].map(c=>`<button class="sw" aria-label="Wallpaper ${c||'default'}" aria-pressed="${(S.wall[n]||'')===c}" style="background:${c||'var(--bubble)'}" data-a="wall" data-v="${c}"></button>`).join('')}</div>
<button class="btn soft wide" data-a="remove" data-v="${n}">${ic('logout',18)}${t('removeFriend')}</button>
<button class="btn soft wide" style="color:#C02942" data-a="block" data-v="${n}">${ic('trash',18)}${t('block')}</button></div></div></div>`},
profile(){const used=Math.ceil(S.mems.filter(m=>m.ownerId===currentUserId()).reduce((sum,m)=>sum+(m.size||0),0)/1048576),cap=1024,pct=Math.min(100,Math.round(used/cap*100)),tg=(v,a,l)=>`<button class="tgl" role="switch" aria-checked="${v}" aria-label="${esc(l)}" data-a="${a}"><i></i></button>`,li=(ico,ti,su,right,a)=>`<${a?'button data-a="'+a+'"':'div'} class="li">${`<span class="tile2">${ic(ico,20)}</span>`}<span class="grow col" style="gap:1px;text-align:left"><b>${ti}</b>${su?`<span class="muted">${su}</span>`:''}</span>${right||''}</${a?'button':'div'}>`;
return `<div class="scr"><div class="scroll"><header class="hero" style="padding-bottom:50px"><div class="row"><h1 class="grow">${t('profile')}</h1><button class="ib glass" data-a="notif" aria-label="${t('notif')}">${ic('bell')}</button></div>
<div class="row" style="gap:16px;margin-top:14px;align-items:center"><button class="pav" data-a="photo" aria-label="${t('changePhoto')}"><span class="pring">${av('Me',92)}</span><span class="cam">${ic('camera',17)}</span></button><div class="col" style="gap:5px;min-width:0"><h2 class="one" style="font-size:1.3rem">${esc(S.name)}</h2><span class="one" style="opacity:.8;font-size:.8rem">${esc(S.email)}</span><span class="lockpill">${ic('lock',13)} ${t('onlyFriendsPhoto')}</span></div></div></header>
<div class="sheet col">
<div class="card list"><div class="li"><span class="tile2">${ic('user',20)}</span><span class="grow"><label class="muted" for="nm" style="display:block">${t('name')}</label><input id="nm" class="bare" maxlength="24" value="${esc(S.name)}"></span></div>
${li('shield',t('appLock'),S.pin?t('on'):t('off'),tg(!!S.pin,'pinsw',t('appLock')))}${S.pin?`<button class="li" data-a="lock"><span class="tile2">${ic('lock',20)}</span><b class="grow" style="text-align:left">${t('lockNow')}</b></button>`:''}
${li('lock',t('hide'),'',tg(S.hide,'hide',t('hide')))}</div>
<div class="card list">${li('user',t('online'),t('onlineSub'),tg(S.online,'onl',t('online')))}${li('chat',t('typingSeen'),t('typingSub'),tg(S.typingOn,'typsw',t('typingSeen')))}${li('info','Reduce motion','Use fewer animations',tg(S.reducedMotion,'motion','Reduce motion'))}${li('bell',t('alertsT'),t('alertsSub'),ic('back',18).replace('<svg','<svg style="rotate:180deg"'),'alerts')}</div>
<div class="card" style="padding:14px 16px"><div class="row"><span class="tile2">${ic('cloud',20)}</span><span class="grow col" style="gap:1px"><b>${t('storage')}</b><span class="muted">${t('storageUsed').replace('{a}',used).replace('{b}',1)}</span></span></div><div class="meter" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div></div>
<div class="card list">${li('cloud','Backup and restore','Download your memories or restore a ZIP backup','','backup')}</div><h2>${t('theme')}</h2><div class="chips">${Object.entries(TH).map(([k,v])=>`<button class="col" style="align-items:center;gap:4px;font-size:.68rem;min-width:58px;flex:none;padding:0 6px" data-a="theme" data-v="${k}"><span class="sw" aria-pressed="${S.theme===k}" style="background:linear-gradient(135deg,${v[4]},${v[5]});display:block"></span>${k}</button>`).join('')}</div>
<h2>${t('size')}</h2><div class="row">${[16,18,20,24].map(s=>`<button class="chip" style="flex:1;font-size:${s}px" aria-pressed="${S.size===s}" data-a="size" data-v="${s}">A</button>`).join('')}</div>
<div class="card list">${li('info',t('privacyT'),'',ic('back',18).replace('<svg','<svg style="rotate:180deg"'),'privacy')}${li('home','Install MEMORY','Add to your Home Screen',ic('back',18).replace('<svg','<svg style="rotate:180deg"'),'install')}${li('home',t('intro'),'','','intro')}${li('logout',t('signOut'),'','','signout')}<button class="li" data-a="delacct" style="color:#C02942"><span class="tile2" style="background:#FFE3EA;color:#C02942">${ic('trash',20)}</span><b class="grow" style="text-align:left">${t('delAcct')}</b></button></div>
<span class="muted" style="text-align:center;font-size:.75rem">Your memories and chats stay private to your account.</span></div></div>${nav('profile')}</div>`},
lock(){return `<div class="scr" style="background:var(--hero);color:#fff;align-items:center;justify-content:center;gap:22px">${ic('lock',40)}<h2>${t(R.setting?'setPin':'enterPin')}</h2><div class="row" aria-label="${pinbuf.length} of 4">${[0,1,2,3].map(i=>`<span style="width:16px;height:16px;border-radius:50%;border:2px solid #fff;background:${i<pinbuf.length?'#fff':'transparent'}"></span>`).join('')}</div>
<div style="display:grid;grid-template-columns:repeat(3,72px);gap:14px">${[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map(k=>k===''?'<span></span>':`<button class="ib glass" style="width:72px;height:72px;font-size:1.3rem" data-a="key" data-v="${k}">${k}</button>`).join('')}</div>
${R.setting?`<button class="btn" data-a="go" data-v="profile">${t('cancel')}</button>`:'<div style="font-size:11px;opacity:.7">Your app PIN is saved on this device.</div>'}</div>`}};
/* ---------- screens added for friends, sign-in, profile photo ---------- */
const rel=ts=>{const d=Math.max(0,Math.floor((now()-ts)/864e5)),f=new Intl.RelativeTimeFormat(S.lang,{numeric:'auto'});return d<7?f.format(-d,'day'):d<60?f.format(-Math.floor(d/7),'week'):d<700?f.format(-Math.floor(d/30),'month'):f.format(-Math.floor(d/365),'year')};
const maskc=c=>c.slice(0,4)+'-…-'+c.slice(-4);
const back=(v)=>`<button class="ib glass" data-a="go" data-v="${v}" aria-label="Back">${ic('back')}</button>`;
const emptyBox=(art,title,sub,btn)=>`<div class="col" style="align-items:center;text-align:center;padding:26px 10px;gap:10px"><div style="width:150px;height:110px;border-radius:22px;overflow:hidden">${ART[art]()}</div><h2>${title}</h2><p class="muted" style="margin:0">${sub}</p>${btn||''}</div>`;
function friendsBody(){
const reqs=S.requests.map(r=>`<div class="req">${ring(r.n,46)}<span class="grow col" style="gap:2px;min-width:0"><b style="font:600 .92rem var(--head)">${esc(t('wantsN',r.n))}</b><span class="muted">${t('usedCode')}</span></span><button class="btn pri" style="min-height:40px;padding:6px 16px" data-a="review" data-v="${r.n}">${t('review')}</button></div>`).join('');
const rows=S.friends.slice().sort((a,b)=>(S.since[b]||0)-(S.since[a]||0)).map(n=>{const c=shared(n).length;return `<button class="frow" data-a="space" data-v="${n}">${ring(n,50)}<span class="grow col" style="gap:2px;min-width:0"><b style="font:600 .98rem var(--head)">${n}</b><span class="muted one">${t('connectedAgo',rel(S.since[n]||now()))}</span></span><span class="pill">${c?t('nShared',c):t('nothingYet')}</span></button>`}).join('');
return `${reqs}${S.friends.length?`<div class="label">${t('nFriends',S.friends.length)}</div>${rows}`:emptyBox('kites',t('noFriends'),t('noFriendsSub'),`<button class="btn pri" data-a="go" data-v="addfriend">${ic('invite',18)}${t('invite')}</button>`)}<div class="muted center">${ic('lock',15)} ${t('nobodySees')}</div>`}
const shareLink=c=>location.origin==='null'||location.protocol==='file:'?'https://your-memory-site.example/#join='+c:location.origin+location.pathname+'#join='+c;
function codeCard(c){return `<div class="codecard"><span class="tape" style="top:-8px;left:64px;margin:0"></span><div style="text-align:center;font-size:.8rem;color:#F0DDF5">${t('code')}</div><div class="codebig">${c}</div><div class="row" style="gap:8px"><button class="cbtn" data-a="sharecode">${ic('share',18)}${t('shareBtn')}</button><button class="cbtn" data-a="copycode">${ic('copy',18)}${t('copy')}</button><button class="cbtn" data-a="qr">${ic('qr',18)}QR</button></div></div>`}
Object.assign(SC,{
addfriend(){const c=S.codes[0];
return `<div class="scr"><div class="scroll"><header class="hero row">${back('chats')}<h1 class="grow" style="font-size:1.5rem">${t('invite')}</h1></header>
<div class="sheet col" style="padding-bottom:110px">${c?codeCard(c.c):`<button class="btn pri wide" data-a="newcode">${t('makeCode')}</button>`}
<div class="card li" style="padding:14px 16px"><span class="grow col" style="gap:1px"><b>${t('ask')}</b><span class="muted">${t('askSub')}</span></span><button class="tgl" role="switch" aria-checked="${S.ask}" aria-label="${t('ask')}" data-a="ask"><i></i></button></div>
<div class="warn"><b>${t('careful')}</b> ${t('warn')}</div>
<div class="row" style="justify-content:space-between"><h2>${t('waiting')}</h2><span class="muted">${t('nOpen',S.codes.length)}</span></div>
${S.codes.length?`<div class="card list">${S.codes.map((x,i)=>`<div class="li"><span class="tile2">${ic('share',20)}</span><span class="grow col" style="gap:1px"><b>${maskc(x.c)}</b><span class="muted">${t('madeAgo',rel(x.at))}</span></span><button class="mini" data-a="cancelcode" data-v="${i}">${t('cancel')}</button></div>`).join('')}</div>`:`<p class="muted">—</p>`}
<button class="btn wide" style="border:2px solid var(--bubble);background:var(--card);color:var(--primary)" data-a="newcode">${t('makeCode')}</button>
<h2>${t('haveCode')}</h2><div class="card col" style="padding:14px"><input id="join" class="field" placeholder="${t('codePh')}" aria-label="${t('haveCode')}" autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="20" style="text-transform:uppercase;letter-spacing:1px"><div id="joinerr" class="err" role="alert"></div><button class="btn pri wide" data-a="join">${t('connect')}</button></div></div></div>${nav('chats')}</div>`},
signup(){return `<div class="scr" style="background:var(--hero);color:#fff"><div class="scroll"><div class="col" style="padding:20px 22px 34px;gap:14px">${back('welcome')}<div style="font:700 1.05rem var(--head);color:#FF9EBB">memory</div><h1 style="line-height:1.25">${t('createTitle')}</h1>
${pendingJoin?`<div class="notice">${ic('invite',18)} ${t('joinAfter')}</div>`:''}
<input id="su-n" class="field dk" placeholder="${t('suName')}" aria-label="${t('suName')}" autocomplete="name" maxlength="24" value="${esc(auth.n||'')}"><div class="err lt" id="e-n" role="alert"></div>
<input id="su-e" class="field dk" type="email" inputmode="email" placeholder="${t('suEmail')}" aria-label="${t('suEmail')}" autocomplete="email" value="${esc(auth.e||'')}"><div class="err lt" id="e-e" role="alert"></div>
<div class="pw"><input id="su-p" class="field dk" type="${auth.show?'text':'password'}" placeholder="${t('suPass')}" aria-label="${t('suPass')}" autocomplete="new-password"><button data-a="pwshow">${auth.show?t('hideP'):t('show')}</button></div><div class="err lt" id="e-p" role="alert"></div>
<button class="btn wide" style="background:#fff;color:#2A1336" data-a="signupgo">${t('createGo')}</button><button class="btn" style="color:#FFB7C9" data-a="go" data-v="signin">${t('haveAccLink')}</button>
<div class="muted2">${ic('lock',13)} ${t('emailOnly')}</div></div></div></div>`},
signin(){const rem=!!S.email&&!auth.other;
return `<div class="scr" style="background:var(--hero);color:#fff"><div class="scroll"><div class="col" style="padding:40px 22px 30px;gap:14px;align-items:center;text-align:center;min-height:100%">
${rem?ring('Me',100):`<div style="font:700 1.4rem var(--head);color:#FF9EBB">memory</div>`}<h1>${t('welcomeBack')}</h1>
${rem?`<div style="opacity:.85">${esc(S.email)} · <button style="color:#FFB7C9;font-weight:600" data-a="notyou">${t('notYou')}</button></div>`:`<input id="si-e" class="field dk" type="email" inputmode="email" placeholder="${t('suEmail')}" aria-label="${t('suEmail')}" autocomplete="email" style="width:100%">`}
<div class="pw" style="width:100%"><input id="si-p" class="field" type="${auth.show?'text':'password'}" placeholder="${t('password')}" aria-label="${t('password')}" autocomplete="current-password" style="color:#2B1B2E"><button data-a="pwshow" style="color:#B02E66">${auth.show?t('hideP'):t('show')}</button></div><div class="err lt" id="e-s" role="alert" style="width:100%;text-align:left"></div>
<button class="btn wide" style="background:#fff;color:#2A1336" data-a="signingo">${t('signIn')}</button><button class="btn wide" style="background:#fff;color:#2B1B2E;border:1px solid rgba(255,255,255,.42)" data-a="googleauth"><span aria-hidden="true" style="font:bold 18px Arial;color:#4285F4;margin-right:10px">G</span>${t('googleSignIn')}</button><button style="color:#FFB7C9;font-weight:600;min-height:44px" data-a="forgot">${t('forgot')}</button>
<div class="grow"></div><div class="hint">${ic('lock',16)}<span style="text-align:left">${t('cantConnect')} <button style="font-weight:700;color:#fff;text-decoration:underline" data-a="testconn">${t('testConn')}</button> ${t('testConnSub')}</span></div>
<button class="btn" style="color:#FFB7C9" data-a="go" data-v="signup">${t('createGo')}</button></div></div></div>`},
states(){const row=(h,x)=>`<h2 style="margin-top:6px">${h}</h2>${x}`;
return `<div class="scr"><div class="scroll"><header class="hero row">${back('home')}<h1 class="grow" style="font-size:1.4rem">UI states</h1></header><div class="sheet col" style="padding-bottom:40px">
<p class="muted">Every empty, error and loading state, for developers. Open this page with #states in the address.</p>
${row('Offline banner','<div class="banner" style="position:static">'+ic('cloud',16)+' '+t('offlineB')+'</div>')}
${row('Cannot connect (sign-in)','<div class="hint" style="background:var(--bubble);color:var(--text)">'+ic('lock',16)+'<span>'+t('cantConnect')+' <b>'+t('testConn')+'</b> '+t('testConnSub')+'</span></div>')}
${row('Wrong code','<div class="err">'+t('badCode')+'</div>')}
${row('Too many wrong tries','<div class="err">'+t('tooMany')+'</div>')}
${row('Loading','<div class="card col" style="padding:14px">'+[1,2,3].map(()=>'<div class="row"><span class="skel" style="width:48px;height:48px;border-radius:50%"></span><span class="grow col" style="gap:6px"><span class="skel" style="height:14px;width:55%"></span><span class="skel" style="height:11px;width:80%"></span></span></div>').join('')+'</div>')}
${row('No friends yet',emptyBox('kites',t('noFriends'),t('noFriendsSub'),''))}
${row('No chats yet',emptyBox('chai',t('noChats'),t('noChatsSub'),''))}
${row('Nothing shared yet',emptyBox('mount',t('empty'),'',''))}
${row('Alerts blocked in the phone','<div class="warn">'+t('alertsBlocked')+'</div>')}
${row('Photo errors','<div class="toast" style="position:static;margin-bottom:8px"><span class="grow">'+t('photoBad')+'</span></div><div class="toast" style="position:static"><span class="grow">'+t('photoBig')+'</span></div>')}
</div></div></div>`}});
let invitePreviewName='Friend';
async function joinPreview(c){pendingJoin=String(c||'').toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/(.{4})(?=.)/g,'$1-');if(!session){auth.n=auth.n||'';go('signup');return}try{invitePreviewName=await rpc('preview_invitation',{p_code:pendingJoin});if(invitePreviewName==='__LOCKED__'||invitePreviewName==='__TOO_MANY_TRIES__')throw new SBError(429,'wrong_code_locked');if(invitePreviewName==='__INVALID_CODE__'||!invitePreviewName)throw new SBError(400,'invalid_code');sheet(`<div class="col" style="align-items:center;text-align:center;gap:10px">${ring(invitePreviewName,84)}<h2 style="font-size:1.2rem">${esc(t('joinWants',invitePreviewName))}</h2></div><div class="note2">${ic('lock',16)}<span>${t('joinSub')}</span></div><button class="btn pri wide" data-a="joindo" data-v="${pendingJoin}">${t('connect')}</button><button class="btn soft wide" data-a="close">${t('cancel')}</button>`)}catch(e){const msg=e.code==='wrong_code_locked'||String(e.message).includes('wrong_code_locked')?t('tooMany'):t('badCode');toast(msg)}}
function reviewSheet(n){const r=S.requests.find(x=>x.n===n);if(!r)return shut();sheet(`<div class="col" style="align-items:center;text-align:center;gap:6px">${ring(n,84)}<h2 style="font-size:1.25rem;margin-top:6px">${esc(t('wantsN',n))}</h2></div><div class="note2">${ic('lock',16)}<span>${t('approveNote',n)}</span></div><button class="btn pri wide" data-a="approve" data-v="${n}">${ic('check',18)}${t('approve')}</button><div class="row"><button class="btn soft grow" data-a="declinereq" data-v="${n}">${t('decline')}</button><button class="btn soft grow" style="color:#C02942" data-a="blockreq" data-v="${n}">${t('blockB')}</button></div>`)}
function connect(n){if(S.friends.includes(n))return;S.friends.push(n);S.chats[n]=[];S.since[n]=now();const r=S.requests.find(x=>x.n===n);S.requests=S.requests.filter(x=>x.n!==n);if(r)S.codes=S.codes.filter(x=>x.c!==r.c);save();shut();render();confetti();bigHeart();toast(t('connected',n))}
/* ---------- profile photo ---------- */
function photoSheet(){sheet(`<div class="row"><h2 class="grow">${t('yourPhoto')}</h2><button class="ib soft" data-a="close" aria-label="${t('close')}">${ic('close')}</button></div>
<div id="crop" class="crop" role="img" aria-label="${t('cropHint')}">${ph.src?'<img id="cropimg" alt="" draggable="false">':av('Me',220)}</div><div class="muted" style="text-align:center">${t('cropHint')}</div>
<div class="row" style="${ph.src?'':'visibility:hidden'}"><span style="opacity:.7">${ic('image',18)}</span><input id="zoom" type="range" min="1" max="3" step="0.01" value="${ph.zoom}" aria-label="${t('zoom')}" style="flex:1;accent-color:var(--primary)"><span style="opacity:.7">${ic('image',26)}</span></div>
<div class="row"><button class="btn soft grow" data-a="cam">${ic('camera',18)}${t('takePhoto')}</button><button class="btn soft grow" data-a="choosep">${ic('image',18)}${t('choosePhoto')}</button></div>
<button class="btn pri wide" data-a="savephoto" ${ph.dirty?'':'disabled'}>${ic('check',18)}${t('savePhoto')}</button>
${S.avatar||ph.src?`<button class="btn wide" style="color:var(--primary)" data-a="rmphoto">${ic('trash',18)}${t('removePhoto')}</button>`:''}`);if(ph.src)loadCrop()}
function loadCrop(){const im=new Image();im.onload=()=>{ph.img=im;ph.w=im.naturalWidth;ph.h=im.naturalHeight;ph.base=220/Math.min(ph.w,ph.h);if(ph.fresh){ph.ox=(220-ph.w*ph.base*ph.zoom)/2;ph.oy=(220-ph.h*ph.base*ph.zoom)/2;ph.fresh=false}const el=$('#cropimg');if(el){el.src=ph.src;placeCrop()}};im.onerror=()=>{toast(t('photoBad'));ph.src='';ph.dirty=false;photoSheet()};im.src=ph.src}
function placeCrop(){const im=$('#cropimg');if(!im||!ph||!ph.w)return;const sc=ph.base*ph.zoom,W=ph.w*sc,H=ph.h*sc;ph.ox=Math.min(0,Math.max(220-W,ph.ox));ph.oy=Math.min(0,Math.max(220-H,ph.oy));im.style.cssText=`position:absolute;left:${ph.ox}px;top:${ph.oy}px;width:${W}px;height:${H}px;max-width:none;pointer-events:none;user-select:none`}
function markDirty(){if(ph.dirty)return;ph.dirty=true;const b=$('[data-a=savephoto]');if(b)b.disabled=false}
function pickedAvatar(e){const f=e.target.files[0];e.target.value='';if(!f)return;if(f.size>25e6)return toast(t('photoBig'));if(f.type&&!/^image\//.test(f.type))return toast(t('photoBad'));ph={src:URL.createObjectURL(f),zoom:1,ox:0,oy:0,dirty:true,fresh:true};photoSheet()}
let cdrag=null;
document.addEventListener('pointerdown',e=>{const c=e.target.closest('#crop');if(c&&ph&&ph.w)cdrag={x:e.clientX,y:e.clientY}});
document.addEventListener('pointermove',e=>{if(!cdrag||!ph)return;ph.ox+=e.clientX-cdrag.x;ph.oy+=e.clientY-cdrag.y;cdrag={x:e.clientX,y:e.clientY};markDirty();placeCrop()});
document.addEventListener('pointerup',()=>{cdrag=null});document.addEventListener('pointercancel',()=>{cdrag=null});
/* ---------- opening and network ---------- */
function net(off){$('#net').innerHTML=off?`<div class="banner">${ic('cloud',16)} ${t('offlineB')}</div>`:''}
addEventListener('offline',()=>net(true));addEventListener('online',()=>{net(false);flushChatQueue().catch(()=>{})});addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e});
async function boot(){if(/^\d{4}$/.test(S.pin||'')){try{S.pin=await hashPin(S.pin);save()}catch{}}if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});if(/Instagram|FBAN|FBAV|WhatsApp/i.test(navigator.userAgent))setTimeout(()=>toast('Open this page in Safari to add MEMORY to your Home Screen.'),700);const m=/#join=([A-Za-z0-9-]+)/.exec(location.hash);pendingJoin=m?m[1].toUpperCase().replace(/[^A-Z0-9]/g,'').replace(/(.{4})(?=.)/g,'$1-'):(localStorage.getItem('memory.pending.join')||'');if(pendingJoin)localStorage.setItem('memory.pending.join',pendingJoin);if(location.hash==='#states'){R={v:'states'};render();return}if(!navigator.onLine)net(true);try{await authExchangeCode()}catch(e){auth={other:true};R={v:'signin'};render();const out=$('#e-s');if(out)out.textContent=errText(e);return}if(session){await loadSignedIn();}else{R={v:'welcome'};render()}}

const hi=()=>{const h=new Date().getHours();return h<12?'morn':h<17?'aft':'eve'};
let deckI=0;
function deck(){if(accountLoading)return '<div class="memory-loading" role="status"><span class="skel"></span>Loading your memories…</div>';const l=S.mems.filter(m=>!m.note).sort((a,b)=>b.at-a.at);if(!l.length)return `<p class="muted">Your photo memories will appear here.</p>`;
return [2,1,0].filter(k=>k<l.length).map(k=>{const m=l[(deckI+k)%l.length],who=m.from||m.with[0]||'Me',yrs=Math.floor((now()-m.at)/31536e6);
return `<button class="pc p${k}" ${k?'tabindex="-1" aria-hidden="true"':'data-a="mem"'} data-v="${m.i}"><span class="art"><span class="fill">${mediaPreview(m)}</span></span><span class="row">${av(who,34)}<span class="grow"><b class="one" style="display:block;font:600 .88rem var(--head)">${esc(m.x||t('photo'))}</b><span class="muted">${yrs>=2?'From '+yrs+' years ago':time(m.at)}</span></span></span></button>`}).join('')}

const shared=n=>S.mems.filter(m=>m.from===n||m.with.includes(n));
const STICKERS=[
 ['smile','Happy','#FFD58A','smile','smile',''],
 ['joy','Joy','#FFC77F','happy','open','spark'],
 ['laugh','Laughing','#FFD385','squeeze','laugh','tear'],
 ['wink','Wink','#FFD9A1','wink','smile','spark'],
 ['love','In love','#FF9AB6','hearts','smile','hearts'],
 ['kiss','Kiss','#FFB0C6','closed','kiss','hearts'],
 ['shy','Shy','#FFC6AC','shy','small','blush'],
 ['cool','Cool','#FFCF85','cool','smile','glasses'],
 ['surprise','Surprised','#B9A7FF','wide','wow','spark'],
 ['sad','Sad','#A8CBFF','sad','frown','tear'],
 ['sleep','Sleepy','#B9B4F5','closed','small','sleep'],
 ['grumpy','Grumpy','#FFAA91','angry','frown',''],
 ['hug','Hug','#FFC7A4','happy','smile','hug'],
 ['party','Party','#B9E8C7','happy','open','party'],
 ['sparkle','Sparkle','#C7ABFF','wide','smile','spark'],
 ['heart','Heart eyes','#FF9EBF','hearts','open','blush']
];
const stickerToken=id=>`[memory-sticker:${id}]`;
function stickerFromText(x){const m=/^\[memory-sticker:([a-z]+)\]$/.exec(x||'');return m?STICKERS.find(s=>s[0]===m[1])||null:null}
function stickerArt(st){
 const [key,label,color,eyes,mouth,extra]=st,g=id();
 const heart=(x,y,k=1)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0 8C-14-1-9-12 0-5 9-12 14-1 0 8Z" fill="#F65D91" stroke="#FFF2DE" stroke-width="1.5"/>`;
 const star=(x,y,k=1)=>`<path transform="translate(${x} ${y}) scale(${k})" d="M0-9 2.5-2.5 9 0 2.5 2.5 0 9-2.5 2.5-9 0-2.5-2.5Z" fill="#FFE5A1" stroke="#FFF6D7" stroke-width="1"/>`;
 const eye={
  smile:'<ellipse cx="35" cy="42" rx="3.5" ry="5"/><ellipse cx="61" cy="42" rx="3.5" ry="5"/>',
  happy:'<path d="M29 43q6-9 12 0m14 0q6-9 12 0" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  squeeze:'<path d="m30 37 9 6-9 5m36-11-9 6 9 5" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>',
  wink:'<ellipse cx="35" cy="42" rx="3.5" ry="5"/><path d="M55 44q6-8 12 0" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  closed:'<path d="M29 41q6 7 12 0m14 0q6 7 12 0" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  wide:'<ellipse cx="35" cy="41" rx="6" ry="8" fill="#fff"/><ellipse cx="61" cy="41" rx="6" ry="8" fill="#fff"/><circle cx="36" cy="42" r="3"/><circle cx="60" cy="42" r="3"/>',
  sad:'<ellipse cx="35" cy="43" rx="3.5" ry="5"/><ellipse cx="61" cy="43" rx="3.5" ry="5"/><path d="m29 35 11-4m16 0 11 4" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>',
  angry:'<ellipse cx="35" cy="44" rx="3.5" ry="5"/><ellipse cx="61" cy="44" rx="3.5" ry="5"/><path d="m28 33 12 5m16 0 12-5" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  shy:'<path d="M30 42q5-5 10 0m16 0q5-5 10 0" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
  hearts:heart(34,40,.65)+heart(62,40,.65),cool:'<path d="M24 36h20l-2 11q-8 5-15 0zm28 0h20l-3 11q-8 5-15 0z" fill="#473052"/><path d="M43 38h10" stroke="#473052" stroke-width="3"/>'
 }[eyes]||'';
 const lips={smile:'<path d="M38 57q10 10 20 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  open:'<path d="M36 55q12 7 24 0c-1 20-23 20-24 0" fill="#633452"/><path d="M41 65q7-6 14 0-7 7-14 0" fill="#F47BA5"/>',
  laugh:'<path d="M34 54q14 8 28 0c-2 22-26 22-28 0" fill="#633452"/><path d="M38 57q10 5 20 0" stroke="#fff4e3" stroke-width="4" stroke-linecap="round"/>',
  kiss:'<path d="m43 56 8 4-8 4m8-4h3" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  small:'<path d="M44 59q4 3 8 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>',
  wow:'<ellipse cx="48" cy="61" rx="6" ry="8" fill="#633452"/>',
  frown:'<path d="M38 64q10-10 20 0" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'}[mouth];
 const deco={spark:star(79,20,.85)+star(16,27,.65),hearts:heart(78,23,.75)+heart(15,29,.55),
  tear:'<path d="M24 47q-9 11-1 14 9-2 1-14m48 0q-9 11-1 14 9-2 1-14" fill="#73BBFF" stroke="#E1F5FF" stroke-width="1.5"/>',
  sleep:'<g fill="#E8D5FF" font-family="system-ui" font-weight="700"><text x="73" y="25" font-size="13">z</text><text x="81" y="15" font-size="10">z</text></g>',
  blush:'<g fill="#F36D91" opacity=".65"><ellipse cx="24" cy="54" rx="7" ry="4"/><ellipse cx="72" cy="54" rx="7" ry="4"/></g>',
  hug:heart(48,72,1.05)+'<path d="M24 64q1 12 15 10m33-10q-1 12-15 10" fill="none" stroke="#A76159" stroke-width="5" stroke-linecap="round"/>',
  party:star(17,25,.8)+star(78,22,.8)+'<path d="m35 20 10-17 10 17z" fill="#E965A8" stroke="#fff2dc" stroke-width="2"/>'}[extra]||'';
 return `<span class="sticker-art" role="img" aria-label="${esc(label)} sticker"><svg viewBox="0 0 96 96" aria-hidden="true"><defs><linearGradient id="${g}" x2=".25" y2="1"><stop stop-color="#FFF1CC"/><stop offset=".48" stop-color="${color}"/><stop offset="1" stop-color="${color}"/></linearGradient></defs><circle cx="48" cy="47" r="35" fill="url(#${g})" stroke="#FFF3E5" stroke-width="5"/><circle cx="48" cy="47" r="32" fill="none" stroke="#784D6E" stroke-opacity=".2" stroke-width="1.5"/><g color="#50334F" fill="#50334F">${eye}${lips}</g>${deco}</svg></span>`;
}
let stickerTab='all',recentStickers=readJson('memory.stickers.recent',[]);
function stickerPicker(tab='all'){
 stickerTab=tab;const list=tab==='recent'?recentStickers.map(id=>STICKERS.find(s=>s[0]===id)).filter(Boolean):STICKERS;
 sheet(`<div class="row"><h2 class="grow">Stickers</h2><button class="ib soft" data-a="close" aria-label="Close">${ic('close')}</button></div>
 <div class="chips"><button class="chip" data-a="stickertab" data-v="all" aria-pressed="${tab==='all'}">All</button><button class="chip" data-a="stickertab" data-v="recent" aria-pressed="${tab==='recent'}">Recent</button></div>
 <div class="sticker-grid">${list.map(st=>`<button class="sticker-option" data-a="stickerpick" data-v="${st[0]}" aria-label="Send ${esc(st[1])} sticker">${stickerArt(st)}<span>${esc(st[1])}</span></button>`).join('')||'<p class="muted">Your recently used stickers will appear here.</p>'}</div>`);
}
const preview=m=>m.kind==='file'?'📄 '+(m.fileName||'Document'):m.kind==='location'?'📍 Location':stickerFromText(m.x)?'🌟 Sticker':m.x||(m.audio?'🎤 Voice note':m.kind==='video'?'🎞 Video':m.art||m.src?'📷 '+t('photo'):'');
function formatChatText(value){return esc(value||'').replace(/\*([^*\n]+)\*/g,'<strong>$1</strong>').replace(/_([^_\n]+)_/g,'<em>$1</em>').replace(/~([^~\n]+)~/g,'<del>$1</del>').replace(/\n/g,'<br>')}
function chatRows(){return S.friends.filter(n=>{const p=S.chatPrefs[n]||{},u=S.unread[n]||0;if(chatFilter==='archived'?!p.archived:!!p.archived)return false;if(chatFilter==='unread'&&!u)return false;if(chatFilter==='pinned'&&!p.pinned)return false;return n.toLowerCase().includes(q.toLowerCase())||(S.chats[n]||[]).some(m=>(m.x||'').toLowerCase().includes(q.toLowerCase()))}).sort((a,b)=>Number(!!S.chatPrefs[b]?.pinned)-Number(!!S.chatPrefs[a]?.pinned)||last(b)-last(a)).map(n=>{const l=S.chats[n]||[],m=l[l.length-1],u=S.unread[n],p=S.chatPrefs[n]||{};return `<button class="chatrow ${u?'unread':''}" data-a="open" data-v="${n}">${av(n,52)}<span class="grow col" style="gap:2px"><b style="font-family:var(--head);font-size:.95rem">${p.pinned?'📌 ':''}${n}${p.muted?' 🔕':''}</b><span class="one muted">${!m?'':S.hide?t('newMsg'):(m.me?t('you')+': ':'')+esc(preview(m))}</span></span><span class="col" style="align-items:flex-end;gap:4px;font-size:11px" >${m?time(m.at):''}${u?`<span class="badge">${u}</span>`:''}</span></button>`}).join('')||`<p class="muted" style="text-align:center">${t('empty')}</p>`}
const last=n=>{const l=(S.chats[n]||[]).filter(m=>!m.expiresAt||m.expiresAt>Date.now());return l.length?l[l.length-1].at:0};
const time=a=>now()-a<864e5?new Date(a).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'}):new Date(a).toLocaleDateString([],{day:'numeric',month:'short'});
const dayLabel=a=>{const d=new Date(a),today=new Date();if(d.toDateString()===today.toDateString())return 'Today';const y=new Date(today);y.setDate(y.getDate()-1);return d.toDateString()===y.toDateString()?'Yesterday':d.toLocaleDateString([],{weekday:'long',month:'long',day:'numeric',year:d.getFullYear()===today.getFullYear()?undefined:'numeric'})};
function bubble(n,m){const q=m.re&&(S.chats[n]||[]).find(x=>x.i===m.re);const sticker=stickerFromText(m.x);
const body=m.kind==='file'?`<button class="btn soft wide" data-a="downloadfile" data-v="${m.i}">📄 ${esc(m.fileName||'Download document')}</button>`:m.kind==='location'?`<a class="btn soft wide" target="_blank" rel="noopener" href="https://maps.google.com/?q=${encodeURIComponent(m.x||'')}">📍 Open shared location</a>`:m.audio?`<div class="row"><button class="ib pri" style="width:44px;height:44px" data-a="play" data-v="${m.i}" aria-label="Play">${ic('play',16,true)}</button><svg width="130" height="28" viewBox="0 0 130 28" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true">${[3,7,11,5,3,8,12,6,3,9,5,2,10,7,3,6,4,2].map((h,i)=>`<path d="M${4+i*7} ${14-h}v${2*h}"/>`).join('')}</svg></div>`:(m.art||m.src)?`<button class="chat-media-preview" data-a="viewchatmedia" data-v="${m.i}" aria-label="Open full size media">${mediaPreview(m)}</button><button style="min-height:44px;width:100%;font-weight:600;font-size:.78rem" data-a="keep" data-v="${m.i}">♡ ${t('saveOur')}</button>`:'';
return `<div class="m ${m.me?'me':'them'} ${sticker?'sticker-message':''} ${m.r?'has':''} ${now()-m.at<900?'pop':''}" data-m="${m.i}" tabindex="0">${m.forwarded?'<div class="muted" style="font-size:.68rem;margin-bottom:3px">↗ Forwarded</div>':''}${q?`<div class="quote">${esc(preview(q))}</div>`:''}${body}${sticker?stickerArt(sticker):m.x?`<div>${formatChatText(m.x)}</div>`:''}<div class="meta">${m.star?'★ ':''}${m.ed?t('edit')+' · ':''}${time(m.at)}${m.sending?' · Sending…':m.pending?' · Queued':m.me?` <span class="receipt" data-read-id="${m.i}">${receiptText(m)}</span>`:''}</div>${m.r?`<span class="react">${m.r}</span>`:''}</div>`}

/* ---------- celebrations ---------- */
const calm=()=>!!S.reducedMotion||matchMedia('(prefers-reduced-motion: reduce)').matches;
function add1(cls,style,txt){const e=document.createElement('span');e.className=cls;e.style.cssText=style||'';e.textContent=txt||'';document.querySelector('#phone').appendChild(e);setTimeout(()=>e.remove(),2300)}
function confetti(){if(calm())return;const w=document.querySelector('#phone').clientWidth;for(let i=0;i<70;i++)add1('conf',`left:${Math.random()*w}px;background:${['#FF5F9E','#FFC46B','#8F7BFF','#46D4D9','#7BD88F'][i%5]};--dx:${Math.random()*120-60}px;--dy:${300+Math.random()*450}px;animation-delay:${Math.random()*.35}s`)}
const bigHeart=()=>{if(!calm())add1('big','','❤️')};

/* ---------- render ---------- */
const $=s=>document.querySelector(s),app=$('#app'),over=$('#over');
let lastView='',chatFind={open:false,query:'',index:0};
function chatFindBar(){
 if(!chatFind.open)return '';
 return `<div class="chat-find-bar"><input id="chatfind-input" aria-label="Search messages" placeholder="Search messages" value="${esc(chatFind.query)}"><span id="chatfind-count" aria-live="polite"></span><button class="ib" data-a="chatfindstep" data-v="-1" aria-label="Previous match">↑</button><button class="ib" data-a="chatfindstep" data-v="1" aria-label="Next match">↓</button><button class="ib" data-a="chatfind" aria-label="Close search">${ic('close',17)}</button></div>`;
}
function updateChatFind(move=0){
 const box=$('#msgs');if(!box)return;
 const nodes=[...box.querySelectorAll('[data-m]')],q=chatFind.query.trim().toLowerCase();
 const matches=nodes.filter(e=>q&&e.textContent.toLowerCase().includes(q));
 if(move&&matches.length)chatFind.index=(chatFind.index+move+matches.length)%matches.length;
 chatFind.index=Math.min(chatFind.index,Math.max(0,matches.length-1));
 nodes.forEach(e=>{e.classList.toggle('find-match',matches.includes(e));e.classList.toggle('find-current',e===matches[chatFind.index])});
 const count=$('#chatfind-count');if(count)count.textContent=q?(matches.length?`${chatFind.index+1}/${matches.length}`:'0/0'):'';
 if(q&&matches.length&&move!==0)matches[chatFind.index].scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'});
}
function theme(){const v=TH[S.theme]||TH.Berry,r=document.documentElement.style;['page','card','text','muted','primary','end','on','bubble','hero'].forEach((k,i)=>r.setProperty('--'+k,v[i]));r.fontSize=S.size+'px';document.documentElement.lang=S.lang}
function render(){theme();const key=R.v+(R.n||''),old=$('.scroll'),top=old&&key===lastView?old.scrollTop:0,oldMsgs=$('#msgs'),sameChat=oldMsgs&&key===lastView,oldMsgTop=sameChat?oldMsgs.scrollTop:0,atBottom=!sameChat||oldMsgs.scrollHeight-oldMsgs.clientHeight-oldMsgs.scrollTop<70,box=$('#box'),focusBox=box&&document.activeElement===box&&key===lastView,selection=focusBox?[box.selectionStart,box.selectionEnd]:null;
app.innerHTML=SC[R.v]();if(!window.memoryAppReady){window.memoryAppReady=true;$('#startup-help')?.setAttribute('hidden','');dispatchEvent(new Event('memory-first-screen'))}const scr=$('.scr');if(key!==lastView&&scr)scr.classList.add('enter');lastView=key;
const sc=$('.scroll');if(sc)sc.scrollTop=top;const ms=$('#msgs');if(ms)ms.scrollTop=atBottom?ms.scrollHeight:oldMsgTop;if(chatFind.open)updateChatFind();const nextBox=$('#box');resizeComposer(nextBox);if(focusBox&&nextBox){nextBox.focus({preventScroll:true});nextBox.setSelectionRange(...selection)}}
function resizeComposer(box=$('#box')){
 if(!box)return;box.style.height='auto';box.style.height=Math.min(120,Math.max(46,box.scrollHeight))+'px';
}
document.addEventListener('input',e=>{
 if(e.target.id==='box')resizeComposer(e.target);
 if(e.target.id==='chatfind-input'){chatFind.query=e.target.value;chatFind.index=0;updateChatFind();$('#msgs .find-current')?.scrollIntoView({block:'center',behavior:calm()?'auto':'smooth'})}
});
function recordRoute(v,n){
 if(!session)return;
 const state={memoryNav:v,n,seg};
 if(v==='chat'){
  if(history.state?.memoryNav!=='friends'){
   history.replaceState({memoryNav:'home'},'');history.pushState({memoryNav:'friends'},'');
  }
  history.pushState(state,'');
 }else if(v==='chats'&&seg==='friends'){
  history.replaceState({memoryNav:'home'},'');history.pushState({memoryNav:'friends'},'');
 }else history.pushState(state,'');
}
function backFromChatList(){
 const state=history.state?.memoryNav;
 if((R.v==='chat'&&state==='chat')||(R.v==='chats'&&(state==='friends'||state==='chats'))){history.back();return}
 if(R.v==='chat'){seg='friends';go('chats',undefined,false);if(session)history.replaceState({memoryNav:'friends'},'')}
 else go('home');
}
addEventListener('popstate',e=>{
 if(!session)return;
 const state=e.state?.memoryNav;
 if(state==='friends'){seg='friends';go('chats',undefined,false)}
 else if(state==='chat'&&e.state.n){seg=e.state.seg||'friends';go('chat',e.state.n,false)}
 else if(state==='chats'){seg=e.state.seg||'chats';go('chats',undefined,false)}
 else if(state&&SC[state]){if(e.state.seg)seg=e.state.seg;go(state,e.state.n,false)}
 else{go('home',undefined,false);history.replaceState({memoryNav:'home'},'')}
});
function go(v,n,record=true){if(v!=='chat'||n!==R.n)chatFind={open:false,query:'',index:0};if(record&&!(R.v===v&&R.n===n))recordRoute(v,n);if(R.v==='chat'&&R.n&&!(v==='chat'&&n===R.n))setPresence(R.n,false,true);R={v,n};if(v==='chat'&&n)setPresence(n,false);O=null;over.innerHTML='';replyTo=editing=null;if(v==='chat'){delete S.unread[n];save()}render();if(v==='chat')markVisibleChatRead().catch(()=>{})}
function sheet(html){over.innerHTML=`<div class="veil" data-a="veil"><div class="drawer col" role="dialog" aria-modal="true">${html}</div></div>`;const b=over.querySelector('button,input');if(b)b.focus({preventScroll:true})}
const shut=()=>{over.innerHTML='';O=null;clearTimeout(stTimer)};
let tstTimer;
function toast(msg,undo){const el=document.getElementById('tst');clearTimeout(tstTimer);el.innerHTML=`<div class="toast"><span class="grow">${esc(msg)}</span>${undo?`<button class="btn" style="color:#FFB7C9" data-a="undo">${t('undo')}</button>`:''}</div>`;toast.u=undo;tstTimer=setTimeout(()=>el.innerHTML='',undo?6000:3000)}
function burst(e,x,y){const p=$('#phone').getBoundingClientRect();for(let i=0;i<5;i++){const s=document.createElement('span');s.className='burst';s.textContent=e;s.style.left=(x-p.left-12+(i-2)*16)+'px';s.style.top=(y-p.top-20)+'px';s.style.animationDelay=i*60+'ms';$('#phone').appendChild(s);setTimeout(()=>s.remove(),1300)}}

/* ---------- chat ---------- */
function push(n,m){(S.chats[n]=S.chats[n]||[]).push(Object.assign({i:uid(),at:now()},m));save()}
const ChatQueue=(()=>{let dbp;async function db(){return dbp||=new Promise((resolve,reject)=>{const req=indexedDB.open('memory-chat-queue',1);req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains('outbox'))req.result.createObjectStore('outbox',{keyPath:'id'})};req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);req.onblocked=()=>reject(new Error('Chat storage is busy in another tab.'))})}function write(action){return db().then(d=>new Promise((resolve,reject)=>{let tx;try{tx=d.transaction('outbox','readwrite');action(tx.objectStore('outbox'))}catch(e){reject(e);return}tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error||new Error('Could not save this chat message.'));tx.onabort=()=>reject(tx.error||new Error('Chat message storage was interrupted.'))}))}return{async all(){const d=await db();return new Promise((r,j)=>{const x=d.transaction('outbox','readonly').objectStore('outbox').getAll();x.onsuccess=()=>r(x.result||[]);x.onerror=()=>j(x.error)})},put(v){return write(store=>store.put(v))},del(id){return write(store=>store.delete(id))}}})();
async function restoreOutgoingMessages(){if(!session)return;let items;try{items=await ChatQueue.all()}catch{return}const me=currentUserId();for(const item of items){if(item.userId!==me||!item.friend||S.connIds[item.friend]!==item.connection_id)continue;if((S.chats[item.friend]||[]).some(m=>m.i===item.id))continue;let src='';if(item.file)try{src=URL.createObjectURL(item.file)}catch{}(S.chats[item.friend]??=[]).push({i:item.id,me:true,seen:false,senderId:me,connectionId:item.connection_id,x:item.body||'',src,storagePath:null,audio:item.kind==='audio'?src:'',kind:item.kind,at:item.created_at||now(),re:item.quote_id||null,pending:true})}}
async function sendMsg(n,m,fromQueue=false){const connection_id=S.connIds[n];if(!connection_id)throw new Error('This chat is not connected. Refresh and try again.');const id=m.id||uid(),quote_id=Object.prototype.hasOwnProperty.call(m,'quote_id')?m.quote_id:(replyTo?.i||m.re||null);let kind=m.kind||'text',body=m.x||'',storage_path=null,file_name=m.file_name||m.file?.name||null;const seconds=Number(S.chatPrefs[n]?.disappearing)||0,expires_at=seconds?new Date(Date.now()+seconds*1000).toISOString():null;if(body.length>4000)throw new Error('Messages can be up to 4,000 characters.');if(m.file){const ext=kind==='audio'?(m.file.type.includes('webm')?'webm':m.file.type.includes('mpeg')?'mp3':'m4a'):kind==='video'?(m.file.type==='video/quicktime'?'mov':'mp4'):kind==='file'?(m.file.name.split('.').pop().toLowerCase()||'bin'):'jpg';storage_path=`${currentUserId()}/${id}.${ext}`;const up=await sb(`/storage/v1/object/memories/${storage_path.split('/').map(encodeURIComponent).join('/')}`,{method:'POST',headers:{'content-type':m.file.type||(kind==='audio'?'audio/mp4':kind==='video'?'video/mp4':'image/jpeg'),'x-upsert':'true'},body:m.file,raw:true});if(!up.ok)throw new SBError(up.status,'Could not upload this message')}try{await rest('messages','?on_conflict=id',{method:'POST',body:{id,connection_id,sender_id:currentUserId(),kind,body,storage_path,quote_id,file_name,expires_at},headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}})}catch(e){if(storage_path)sb(`/storage/v1/object/memories/${storage_path.split('/').map(encodeURIComponent).join('/')}`,{method:'DELETE'}).catch(()=>{});throw e}const src=storage_path?await signedAvatar(storage_path):'',existing=(S.chats[n]||[]).find(x=>x.i===id),out={i:id,me:true,seen:false,senderId:currentUserId(),connectionId:connection_id,x:body,src,storagePath:storage_path,fileName:file_name||'',audio:kind==='audio'?src:'',kind,at:existing?.at||now(),expiresAt:expires_at?new Date(expires_at).getTime():0,re:quote_id,ed:false,pending:false};if(existing){if(existing.src?.startsWith('blob:'))URL.revokeObjectURL(existing.src);Object.assign(existing,out)}else(S.chats[n]??=[]).push(out);if(fromQueue)await ChatQueue.del(id);if(replyTo?.i===quote_id)replyTo=null;render();setPresence(n,false).catch(()=>{})}
async function queueOutgoing(n,m){const id=m.id||uid(),connection_id=S.connIds[n];if(!connection_id)throw new Error('This chat is not connected.');const quote_id=Object.prototype.hasOwnProperty.call(m,'quote_id')?m.quote_id:(replyTo?.i||m.re||null),item={id,userId:currentUserId(),friend:n,connection_id,quote_id,kind:m.kind||'text',body:m.x||'',file:m.file||null,created_at:now()};await ChatQueue.put(item);(S.chats[n]??=[]).push({i:id,me:true,seen:false,senderId:currentUserId(),connectionId:connection_id,x:item.body,at:item.created_at,re:quote_id,pending:true,kind:item.kind});replyTo=null;render();toast(t('offlineB'))}
async function sendOrQueue(n,m){try{await sendMsg(n,m);return true}catch(e){if(e.status===0||e.status===408||e.status>=500){try{await queueOutgoing(n,m);return true}catch{toast('Could not save this message for sending. Please try again.')}}else toast(errText(e));return false}}
async function flushChatQueue(){if(!session||!navigator.onLine)return;for(const item of await ChatQueue.all()){if(item.userId!==currentUserId())continue;try{await sendMsg(item.friend,{id:item.id,kind:item.kind,x:item.body,file:item.file,quote_id:item.quote_id},true)}catch(e){if(e.status===0||e.status===408||e.status>=500)break;await ChatQueue.del(item.id);const m=(S.chats[item.friend]||[]).find(x=>x.i===item.id);if(m)m.failed=true}}}
function refresh(n){if(R.v==='chat'&&R.n===n){const f=document.activeElement&&document.activeElement.id==='box';render();if(f)$('#box').focus({preventScroll:true})}else if(R.v==='chats'){const r=$('#rows');if(r)r.innerHTML=chatRows()}}
const sendingMessages=new Map();
let forwardingMessage=null;
async function forwardMessage(message,friend){
 if(!session||!S.connIds[friend])throw new Error('This chat is not connected. Refresh and try again.');
 const id=uid(),connection_id=S.connIds[friend];let storage_path=null,src='';
 if(message.storagePath){
  const path=message.storagePath.split('/').map(encodeURIComponent).join('/');
  const original=await sb('/storage/v1/object/authenticated/memories/'+path,{raw:true});
  if(!original.ok)throw new Error('Could not load this attachment to forward it.');
  const ext=message.storagePath.split('.').pop()||'jpg',type=original.headers.get('content-type')||'application/octet-stream',file=new Blob([await original.arrayBuffer()],{type});
  storage_path=currentUserId()+'/'+id+'.'+ext;
  const uploaded=await sb('/storage/v1/object/memories/'+storage_path.split('/').map(encodeURIComponent).join('/'),{method:'POST',headers:{'content-type':type,'x-upsert':'true'},body:file,raw:true});
  if(!uploaded.ok)throw new Error('Could not upload this forwarded attachment.');
  src=await signedAvatar(storage_path);
 }
 const body=message.x||'';
 await rest('messages','?on_conflict=id',{method:'POST',body:{id,connection_id,sender_id:currentUserId(),kind:message.kind||'text',body,storage_path,file_name:message.fileName||null,quote_id:null,forwarded:true},headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}});
 (S.chats[friend]??=[]).push({i:id,me:true,senderId:currentUserId(),connectionId:connection_id,x:body,src,storagePath:storage_path,fileName:message.fileName||'',kind:message.kind||'text',audio:message.kind==='audio'?src:'',forwarded:true,at:now(),re:null,ed:false,pending:false});render();toast('Forwarded to '+friend+'.');
}
function chatDisplayMessages(n){
 const list=[...(S.chats[n]||[])];
 for(const item of sendingMessages.values())if(item.friend===n&&!list.some(m=>m.i===item.message.i))list.push(item.message);
 return list.filter(m=>!m.expiresAt||m.expiresAt>Date.now()).sort((a,b)=>a.at-b.at);
}
async function send(override){
 const b=$('#box'),n=R.n;if(!b)return;
 const isSticker=!!stickerFromText(override),x=isSticker?override:b.value.trim();if(!x)return;
 if(x.length>4000){toast('Messages can be up to 4,000 characters.');return}
 const target=isSticker?null:editing,quote_id=replyTo?.i||null,id=uid();
 if(!isSticker){draft[n]='';try{localStorage.setItem('memory.chat.drafts',JSON.stringify(draft))}catch{}}
 if(!target){
  const message={i:id,me:true,seen:false,x,at:now(),kind:'text',re:quote_id,pending:true,sending:true};
  sendingMessages.set(id,{friend:n,message});replyTo=null;
  if(!isSticker)b.value='';render();if(!isSticker)$('#box')?.focus({preventScroll:true});
 }
 try{
  if(target){
   await rest('messages',`?id=eq.${target.i}`,{method:'PATCH',body:{body:x,edited_at:new Date().toISOString()},headers:{Prefer:'return=minimal'}});
   target.x=x;target.ed=true;if(editing===target)editing=null;
  }else if(!await sendOrQueue(n,{id,x,quote_id})&&!isSticker){
   draft[n]=draft[n]?x+'\n'+draft[n]:x;
   try{localStorage.setItem('memory.chat.drafts',JSON.stringify(draft))}catch{}
  }
 }catch(e){
  toast(errText(e));if(isSticker)return;draft[n]=draft[n]?x+'\n'+draft[n]:x;
  try{localStorage.setItem('memory.chat.drafts',JSON.stringify(draft))}catch{}
 }finally{
  sendingMessages.delete(id);
  if(R.v==='chat'&&R.n===n)render();
 }
}

const msg=i=>(S.chats[R.n]||[]).find(m=>m.i===String(i));
function actions(m){O={m};const can=m.me&&m.x&&!stickerFromText(m.x)&&now()-m.at<9e5;
sheet(`<div class="row" style="justify-content:space-between">${['❤️','😂','😮','🥺','👍','🔥'].map(e=>`<button class="ib soft" style="font-size:22px" data-a="react" data-v="${e}" aria-label="React ${e}">${e}</button>`).join('')}</div>
${[['reply',t('reply')],['forward','Forward'],!m.me&&['markunread','Mark as unread'],m.x&&!stickerFromText(m.x)&&['copy',t('copy')],['star',t('star')],['pinmsg',m.pinnedUntil>Date.now()?'Unpin message':'Pin message'],can&&['edit',t('edit')],['delme',t('delMe')],m.me&&['delboth',t('delBoth')]].filter(Boolean).map(([a,l])=>`<button class="btn soft wide" data-a="${a}">${l}</button>`).join('')}`)}

/* ---------- memories ---------- */
const mem=()=>S.mems.find(m=>m.i===O.mem);
function memSheet(){const m=mem();if(!m)return shut();const mine=!m.from,who=mine?m.with:[m.from];if(!who.includes(O.tab))O.tab=who[0]||'';const th=(m.rep[O.tab]||[]);
sheet(`<div class="row"><h2 class="grow">${m.mood||''} ${mine?t('you'):esc(t('from',m.from))} · ${time(m.at)}</h2><button class="ib soft" data-a="close" aria-label="${t('close')}">${ic('close')}</button></div>
${m.note?`<div class="note card">${esc(m.x)}</div>`:`<button class="memory-preview" data-a="viewmedia" aria-label="Open full size media">${mediaPreview(m)}<span class="expand-media">↗</span></button><div>${esc(m.x)}</div>`}
<div class="row"><button class="btn soft grow" data-a="fav" aria-pressed="${!!m.fav}">${ic('heart',18,m.fav)}${t('fav')}</button><button class="btn soft grow" data-a="albumadd">Add to album</button>${mine?`<button class="btn soft" style="color:#C02942" data-a="delmem">${ic('trash',18)}${t('del')}</button>`:''}</div>
<div class="row" style="gap:8px">${['❤️','😂','🥺','🔥'].map(e=>{const count=(m.reactions||[]).filter(r=>r.emoji===e).length;return `<button class="chip" aria-pressed="${m.myReaction===e}" data-a="memreact" data-v="${e}">${e}${count?` ${count}`:''}</button>`}).join('')}</div>${mine?`<h2>${t('who')}</h2><div class="chips">${S.friends.map(n=>`<button class="pick" role="switch" aria-checked="${m.with.includes(n)}" data-a="share" data-v="${n}">${av(n,44)}${n}<span class="ck">${ic('check',13)}</span></button>`).join('')}</div>`:''}
${who.length?`<h2>${t('replies')}</h2><div class="chips">${who.map(n=>`<button class="chip" aria-pressed="${O.tab===n}" data-a="tab" data-v="${n}">${n}</button>`).join('')}</div>${th.map(r=>`<div class="m ${r.me?'me':'them'}">${esc(r.x)}</div>`).join('')}<div class="row"><input id="rep" class="field grow" maxlength="1000" placeholder="${t('reply')} → ${O.tab}" aria-label="${t('reply')}"><button class="ib pri" data-a="sendrep" aria-label="Send">${ic('send')}</button></div>`:`<div class="muted">${ic('lock',14)} ${t('only')}</div>`}`)}

let mediaReturn='',viewerItem=null;
async function openMediaViewer(m,origin,refresh=false){
 mediaReturn=origin;viewerItem=m;
 if((refresh||!m.src)&&mediaPath(m)){
  over.innerHTML='<div class="media-viewer"><button class="viewer-close" data-a="backtomedia">Back</button><p>Loading media…</p></div>';
  try{m.src=await signedAvatar(mediaPath(m),true)}catch(e){toast(errText(e));over.innerHTML='<div class="media-viewer"><button class="viewer-close" data-a="backtomedia">Back</button><button class="btn" data-a="retryviewer">Try again</button></div>';return}
 }
 over.innerHTML=`<div class="media-viewer" role="dialog" aria-modal="true" aria-label="Media viewer"><header><button class="viewer-close" data-a="backtomedia" aria-label="Back">${ic('back',22)}</button><span>Memory</span></header><div class="viewer-stage">${media(m)}</div>${m.x?`<p class="viewer-caption">${esc(m.x)}</p>`:''}<button class="viewer-retry" data-a="retryviewer">Reload media</button></div>`;
 const video=over.querySelector('video');if(video)video.play().catch(()=>{});
 over.querySelector('.viewer-close')?.focus({preventScroll:true});
}
document.addEventListener('error',async e=>{
 const el=e.target;if(!(el instanceof HTMLImageElement||el instanceof HTMLVideoElement))return;
 const path=el.dataset.mediaPath;if(!path)return;
 const unavailable=()=>{if(!el.isConnected)return;const msg=document.createElement('span');msg.className='media-unavailable';msg.textContent='Media could not be loaded';el.replaceWith(msg)};
 if(el.dataset.mediaRetried){unavailable();return}
 el.dataset.mediaRetried='1';
 try{el.src=await signedAvatar(path,true);if(el instanceof HTMLVideoElement)el.load()}
 catch{unavailable()}
},true);

/* ---------- stories ---------- */
let stTimer;
function story(n,i){const l=shared(n);const list=l.length?l:[{note:true,x:t('empty'),at:now()}];if(i<0)i=0;if(i>=list.length)return shut();const m=list[i];O={story:n,i};clearTimeout(stTimer);
over.innerHTML=`<div class="story-v"><div style="padding:14px" class="col"><div class="row" style="gap:5px">${list.map((_,k)=>`<span class="bar ${k<i?'done':k===i?'now':''}"><i></i></span>`).join('')}</div><div class="row">${av(n,40)}<b class="grow">${n}</b><button class="ib glass" data-a="close" aria-label="${t('close')}">${ic('close')}</button></div></div>
<div style="position:relative;flex:1;min-height:0">${m.note?`<div class="note fill" style="padding:120px 34px;font-size:1.3rem">${esc(m.x)}</div>`:`<div class="fill">${media(m)}</div>`}${m.kind==='video'?'':`<button aria-label="Previous" data-a="st" data-v="-1" style="position:absolute;left:0;top:0;bottom:0;width:35%"></button><button aria-label="Next" data-a="st" data-v="1" style="position:absolute;right:0;top:0;bottom:0;width:65%"></button>`}</div>
<div style="padding:16px" class="col"><div style="font:600 1rem var(--head)">${m.note?'':esc(m.x||'')}</div><div class="row">${['❤️','😂','🥺','🔥'].map(e=>`<button class="ib glass" style="font-size:22px" data-a="stre" data-v="${e}" aria-label="React ${e}">${e}</button>`).join('')}</div></div></div>`;
const video=over.querySelector('video');if(video){video.addEventListener('ended',()=>story(n,i+1),{once:true})}else stTimer=setTimeout(()=>story(n,i+1),5000)}

/* ---------- friends ---------- */
const code=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',r=new Uint8Array(12);crypto.getRandomValues(r);return [...r].map(x=>a[x%32]).join('').replace(/(.{4})(?=.)/g,'$1-')};
/* ---------- actions ---------- */
let imgFor='',voiceRecorder=null;
const A={
go:v=>go(v),open:v=>go('chat',v),space:v=>go('space',v),
start:()=>{S.intro=true;save();go('home')},
slide:()=>{const s=$('#slides'),i=Math.round(s.scrollLeft/s.clientWidth);s.scrollTo({left:((i+1)%3)*s.clientWidth,behavior:'smooth'})},
slidego:v=>{const s=$('#slides');if(s)s.scrollTo({left:Number(v)*s.clientWidth,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})},
lang:v=>{S.lang=v;save();render()},theme:v=>{S.theme=v;save();render()},size:v=>{S.size=+v;save();render()},
filter:v=>{filter=v;render()},
notif:()=>sheet(`<div class="row"><h2 class="grow">${t('notif')}</h2><button class="ib soft" data-a="close" aria-label="${t('close')}">${ic('close')}</button></div>${S.requests.map(r=>`<button class="chatrow unread" data-a="review" data-v="${r.n}">${av(r.n,40)}<span class="grow">${esc(t('wantsN',r.n))}</span><span class="badge">Review</span></button>`).join('')}${S.notifications.filter(n=>!n.read_at&&n.type!=='connection_request').slice(0,40).map(not=>{const c=S.chats?Object.entries(S.chats).find(([n,l])=>l.some(m=>m.i===not.entity_id)):null;const mem=S.mems.find(m=>m.i===not.entity_id);const who=c?.[0]||mem?.from||'';const label=not.type==='message'?`${who}: ${t('newMsg')}`:not.type==='reply'?`${who} replied to a memory`:`${who||'A friend'} shared a memory`;return `<button class="chatrow unread" data-a="${not.type==='message'?'open':mem?'mem':'close'}" data-v="${not.type==='message'?who:mem?.i||''}">${av(who||'Friend',40)}<span class="grow">${esc(label)}</span></button>`}).join('')}${!S.requests.length&&!S.notifications.some(n=>!n.read_at)?'<p class="muted">✓</p>':''}`),
viewmedia:()=>{const m=mem();if(m)openMediaViewer(m,'memory')},
 viewchatmedia:v=>{const m=msg(v);if(m)openMediaViewer(m,'chat')},
 backtomedia:()=>{if(mediaReturn==='memory')memSheet();else shut()},
 retryviewer:()=>{if(viewerItem)openMediaViewer(viewerItem,mediaReturn,true)},
 story:v=>story(v,0),st:v=>story(O.story,O.i+ +v),stre:(v,el,e)=>burst(v,e.clientX,e.clientY),
close:()=>shut(),veil:(v,el,e)=>{if(e.target===el)shut()},
mem:v=>{O={mem:String(v),tab:''};memSheet()},
fav:()=>{const m=mem();m.fav=!m.fav;save();render();memSheet()},
tab:v=>{O.tab=v;memSheet()},
share:v=>{const m=mem(),i=m.with.indexOf(v);i<0?m.with.push(v):m.with.splice(i,1);save();render();memSheet();if(i>=0)toast(t('unshared',v),()=>{m.with.push(v);save();render();if(O&&O.mem)memSheet()})},
sendrep:()=>{const x=$('#rep').value.trim();if(!x)return;const m=mem(),n=O.tab;(m.rep[n]=m.rep[n]||[]).push({me:true,x});save();memSheet()},
delmem:()=>{const m=mem(),i=S.mems.indexOf(m);S.mems.splice(i,1);save();shut();render();toast(t('deleted'),()=>{S.mems.splice(i,0,m);save();render()})},
undo:()=>{const u=toast.u;document.getElementById('tst').innerHTML='';if(u)u()},
type:v=>{add.type=v;render()},art:v=>{add.art=v;add.src='';render()},mood:v=>{add.mood=add.mood===v?'':v;render()},
pick:v=>{add.with[v]=!add.with[v];render()},selall:()=>{S.friends.forEach(n=>add.with[n]=true);render()},
savemem:()=>{const w=S.friends.filter(n=>add.with[n]),note=add.type==='note';if(note&&!add.x.trim())return toast(t('caption'));if(!note&&!add.src&&!add.art)return toast(t('pickOne'));
const m={i:uid(),at:now(),x:add.x.trim(),with:w,from:'',mood:add.mood,rep:{},note};if(!note){m.src=add.src;m.art=add.src?'':add.art}S.mems.push(m);deckI=0;confetti();w.forEach(n=>push(n,{me:true,x:note?'📝 '+m.x:m.x,art:m.art,src:m.src}));save();add={type:'photo',src:'',art:'',x:'',mood:'',with:{}};filter='all';go('home');toast(t('saved'))},
img:v=>{imgFor=v;const p=$('#pickImg');p.value='';p.click()},
voice:()=>sheet(`<h2>Voice note</h2><p class="muted">Record a short voice note or choose an audio file.</p><button class="btn pri wide" data-a="record">${ic('mic',18)}Record voice note</button><button class="btn soft wide" data-a="audfile">Choose an audio file</button>`),
audfile:()=>{const p=$('#pickAud');p.value='';p.click()},audsample:()=>{const n=R.n;shut();sendMsg(n,{audio:'chime'})},
play:v=>{const m=msg(v);new Audio(m.audio==='chime'?CHIME:m.audio).play().catch(()=>toast('This phone could not play the sound'))},
keep:v=>{const m=msg(v);if(S.mems.some(x=>x.key===m.i))return toast(t('saved'));S.mems.push({i:uid(),key:m.i,at:now(),x:m.x||'',art:m.art||'',src:m.src||'',with:m.me?[R.n]:[],from:m.me?'':R.n,rep:{}});save();toast(t('saved'));bigHeart()},
chatfind:()=>{chatFind={open:!chatFind.open,query:'',index:0};render();if(chatFind.open)$('#chatfind-input')?.focus({preventScroll:true})},
 chatfindstep:v=>updateChatFind(Number(v)),
 chatlatest:()=>{const m=$('#msgs');if(m)m.scrollTo({top:m.scrollHeight,behavior:calm()?'auto':'smooth'});const b=$('#chat-latest');if(b)b.hidden=true},
 stickers:()=>{if(editing)return toast('Finish editing before sending a sticker.');stickerPicker()},
 stickertab:v=>stickerPicker(v),
 stickerpick:v=>{if(!STICKERS.some(s=>s[0]===v))return;recentStickers=[v,...recentStickers.filter(x=>x!==v)].slice(0,16);try{localStorage.setItem('memory.stickers.recent',JSON.stringify(recentStickers))}catch{}shut();send(stickerToken(v))},
 send:()=>send(),noreply:()=>{if(editing)draft[R.n]='';replyTo=editing=null;render()},
react:v=>{const m=O.m;m.r=m.r===v?'':v;save();shut();render()},
reply:()=>{replyTo=O.m;editing=null;shut();render();$('#box').focus()},
edit:()=>{editing=O.m;replyTo=null;draft[R.n]=O.m.x;shut();render();$('#box').focus()},
copy:()=>{const x=O.m.x;shut();navigator.clipboard?navigator.clipboard.writeText(x).then(()=>toast('✓ '+t('copy')),()=>toast('Copy is blocked here')):toast('Copy is blocked here')},
star:()=>{O.m.star=!O.m.star;save();shut();render()},
delme:()=>delMsg(),delboth:()=>delMsg(),
wall:v=>{S.wall[R.n]=v;save();render()},
block:v=>sheet(`<h2>${t('block')}: ${v}?</h2><p class="muted">The chat is deleted for both, and what you shared with each other is no longer visible. Your own memories stay.</p><button class="btn pri wide" data-a="doblock" data-v="${v}">${t('block')}</button><button class="btn soft wide" data-a="close">${t('cancel')}</button>`),
doblock:v=>{S.friends=S.friends.filter(n=>n!==v);delete S.chats[v];delete S.unread[v];S.mems=S.mems.filter(m=>m.from!==v);S.mems.forEach(m=>{m.with=m.with.filter(n=>n!==v);delete m.rep[v]});delete add.with[v];save();shut();go('chats')},
setpin:()=>{pinbuf='';R={v:'lock',setting:true};render()},lock:()=>{pinbuf='';go('lock')},
key:v=>{if(v==='⌫')pinbuf=pinbuf.slice(0,-1);else if(pinbuf.length<4)pinbuf+=v;if(pinbuf.length===4){if(R.setting){S.pin=pinbuf;save();pinbuf='';go('profile');return toast('✓ '+t('pin'))}if(pinbuf===S.pin){pinbuf='';return go('home')}pinbuf='';toast(t('wrong'))}render()},
hide:()=>{S.hide=!S.hide;save();render()},
intro:()=>go('welcome'),
reset:()=>sheet(`<h2>${t('reset')}?</h2><p class="muted">Everything you added in this demo is removed.</p><button class="btn pri wide" data-a="doreset">${t('reset')}</button><button class="btn soft wide" data-a="close">${t('cancel')}</button>`),
doreset:()=>{S=seed();S.intro=true;save();add={type:'photo',src:'',art:'',x:'',mood:'',with:{}};draft={};typing={};go('home')}};
/* friends, invites, sign-in, profile photo */
Object.assign(A,{
seg:v=>{seg=v;if(session&&R.v==='chats'){
 if(v==='friends'){history.replaceState({memoryNav:'home'},'');history.pushState({memoryNav:'friends'},'')}
 else history.replaceState({memoryNav:'chats',seg:v},'');
}render()},backnav:()=>backFromChatList(),stab:v=>{spaceTab=v;render()},
review:v=>{shut();reviewSheet(v)},approve:v=>connect(v),
blockreq:v=>{S.requests=S.requests.filter(r=>r.n!==v);save();shut();render();toast(t('blockedN',v))},
shareto:v=>{add={type:'photo',src:'',art:'',x:'',mood:'',with:{[v]:true}};go('add')},
remove:v=>sheet(`<h2>${t('removeQ',v)}</h2><p class="muted">${t('removeTxt')}</p><button class="btn pri wide" data-a="doremove" data-v="${v}">${t('remove')}</button><button class="btn soft wide" data-a="close">${t('cancel')}</button>`),
doremove:v=>{S.friends=S.friends.filter(n=>n!==v);delete S.chats[v];delete S.unread[v];delete S.since[v];S.mems=S.mems.filter(m=>m.from!==v);S.mems.forEach(m=>{m.with=m.with.filter(n=>n!==v);delete m.rep[v]});delete add.with[v];save();shut();seg='friends';go('chats')},
invite:()=>go('addfriend'),
sharecode:()=>{const c=S.codes[0].c,url=shareLink(c),txt=t('shareText');if(navigator.share)navigator.share({title:'memory',text:txt,url}).catch(()=>{});else navigator.clipboard?navigator.clipboard.writeText(url).then(()=>toast(t('linkCopied')),()=>toast(url)):toast(url)},
copycode:()=>{const c=S.codes[0].c;navigator.clipboard?navigator.clipboard.writeText(c).then(()=>toast(t('codeCopied')),()=>toast(c)):toast(c)},
qr:()=>{const c=S.codes[0].c,q=qrcode(0,'M');q.addData(shareLink(c));q.make();sheet(`<div class="row"><h2 class="grow">QR</h2><button class="ib soft" data-a="close" aria-label="${t('close')}">${ic('close')}</button></div><div class="qrbox" role="img" aria-label="QR code for ${c}">${q.createSvgTag({cellSize:6,margin:2,scalable:true})}</div><div style="text-align:center;font:700 1.2rem var(--head);letter-spacing:1px">${c}</div><div class="muted" style="text-align:center">${t('qrHint')}</div>`)},
newcode:()=>{S.codes.unshift({c:code(),at:now()});if(S.codes.length>5){S.codes=S.codes.slice(0,5);toast(t('oldestCancelled'))}save();render()},
cancelcode:v=>{const x=S.codes[+v];S.codes.splice(+v,1);save();render();toast(t('codeCancelled'),()=>{S.codes.splice(+v,0,x);save();render()})},
ask:()=>{S.ask=!S.ask;save();render()},
join:()=>{const raw=(($('#join')||{}).value||'').toUpperCase().replace(/[^A-Z0-9]/g,''),err=$('#joinerr');if(S.wrong>=5){err.textContent=t('tooMany');return}
if(!/^[A-HJ-NP-Z2-9]{12}$/.test(raw)||S.codes.some(x=>x.c.replace(/-/g,'')===raw)){S.wrong++;save();err.textContent=t('badCode');return}
err.textContent='';S.wrong=0;save();joinPreview(raw.replace(/(.{4})(?=.)/g,'$1-'))},
joindo:()=>{shut();sheet(`<div class="col" style="align-items:center;text-align:center;gap:10px">${ring('Neel',84)}<h2>${t('reqSent')}</h2><p class="muted" style="margin:0">${t('reqSentSub','Neel')}</p></div><button class="btn pri wide" data-a="close">OK</button>`)},
photo:()=>{ph={src:S.avatar,zoom:1,ox:0,oy:0,dirty:false,fresh:!!S.avatar};photoSheet()},
cam:()=>$('#pickAvatarCam').click(),choosep:()=>$('#pickAvatar').click(),
savephoto:()=>{if(!ph||!ph.img)return;const sc=ph.base*ph.zoom,c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,512);x.drawImage(ph.img,-ph.ox/sc,-ph.oy/sc,220/sc,220/sc,0,0,512,512);S.avatar=c.toDataURL('image/jpeg',.85);if(ph.src.startsWith('blob:'))URL.revokeObjectURL(ph.src);ph=null;save();shut();render();toast(t('photoSaved'))},
rmphoto:()=>{if(ph&&ph.src.startsWith('blob:'))URL.revokeObjectURL(ph.src);S.avatar='';ph=null;save();shut();render();toast(t('photoRemoved'))},
pinsw:()=>{if(S.pin){S.pin='';save();render()}else A.setpin()},onl:()=>{S.online=!S.online;save();render()},typsw:()=>{S.typingOn=!S.typingOn;save();render()},
alerts:()=>sheet(`<div class="row"><h2 class="grow">${t('alertsTitle')}</h2><button class="ib soft" data-a="close" aria-label="${t('close')}">${ic('close')}</button></div><div class="note2"><span>${t('alertsS1')}<br>${t('alertsS2')}<br>${t('alertsS3')}</span></div><button class="btn pri wide" data-a="alertsgo">${ic('bell',18)}${t('alertsGo')}</button>`),
alertsgo:()=>{shut();toast(t('alertsDone'))},
privacy:()=>sheet(`<div class="row"><h2 class="grow">${t('privacyT')}</h2><button class="ib soft" data-a="close" aria-label="${t('close')}">${ic('close')}</button></div>${['privP1','privP2','privP3','privP4'].map(k=>`<div class="note2">${ic(k==='privP3'?'info':'lock',16)}<span>${t(k)}</span></div>`).join('')}`),
signout:()=>{auth={};go('signin')},
delacct:()=>sheet(`<h2>${t('delTitle')}</h2><p class="muted">${t('delTxt')}</p><input id="delconf" class="field" placeholder="DELETE" aria-label="DELETE" autocapitalize="characters" autocomplete="off"><button id="delgo" class="btn pri wide" data-a="deldo" disabled>${t('delGo')}</button><button class="btn soft wide" data-a="close">${t('cancel')}</button>`),
deldo:()=>{const l=S.lang;S=seed();S.lang=l;S.intro=false;save();auth={};shut();go('welcome')},
pwshow:()=>{const g=id=>(document.getElementById(id)||{}).value||'';auth.n=g('su-n')||auth.n;auth.e=g('su-e')||auth.e;const p=g('su-p')||g('si-p');auth.show=!auth.show;render();const f=$('#su-p')||$('#si-p');if(f){f.value=p;f.focus()}},
notyou:()=>{auth.other=true;render();$('#si-e').focus()},
signupgo:()=>{const n=$('#su-n').value.trim(),e=$('#su-e').value.trim(),p=$('#su-p').value;auth.n=n;auth.e=e;let bad=false;const set=(id,m)=>{$(id).textContent=m;if(m)bad=true};
set('#e-n',n?'':t('nameNeed'));set('#e-e',/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)?'':t('emailBad'));set('#e-p',p.length>=8?'':t('passShort'));if(bad)return;
S.name=n;S.email=e;S.intro=true;save();auth={};go('home');if(pendingJoin)joinPreview(pendingJoin)},
signingo:()=>{const p=$('#si-p').value;if(!p){$('#e-s').textContent=t('passShort');return}if(auth.other){const e=($('#si-e').value||'').trim();if(e)S.email=e}S.intro=true;save();auth={};go(S.pin?'lock':'home');if(pendingJoin&&!S.pin)joinPreview(pendingJoin)},
forgot:()=>sheet(`<h2>${t('forgotTitle')}</h2><input id="fp" class="field" type="email" inputmode="email" placeholder="${t('suEmail')}" aria-label="${t('suEmail')}" value="${esc(S.email)}"><button class="btn pri wide" data-a="forgotgo">${t('forgotSend')}</button>`),
forgotgo:()=>{shut();toast(t('forgotDone'))},
testconn:()=>{sheet(`<h2>${t('testConn')}</h2><div class="col" style="align-items:center;gap:12px;padding:10px"><div class="dots" aria-hidden="true"><i></i><i></i><i></i></div><span id="tc" class="muted">${t('connChecking')}</span></div>`);setTimeout(()=>{const e=$('#tc');if(e){e.textContent='✓ '+t('connOk');e.style.color='var(--text)'}},900)}
});

/* Supabase-backed account and invitation actions. */
async function disconnectFriend(name,block=false){const id=S.friendIds[name];if(!id)throw new Error('Please refresh and try again.');const mine=await rest('connection_members',`?select=connection_id&user_id=eq.${currentUserId()}`),theirs=await rest('connection_members',`?select=connection_id,user_id&user_id=eq.${id}`),mineIds=new Set(mine.map(x=>x.connection_id)),link=theirs.find(x=>mineIds.has(x.connection_id));if(link)await rpc('disconnect',{p_connection:link.connection_id});if(block)await rpc('block_user',{p_user:id});await loadAccount();await loadUserData()}
async function putFavourite(memoryId,on){if(on)await rest('favourites','',{method:'POST',body:{memory_id:memoryId},headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}});else await rest('favourites',`?user_id=eq.${currentUserId()}&memory_id=eq.${memoryId}`,{method:'DELETE'})}
async function storeMemory(){const note=add.type==='note',caption=add.x.trim(),kind=note?'note':add.kind||'photo';if(note&&!caption)throw new Error(t('caption'));if(!note&&!add.blob)throw new Error(t('pickOne'));const id=uid(),taken_at=new Date().toISOString();let path=null;if(!note){if(add.blob.size>50*1024*1024)throw new Error('Choose a file under 50 MB.');const ext=kind==='video'?(add.blob.type==='video/quicktime'?'mov':'mp4'):add.blob.type==='image/png'?'png':add.blob.type==='image/webp'?'webp':'jpg';path=`${currentUserId()}/${id}.${ext}`;const up=await sb(`/storage/v1/object/memories/${path.split('/').map(encodeURIComponent).join('/')}`,{method:'POST',headers:{'content-type':add.blob.type||'image/jpeg','x-upsert':'true'},body:add.blob,raw:true});if(!up.ok)throw new SBError(up.status,'Could not upload your photo.')}try{await rest('memories','',{method:'POST',body:{id,kind,caption:note?'':caption,mood:add.mood||null,storage_path:path,mime_type:add.blob?.type||null,size_bytes:add.blob?.size||0,taken_at},headers:{Prefer:'return=minimal'}});if(note)await rest('notes','',{method:'POST',body:{memory_id:id,title:caption.slice(0,200),body:caption},headers:{Prefer:'return=minimal'}});const selected=S.friends.filter(n=>add.with[n]).map(n=>S.connIds[n]).filter(Boolean);if(selected.length)await rest('shares','',{method:'POST',body:selected.map(connection_id=>({memory_id:id,connection_id})),headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}})}catch(e){if(path)await sb(`/storage/v1/object/memories/${path.split('/').map(encodeURIComponent).join('/')}`,{method:'DELETE'}).catch(()=>{});throw e}return id}
async function setMessageReaction(m,emoji){const own=`?message_id=eq.${m.i}&user_id=eq.${currentUserId()}`;if(m.react===emoji){await rest('message_reactions',own,{method:'DELETE'});m.react=''}else{await rest('message_reactions',own,{method:'DELETE'});await rest('message_reactions','',{method:'POST',body:{message_id:m.i,user_id:currentUserId(),emoji},headers:{Prefer:'return=minimal'}});m.react=emoji}}
Object.assign(A,{
 googleauth:async()=>{try{await beginGoogle()}catch(e){toast(errText(e))}},
 install:async()=>{if(deferredInstall){try{await deferredInstall.prompt();deferredInstall=null}catch{}}else sheet(`<h2>Install MEMORY</h2><p class="muted">Open this website in Safari, tap Share, then choose “Add to Home Screen”. On Android, open the browser menu and choose “Install app”.</p><button class="btn pri wide" data-a="close">OK</button>`)},
 theme:async v=>{const old=S.theme;S.theme=v;save();render();try{await rest('profiles',`?id=eq.${currentUserId()}`,{method:'PATCH',body:{theme:v},headers:{Prefer:'return=minimal'}})}catch(e){S.theme=old;save();render();toast(errText(e))}},
 size:async v=>{const old=S.size;S.size=+v;save();render();try{await rest('profiles',`?id=eq.${currentUserId()}`,{method:'PATCH',body:{text_size:S.size},headers:{Prefer:'return=minimal'}})}catch(e){S.size=old;save();render();toast(errText(e))}},
 motion:async()=>{const old=S.reducedMotion;S.reducedMotion=!old;save();try{await rest('profiles',`?id=eq.${currentUserId()}`,{method:'PATCH',body:{reduced_motion:S.reducedMotion},headers:{Prefer:'return=minimal'}});render()}catch(e){S.reducedMotion=old;save();toast(errText(e))}},
 alertsgo:async()=>{if(!VAPID_PUBLIC_KEY)return toast('Push setup is not finished yet.');if(!('serviceWorker'in navigator)||!('PushManager'in window)||!('Notification'in window))return toast('This browser does not support push alerts.');const installed=matchMedia('(display-mode: standalone)').matches||navigator.standalone;if(/iPhone|iPad|iPod/i.test(navigator.userAgent)&&!installed)return toast('First add MEMORY to your Home Screen from Safari, then turn alerts on there.');try{const permission=await Notification.requestPermission();if(permission!=='granted')return toast(t('alertsBlocked'));const reg=await navigator.serviceWorker.ready;const raw=VAPID_PUBLIC_KEY.replace(/-/g,'+').replace(/_/g,'/'),key=Uint8Array.from(atob(raw+'='.repeat((4-raw.length%4)%4)),c=>c.charCodeAt(0));const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:key});const j=sub.toJSON();await rest('push_subscriptions','?on_conflict=endpoint',{method:'POST',body:{user_id:currentUserId(),endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});shut();toast(t('alertsDone'))}catch(e){toast(errText(e))}},
 signupgo:async()=>{const n=$('#su-n').value.trim(),e=$('#su-e').value.trim(),p=$('#su-p').value;auth.n=n;auth.e=e;let bad=false;const set=(id,m)=>{$(id).textContent=m;if(m)bad=true};set('#e-n',n?'':t('nameNeed'));set('#e-e',/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)?'':t('emailBad'));set('#e-p',p.length>=8?'':t('passShort'));if(bad)return;const b=$('[data-a="signupgo"]');if(b)b.disabled=true;try{const j=await sb('/auth/v1/signup',{method:'POST',auth:false,body:{email:e,password:p,data:{display_name:n}}});S.email=e;if(j.access_token){authStore({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()+(j.expires_in||3600)*1000,user:j.user});await loadSignedIn()}else{toast('Check your email to confirm your account, then sign in.');go('signin')}}catch(err){$('#e-p').textContent=errText(err)}finally{if(b)b.disabled=false}},
 signingo:async()=>{const e=($('#si-e')?.value||auth.e||S.email||'').trim(),p=$('#si-p')?.value||'';if(!e){$('#e-s').textContent=t('emailBad');return}if(!p){$('#e-s').textContent=t('passShort');return}const b=$('[data-a="signingo"]');if(b)b.disabled=true;try{const j=await sb('/auth/v1/token?grant_type=password',{method:'POST',auth:false,body:{email:e,password:p}});authStore({access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()+(j.expires_in||3600)*1000,user:j.user});S.email=e;auth={};await loadSignedIn()}catch(err){$('#e-s').textContent=errText(err)}finally{if(b)b.disabled=false}},
 forgotgo:async()=>{const email=$('#fp')?.value?.trim();if(!email){toast(t('emailBad'));return}try{await sb('/auth/v1/recover',{method:'POST',auth:false,body:{email,redirect_to:location.origin+location.pathname}});shut();toast(t('forgotDone'))}catch(e){toast(errText(e))}},
 signout:()=>signOutRemote(),
 deldo:async()=>{if($('#delconf')?.value.trim().toUpperCase()!=='DELETE')return;const b=$('#delgo');if(b)b.disabled=true;try{await sb('/functions/v1/delete-account',{method:'POST',body:{}});authStore(null);S=seed();save();shut();R={v:'welcome'};render();toast('Your account and files were deleted.')}catch(e){toast(errText(e));if(b)b.disabled=false}},
 open:n=>go('chat',n),
 newcode:async()=>{try{const c=await rpc('create_invitation',{p_ask_first:S.ask});const code=String(c).replaceAll('"','');await loadAccount();const item=S.codes[0];if(item){const map=readJson('memory.invite.codes',{});map[item.id]=code;localStorage.setItem('memory.invite.codes',JSON.stringify(map));item.c=code;item.visible=true}render();if(navigator.clipboard)navigator.clipboard.writeText(code).then(()=>toast(t('codeCopied')),()=>toast(code));else toast(code)}catch(e){toast(errText(e))}},
 cancelcode:async v=>{const item=S.codes[+v];if(!item?.id)return toast('This code is not available on this device.');try{await rpc('cancel_invitation',{p_id:item.id});const map=readJson('memory.invite.codes',{});delete map[item.id];localStorage.setItem('memory.invite.codes',JSON.stringify(map));S.codes.splice(+v,1);render();toast(t('codeCancelled'))}catch(e){toast(errText(e))}},
 ask:async()=>{try{S.ask=!S.ask;await rest('profiles',`?id=eq.${currentUserId()}`,{method:'PATCH',body:{invite_approval:S.ask},headers:{Prefer:'return=minimal'}});render()}catch(e){S.ask=!S.ask;toast(errText(e))}},
 join:async()=>{const raw=(($('#join')||{}).value||'').toUpperCase().replace(/[^A-Z0-9]/g,''),err=$('#joinerr');if(!/^[A-HJ-NP-Z2-9]{12}$/.test(raw)){err.textContent=t('badCode');return}err.textContent='';await joinPreview(raw.replace(/(.{4})(?=.)/g,'$1-'))},
 joindo:async v=>{try{await rpc('accept_invitation',{p_code:String(v).replaceAll('-','')});shut();await loadAccount();render();toast(S.friends.includes(invitePreviewName)?t('connected',invitePreviewName):t('reqSent'));}catch(e){toast(e.code==='wrong_code_locked'||String(e.message).includes('wrong_code_locked')?t('tooMany'):errText(e))}},
 approve:async n=>{const id=S.requestIds[n];if(!id)return toast('Please refresh and try again.');try{await rpc('decide_invitation',{p_invitation:id,p_approve:true});shut();await loadAccount();render();toast(t('connected',n))}catch(e){toast(errText(e))}},
 declinereq:async n=>{const id=S.requestIds[n];if(!id)return toast('Please refresh and try again.');try{await rpc('decide_invitation',{p_invitation:id,p_approve:false});shut();await loadAccount();render()}catch(e){toast(errText(e))}},
 blockreq:async n=>{const user=S.requesterUsers?.[n],id=S.requestIds[n];try{if(user)await rpc('block_user',{p_user:user});else if(id)await rpc('decide_invitation',{p_invitation:id,p_approve:false});S.requests=S.requests.filter(r=>r.n!==n);delete S.requestIds[n];shut();render();toast(t('blockedN',n))}catch(e){toast(errText(e))}},
 doremove:async n=>{try{await disconnectFriend(n);shut();render();toast(t('remove'))}catch(e){toast(errText(e))}},
 doblock:async n=>{try{await disconnectFriend(n,true);shut();go('chats')}catch(e){toast(errText(e))}},
 savephoto:async()=>{if(!ph?.img)return;try{const sc=ph.base*ph.zoom,c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,512,512);x.drawImage(ph.img,-ph.ox/sc,-ph.oy/sc,220/sc,220/sc,0,0,512,512);const blob=await new Promise(ok=>c.toBlob(ok,'image/jpeg',.85));await uploadAvatar(blob);if(ph.src.startsWith('blob:'))URL.revokeObjectURL(ph.src);ph=null;shut();render();toast(t('photoSaved'))}catch(e){toast(errText(e))}},
 rmphoto:async()=>{try{await removeAvatar();ph=null;shut();render();toast(t('photoRemoved'))}catch(e){toast(errText(e))}},
 onl:async()=>{const old=S.online;S.online=!old;try{await rest('profiles',`?id=eq.${currentUserId()}`,{method:'PATCH',body:{show_online:S.online},headers:{Prefer:'return=minimal'}});render()}catch(e){S.online=old;toast(errText(e))}},
 typsw:async()=>{const old=S.typingOn;S.typingOn=!old;try{await rest('profiles',`?id=eq.${currentUserId()}`,{method:'PATCH',body:{typing_seen:S.typingOn},headers:{Prefer:'return=minimal'}});render()}catch(e){S.typingOn=old;toast(errText(e))}},
 fav:async()=>{const m=mem();if(!m)return;try{await putFavourite(m.i,!m.fav);m.fav=!m.fav;render();memSheet()}catch(e){toast(errText(e))}},
 share:async n=>{const m=mem();if(!m||m.ownerId!==currentUserId())return;const addShare=!m.with.includes(n),connection_id=S.connIds[n];if(!connection_id)return toast('Please refresh and try again.');if(addShare){try{await rest('shares','',{method:'POST',body:{memory_id:m.i,connection_id},headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}});m.with.push(n);render();memSheet()}catch(e){toast(errText(e))}}else{try{await rest('shares',`?memory_id=eq.${m.i}&connection_id=eq.${connection_id}`,{method:'DELETE'});m.with=m.with.filter(x=>x!==n);render();memSheet();toast(t('unshared',n),async()=>{try{await rest('shares','',{method:'POST',body:{memory_id:m.i,connection_id},headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}});m.with.push(n);render();if(O?.mem)memSheet()}catch(e){toast(errText(e))}})}catch(e){toast(errText(e))}}},
 sendrep:async()=>{const x=$('#rep')?.value.trim();if(!x)return;const m=mem(),n=O.tab,thread_user_id=m.ownerId===currentUserId()?S.friendIds[n]:currentUserId();try{await rest('replies','',{method:'POST',body:{memory_id:m.i,thread_user_id,author_id:currentUserId(),body:x},headers:{Prefer:'return=minimal'}});(m.rep[n]??=[]).push({id:uid(),me:true,x,at:now()});memSheet()}catch(e){toast(errText(e))}},
 delmem:async()=>{const m=mem();if(!m||m.ownerId!==currentUserId())return;try{await rest('memories',`?id=eq.${m.i}`,{method:'DELETE'});if(m.storagePath)await sb(`/storage/v1/object/memories/${m.storagePath.split('/').map(encodeURIComponent).join('/')}`,{method:'DELETE'}).catch(()=>{});S.mems=S.mems.filter(x=>x.i!==m.i);shut();render();toast(t('deleted'))}catch(e){toast(errText(e))}},
 savemem:async()=>{const b=$('[data-a="savemem"]');if(b)b.disabled=true;try{await storeMemory();add={type:'photo',src:'',blob:null,x:'',mood:'',with:{}};await loadUserData();filter='all';go('home');toast(t('saved'))}catch(e){toast(errText(e))}finally{if(b)b.disabled=false}},
 keep:async v=>{const m=msg(v);if(!m?.storagePath)return toast(t('saved'));try{const id=uid(),ext=m.audio?'m4a':'jpg',path=`${currentUserId()}/${id}.${ext}`;await sb('/storage/v1/object/copy',{method:'POST',body:{bucketId:'memories',sourceKey:m.storagePath,destinationKey:path}});await rest('memories','',{method:'POST',body:{id,kind:m.audio?'photo':'photo',caption:m.x||'',storage_path:path,mime_type:m.audio?'audio/mp4':'image/jpeg',size_bytes:0,taken_at:new Date().toISOString()},headers:{Prefer:'return=minimal'}});await loadUserData();toast(t('saved'))}catch(e){toast(errText(e))}},
 react:async emoji=>{const m=O?.m;if(!m)return;try{await setMessageReaction(m,emoji);m.r=m.react;shut();render()}catch(e){toast(errText(e))}},
 star:async()=>{const m=O?.m;if(!m)return;try{if(m.star)await rest('message_stars',`?message_id=eq.${m.i}&user_id=eq.${currentUserId()}`,{method:'DELETE'});else await rest('message_stars','',{method:'POST',body:{message_id:m.i},headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}});m.star=!m.star;shut();render()}catch(e){toast(errText(e))}},
 delme:async()=>{const m=O?.m;if(!m)return;try{await rest('message_hidden','',{method:'POST',body:{message_id:m.i,user_id:currentUserId()},headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}});S.chats[R.n]=S.chats[R.n].filter(x=>x.i!==m.i);shut();render()}catch(e){toast(errText(e))}},
 delboth:async()=>{const m=O?.m;if(!m?.me)return;try{await rest('messages',`?id=eq.${m.i}`,{method:'PATCH',body:{body:'',storage_path:null,deleted_at:new Date().toISOString()},headers:{Prefer:'return=minimal'}});if(m.storagePath)await sb(`/storage/v1/object/memories/${m.storagePath.split('/').map(encodeURIComponent).join('/')}`,{method:'DELETE'}).catch(()=>{});m.x='Message removed';m.src='';m.audio='';m.deletedAt=new Date().toISOString();shut();render()}catch(e){toast(errText(e))}},
 wall:async color=>{const connection_id=S.connIds[R.n];if(!connection_id)return;try{S.wall[R.n]=color||'';await rest('chat_settings','',{method:'POST',body:{user_id:currentUserId(),connection_id,wallpaper:S.wall[R.n]},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});render()}catch(e){toast(errText(e))}},
 record:async()=>{if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder)return toast('Voice recording is not supported in this browser.');try{const stream=await navigator.mediaDevices.getUserMedia({audio:true}),parts=[],rec=new MediaRecorder(stream);voiceRecorder={rec,stream,parts,friend:R.n};rec.ondataavailable=e=>{if(e.data.size)parts.push(e.data)};rec.onstop=()=>{stream.getTracks().forEach(x=>x.stop());const file=new Blob(parts,{type:rec.mimeType||'audio/webm'}),n=voiceRecorder.friend;voiceRecorder=null;shut();if(file.size)sendOrQueue(n,{file,kind:'audio'}).catch(e=>toast(errText(e)))};rec.start();sheet(`<h2>Recording voice note…</h2><p class="muted">Your microphone is recording. Tap stop when you are done.</p><button class="btn pri wide" data-a="stopvoice">Stop and send</button><button class="btn soft wide" data-a="cancelvoice">Cancel</button>`)}catch(e){toast('Please allow microphone access to record a voice note.')}},
 stopvoice:()=>voiceRecorder?.rec.stop(),cancelvoice:()=>{if(voiceRecorder){voiceRecorder.rec.onstop=null;voiceRecorder.stream.getTracks().forEach(x=>x.stop());voiceRecorder=null}shut()},
 newalbum:()=>sheet(`<h2>New album</h2><input id="alname" class="field" maxlength="80" placeholder="Album name" aria-label="Album name"><label class="muted" for="alwith">Share with</label><select id="alwith" class="field"><option value="">Only me</option>${S.friends.map(n=>`<option value="${esc(n)}">${esc(n)}</option>`).join('')}</select><button class="btn pri wide" data-a="savealbum">Create album</button><button class="btn soft wide" data-a="close">${t('cancel')}</button>`),
 savealbum:async()=>{const name=$('#alname')?.value.trim(),friend=$('#alwith')?.value,connection_id=friend?S.connIds[friend]:null;if(!name)return toast('Enter an album name.');try{const rows=await rest('albums','',{method:'POST',body:{name,connection_id,owner_id:currentUserId()},headers:{Prefer:'return=representation'}});S.albums.unshift(rows[0]);shut();render()}catch(e){toast(errText(e))}},
 openalbum:v=>{const a=S.albums.find(x=>x.id===v);if(!a)return;const ids=(a.album_members||[]).map(x=>x.memory_id),items=S.mems.filter(x=>ids.includes(x.i));sheet(`<div class="row"><h2 class="grow">${esc(a.name)}</h2><button class="ib soft" data-a="close" aria-label="${t('close')}">${ic('close')}</button></div><div class="grid">${items.map(m=>`<button class="tile ${m.note?'note':''}" data-a="mem" data-v="${m.i}">${m.note?esc(m.x):`<span class="fill">${media(m)}</span>`}</button>`).join('')||'<p class="muted">No memories in this album yet.</p>'}</div>`)},
 albumadd:()=>{const m=mem();if(!m)return;sheet(`<h2>Add to album</h2>${S.albums.map(a=>`<button class="chatrow" data-a="choosealbum" data-v="${a.id}">${esc(a.name)}</button>`).join('')||'<p class="muted">Create an album first.</p>'}<button class="btn soft wide" data-a="close">${t('cancel')}</button>`)},
 choosealbum:async v=>{const m=mem();if(!m)return;try{await rest('album_members','',{method:'POST',body:{album_id:v,memory_id:m.i,added_by:currentUserId()},headers:{Prefer:'resolution=ignore-duplicates,return=minimal'}});await loadUserData();shut();toast('Added to album.')}catch(e){toast(errText(e))}},
 testconn:async()=>{sheet(`<h2>${t('testConn')}</h2><div class="col" style="align-items:center;gap:12px;padding:10px"><span id="tc" class="muted">${t('connChecking')}</span></div>`);try{await sb('/auth/v1/health',{auth:false});const e=$('#tc');if(e)e.textContent='✓ '+t('connOk')}catch(err){const e=$('#tc');if(e)e.textContent=errText(err)}}
});

Object.assign(A,{
 chatfilter:v=>{chatFilter=v;const rows=$('#rows');if(rows)rows.innerHTML=chatRows();render()},
 chatoptions:()=>{const n=R.n,p=S.chatPrefs[n]||{};sheet(`<div class="row"><h2 class="grow">${esc(n)} · Chat options</h2><button class="ib soft" data-a="close" aria-label="Close">${ic('close')}</button></div><button class="btn soft wide" data-a="chatpref" data-v="pinned">${p.pinned?'Unpin chat':'Pin chat'}</button><button class="btn soft wide" data-a="chatpref" data-v="archived">${p.archived?'Unarchive chat':'Archive chat'}</button><button class="btn soft wide" data-a="chatpref" data-v="muted">${p.muted?'Unmute notifications':'Mute notifications'}</button><h3>Disappearing messages</h3><div class="chips"><button class="chip" data-a="disappear" data-v="0">Off</button><button class="chip" data-a="disappear" data-v="86400">24 hours</button><button class="chip" data-a="disappear" data-v="604800">7 days</button></div><p class="muted">Current setting: ${p.disappearing?'On':'Off'}. Messages sent after changing this setting will expire automatically.</p><button class="btn soft wide" data-a="close">Done</button>`)},
 chatpref:async field=>{const n=R.n,connection_id=S.connIds[n];if(!connection_id)return;const p=S.chatPrefs[n]||{},next={...p,[field]:!p[field]};try{await rest('chat_settings','?on_conflict=user_id,connection_id',{method:'POST',body:{user_id:currentUserId(),connection_id,pinned:!!next.pinned,archived:!!next.archived,muted:!!next.muted},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});S.chatPrefs[n]=next;shut();if(field==='archived')go('chats');else render()}catch(e){toast(errText(e))}},
 pinmsg:async()=>{const m=O?.m;if(!m)return;const pinned=m.pinnedUntil>Date.now(),pinned_until=pinned?null:new Date(Date.now()+7*86400000).toISOString();try{await rest('messages',`?id=eq.${m.i}&connection_id=eq.${S.connIds[R.n]}`,{method:'PATCH',body:{pinned_until},headers:{Prefer:'return=minimal'}});m.pinnedUntil=pinned?0:new Date(pinned_until).getTime();shut();render();toast(pinned?'Message unpinned':'Message pinned for 7 days')}catch(e){toast(errText(e))}},
 disappear:async value=>{const n=R.n,connection_id=S.connIds[n],seconds=Number(value);if(!connection_id||![0,86400,604800].includes(seconds))return;const p=S.chatPrefs[n]||{};try{await rest('chat_settings','?on_conflict=user_id,connection_id',{method:'POST',body:{user_id:currentUserId(),connection_id,disappearing_seconds:seconds},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});p.disappearing=seconds;S.chatPrefs[n]=p;shut();render();toast(seconds?'Disappearing messages enabled':'Disappearing messages turned off')}catch(e){toast(errText(e))}},
 forward:()=>{forwardingMessage=O?.m||null;if(!forwardingMessage)return;shut();sheet('<h2>Forward to</h2>'+S.friends.filter(n=>n!==R.n).map(n=>'<button class="chatrow" data-a="forwardto" data-v="'+esc(n)+'">'+av(n,40)+'<span class="grow">'+esc(n)+'</span></button>').join('')||'<p class="muted">Add another friend first.</p>')},
 forwardto:async n=>{const m=forwardingMessage;forwardingMessage=null;shut();if(!m)return;try{await forwardMessage(m,n)}catch(e){toast(errText(e))}},
 markunread:async()=>{const m=O?.m,n=R.n;if(!m||m.me)return;try{const ids=S.notifications.filter(x=>x.type==='message'&&x.entity_id===m.i).map(x=>x.id);if(ids.length)await rest('notifications',`?id=in.(${ids.join(',')})&user_id=eq.${currentUserId()}`,{method:'PATCH',body:{read_at:null},headers:{Prefer:'return=minimal'}});for(const x of S.notifications)if(ids.includes(x.id))x.read_at=null;S.unread[n]=Math.max(1,S.unread[n]||0);shut();go('chats');render()}catch(e){toast(errText(e))}}
 ,attach:()=>sheet('<h2>Share in this chat</h2><button class="btn soft wide" data-a="file">Choose a document</button><button class="btn soft wide" data-a="sharelocation">Share my current location</button><button class="btn soft wide" data-a="chatgallery">Open chat media gallery</button><button class="btn soft wide" data-a="close">'+t('cancel')+'</button>'),
 file:()=>{$('#pickFile').value='';$('#pickFile').click()},
 sharelocation:()=>{const friend=R.n;if(!navigator.geolocation)return toast('Location is not available on this device.');shut();navigator.geolocation.getCurrentPosition(pos=>sendOrQueue(friend,{kind:'location',x:pos.coords.latitude.toFixed(6)+','+pos.coords.longitude.toFixed(6)}),()=>toast('Location was not shared. Check this device’s location permission and try again.'),{enableHighAccuracy:false,timeout:12000,maximumAge:30000})},
 chatgallery:()=>{const n=R.n,items=S.chats[n]||[],media=items.filter(m=>m.storagePath&&!m.deletedAt),urls=[];for(const m of items){for(const match of (m.x||'').matchAll(/https?:\/\/[^\s<>]+/g)){try{const u=new URL(match[0]);if(u.protocol==='https:')urls.push({url:u.href,at:m.at})}catch{}}}const mediaHtml=media.map(m=>m.kind==='file'?'<button class="chatrow" data-a="downloadfile" data-v="'+m.i+'">📄 '+esc(m.fileName||'Document')+'</button>':'<button class="chatrow" data-a="viewchatmedia" data-v="'+m.i+'">'+(m.kind==='video'?'🎞 Video':m.kind==='audio'?'🎤 Voice note':'📷 Photo')+' · '+time(m.at)+'</button>').join('')||'<p class="muted">No media yet.</p>',linksHtml=urls.map(x=>'<a class="chatrow" href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.url)+'</a>').join('')||'<p class="muted">No links yet.</p>';sheet('<div class="row"><h2 class="grow">Chat media</h2><button class="ib soft" data-a="close" aria-label="Close">'+ic('close')+'</button></div><h3>Photos, videos and files</h3>'+mediaHtml+'<h3>Links</h3>'+linksHtml)},
 downloadfile:async v=>{const m=msg(v);if(!m?.storagePath)return;try{const res=await sb('/storage/v1/object/authenticated/memories/'+m.storagePath.split('/').map(encodeURIComponent).join('/'),{raw:true});if(!res.ok)throw new Error('Could not download this document.');downloadFile(new Blob([await res.arrayBuffer()]),m.fileName||'memory-document');}catch(e){toast(errText(e))}}
});
function delMsg(){const m=O.m,n=R.n,l=S.chats[n],i=l.indexOf(m);l.splice(i,1);save();shut();render();toast(t('deleted'),()=>{if(S.chats[n]){S.chats[n].splice(i,0,m);save();refresh(n)}})}

Object.assign(A,{
 key:async v=>{if(v==='⌫')pinbuf=pinbuf.slice(0,-1);else if(pinbuf.length<4)pinbuf+=v;if(pinbuf.length===4){const entered=pinbuf;pinbuf='';if(R.setting){S.pin=await hashPin(entered);save();go('profile');return toast('✓ '+t('pin'))}if(await verifyPin(entered,S.pin))return go('home');toast(t('wrong'))}render()},
 remove:v=>sheet(`<h2>${t('removeQ',v)}</h2><p class="muted">${t('removeTxt')}</p><button class="btn soft wide" data-a="downloadchat" data-v="${esc(v)}">Download this chat</button><button class="btn pri wide" data-a="doremove" data-v="${esc(v)}">${t('remove')}</button><button class="btn soft wide" data-a="close">${t('cancel')}</button>`),
 memreact:async emoji=>{const m=mem();if(!m)return;try{if(m.myReaction===emoji){await rest('memory_reactions',`?memory_id=eq.${m.i}&user_id=eq.${currentUserId()}`,{method:'DELETE'});m.reactions=(m.reactions||[]).filter(x=>x.userId!==currentUserId());m.myReaction=''}else{await rest('memory_reactions','?on_conflict=memory_id,user_id',{method:'POST',body:{memory_id:m.i,user_id:currentUserId(),emoji},headers:{Prefer:'resolution=merge-duplicates,return=minimal'}});const old=(m.reactions||[]).find(x=>x.userId===currentUserId());if(old)old.emoji=emoji;else(m.reactions??=[]).push({userId:currentUserId(),emoji});m.myReaction=emoji}memSheet()}catch(e){toast(errText(e))}},
 downloadchat:async v=>{try{const messages=(S.chats[v]||[]).map(m=>({id:m.i,from:m.me?'Me':v,text:m.x||'',kind:m.kind||'text',created_at:new Date(m.at).toISOString(),edited:!!m.ed,deleted:!!m.deletedAt,reply_to:m.re||null,reaction:m.react||'',starred:!!m.star})),zip=new MemoryZip.ZipWriter();for(const m of S.chats[v]||[]){if(!m.storagePath||m.deletedAt)continue;try{const res=await sb(`/storage/v1/object/authenticated/memories/${m.storagePath.split('/').map(encodeURIComponent).join('/')}`,{raw:true});if(!res.ok)continue;const data=new Uint8Array(await res.arrayBuffer()),file=`media/${m.i}.${m.storagePath.split('.').pop()}`;zip.add(file,data);messages.find(x=>x.id===m.i).file=file}catch{}}zip.add('chat.json',new TextEncoder().encode(JSON.stringify({app:'MEMORY',friend:v,exported_at:new Date().toISOString(),messages},null,2)));downloadFile(zip.finish(),`memory-chat-${v.replace(/[^a-z0-9_-]/gi,'-')}-${new Date().toISOString().slice(0,10)}.zip`);shut();toast('Chat download saved on this device.')}catch(e){toast(errText(e))}},
 backup:()=>sheet(`<div class="row"><h2 class="grow">Backup and restore</h2><button class="ib soft" data-a="close" aria-label="Close">${ic('close')}</button></div><p class="muted">Create a MEMORY backup ZIP, or choose a MEMORY backup or Snapchat “My Data” export. Supported photos, videos and notes are added; existing media is skipped.</p><button class="btn pri wide" data-a="backupmake">Create backup ZIP</button><button class="btn soft wide" data-a="backupchoose">Choose a backup ZIP</button><div id="backupstatus" class="muted" role="status"></div>`),
 backupmake:async()=>{const b=$('[data-a="backupmake"]');if(b)b.disabled=true;try{const r=await createBackup(),e=$('#backupstatus');if(e)e.textContent=`Backup saved: ${r.count} memories, ${(r.bytes/1048576).toFixed(1)} MB.${r.failed?` ${r.failed} file(s) could not be included.`:''}`}catch(e){const x=$('#backupstatus');if(x)x.textContent=errText(e)}finally{if(b)b.disabled=false}},
 backupchoose:()=>$('#pickBackup').click(),
 restorebackup:async()=>{const b=$('[data-a="restorebackup"]');if(b)b.disabled=true;try{const r=await importBackup();shut();toast(`Restore finished: ${r.added} added, ${r.dupes} duplicates skipped, ${r.failed.length+r.skipped} skipped.`)}catch(e){toast(errText(e))}finally{if(b)b.disabled=false}}
});
async function inspectBackup(file){try{if(file.size>512*1024*1024)throw Error('Choose a ZIP under 512 MB.');const zip=await MemoryZip.read(file),metadata={};for(const item of zip.items.filter(x=>x.name.toLowerCase().endsWith('.json'))){try{metadata[item.name]=new TextDecoder().decode(await MemoryZip.bytes(zip,item))}catch{}}const plan=MemoryZip.plan(zip.items,metadata);if(!plan.media.length&&!plan.notes.length)throw Error(zip.items.some(x=>/memories_history\.json$/i.test(x.name))?'This Snapchat export has no Memories media files. Request your data again and include the Memories files.':'No supported photos, videos or notes were found in this ZIP.');pendingImport={...plan,zip};sheet(`<div class="row"><h2 class="grow">Restore backup</h2><button class="ib soft" data-a="close" aria-label="Close">${ic('close')}</button></div><p class="muted">Found ${plan.media.length} photo or video file(s) and ${plan.notes.length} note(s). Existing matching media will be skipped. Restore them to this account?</p>${plan.skipped.length?`<p class="muted">${plan.skipped.length} unsupported item(s) will be skipped.</p>`:''}<button class="btn pri wide" data-a="restorebackup">Restore to my account</button><button class="btn soft wide" data-a="close">Cancel</button>`)}catch(e){toast(errText(e))}}

/* ---------- events ---------- */
let held=null,drag=null,swallow=false,lastTap={i:0,at:0};
document.addEventListener('click',e=>{if(swallow){swallow=false;return}const el=e.target.closest('[data-a]');if(el){A[el.dataset.a](el.dataset.v,el,e);return}
const b=e.target.closest('[data-m]');if(b){const i=String(b.dataset.m);if(lastTap.i===i&&now()-lastTap.at<350){const m=msg(i);if(m)setMessageReaction(m,'❤️').then(()=>{m.r=m.react;render()}).catch(err=>toast(errText(err)));burst('❤️',e.clientX,e.clientY);bigHeart();lastTap={i:'',at:0}}else lastTap={i,at:now()}}});
document.addEventListener('pointerdown',e=>{swallow=false;const b=e.target.closest('#msgs [data-m]');if(!b||e.target.closest('[data-a]'))return;drag={b,x:e.clientX,y:e.clientY,dx:0};held=setTimeout(()=>{swallow=true;const m=msg(b.dataset.m);drag=null;if(m)actions(m)},500)});
document.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(Math.abs(dx)>10||Math.abs(dy)>10)clearTimeout(held);if(dx>0&&Math.abs(dx)>Math.abs(dy)){drag.dx=Math.min(dx,80);drag.b.style.transform=`translateX(${drag.dx}px)`}});
const up=()=>{clearTimeout(held);if(!drag)return;const d=drag;drag=null;d.b.style.transform='';if(d.dx>55){swallow=true;replyTo=msg(d.b.dataset.m);editing=null;render();$('#box').focus()}};
document.addEventListener('pointerup',up);document.addEventListener('pointercancel',()=>{clearTimeout(held);if(drag){drag.b.style.transform='';drag=null}});
document.addEventListener('contextmenu',e=>{const b=e.target.closest('#msgs [data-m]');if(b){e.preventDefault();clearTimeout(held);drag=null;const m=msg(b.dataset.m);if(m)actions(m)}});
let nameSaveTimer=null;
document.addEventListener('input',e=>{const el=e.target;if(el.id==='box'){draft[R.n]=el.value;try{localStorage.setItem('memory.chat.drafts',JSON.stringify(draft))}catch{}}else if(el.id==='q'){q=el.value;$('#rows').innerHTML=chatRows()}else if(el.id==='cap'){add.x=el.value}else if(el.id==='nm'){S.name=el.value;clearTimeout(nameSaveTimer);nameSaveTimer=setTimeout(async()=>{const display_name=el.value.trim();if(!display_name||!currentUserId())return;try{await rest('profiles',`?id=eq.${currentUserId()}`,{method:'PATCH',body:{display_name},headers:{Prefer:'return=minimal'}})}catch(err){toast(errText(err))}},650)}else if(el.id==='zoom'&&ph){const o=ph.base*ph.zoom,cx=(110-ph.ox)/o,cy=(110-ph.oy)/o;ph.zoom=+el.value;const n=ph.base*ph.zoom;ph.ox=110-cx*n;ph.oy=110-cy*n;markDirty();placeCrop()}else if(el.id==='delconf'){$('#delgo').disabled=el.value.trim().toUpperCase()!=='DELETE'}});
let typingTimer=null;document.addEventListener('input',e=>{if(e.target.id!=='box'||R.v!=='chat')return;setPresence(R.n,true);clearTimeout(typingTimer);typingTimer=setTimeout(()=>setPresence(R.n,false),3000)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')shut();if(e.key!=='Enter'||e.isComposing)return;const id=e.target.id;if(id==='box'&&!e.shiftKey){e.preventDefault();send()}else if(id==='rep')A.sendrep();else if(e.target.dataset&&e.target.dataset.m){const m=msg(e.target.dataset.m);if(m)actions(m)}});
$('#pickImg').addEventListener('change',e=>{const f=e.target.files[0];e.target.value='';if(!f)return;const where=imgFor,n=R.n;if(f.type.startsWith('video/')){if(f.size>50*1024*1024)return toast('Choose a video under 50 MB.');if(where==='add'){if(add.src?.startsWith('blob:'))URL.revokeObjectURL(add.src);add.src=URL.createObjectURL(f);add.blob=f;add.kind='video';render()}else{shut();sendOrQueue(n,{file:f,kind:'video'}).catch(err=>toast(errText(err)))}return}const url=URL.createObjectURL(f),img=new Image();
img.onload=()=>{const k=Math.min(1,1600/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=img.width*k;c.height=img.height*k;c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);c.toBlob(blob=>{if(!blob)return toast('That picture could not be prepared.');const src=URL.createObjectURL(blob);if(where==='add'){if(add.src?.startsWith('blob:'))URL.revokeObjectURL(add.src);add.src=src;add.blob=blob;add.kind='photo';add.art='';render()}else sendOrQueue(n,{file:blob,kind:'photo'}).catch(err=>toast(errText(err)))},'image/jpeg',.82)};
img.onerror=()=>toast('That picture could not be opened');img.src=url});
$('#pickAud').addEventListener('change',e=>{const f=e.target.files[0],n=R.n;e.target.value='';if(!f)return;if(f.size>50*1024*1024)return toast('Choose an audio file under 50 MB.');shut();sendOrQueue(n,{file:f,kind:'audio'}).catch(err=>toast(errText(err)))});

$('#pickFile').addEventListener('change',e=>{const f=e.target.files?.[0],n=R.n;e.target.value='';if(!f)return;if(f.size>50*1024*1024)return toast('Choose a document under 50 MB.');if(!/\.(pdf|doc|docx|xls|xlsx|txt|zip)$/i.test(f.name))return toast('Choose a PDF, Word, Excel, text or ZIP document.');shut();sendOrQueue(n,{file:f,file_name:f.name,kind:'file'}).catch(err=>toast(errText(err)))});

/* ---------- photo stack swipe ---------- */
let flick=null;
document.addEventListener('pointerdown',e=>{const c=e.target.closest('.pc.p0');if(c)flick={c,x:e.clientX,y:e.clientY,dx:0}});
document.addEventListener('pointermove',e=>{if(!flick)return;const dx=e.clientX-flick.x;if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-flick.y))return;flick.dx=dx;swallow=true;flick.c.style.transition='none';flick.c.style.transform=`translateX(${dx}px) rotate(${dx/18}deg)`});
const drop=cancel=>{if(!flick)return;const f=flick;flick=null;f.c.style.transition='';if(!cancel&&Math.abs(f.dx)>80){f.c.style.transform=`translateX(${f.dx>0?480:-480}px) rotate(${f.dx>0?24:-24}deg)`;f.c.style.opacity=0;setTimeout(()=>{deckI++;const d=document.querySelector('#deck');if(d)d.innerHTML=deck()},260)}else f.c.style.transform=''};
document.addEventListener('pointerup',()=>drop(false));document.addEventListener('pointercancel',()=>drop(true));
$('#pickAvatar').addEventListener('change',pickedAvatar);$('#pickAvatarCam').addEventListener('change',pickedAvatar);
$('#pickBackup').addEventListener('change',e=>{const f=e.target.files?.[0];e.target.value='';if(f)inspectBackup(f)});
document.addEventListener('dragstart',e=>e.preventDefault());

document.addEventListener('scroll',e=>{const s=e.target;if(s.id==='msgs'){const b=$('#chat-latest');if(b&&s.scrollHeight-s.clientHeight-s.scrollTop<70)b.hidden=true;return}if(s.id!=='slides'||!s.clientWidth)return;const i=Math.round(s.scrollLeft/s.clientWidth);document.querySelectorAll('.welcome-dot').forEach((b,j)=>{if(i===j)b.setAttribute('aria-current','true');else b.removeAttribute('aria-current')})},true);

/* ---------- start ---------- */
function start(){
 const splash=$('#splash'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let ready=false,started=0,done=false,queued=false,timer=0,hideTimer=0,hiddenAt=0,duration=1650;
 function finish(){
  if(done||splash.classList.contains('launch-complete')||!ready||!started||document.hidden)return;
  clearTimeout(timer);timer=setTimeout(()=>{
   splash.classList.add('launch-complete');
   hideTimer=setTimeout(()=>{splash.style.display='none';done=true;started=0},reduced.matches?30:420);
  },Math.max(0,duration-(performance.now()-started)));
 }
 function play(resume=false){
  if(document.hidden||queued||started)return;
  queued=true;duration=reduced.matches?450:resume?1300:1650;
  splash.style.display='';splash.classList.remove('launch-playing','launch-complete','launch-resume');
  if(resume)splash.classList.add('launch-resume');
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   queued=false;if(document.hidden)return;
   splash.classList.add('launch-playing');started=performance.now()||1;done=false;finish();
  }));
 }
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden){
   hiddenAt=Date.now();
   if(!done){clearTimeout(timer);clearTimeout(hideTimer);started=0;splash.classList.remove('launch-playing','launch-complete')}
  }else if(!done){play()}
  else if(hiddenAt&&Date.now()-hiddenAt>300000){play(true)}
 });
 addEventListener('pageshow',e=>{if(e.persisted&&done)play(true)});
 addEventListener('memory-first-screen',()=>{ready=true;finish()},{once:true});
 play();
 boot().then(()=>{ready=true;finish()},e=>{R={v:'welcome'};render();toast(errText(e));ready=true;finish()});
}
start({});
