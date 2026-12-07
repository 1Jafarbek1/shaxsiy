/* app.js: ochiq saytning asosiy kodi. content/site.json va content/posts.json ni oʻqiydi va sahifalarni chizadi:
   /, /maqolalar, /sherlar, /arxiv, /kitoblar, /<boʻlim>/<yozuv>, /haqimda, /qidiruv. Har bir boʻlim alohida manzilga ega. */
let cfg={...DEF},posts=[],ready=false,failed=false,shown=9,cat="";
const ROUTES=new Set([...Object.values(TYPES).map(t=>t.sec),"haqimda","qidiruv"]);
const ARR='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const STAR='<svg viewBox="-40 -40 80 80" aria-hidden="true"><path fill="currentColor" d="M0-34C4-10 10-4 34 0C10 4 4 10 0 34C-4 10-10 4-34 0C-10-4-4-10 0-34Z"/></svg>';
const IC={maqola:'<svg class="ic" viewBox="0 0 80 72" aria-hidden="true"><rect x="16" y="6" width="48" height="60" rx="7"/><path d="M28 24h24M28 36h24M28 48h14"/></svg>',
sher:'<svg class="ic" viewBox="0 0 80 72" aria-hidden="true"><path d="M18 46c0-14 6-22 18-26M46 46c0-14 6-22 18-26"/><circle cx="20" cy="50" r="6"/><circle cx="48" cy="50" r="6"/></svg>',
arxiv:'<svg class="ic" viewBox="0 0 80 72" aria-hidden="true"><rect x="10" y="22" width="60" height="42" rx="7"/><path d="M10 36h60M32 48h16M18 12h44"/></svg>',
kitob:'<svg class="ic" viewBox="0 0 80 72" aria-hidden="true"><path d="M10 14h24c4 0 6 2 6 6v42c0-4-2-6-6-6H10zM70 14H46c-4 0-6 2-6 6v42c0-4 2-6 6-6h24z"/></svg>'};
const st=(x,y,s,c)=>`<g transform="translate(${x} ${y}) scale(${s})"><path class="${c} tw" d="M0-34C4-10 10-4 34 0C10 4 4 10 0 34C-4 10-10 4-34 0C-10-4-4-10 0-34Z"/></g>`;
const ICN=d=>`<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const SR=ICN('<circle cx="11" cy="11" r="7"/><path d="M16.5 16.5L21 21"/>');
const TG=ICN('<path d="M21.5 3.5L2.5 10.8l6.2 2.4 2.4 6.3 3.1-4.4 4.8 3.6z"/><path d="M8.7 13.2l7.6-5.4"/>'),ML=ICN('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3.5 7.5L12 13l8.5-5.5"/>'),LK=ICN('<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>');
const LOADER='<div class="ld" role="status" aria-live="polite"><svg class="spin" viewBox="-40 -40 80 80" width="56" height="56" aria-hidden="true"><path fill="currentColor" d="M0-34C4-10 10-4 34 0C10 4 4 10 0 34C-4 10-10 4-34 0C-10-4-4-10 0-34Z"/></svg><p>Yuklanmoqda…</p><p class="ld2" hidden>Internet sekin ishlayapti. Biroz kuting…</p><span class="lbar"><i></i></span></div>';
const IL=`<svg class="il" viewBox="0 0 520 440" role="img" aria-label="Gap pufagi, yulduzlar va orbitalar tasviri"><ellipse class="o" cx="260" cy="225" rx="235" ry="82" transform="rotate(-20 260 225)"/><ellipse class="o" cx="260" cy="225" rx="215" ry="70" transform="rotate(22 260 225)"/><rect class="l" x="150" y="105" width="230" height="195" rx="46"/><polygon points="196,356 216,296 268,296" fill="var(--acc)"/><path class="o" style="stroke-width:3" d="M216 298L196 356L268 298"/><text class="q" x="206" y="258">“</text>${st(408,86,.9,"k")}${st(100,312,.8,"l")}${st(446,334,.5,"k")}<circle class="k" cx="118" cy="120" r="12"/><circle class="k" cx="436" cy="226" r="8"/></svg>`;
function fix(){const h=location.hash.slice(1);if(!h||h.startsWith("/"))return;let to=null;if(h.startsWith("p-")){const p=posts.find(x=>"p-"+x.id===h);if(p)to=url(p)}else if(ROUTES.has(h))to="#/"+h;if(to)history.replaceState(null,"",to)}
const CH=()=>cfg.channel||cfg.telegram;
const seg=()=>location.hash.slice(1).split("?")[0].split("/").filter(Boolean);
const vis=()=>posts.filter(p=>!p.draft).sort((a,b)=>(b.date||"").localeCompare(a.date||"")||b.id.localeCompare(a.id));
const cnt=k=>vis().filter(p=>p.type===k).length;
const url=p=>`#/${TYPES[p.type].sec}/${p.id}`;
const meta=p=>[TYPES[p.type]?.one,p.category,p.author,p.status,fmt(p.date)].filter(Boolean).join(", ");
const snip=p=>p.excerpt||String(p.body||"").replace(/[#*>\[\]!()`_]/g,"").replace(/\s+/g," ").trim().slice(0,150);
const card=p=>`<a class="pc rv" href="${url(p)}" data-c="${esc(p.category||"")}">${p.cover?`<img src="${esc(p.cover)}" alt="" loading="lazy">`:""}<span class="pm">${esc(meta(p))}</span><span class="pt">${esc(p.title)}</span><span class="pe">${esc(snip(p))}</span><span class="go"><i>${ARR}</i>Oʻqish</span></a>`;
const sh=(l,d)=>`<div class="sh rv"><h2><span class="hl">${l}</span></h2>${d?`<p>${d}</p>`:""}</div>`;
const note=t=>`<div class="note">${t}</div>`;
const navHtml=s=>Object.values(TYPES).map(t=>`<a href="#/${t.sec}"${s[0]===t.sec?' aria-current="page"':""}>${t.label}</a>`).join("")+`<a href="#/haqimda"${s[0]==="haqimda"?' aria-current="page"':""}>Men haqimda</a>`;

function home(){
  const all=vis(),fe=all.filter(p=>p.featured).slice(0,3),top=fe.length?fe:all.slice(0,3),poem=all.find(p=>p.type==="sher"&&p.featured)||all.find(p=>p.type==="sher"),V=["lime","","dark","lilac"];
  return`<section class="wrap hero"><div><h1>${esc(cfg.author)}</h1><p class="q">${esc(cfg.tagline)}</p><p class="in">${esc(cfg.intro)}</p><p class="acts"><a class="btn" href="#/maqolalar">Maqolalarni oʻqish</a><a class="btn ghost" href="#/haqimda">Men haqimda</a></p></div><div>${IL}</div></section>`+
  `<section class="wrap stats rv" aria-label="Yozuvlar soni">${Object.entries(TYPES).map(([k,t])=>`<a href="#/${t.sec}"><b>${cnt(k)}</b><span>${t.label}</span></a>`).join("")}</section>`+
  `<section class="wrap s">${sh("Boʻlimlar","Yozganlarim mavzu boʻyicha shu yerda jamlangan.")}<div class="sg">${Object.entries(TYPES).map(([k,t],i)=>`<a class="sc ${V[i]} rv" href="#/${t.sec}"><span class="lb">${t.label}</span><span class="sd">${t.hint}</span><span class="sn">${cnt(k)} ta yozuv</span><span class="sf"><span class="go"><i>${ARR}</i>Koʻrish</span>${IC[k]}</span></a>`).join("")}</div></section>`+
  `<section class="wrap s">${sh(fe.length?"Tanlangan yozuvlar":"Yangi yozuvlar",fe.length?"Qalbimga yaqin yozuvlar.":"Yaqinda yozilganlar.")}${top.length?`<div class="dk rv"><div class="dp">${top.map(p=>`<a class="dc" href="${url(p)}"><span class="d">${esc(meta(p))}</span><b>${esc(p.title)}</b><span class="s">${esc(snip(p))}</span><span class="go"><i>${ARR}</i>Oʻqish</span></a>`).join("")}</div></div>`:note("Hozircha yozuv yoʻq.")}</section>`+
  (poem?`<section class="wrap s"><div class="poem rv"><div><span class="lb" style="background:#fff">Tanlangan sheʼr</span><p class="t">${esc(poem.title)}</p><a class="go" href="${url(poem)}"><i>${ARR}</i>Sheʼrni oʻqish</a></div><blockquote>${esc(String(poem.body).split("\n").slice(0,6).join("\n"))}</blockquote></div></section>`:"")+
  `<section class="wrap s"><div class="ab rv"><h2><span class="hl">Men haqimda</span></h2><div><p>${esc(cfg.bio)}</p><a class="btn" href="#/haqimda">Toʻliq oʻqish</a></div></div></section>`+
  `<section class="wrap s"><div class="cta rv">${STAR}<div><h2>Yangi yozuvlarni kanalda ham kuzating</h2><p>Yangi maqola va sheʼrlar saytda ham, Telegram kanalida ham eʼlon qilinadi.</p></div>${CH()?`<a class="btn" href="${esc(CH())}" rel="noopener">${TG}Telegram kanal</a>`:`<a class="btn" href="#/maqolalar">Maqolalarni oʻqish</a>`}</div></section>`;
}
function list(sec){
  const k=SEC[sec],t=TYPES[k],a=vis().filter(p=>p.type===k),cs=[...new Set(a.map(p=>p.category).filter(Boolean))];
  return`<div class="wrap pg"><div class="ph"><h1><span class="hl">${t.label}</span></h1><p>${t.hint}</p></div>`+(cs.length>1?`<div class="chips" role="group" aria-label="Kategoriya boʻyicha saralash"><button type="button" data-c="" aria-pressed="true">Hammasi</button>${cs.map(c=>`<button type="button" data-c="${esc(c)}" aria-pressed="false">${esc(c)}</button>`).join("")}</div>`:"")+
  (a.length?`<div class="pgrid">${a.map(card).join("")}</div><p class="mid"><button class="btn ghost" id="more" type="button" hidden>Koʻproq koʻrsatish</button></p>`:note("Bu boʻlimda hozircha yozuv yoʻq."))+`</div>`;
}
function post(sec,id){
  const all=vis(),p=all.find(x=>x.id===id&&TYPES[x.type].sec===sec);if(!p)return null;
  const same=all.filter(x=>x.type===p.type),j=same.indexOf(p),older=same[j+1],newer=same[j-1],t=TYPES[p.type];
  const sc=o=>(o.category&&o.category===p.category?1:0)+(o.tags||[]).filter(g=>(p.tags||[]).includes(g)).length;
  const rel=same.filter(o=>o!==p&&sc(o)>0).sort((a,b)=>sc(b)-sc(a)).slice(0,3);
  const chips=[`<span class="hl">${t.one}</span>`,p.category,p.author,p.status,fmt(p.date),p.type==="maqola"?rtime(p.body)+" oʻqiladi":""].filter(Boolean).map(x=>x.startsWith("<")?x:`<span>${esc(x)}</span>`).join("");
  return{p,html:`<div class="wrap pg"><article class="art ${p.type}"><nav class="crumb" aria-label="Joylashuv"><a href="#/">Bosh sahifa</a><span>/</span><a href="#/${t.sec}">${t.label}</a></nav><div class="mt">${chips}</div><h1>${esc(p.title)}</h1>${p.cover?`<img class="cover" src="${esc(p.cover)}" alt="">`:""}<div class="prose">${md(p.body)}</div>${(p.tags||[]).length?`<ul class="tags">${p.tags.map(g=>`<li><a href="#/qidiruv?q=${encodeURIComponent(g)}">#${esc(g)}</a></li>`).join("")}</ul>`:""}<p style="margin-top:2rem"><button class="btn ghost sm" id="cp" type="button">${LK}<span>Havolani nusxalash</span></button></p></article>`+
  (older||newer?`<nav class="pager" aria-label="Boshqa yozuvlar">${older?`<a href="${url(older)}"><span>Oldingisi</span><b>${esc(older.title)}</b></a>`:"<span></span>"}${newer?`<a class="r" href="${url(newer)}"><span>Keyingisi</span><b>${esc(newer.title)}</b></a>`:"<span></span>"}</nav>`:"")+
  (rel.length?`<section class="rel"><h2>Oʻxshash yozuvlar</h2><div class="pgrid">${rel.map(card).join("")}</div></section>`:"")+`</div>`};
}
const about=()=>`<div class="wrap pg"><div class="ph"><h1><span class="hl">Men haqimda</span></h1></div><div class="ag"><div class="prose">${md(cfg.about)}</div><aside class="ac"><h2>Aloqa</h2><ul>${cfg.telegram?`<li><a class="il2" href="${esc(cfg.telegram)}" rel="noopener">${TG}Telegram (shaxsiy)</a></li>`:""}${cfg.channel&&cfg.channel!==cfg.telegram?`<li><a class="il2" href="${esc(cfg.channel)}" rel="noopener">${TG}Telegram kanal</a></li>`:""}${cfg.email?`<li><a class="il2" href="mailto:${esc(cfg.email)}">${ML}${esc(cfg.email)}</a></li>`:""}${cfg.telegram||cfg.channel||cfg.email?"":"<li>Aloqa maʼlumoti hali qoʻshilmagan.</li>"}</ul></aside></div></div>`;
const search=()=>`<div class="wrap pg"><div class="ph"><h1><span class="hl">Qidirish</span></h1></div><div class="sbx"><label class="sr" for="q">Qidiruv soʻzi</label><input id="q" type="search" placeholder="Sarlavha, matn yoki teg boʻyicha" autocomplete="off"><button class="btn ghost" id="qc" type="button" hidden>Tozalash</button></div><p style="color:var(--mu)" id="qs" aria-live="polite">Qidirish uchun soʻz yozing.</p><div class="pgrid" id="qr"></div></div>`;
const nf=()=>`<div class="wrap pg"><div class="ph"><h1><span class="hl">Sahifa topilmadi</span></h1><p>Bunday manzil yoʻq yoki yozuv oʻchirilgan.</p></div><p><a class="btn" href="#/">Bosh sahifaga qaytish</a></p></div>`;

function render(first){
  if(!ready)return;
  fix();
  const s=seg();let v,t="",d=cfg.tagline;
  if(failed)v=`<div class="wrap pg">${note("Maʼlumotni yuklab boʻlmadi. Internetni tekshirib, qayta urinib koʻring. Agar faylni kompyuterdan ikki marta bosib ochgan boʻlsangiz, VS Code’dagi “Go Live” orqali oching.")}<p style="margin-top:1.4rem"><button class="btn" id="retry" type="button">Qayta urinish</button></p></div>`;
  else if(!s.length)v=home();
  else if(s.length===1&&SEC[s[0]]){v=list(s[0]);t=TYPES[SEC[s[0]]].label;d=TYPES[SEC[s[0]]].hint}
  else if(s.length===1&&s[0]==="haqimda"){v=about();t="Men haqimda"}
  else if(s.length===1&&s[0]==="qidiruv"){v=search();t="Qidirish"}
  else if(s.length===2&&SEC[s[0]]){const r=post(s[0],decodeURIComponent(s[1]));if(r){v=r.html;t=r.p.title;d=snip(r.p)}else{v=nf();t="Topilmadi"}}
  else{v=nf();t="Topilmadi"}
  $("#app").innerHTML=v;
  const full=t?`${t} | ${cfg.name}`:cfg.name;
  document.title=full;$("#brand").textContent=cfg.name;
  [["meta[name=description]",d],["meta[property='og:title']",full]].forEach(([q,c])=>{const e=document.querySelector(q);if(e)e.setAttribute("content",c)});
  $("#nv").innerHTML=navHtml(s);
  const soc=(cfg.telegram?`<a href="${esc(cfg.telegram)}" rel="noopener">${TG}Telegram</a>`:"")+(cfg.email?`<a href="mailto:${esc(cfg.email)}">${ML}${esc(cfg.email)}</a>`:"");
  const lat=vis().slice(0,3);
  $("#ft").innerHTML=`<div class="ft rv"><div class="fg"><div class="fa"><a class="brand" href="#/">${STAR.replace("<svg",'<svg width="26" height="26"')}<span>${esc(cfg.name)}</span></a><p>${esc(cfg.bio)}</p><div class="soc">${CH()?`<a href="${esc(CH())}" rel="noopener" aria-label="Telegram kanal">${TG}</a>`:""}${cfg.email?`<a href="mailto:${esc(cfg.email)}" aria-label="Email">${ML}</a>`:""}<a href="#/qidiruv" aria-label="Qidirish">${SR}</a></div></div><nav class="fb" aria-label="Pastki menyu"><h3>Boʻlimlar</h3><ul>${Object.entries(TYPES).map(([k,t])=>`<li><a href="#/${t.sec}">${t.label}<small>${cnt(k)}</small></a></li>`).join("")}<li><a href="#/haqimda">Men haqimda</a></li></ul></nav><div class="fc"><h3>Yangi yozuvlar</h3>${lat.length?`<ul>${lat.map(p=>`<li><a href="${url(p)}">${esc(p.title)}</a></li>`).join("")}</ul>`:"<p>Hozircha yozuv yoʻq.</p>"}</div></div><div class="fw" aria-hidden="true">${esc(cfg.author)}</div><div class="fl"><span>© ${new Date().getFullYear()} ${esc(cfg.author)}</span><span>Barcha huquqlar himoyalangan</span></div></div>`;
  wire(s);fx();
  if(!first){scrollTo({top:0,behavior:"instant"});$("#app").focus({preventScroll:true})}
}
function fx(root=document){
  if(!matchMedia("(pointer:fine)").matches||matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  $$(".sc,.pc,.dk,.poem,.ab,.cta,.ac,.pager a",root).forEach(e=>{
    if(e._fx)return;e._fx=1;e.classList.add("tilt");const rot=e.matches(".sc,.pc");
    e.addEventListener("pointermove",v=>{const r=e.getBoundingClientRect(),x=(v.clientX-r.left)/r.width,y=(v.clientY-r.top)/r.height;
      e.style.setProperty("--mx",(x*100).toFixed(1)+"%");e.style.setProperty("--my",(y*100).toFixed(1)+"%");
      if(rot){e.style.setProperty("--ry",((x-.5)*5).toFixed(2)+"deg");e.style.setProperty("--rx",((.5-y)*4).toFixed(2)+"deg")}
      e.classList.add("mv")});
    e.addEventListener("pointerleave",()=>{e.classList.remove("mv");e.style.setProperty("--rx","0deg");e.style.setProperty("--ry","0deg")});
  });
}
function wire(s){
  const calm=matchMedia("(prefers-reduced-motion: reduce)").matches,rv=$$(".rv");
  if(calm||!("IntersectionObserver"in window))rv.forEach(e=>e.classList.add("in"));
  else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const t=e.target;t.classList.add("in");io.unobserve(t);setTimeout(()=>{t.style.transitionDelay=""},1700)}}),{rootMargin:"0px 0px -6% 0px"});rv.forEach(e=>io.observe(e))}
  rv.forEach(e=>{const i=[...e.parentElement.children].indexOf(e);e.style.transitionDelay=Math.min(i,5)*80+"ms"});
  $$(".stats b").forEach(b=>{const n=+b.textContent;if(calm||!n||!("IntersectionObserver"in window))return;b.textContent="0";const o=new IntersectionObserver(es=>{if(!es[0].isIntersecting)return;o.disconnect();const t0=performance.now();(function f(t){const k=Math.min(1,(t-t0)/1000);b.textContent=Math.round(n*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(f)})(t0)});o.observe(b)});
  $("#bar").style.transform="scaleX(0)";
  const items=$$(".pgrid .pc"),more=$("#more");
  if(more){const ap=()=>{let n=0;items.forEach(c=>{const ok=!cat||c.dataset.c===cat;if(ok)n++;c.hidden=!ok||n>shown});more.hidden=items.filter(c=>!cat||c.dataset.c===cat).length<=shown};
    $$(".chips button").forEach(b=>b.onclick=()=>{cat=b.dataset.c;shown=9;$$(".chips button").forEach(x=>x.setAttribute("aria-pressed",String(x===b)));ap()});more.onclick=()=>{shown+=9;ap()};ap()}
  if(s[0]==="qidiruv"){const q=$("#q"),qc=$("#qc"),qr=$("#qr"),qs=$("#qs"),idx=vis().map(p=>({p,h:norm([p.title,p.excerpt,p.category,p.author,(p.tags||[]).join(" "),p.body].join(" "))}));
    const run=()=>{const T=norm(q.value.trim()).split(/\s+/).filter(Boolean);qc.hidden=!q.value;history.replaceState(null,"",T.length?`#/qidiruv?q=${encodeURIComponent(q.value.trim())}`:"#/qidiruv");
      if(!T.length){qr.innerHTML="";qs.textContent="Qidirish uchun soʻz yozing.";return}
      const r=idx.filter(i=>T.every(t=>i.h.includes(t))).map(i=>i.p);qs.textContent=r.length?`${r.length} ta natija`:"Hech narsa topilmadi. Boshqa soʻz bilan urinib koʻring.";qr.innerHTML=r.slice(0,30).map(card).join("");$$(".rv",qr).forEach(e=>e.classList.add("in"));fx(qr)};
    q.oninput=run;qc.onclick=()=>{q.value="";run();q.focus()};q.value=new URLSearchParams(location.hash.split("?")[1]||"").get("q")||"";run();q.focus({preventScroll:true})}
  const rt=$("#retry");if(rt)rt.onclick=load;
  const cp=$("#cp");if(cp)cp.onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$("span",cp).textContent="Nusxalandi"}catch(e){$("span",cp).textContent="Manzil satridan nusxalang"}setTimeout(()=>$("span",cp).textContent="Havolani nusxalash",2200)};
}
const closeMenu=()=>{$("#hd").removeAttribute("data-open");$("#mb").setAttribute("aria-expanded","false")};
function swap(){
  if(matchMedia("(prefers-reduced-motion: reduce)").matches){render();return}
  if(document.startViewTransition){document.startViewTransition(()=>{render()});return}
  const m=$("#app");m.classList.add("out");setTimeout(()=>{render();m.classList.remove("out");m.classList.add("in2");setTimeout(()=>m.classList.remove("in2"),600)},180);
}
addEventListener("hashchange",()=>{shown=9;cat="";closeMenu();swap()});
$(".skip").onclick=e=>{e.preventDefault();$("#app").focus()};
$("#mb").onclick=()=>{const o=$("#hd").toggleAttribute("data-open");$("#mb").setAttribute("aria-expanded",String(o));$("#mb").setAttribute("aria-label",o?"Menyuni yopish":"Menyuni ochish")};
addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#hd").hasAttribute("data-open")){$("#hd").removeAttribute("data-open");$("#mb").setAttribute("aria-expanded","false");$("#mb").focus()}});
addEventListener("scroll",()=>{const h=document.documentElement,m=h.scrollHeight-h.clientHeight;$("#bar").style.transform=`scaleX(${$(".art")&&m>0?h.scrollTop/m:0})`},{passive:true});
initTheme();
async function load(){
  ready=false;failed=false;$("#app").innerHTML=LOADER;
  const slow=setTimeout(()=>{const e=$(".ld2");if(e)e.hidden=false},5000);
  try{const T=new Promise((_,r)=>setTimeout(r,25000));
    const[x,y]=await Promise.race([Promise.all([fetch("content/site.json",{cache:"no-cache"}),fetch("content/posts.json",{cache:"no-cache"})]),T]);
    if(!y.ok)throw 0;cfg={...DEF,...(x.ok?await x.json():{})};posts=await y.json();if(!Array.isArray(posts))throw 0}
  catch(e){failed=true}
  clearTimeout(slow);ready=true;render(true);
}
// kursor nuqtasi, sarlavha soyasi, tepaga qaytish tugmasi, "/" bilan qidiruv
(function(){const c=$("#cur");
  if(c&&matchMedia("(pointer:fine)").matches&&!matchMedia("(prefers-reduced-motion: reduce)").matches){let x=0,y=0,cx=0,cy=0,on=false;
    addEventListener("pointermove",e=>{x=e.clientX;y=e.clientY;if(!on){on=true;cx=x;cy=y;c.classList.add("on")}},{passive:true});
    document.addEventListener("pointerover",e=>c.classList.toggle("h",!!(e.target.closest&&e.target.closest("a,button,input,textarea,.sc,.pc"))));
    document.documentElement.addEventListener("pointerleave",()=>{on=false;c.classList.remove("on")});
    (function f(){cx+=(x-cx)*.18;cy+=(y-cy)*.18;c.style.transform=`translate3d(${cx}px,${cy}px,0)`;requestAnimationFrame(f)})()}
  const hd=$("#hd"),tt=$("#tt");addEventListener("scroll",()=>{hd.classList.toggle("scrolled",scrollY>8);tt.hidden=scrollY<700},{passive:true});
  tt.onclick=()=>scrollTo({top:0,behavior:"smooth"});
  addEventListener("keydown",e=>{if(e.key==="/"&&!e.ctrlKey&&!e.metaKey&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)){e.preventDefault();$(".sbtn").click()}});
})();
load();
