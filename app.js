{
const DEF=[["Squat","Wdh"],["Single Leg Deadlift","Wdh"],["Bulgarian Split Squat","Wdh"],["Pullups","Wdh"],["Rudern","Wdh"],["Bench Press","Wdh"],["Schulterdrücken","Wdh"],["Dead Bug","Wdh"],["Single Leg Glute Bridge","Wdh"],["Seitstütz","Sek"],["Copenhagen Plank","Wdh"]].map(([n,u])=>({n,u}));
const DEFPROF={dob:"1997-07-18",sex:"m",cm:167,kg:62,z2:140,hfmax:200,goal:0,prot:1.8};
const IC={x:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',up:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',dn:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',ck:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5 10 17l9-10"/></svg>',no:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',ring:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="7"/></svg>'};
const $=s=>document.querySelector(s);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const pd=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const ds=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=()=>ds(new Date());
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ds(d)};
const fd=s=>pd(s).toLocaleDateString("de-AT",{day:"numeric",month:"numeric",year:"2-digit"});
const fdl=s=>pd(s).toLocaleDateString("de-AT",{weekday:"short",day:"numeric",month:"long"});
const fmt=x=>x==null||isNaN(x)?"–":String(Math.round(x*10)/10).replace(".",",");
const int=x=>x==null||isNaN(x)?"–":Math.round(x).toLocaleString("de-AT");
const pace=(min,km)=>{if(!min||!km)return"–";const p=min/km,m=Math.floor(p),s=Math.round((p-m)*60);return m+"'"+String(s===60?59:s).padStart(2,"0")+'"'};
const ls={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}}};

let HIST=[],OWN=[],DAYS={},PLAN=null,ALIAS={},TARGET=null,PROF=null,NOTES={},IMP={w:[],steps:{},kg:null,at:null},HL=ls.get("kt.hl",{days:{},w:[],kg:null,at:null}),SHOES=null,SHIO={},SHSEL={},HIDE=[],FOODS=[],MEALS=[],db=null,col=null,mode="load",draft=null,DAY=today();
const plan=()=>(PLAN||DEF).map(p=>/^(farmer|suitcase)/i.test(p.n)?{...p,n:"Seitstütz",u:"Sek",g:"core"}:/^copenhagen/i.test(p.n)&&!p.uSet?{...p,u:"Wdh"}:p);
const CORE_RE=/dead ?bug|glute|bridge|farmer|carry|suitcase|copenhagen|plank|russian|twist|seitstütz|hollow|bird|superman|unterarmstütz|y-t-w|handtuch|tibialis/i;
const grp=q=>q.g||(CORE_RE.test(q.n)?"core":"kraft");
const TYPN={kraft:"Krafteinheit",core:"Core & Ergänzung"};
const prof=()=>({...DEFPROF,...(PROF||{})});
const target=()=>TARGET||2;
const canon=n=>ALIAS[n]||n;
const unit=n=>(plan().find(p=>p.n===n)||{}).u||(LIB.find(x=>x.n===n)||{}).u||(/plank|carry|hold|hang/i.test(n)?"Sek":"Wdh");
function all(){
  const a=HIST.map((s,i)=>({...s,id:"x"+i,imp:true})).concat(OWN.map(s=>({...s,imp:false})));
  a.forEach(s=>{s.typ=s.typ||"kraft";s.items=s.items.map(it=>({...it,ex:canon(it.ex)}))});
  return a.sort((p,q)=>p.date<q.date?-1:p.date>q.date?1:(p.saved||0)-(q.saved||0));
}
function lastOf(ex,skipId){const a=all();for(let i=a.length-1;i>=0;i--){if(a[i].id===skipId)continue;const it=a[i].items.find(t=>t.ex===ex);if(it)return{date:a[i].date,sets:it.sets}}return null}
function best(ex){let w=0,e=0,r=0;for(const s of all())for(const it of s.items)if(it.ex===ex)for(const x of work(it.sets)){if(x.w)w=Math.max(w,x.w);if(x.w)e=Math.max(e,x.w*(1+x.r/30));r=Math.max(r,x.r)}return{w,e,r}}
const work=ss=>ss.filter(x=>!x.a);
// Tonnage = Wdh × kg × Hanteln × Seiten (einbeinig: Wdh je Bein eingetragen)
const EINE=/cossack|goblet|russian|single leg|einbein|hip thrust|bridge|pullover/i;
const BEIDE=/single leg|einbein|bulgarian|split squat|cossack/i;
const faktor=ex=>(EINE.test(ex)?1:2)*(BEIDE.test(ex)?2:1);
const tonnage=(s,kgB)=>s.items.reduce((t,i)=>{const bw=/pull ?up|klimm|chin/i.test(i.ex);return t+work(i.sets).reduce((a,x)=>a+x.r*(bw?kgB+(x.w||0):(x.w||0)*faktor(i.ex)),0)},0);
const setTxt=ss=>ss.map(x=>(x.a?"A ":"")+(x.w?x.r+"×"+fmt(x.w):x.r)).join(" · ");
const exNames=()=>{const s=new Set(plan().map(p=>p.n));all().forEach(x=>x.items.forEach(i=>s.add(i.ex)));return[...s].sort((a,b)=>a.localeCompare(b,"de"))};
const day=d=>DAYS[d]||{kind:"day",date:d,steps:null,food:[],acts:[]};
const hm2m=x=>{const m=String(x||"").match(/(\d{1,2}):?(\d{2})/);return m?+m[1]*60+ +m[2]:null};
// Während des Zeichnens nur einmal zusammensetzen
let actsM=null,drawing=false;
function acts(){if(!drawing)return actsNeu();return(actsM||(actsM=actsNeu())).slice()}
function actsNeu(){const m=[];for(const d of Object.values(DAYS))for(const a of d.acts||[])m.push({...a,date:d.date,src:"hand"});const U=IMP.w.map(w=>({...w,src:"uhr"})),ids=new Set(U.map(w=>w.id));const st={},sh={},kb=w=>w.k||w.t==="Training";for(const w of IMP.w){const t=hm2m(w.id.slice(11,16));if(t!=null)(st[w.date]=st[w.date]||[]).push(t)}for(const w of HL.w||[])if(!kb(w)){const t=hm2m(w.hm);if(t!=null)(sh[w.d]=sh[w.d]||[]).push(t)}let S;for(const w of HL.w||[]){const t=hm2m(w.hm),near=L=>(L[w.d]||[]).some(x=>Math.abs(x-t)<=10);if(t!=null&&(near(st)||kb(w)&&near(sh))){const u=(w.m||w.rec||w.hx)&&U.find(x=>x.date===w.d&&Math.abs((hm2m(x.id.slice(11,16))??-99)-t)<=10);if(u){u.m=w.m;u.rec=w.rec;u.hx=w.hx;u.temp=w.temp;u.rf=w.rf;u.up=w.up;u.cad=w.cad}continue}let type=typeDe(w.t);if(w.t==="Training"){S=S||all();const L=S.filter(s=>s.date===w.d);type=L.some(s=>s.typ!=="core")?"Kraft":L.length?"Core":"Sonstiges"}const id="w"+w.d+w.hm+type;if(ids.has(id))continue;ids.add(id);U.push({id,date:w.d,type,io:w.io||null,km:w.km?Math.round(w.km*100)/100:null,min:w.min||null,hr:w.hr?Math.round(w.hr):null,kcal:w.kcal?Math.round(w.kcal):null,m:w.m,rec:w.rec,hx:w.hx,temp:w.temp,rf:w.rf,up:w.up,cad:w.cad,src:"uhr"})}
  // Uhr meldet Kraft, in der App steht an dem Tag nur Core: als Core zählen
  S=S||all();for(const u of U)if(u.type==="Kraft"){const L=S.filter(s=>s.date===u.date);if(L.length&&L.every(s=>s.typ==="core"))u.type="Core"}
  const hid=new Set(HIDE);return m.concat(U).filter(a=>!hid.has(a.id)).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0)}
const CARDIO=/Lauf|Gehen|Rad|HIIT|Volleyball|Sonstiges|Schwimmen|Wandern/;

/* ---------- Speicher ---------- */
const GS=()=>ls.get("kt.gs",null);
// seit: Änderungen, die während eines Ladens passieren, der geladene Stand kennt sie noch nicht
let seit=null;
function queue(id,op){const o=ls.get("kt.own",{});if(op.del)delete o[id];else o[id]=op.doc;const q=ls.get("kt.q",{});q[id]={...op,t:Date.now()};if(seit)seit[id]=q[id];
  const w=()=>ls.set("kt.own",o)&&ls.set("kt.q",q);
  // Speicher voll: Health-Kopie opfern, sie kommt beim nächsten Laden wieder
  if(!w()){try{localStorage.removeItem("kt.hl")}catch(e){}if(!w()){$("#st").textContent="Speicher voll, nicht gespeichert";throw new Error("voll")}}
  flush()}
let flushing=false,loading=false;
// Tag auf zwei Geräten: Einträge je Kennung zusammenführen, gelöschte bleiben gelöscht (gone)
function mergeDay(s,l){if(!s)return l;const gone=[...new Set([...(s.gone||[]),...(l.gone||[])])],o={...s,...l,gone};
  o.saved=Math.max(s.saved||0,l.saved||0); // sonst verwirft das Skript den zusammengeführten Tag
  for(const k of["food","acts"]){const L=new Map((l[k]||[]).map(e=>[e.id,e])),S=new Set((s[k]||[]).map(e=>e.id));
    o[k]=(s[k]||[]).map(e=>{const n=L.get(e.id);return n&&(n.at||0)>=(e.at||0)?n:e}).concat((l[k]||[]).filter(e=>!S.has(e.id))).filter(e=>!gone.includes(e.id))}
  for(const k of["steps","status"]){const t=k+"At",ts=s[t]||0,tl=l[t]||0,v=ts||tl?(tl>=ts?l[k]:s[k]):l[k]??s[k];if(v==null)delete o[k];else o[k]=v;if(ts||tl)o[t]=Math.max(ts,tl)}
  return o}
const post=(g,body)=>fetch(g.url.split("?")[0],{method:"POST",signal:AbortSignal.timeout(6e4),headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({code:g.code,...body})}).then(r=>r.json());
const istTag=(id,op)=>/^d_/.test(id)&&!op.del&&!op.raw;
// Vor dem Schreiben eines Tages den Stand der Tabelle holen
async function abgleich(g){const j=await post(g,{load:true,have:HL.key});if(!j.ok||!j.docs)throw new Error(j.err);
  const q=ls.get("kt.q",{}),o=ls.get("kt.own",{});let neu=false;
  for(const[id,op]of Object.entries(q)){if(!istTag(id,op)||!j.docs[id])continue;const m=mergeDay(j.docs[id],op.doc);if(JSON.stringify(m)===JSON.stringify(op.doc))continue;
    op.doc=o[id]=m;DAYS[m.date]={...m,food:m.food||[],acts:m.acts||[]};neu=true}
  if(neu){ls.set("kt.q",q);ls.set("kt.own",o);renderAll()}}
async function flush(){const g=GS();let q=ls.get("kt.q",{}),ids=Object.keys(q);if(!g||!ids.length||flushing)return;flushing=true;
  try{if(ids.some(id=>istTag(id,q[id]))){await abgleich(g);q=ls.get("kt.q",{});ids=Object.keys(q)}
    const j=await post(g,{ops:ids.map(id=>({id,del:!!q[id].del,doc:q[id].doc}))});
    if(j.ok){const n=ls.get("kt.q",{});ids.forEach(id=>{if(n[id]&&n[id].t===q[id].t)delete n[id]});ls.set("kt.q",n);mode="db"}else mode=j.err==="code"?"code":"off"}
  catch(e){mode=e.message==="code"?"code":"off"}flushing=false;status();if(mode==="db"&&Object.keys(ls.get("kt.q",{})).length)flush()}
async function pull(){const g=GS();if(!g){mode="local";status();return}
  if(loading)return;loading=true;seit={...ls.get("kt.q",{})};status();
  try{const r=await fetch(g.url.split("?")[0],{method:"POST",signal:AbortSignal.timeout(6e4),headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({code:g.code,load:true,have:ls.get("kt.hl",null)?HL.key:undefined})});const j=await r.json();
    if(!j.ok||!j.docs){mode=j.err==="code"?"code":"off";return}
    const neu=!!j.health&&JSON.stringify(j.health)!==JSON.stringify(HL);if(j.health){HL=j.health;ls.set("kt.hl",HL)}
    const q={...seit,...ls.get("kt.q",{})},o=j.docs;for(const[id,op]of Object.entries(q)){if(op.del)delete o[id];else o[id]=istTag(id,op)?mergeDay(o[id],op.doc):op.doc}
    mode="db";
    // Unverändert: nichts neu zeichnen
    if(neu||drawn!==today()||JSON.stringify(o)!==JSON.stringify(ls.get("kt.own",{}))){ls.set("kt.own",o);absorb(Object.entries(o));fresh();renderAll()}
    flush()}
  catch(e){mode="off"}
  finally{loading=false;seit=null;status()}}
async function put(id,doc){queue(id,{doc})}
async function del(id){queue(id,{del:true})}
async function saveDay(d){const x=day(d);x.saved=Date.now();DAYS[d]=x;renderAll();try{await put("d_"+d,x)}catch(e){}}
async function savePlan(still){still||renderAll();try{await put("plan",{kind:"plan",items:plan(),alias:ALIAS,target:target(),prof:prof(),week:week(),amin:AMIN,notes:NOTES,saved:Date.now()})}catch(e){}}
function absorb(docs){OWN=[];DAYS={};FOODS=[];MEALS=[];for(const[id,d]of docs){if(!d)continue;if(d.kind==="meal"){MEALS.push({...d,id});continue}if(d.kind==="food"){FOODS.push({...d,id});continue}if(id==="imp_w"){IMP={...IMP,w:d.list||[],at:d.at};continue}if(id==="imp_s"){IMP={...IMP,steps:d.map||{},kg:d.kg||null};continue}if(id==="shoes"){SHOES=Array.isArray(d.list)?d.list:null;SHIO=d.io||{};SHSEL=d.sel||{};HIDE=d.hide||[];continue}if(id==="plan"){if(Array.isArray(d.items))PLAN=d.items;ALIAS=d.alias||{};NOTES=d.notes||{};if(d.target)TARGET=d.target;if(d.prof)PROF=d.prof;if(Array.isArray(d.week))WEEK=d.week;if(d.amin)AMIN=d.amin;continue}if(d.kind==="session")OWN.push({...d,id});if(d.kind==="day"&&d.date)DAYS[d.date]={...d,food:d.food||[],acts:d.acts||[]}}}
function status(){const n=Object.keys(ls.get("kt.q",{})).length;$("#hd").textContent=new Date().toLocaleDateString("de-AT",{weekday:"long",day:"numeric",month:"long"});$("#st").textContent=loading?"Lädt…":mode==="db"?(n?"Speichert…":HL.at?"":"Synchronisiert"):mode==="off"?"Offline, "+(n?n+" offen":"gespeichert"):mode==="code"?"Zugangscode falsch":mode==="local"?"Nur lokal":"Lade…";if(HL.at){const a=new Date(HL.at);$("#st").insertAdjacentHTML("beforeend",`${$("#st").textContent?" · ":""}<span${Date.now()-HL.at>108e5?' class="old"':""}>Health ${ds(a)===today()?"":a.getDate()+"."+(a.getMonth()+1)+". "}${a.toLocaleTimeString("de-AT",{hour:"2-digit",minute:"2-digit"})}</span>`)}}
setInterval(status,6e4);

/* ---------- Kalorien ---------- */
// App-Einheit schon durch eine Aufzeichnung der Uhr abgedeckt (Kraft deckt auch Core ab)
const inWatch=(s,A)=>A.some(a=>a.date===s.date&&(a.type==="Kraft"||a.type==="Core"&&s.typ==="core"));
const MET={HIIT:8,Volleyball:8,Rad:7,Sonstiges:5,Kraft:3.5,Core:2.8};
// Kraft/Core netto über MET (ohne Grundumsatz-Anteil), Ausdauer mit kcal der Uhr
function actKcal(a,kg){if(/^(Kraft|Core)$/.test(a.type)&&a.min)return(MET[a.type]-1)*kg*a.min/60;if(a.kcal)return+a.kcal;if(a.type==="Lauf"&&a.km)return kg*a.km*.95;if(a.type==="Gehen"&&a.km)return kg*a.km*.5;const m=MET[a.type]||5;return a.min?(m-1)*kg*a.min/60:0}
function kgNow(){const k=[IMP.kg,HL.kg].filter(Boolean).sort((a,b)=>a.d<b.d?1:-1)[0];return k&&k.d>=(PROF?.kgSet||"")?k:null}
const sum=(L,k)=>L.reduce((s,f)=>s+(+f[k]||0),0);
function calc(d){
  const p=prof(),kn=kgNow(),kg=+(kn?kn.v:p.kg)||62,cm=+p.cm||167;
  const dob=p.dob?pd(p.dob):null,dd=pd(d);let age=dob?dd.getFullYear()-dob.getFullYear()-((dd.getMonth()<dob.getMonth()||(dd.getMonth()===dob.getMonth()&&dd.getDate()<dob.getDate()))?1:0):30;
  const bmr=10*kg+6.25*cm-5*age+(p.sex==="w"?-161:5),tef=bmr*.15;
  const A=acts().filter(a=>a.date===d),x=day(d);
  const ses=all().filter(s=>s.date===d&&!inWatch(s,A));
  let tr=A.reduce((s,a)=>s+actKcal(a,kg),0),kNote="";
  if(ses.length){const k=ses.reduce((a,x)=>a+(x.typ==="core"?1.8*kg*.5:2.5*kg*.75),0);tr+=k;kNote=ses.map(x=>x.typ==="core"?"Core":"Kraft").join(" + ")+" geschätzt "+int(k)+" kcal"}
  const H=(HL.days||{})[d],man=x.steps!=null&&x.steps!=="";
  const st=man?+x.steps:H?H.st:(IMP.steps[d]!=null?IMP.steps[d]:null),src=man?"händisch":H?"":IMP.steps[d]!=null?"Health-Import":"händisch";
  // Schritte im Training: Pakete im Trainingsfenster oder Distanz ÷ Schrittlänge, der größere Wert
  const est=A.filter(a=>(a.type==="Lauf"||a.type==="Gehen")&&a.km).reduce((s,a)=>s+a.km*1e5/(cm*(a.type==="Lauf"?.65:.415)),0);
  const sub=Math.min(st||0,Math.max(H&&!man?H.sw||0:0,est));
  // Schrittlänge 0,415 × Größe, 0,5 kcal je kg und km, wie bei Gehen
  const stK=Math.max(0,(st||0)-sub)*cm*.415/1e5*.5*kg;
  const burn=bmr+tef+stK+tr,goal=burn+(+p.goal||0),F=x.food||[];
  return{kg,age,bmr,tef,st,sub,src,stK,tr,kNote,burn,goal,eat:sum(F,"k"),prot:sum(F,"p"),carb:sum(F,"c"),fat:sum(F,"f"),sug:sum(F,"s"),fib:sum(F,"fi"),protT:kg*(+p.prot||1.8),A,ses}
}

/* ---------- Heute ---------- */
function renderH(){
  $("#dDay").value=DAY;const c=calc(DAY),x=day(DAY),p=prof();
  $("#kBurn").textContent=int(c.burn);$("#kGoal").textContent=int(c.goal);$("#kEatN").textContent=int(c.eat);
  $("#kGoalL").textContent="Ziel"+(+p.goal?" "+(p.goal>0?"+":"−")+Math.abs(p.goal):"");
  const r=c.goal?c.eat/c.goal:0;$("#kRing").setAttribute("stroke-dasharray",(Math.min(1,r)*327).toFixed(1)+" 327");$("#kRing").setAttribute("stroke",r>1.05?"var(--red)":r>.9?"var(--orange)":"var(--green)");$("#kRing").style.opacity=r>0?1:0;
  const fatT=c.goal*.28/9,carbT=Math.max(0,(c.goal-c.protT*4-fatT*9)/4);
  $("#kMac").innerHTML=[["Eiweiß",c.prot,c.protT,"var(--blue)"],["KH",c.carb,carbT,"var(--orange)"],["Fett",c.fat,fatT,"color-mix(in srgb,var(--red) 70%,var(--pan))"],["Zucker",c.sug,90,"var(--mut)"],["Ballaststoffe",c.fib,30,"var(--green)"]].map(([l,v,z,col])=>`<div><span>${l}</span><div class="spb"><i style="width:${Math.min(100,z?v/z*100:0)}%;background:${col}"></i></div><b class="n">${c.eat?int(v):"–"}<small> / ${int(z)} g</small></b></div>`).join("");
  $("#kRest").textContent=int(Math.abs(c.goal-c.eat));$("#kRestL").textContent=c.goal-c.eat>=0?"kcal übrig":"kcal drüber";
  $("#kTab").innerHTML="<tbody>"+[["Grundumsatz ("+fmt(c.kg)+" kg "+(kgNow()?"Health":"Profil")+", "+c.age+" J.)",c.bmr],["Reserve (15 % vom Grundumsatz)",c.tef],["Schritte"+(c.st==null?" (noch nicht eingetragen)":" ("+int(c.st)+(c.sub>=1?", −"+int(c.sub)+" im Training":"")+")"),c.stK],["Training"+(c.kNote?" ("+c.kNote+")":""),c.tr],["Verbrauch",c.burn]].map(([l,v],i,a)=>`<tr${i===a.length-1?' style="font-weight:600"':""}><td>${esc(l)}</td><td class="n">${int(v)} kcal</td></tr>`).join("")+"</tbody>";
  const sIn=$("#steps");if(document.activeElement!==sIn)sIn.value=x.steps??"";const hs=(HL.days||{})[DAY]?.st??IMP.steps[DAY];sIn.placeholder=hs!=null?String(hs):"z. B. 8000";$("#stepsSrc").textContent=c.src;$("#stepsRow").hidden=(HL.days||{})[DAY]?.st!=null&&(x.steps??"")==="";
  renderMeals();
  $("#foods").innerHTML=(x.food||[]).map(f=>`<div class="food" data-fe="${esc(f.id)}"><button class="fe">${esc(f.t||"Eintrag")}</button><span class="n ago">${f.g?int(f.g)+" g":""}</span><span class="n">${int(f.k)} kcal</span><span class="n ago">${f.p?"E "+fmt(f.p):""}</span><button class="ib" data-fd="${esc(f.id)}" aria-label="Löschen">${IC.x}</button></div>`).join("")||'<p class="ago">Noch nichts eingetragen.</p>';
  $("#mPrev").hidden=!(day(addD(DAY,-1)).food||[]).length;
}
function renderMeals(){$("#meals").innerHTML=MEALS.map(m=>`<span class="chip ml"><button data-ml="${esc(m.id)}">${esc(m.n)}</button><button data-md="${esc(m.id)}" aria-label="${esc(m.n)} löschen">×</button></span>`).join("");$("#mSave").style.display=(day(DAY).food||[]).length?"":"none"}
$("#meals").addEventListener("click",e=>{const a=e.target.closest("[data-ml]"),d=e.target.closest("[data-md]");
  if(a){const m=MEALS.find(x=>x.id===a.dataset.ml);if(!m)return;const x=day(DAY),t=Date.now();x.food=(x.food||[]).concat(m.items.map((i,j)=>({...i,id:"f"+t+j})));DAYS[DAY]=x;saveDay(DAY)}
  if(d){const m=MEALS.find(x=>x.id===d.dataset.md);if(m&&confirm(m.n+" löschen?")){MEALS=MEALS.filter(x=>x!==m);del(m.id);renderMeals()}}});
$("#mSave").addEventListener("click",()=>{const n=(prompt("Name der Mahlzeit","")||"").trim(),F=day(DAY).food||[];if(!n||!F.length)return;
  const m={kind:"meal",n,items:F.map(({id,...r})=>r)},id="m"+Date.now();MEALS.push({...m,id});put(id,m);renderMeals()});
const isZ2=a=>a.type==="Lauf"&&a.hr&&a.hr<=(+prof().z2||140);
const toDay=d=>{DAY=d;fRec=false;fClose();renderFRes();renderH()};
$("#dPrev").addEventListener("click",()=>toDay(addD(DAY,-1)));
$("#dNext").addEventListener("click",()=>toDay(addD(DAY,1)));
$("#dDay").addEventListener("change",e=>toDay(e.target.value||today()));
$("#steps").addEventListener("change",e=>{const x=day(DAY),v=e.target.value.trim();x.steps=v===""?null:Math.round(+v);x.stepsAt=Date.now();DAYS[DAY]=x;saveDay(DAY)});
let undo=null,undoT;
$("#foods").addEventListener("click",e=>{const b=e.target.closest("[data-fd]"),x=day(DAY);
  if(!b){const r=e.target.closest("[data-fe]"),f=r&&(x.food||[]).find(f=>f.id===r.dataset.fe);if(f){fOpen(fromEntry(f),f.id);$("#fPan").scrollIntoView({block:"center"})}return}
  const i=x.food.findIndex(f=>f.id===b.dataset.fd);if(i<0)return;undo={d:DAY,i,f:x.food[i]};x.food=x.food.filter(f=>f.id!==b.dataset.fd);x.gone=(x.gone||[]).concat(b.dataset.fd);
  $("#undo").hidden=false;clearTimeout(undoT);undoT=setTimeout(()=>$("#undo").hidden=true,7000);saveDay(DAY)});
$("#undoB").addEventListener("click",()=>{if(!undo)return;const x=day(undo.d),F=[...(x.food||[])];F.splice(undo.i,0,{...undo.f,id:"f"+Date.now()});x.food=F;DAYS[undo.d]=x;$("#undo").hidden=true;saveDay(undo.d);undo=null});
$("#mPrev").addEventListener("click",()=>{const F=day(addD(DAY,-1)).food||[];if(!F.length||!confirm(F.length+" Einträge vom Vortag übernehmen?"))return;
  const x=day(DAY),t=Date.now();x.food=(x.food||[]).concat(F.map((f,j)=>({...f,id:"f"+t+j})));DAYS[DAY]=x;saveDay(DAY)});

/* ---------- Lebensmittel ---------- */
const NK=["k","p","c","s","f","fi"],r1=v=>Math.round(v*10)/10;
const nv=v=>{v=parseFloat(String(v??"").replace(",","."));return isFinite(v)?v:0};
const OFF="https://world.openfoodfacts.org",OFL="code,product_name,product_name_de,brands,nutriments,serving_quantity";
let fHit=[],fOff=null,fSel=null,fEdit=null,fRec=false;
// Werte je 100 g aus einem Tageseintrag zurückrechnen
function fromEntry(e){const g=+e.g||100,o={id:e.fid||"",n:e.t||"",b:(FOODS.find(f=>f.id===e.fid)||{}).b||"",g};NK.forEach(k=>o[k]=r1((+e[k]||0)*100/g));return o}
function recent(){const seen=new Set,L=[];for(const d of Object.keys(DAYS).sort().reverse()){for(const e of[...(DAYS[d].food||[])].reverse()){const k=e.fid||e.t;if(!k||seen.has(k))continue;seen.add(k);L.push(fromEntry(e));if(L.length>=8)return L}}return L}
function offMap(p){const m=p.nutriments||{},o={id:"o"+p.code,kind:"food",n:[p.product_name_de||p.product_name||"Produkt",(Array.isArray(p.brands)?p.brands.join(","):p.brands||"").split(",")[0].trim()].filter(Boolean).join(", "),b:String(p.code||""),g:nv(p.serving_quantity)||100};
  o.k=r1(nv(m["energy-kcal_100g"])||nv(m.energy_100g)/4.184);[["p","proteins"],["c","carbohydrates"],["s","sugars"],["f","fat"],["fi","fiber"]].forEach(([k,n])=>o[k]=r1(nv(m[n+"_100g"])));return o}
function fMsg(t){$("#fRes").innerHTML=`<p class="ago">${esc(t)}</p>`}
function renderFRes(){const q=$("#fQ").value.trim().toLowerCase();
  if(!q){fHit=fRec?recent():[];$("#fRes").innerHTML=fHit.length?'<p class="mnote">Zuletzt gegessen</p>'+fHit.map((f,i)=>`<button class="fi" data-fh="${i}"><b>${esc(f.n)}</b><span>${int(f.g)} g · ${int(f.k*f.g/100)} kcal</span></button>`).join(""):"";return}
  const own=FOODS.filter(f=>(f.n+" "+f.b).toLowerCase().includes(q)).slice(0,8),ob=new Set(own.map(f=>f.b).filter(Boolean));
  fHit=own.concat((fOff||[]).filter(f=>!ob.has(f.b)));
  $("#fRes").innerHTML=fHit.map((f,i)=>`<button class="fi" data-fh="${i}"><b>${esc(f.n)}</b><span>${int(f.k)} kcal${f.id[0]==="o"&&!FOODS.some(x=>x.id===f.id)?" · OFF":""}</span></button>`).join("")+(fOff?fOff.length?"":'<p class="ago">Nichts gefunden</p>':'<button class="lnk" id="fOffB">In Open Food Facts suchen</button>')}
async function offSearch(){const q=$("#fQ").value.trim();if(!q)return;fMsg("Suche…");
  const get=async u=>{const r=await fetch(u);if(!r.ok)throw 0;return r.json()};
  try{let L;try{L=(await get("https://search.openfoodfacts.org/search?page_size=15&langs=de&fields="+OFL+"&q="+encodeURIComponent(q))).hits}catch(e){L=(await get(OFF+"/cgi/search.pl?search_simple=1&action=process&json=1&page_size=15&lc=de&fields="+OFL+"&search_terms="+encodeURIComponent(q))).products}
    fOff=(L||[]).map(offMap).filter(f=>f.k>0);renderFRes()}catch(e){fMsg("Open Food Facts gerade nicht erreichbar, später nochmal probieren")}}
async function fByCode(code){const own=FOODS.find(f=>f.b===code);if(own)return fOpen(own);fMsg("Suche "+code+"…");
  try{const j=await(await fetch(OFF+"/api/v2/product/"+encodeURIComponent(code)+".json?fields="+OFL)).json();if(j.status===1&&j.product)return $("#fRes").innerHTML="",fOpen(offMap({...j.product,code}));fMsg("Barcode "+code+" nicht gefunden");fOpen({id:"",n:"",b:code,g:100})}catch(e){fMsg("Keine Verbindung zu Open Food Facts")}}
function fOpen(f,edit){fSel=f;fEdit=edit||null;fRec=false;$("#fpAdd").textContent=fEdit?"Speichern":"Hinzufügen";$("#fpN").value=f.n||"";$("#fpG").value=f.g||100;NK.forEach(k=>$("#fp"+k).value=f[k]??"");$("#fPan").hidden=false;fSum();(f.n?$("#fpG"):$("#fpN")).focus()}
function fClose(){$("#fPan").hidden=true;fSel=fEdit=null}
function fSum(){const g=nv($("#fpG").value),v=k=>nv($("#fp"+k).value)*g/100;$("#fpSum").textContent=int(v("k"))+" kcal · E "+fmt(r1(v("p")))+" · KH "+fmt(r1(v("c")))+" · F "+fmt(r1(v("f")))+" g"}
$("#fQ").addEventListener("input",()=>{fOff=null;fRec=true;fClose();renderFRes()});
$("#fQ").addEventListener("focus",()=>{fRec=true;fClose();renderFRes()});
$("#fQ").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();offSearch()}});
$("#fRes").addEventListener("click",e=>{if(e.target.id==="fOffB")return offSearch();const b=e.target.closest("[data-fh]");if(b){fOpen(fHit[+b.dataset.fh]);if(!$("#fQ").value.trim())$("#fRes").innerHTML=""}});
$("#fNew").addEventListener("click",()=>fOpen({id:"",n:$("#fQ").value.trim(),g:100}));
$("#fPan").addEventListener("input",fSum);
$("#fpX").addEventListener("click",fClose);
$("#fpAdd").addEventListener("click",()=>{const n=$("#fpN").value.trim();if(!n){$("#fpN").focus();return}
  const g=nv($("#fpG").value);if(!(g>0)){$("#fpG").focus();return}
  const f={kind:"food",n,b:fSel.b||"",g};NK.forEach(k=>f[k]=r1(nv($("#fp"+k).value)));
  const x=day(DAY),id=fSel.id||"l"+Date.now(),old=FOODS.find(x=>x.id===id);
  // Beim Ändern eines Eintrags bleibt das gespeicherte Lebensmittel unberührt
  if(!fEdit&&(!old||NK.concat("n","g").some(k=>old[k]!==f[k]))){FOODS=FOODS.filter(x=>x.id!==id).concat([{...f,id}]);put(id,f)}
  const e={id:fEdit||"f"+Date.now(),t:n,fid:id,g,at:Date.now()};NK.forEach(k=>e[k]=r1(f[k]*g/100));
  x.food=fEdit?(x.food||[]).map(o=>o.id===fEdit?e:o):(x.food||[]).concat([e]);DAYS[DAY]=x;fClose();$("#fQ").value="";fOff=null;renderFRes();saveDay(DAY)});
// Barcode aus Foto der iPhone-Kamera: BarcodeDetector, wo vorhanden, sonst ZXing (nur EAN/UPC)
const loadZx=()=>window.ZXingBrowser?Promise.resolve():new Promise((ok,no)=>{const t=document.createElement("script");t.src="zxing-browser.min.js";t.onload=ok;t.onerror=no;document.head.appendChild(t)});
async function scanImg(f){fClose();fMsg("Barcode wird gelesen…");
  try{const img=await createImageBitmap(f);
    if("BarcodeDetector"in window){try{const r=await new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e"]}).detect(img);if(r[0])return fByCode(r[0].rawValue)}catch(e){}}
    await loadZx();const Z=ZXingBrowser,B=Z.BarcodeFormat,rd=new Z.BrowserMultiFormatOneDReader(new Map([[2,[B.EAN_13,B.EAN_8,B.UPC_A,B.UPC_E]],[3,true]]));
    for(const m of[1600,1000,2400]){const k=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext("2d").drawImage(img,0,0,c.width,c.height);
      try{return fByCode(rd.decodeFromCanvas(c).getText())}catch(e){}}
    fMsg("Kein Barcode erkannt, näher und gerade fotografieren")}
  catch(e){fMsg("Foto konnte nicht gelesen werden")}}
let scStop=null,scRun=0;
function scClose(){scRun++;if(scStop)scStop();scStop=null;if($("#scD").open)$("#scD").close()}
async function scOpen(){fClose();const run=++scRun,v=$("#scV");$("#scM").textContent="Kamera startet…";$("#scD").showModal();
  try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment",width:{ideal:1280}}});
    const stop=()=>s.getTracks().forEach(t=>t.stop());if(run!==scRun)return stop();scStop=stop;v.srcObject=s;await v.play();$("#scM").textContent="Barcode in die Mitte halten";
    const hit=c=>{if(run!==scRun)return;scClose();fByCode(c)};
    let det=null;if("BarcodeDetector"in window)try{det=new BarcodeDetector({formats:["ean_13","ean_8","upc_a","upc_e"]})}catch(e){}
    let rd=null;if(!det){await loadZx();const Z=ZXingBrowser,B=Z.BarcodeFormat;rd=new Z.BrowserMultiFormatOneDReader(new Map([[2,[B.EAN_13,B.EAN_8,B.UPC_A,B.UPC_E]],[3,true]]))}
    const c=document.createElement("canvas");
    const tick=async()=>{if(run!==scRun)return;
      if(v.videoWidth){if(det){try{const r=await det.detect(v);if(r[0])return hit(r[0].rawValue)}catch(e){}}
        else{c.width=v.videoWidth;c.height=v.videoHeight;c.getContext("2d").drawImage(v,0,0);try{return hit(rd.decodeFromCanvas(c).getText())}catch(e){}}}
      setTimeout(tick,200)};tick()}
  catch(e){if(run===scRun)$("#scM").textContent="Live-Scan nicht möglich, bitte Foto verwenden"}}
$("#fScan").addEventListener("click",scOpen);
$("#scX").addEventListener("click",scClose);
$("#scD").addEventListener("close",()=>{if(scStop)scClose()});
$("#scF").addEventListener("click",()=>{scClose();$("#fCam").click()});
addEventListener("hashchange",scClose);document.addEventListener("visibilitychange",()=>{if(document.hidden)scClose()});
$("#fCam").addEventListener("change",e=>{const f=e.target.files[0];e.target.value="";if(f)scanImg(f)});
document.addEventListener("click",e=>{const b=e.target.closest("[data-ad]");if(!b)return;if(!b.classList.contains("warn")){b.classList.add("warn");b.textContent="Wirklich?";return}const d=b.dataset.dd,x=day(d);x.acts=(x.acts||[]).filter(a=>a.id!==b.dataset.ad);x.gone=(x.gone||[]).concat(b.dataset.ad);DAYS[d]=x;saveDay(d);$("#acD").close()});

/* ---------- Aktivitätskarten ---------- */
const SVG=p=>`<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const AIC={Lauf:["a-blue",'<circle cx="14.5" cy="4.5" r="2"/><path d="M5 12l3-4 5 1 3 4 3 1M13 9l-3 6 4 3v4M10 15l-2 4H4"/>'],
  Gehen:["a-green",'<circle cx="13" cy="4" r="2"/><path d="M8 12l2-4h3l2 4 3 2M13 9l-1 6 3 3 1 4M12 15l-3 7"/>'],
  Rad:["a-orange",'<circle cx="5.5" cy="17" r="3.5"/><circle cx="18.5" cy="17" r="3.5"/><path d="M5.5 17 10 9h6l2.5 8M10 9l3 8H5.5M9 6h3"/>'],
  Kraft:["a-red",'<path d="M6.5 6.5v11M3.5 9v6M17.5 6.5v11M20.5 9v6M6.5 12h11"/>'],
  x:["a-violet",'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>']};
const aIc=t=>{const[c,p]=AIC[t==="Wandern"?"Gehen":t==="Core"?"Kraft":t]||AIC.x;return`<span class="aic ${c}">${SVG(p)}</span>`};
const ANAME={Lauf:"Laufen",Kraft:"Krafttraining"};
const score=v=>`<span class="ar-ring ${v>=80?"r-hi":v>=60?"r-mid":"r-lo"}" style="--v:${v}"><i>${v}</i></span>`;
// Aktivitäten und App-Einheiten zusammen: eine Einheit am selben Tag gehört zur Aufzeichnung der Uhr
function entries(){
  const A=acts().map(a=>({a,s:null,date:a.date,type:a.type}));
  for(const s of all().slice().reverse()){const t=s.typ==="core"?"Core":"Kraft",m=A.find(e=>!e.s&&e.a&&e.date===s.date&&(e.type===t||t==="Core"&&e.type==="Kraft"));
    if(m)m.s=s;else A.push({a:null,s,date:s.date,type:t})}
  return A.sort((x,y)=>x.date<y.date?1:x.date>y.date?-1:0)}
// dieselbe Rechnung wie in calc(): mit Uhr über die Dauer, sonst Pauschale
function kcalTxt(a,core){const kg=+(kgNow()?.v||prof().kg)||62;return"ca. "+int(a&&a.min?actKcal(a,kg):core||a?.type==="Core"?1.8*kg*.5:2.5*kg*.75)}
function eVals(e){const{a,s}=e,hr=["Ø Puls",a&&a.hr?int(a.hr):"–"];
  if(s){const t=tonnage(s,+(kgNow()?.v||prof().kg)||62);return[["kcal",kcalTxt(a,s.typ==="core")],["Sätze",s.items.reduce((x,i)=>x+i.sets.length,0)],["Tonnage",t?(t>=1000?fmt(t/1000)+" t":int(t)+" kg"):"–"],hr]}
  const dauer=["Dauer",a.min?hms(+a.min):"–"];
  if(!+a.km)return[dauer,["kcal",/^(Kraft|Core)$/.test(a.type)?kcalTxt(a):a.kcal?int(a.kcal):"–"],hr];
  return[["km",fmt(a.km)],dauer,a.type==="Rad"?["km/h",a.min?d1(a.km/a.min*60):"–"]:["Pace",a.min?pace(a.min,a.km):"–"],hr]}
const vGrid=V=>`<div class="av">${V.map(([l,v])=>`<div><b>${esc(v)}</b><span>${l}</span></div>`).join("")}</div>`;
function eHead(e){const{a,s}=e,v=a&&ev(a),badge=[v?v.k:isZ2(a||{})?"Z2":"",a&&a.src==="hand"?"händisch":"",s&&s.imp?"Excel":"",s&&s.rpe?"RPE "+(+s.rpe):""].filter(Boolean);
  return`<div class="ah">${aIc(e.type)}<div class="at"><b>${esc(ANAME[e.type]||e.type)}</b>${badge.map(b=>`<em>${esc(b)}</em>`).join("")}<span>${esc(fdl(e.date))}</span></div>${v?score(v.s):""}</div>`}
const eCard=e=>`<button type="button" class="ac" data-ai="${esc(e.a?.id||"")}" data-se="${esc(e.s?.id||"")}">${eHead(e)}${vGrid(eVals(e))}</button>`;
// Liste mit Monatsüberschrift und km-Summe (über alle Einträge, nicht nur die gezeigten)
function eList(L,n){const km={};L.forEach(e=>{const k=e.date.slice(0,7);km[k]=(km[k]||0)+(+e.a?.km||0)});let mo="";
  return L.slice(0,n).map(e=>{const k=e.date.slice(0,7);const h=k!==mo?`<h4 class="amo"><span>${esc(pd(e.date).toLocaleDateString("de-AT",{month:"long",year:"numeric"}))}</span><span>${km[k]?fmt(km[k])+" km":""}</span></h4>`:"";mo=k;return h+eCard(e)}).join("")}
let allN=5;
$("#allMore").addEventListener("click",()=>{allN+=20;renderV()});

/* ---------- Ausdauer ---------- */
const ev=(a=>{const M=new Map;return a=>{if(!M.has(a))M.set(a,runEval(a));return M.get(a)}})();
function renderA(){
  const A=acts().filter(a=>CARDIO.test(a.type)),now=new Date(),runs=A.filter(a=>a.type==="Lauf");
  const mon0=new Date(now);mon0.setDate(mon0.getDate()-((mon0.getDay()+6)%7)-15*7);const W=[];
  for(let i=0;i<16;i++){const a=new Date(mon0);a.setDate(a.getDate()+i*7);const b=ds(new Date(a.getFullYear(),a.getMonth(),a.getDate()+7)),as=ds(a);const wa=A.filter(x=>x.date>=as&&x.date<b),sum=f=>wa.filter(f).reduce((s,x)=>s+(+x.km||0),0);W.push({l:a.getDate()+"."+(a.getMonth()+1)+".",run:sum(x=>x.type==="Lauf"),walk:sum(x=>x.type==="Gehen"),km:sum(x=>x.type==="Lauf"||x.type==="Gehen")})}
  const m0=Math.max(1,...W.map(w=>w.km)),stp=[5,10,20,25,50,100].find(v=>m0/v<=4)||200,mx=Math.ceil(m0/stp)*stp;
  $("#aWk").innerHTML=Array.from({length:mx/stp+1},(_,k)=>`<b style="bottom:${k*stp/mx*100}%"><em>${k*stp}</em></b>`).join("")+W.map(w=>`<div><span>${w.km?Math.round(w.km):""}</span><i class="wg" style="height:${w.walk/mx*100}%"></i><i style="height:${w.run/mx*100}%;border-radius:${w.walk?"0":"3px 3px 0 0"}"></i></div>`).join("");
  const mt=(v,l,d)=>`<div class="mt"><b>${esc(v)}</b><span>${esc(l)}${d?"<br>"+esc(fd(d)):""}</span></div>`,best=k=>{const r=runs.map(x=>({date:x.date,p:segPace(x,k)})).filter(x=>x.p).sort((a,b)=>a.p-b.p)[0];return r?mt(hms(r.p*k),k+" km",r.date):mt("–",k+" km")},lg=runs.filter(x=>+x.km).sort((a,b)=>b.km-a.km)[0];
  $("#aBest").innerHTML=best(1)+best(5)+best(10)+(lg?mt(fmt(lg.km)+" km","längster Lauf",lg.date):mt("–","längster Lauf"));
  $("#aWkl").innerHTML=W.map(w=>`<span>${esc(w.l)}</span>`).join("");
  const mehr=actN>5,L=mehr&&actF!=="Alle"?A.filter(a=>actF==="Andere"?!/^(Lauf|Gehen)$/.test(a.type):a.type===actF):A;
  $("#aF").hidden=!mehr;document.querySelectorAll("#aF button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.af===actF));
  $("#aMore").hidden=L.length<=actN;$("#aLess").hidden=!mehr;
  const E=new Map(entries().filter(e=>e.a).map(e=>[e.a.id,e]));
  $("#aTab").innerHTML=eList(L.map(a=>E.get(a.id)),actN)||'<p class="ago">Noch keine Aktivitäten.</p>';
}

let actN=5,actF="Alle";
$("#aMore").addEventListener("click",()=>{actN+=20;renderA()});
$("#aLess").addEventListener("click",()=>{actN=5;actF="Alle";renderA();$("#aTab").closest(".card").scrollIntoView({block:"start"})});
$("#aF").addEventListener("click",e=>{const b=e.target.closest("[data-af]");if(b){actF=b.dataset.af;actN=25;renderA()}});

/* ---------- Kraft ---------- */
let okUntil=0;
function newDraft(t){t=t||(draft&&draft.t)||"kraft";draft={id:null,t,date:today(),items:plan().filter(p=>grp(p)===t).map(p=>mk(p.n))};keep()}
function mk(ex){const l=lastOf(ex);return{ex,sets:l?l.sets.map(x=>({r:x.r,w:x.w,a:x.a,d:false})):[0,1,2].map(()=>({r:"",w:"",d:false}))}}
function keep(){ls.set("kt.draft",draft)}
const fresh=()=>{if(!draft.id&&draft.touched!==today()&&draft.items.every(i=>i.sets.every(s=>!s.d)))newDraft()};
const openX=new Set(); // erledigte Übungen, die wieder aufgeklappt wurden
function renderT(){
  $("#dt").value=draft.date;
  draft.t=draft.t||"kraft";document.body.dataset.kt=draft.t;document.querySelectorAll("#tSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.t===draft.t));
  const a=all().filter(s=>s.id!==draft.id&&s.date<draft.date&&s.typ===draft.t);const lp=a[a.length-1];
  $("#ago").textContent=lp?"Letzte "+(draft.t==="core"?"Core-Einheit":"Krafteinheit")+": "+fdl(lp.date)+" ("+Math.round((pd(draft.date)-pd(lp.date))/864e5)+(Math.round((pd(draft.date)-pd(lp.date))/864e5)===1?" Tag davor)":" Tage davor)"):"";
  $("#exs").innerHTML=draft.items.map((it,i)=>{const l=lastOf(it.ex,draft.id),b=best(it.ex),u=unit(it.ex);
    if(!draft.id&&!openX.has(it.ex)&&it.sets.length&&it.sets.every(x=>x.d))return`<div class="ex mini" data-i="${i}"><button type="button" data-open aria-expanded="false"><i>${IC.ck}</i><b>${esc(it.ex)}</b><span>${esc(setTxt(it.sets))}</span></button></div>`;
    return `<div class="ex" data-i="${i}"><div class="exm"><div class="exi"><div class="exh"><h2><button class="exn" data-exn>${esc(it.ex)}</button></h2>${b.w?`<span class="pr">Best ${fmt(b.w)} kg</span>`:b.r?`<span class="pr">Best ${b.r} ${u}</span>`:""}</div>
    <div class="last">${l?"Zuletzt "+esc(fd(l.date))+": "+esc(setTxt(l.sets)):"Noch kein Eintrag"}</div></div>${Object.keys(exMus(it.ex)).length?`<button type="button" class="exf" data-exf aria-label="${esc(it.ex)}: trainierte Muskeln">${musFig([it.ex])}</button>`:""}</div>
    <input type="text" class="note" data-note${NOTES[it.ex]?"":" hidden"} value="${esc(NOTES[it.ex]||"")}" placeholder="Notiz" maxlength="80" aria-label="Notiz zu ${esc(it.ex)}" autocomplete="off">
    ${it.sets.map((x,j)=>`<div class="set${x.d?" d":""}" data-j="${j}"><button class="i${x.a?" warm":""}" aria-pressed="${!!x.a}" aria-label="Satz ${j+1} als Aufwärmsatz">${x.a?"A":j+1}</button><input inputmode="decimal" aria-label="${esc(u)} Satz ${j+1}" data-k="r" value="${esc(x.r)}" placeholder="${esc(u)}"><small>×</small><input inputmode="decimal" aria-label="kg Satz ${j+1}" data-k="w" value="${esc(x.w??"")}" placeholder="kg"><button class="done" aria-label="Satz ${j+1} erledigt" aria-pressed="${x.d}">${IC.ck}</button></div>`).join("")}
    <div class="ft"><button class="lnk" data-a="add">+ Satz</button>${it.sets.length>1?'<button class="lnk" data-a="del">− Satz</button>':""}${NOTES[it.ex]?"":'<button class="lnk" data-a="note">+ Notiz</button>'}<button class="lnk" data-a="rm" aria-label="Übung heute weglassen">Weglassen</button></div></div>`}).join("");
  const used=new Set(draft.items.map(i=>i.ex));
  $("#addSel").innerHTML=exNames().filter(n=>!used.has(n)).map(n=>`<option>${esc(n)}</option>`).join("");
  if(Date.now()>okUntil)$("#save").textContent=draft.id?"Änderung speichern":"Speichern";
  $("#rpe").innerHTML=Array.from({length:10},(_,i)=>`<button data-r="${i+1}" aria-pressed="${draft.rpe===i+1}">${i+1}</button>`).join("");
  renderSug();renderKS();
}
$("#exs").addEventListener("input",e=>{const t=e.target;if(!t.dataset.k)return;const i=+t.closest(".ex").dataset.i,j=+t.closest(".set").dataset.j;const v=t.value.replace(",",".");draft.items[i].sets[j][t.dataset.k]=v===""?"":+v;draft.touched=today();keep()});
$("#exs").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-exn"))return exShow(b.textContent);if(b.hasAttribute("data-exf"))return exShow(draft.items[+b.closest(".ex").dataset.i].ex);const ex=b.closest(".ex"),i=+ex.dataset.i,it=draft.items[i];draft.touched=today();
  if(b.hasAttribute("data-open")){openX.add(it.ex);renderT();return}
  if(b.dataset.a==="note"){const n=ex.querySelector(".note");n.hidden=false;n.focus();b.remove();return}
  if(b.classList.contains("i")){const s=it.sets[+b.closest(".set").dataset.j];s.a=!s.a;draft.touched=today();keep();renderT();return}
  if(b.classList.contains("done")){const j=+b.closest(".set").dataset.j,s=it.sets[j];s.d=!s.d;openX.delete(it.ex);keep();renderT();return}
  if(b.dataset.a==="add"){const p=it.sets[it.sets.length-1]||{r:"",w:""};it.sets.push({r:p.r,w:p.w,d:false})}
  if(b.dataset.a==="del")it.sets.pop();
  if(b.dataset.a==="rm")draft.items.splice(i,1);
  keep();renderT()});
// Antippen markiert den Wert, Tippen überschreibt ihn
let wAlt="";
document.addEventListener("focusin",e=>{const t=e.target;if(!t.matches(".set input,#fpG"))return;if(t.dataset.k==="w")wAlt=t.value;setTimeout(()=>{if(document.activeElement===t)t.select()},0)});
// Gewicht aus Satz 1 in offene Sätze übernehmen, die denselben oder keinen Wert hatten
$("#exs").addEventListener("change",e=>{const t=e.target;if("note"in t.dataset){const n=draft.items[+t.closest(".ex").dataset.i].ex,v=t.value.trim();if(v)NOTES[n]=v;else delete NOTES[n];savePlan(true);return}
  if(t.dataset.k!=="w")return;const el=t.closest(".set"),j=+el.dataset.j,S=draft.items[+t.closest(".ex").dataset.i].sets;if(j||S[0].a)return;
  const num=v=>v===""||v==null?"":+String(v).replace(",",".");
  t.closest(".ex").querySelectorAll('input[data-k="w"]').forEach((inp,i)=>{const s=S[i];if(!i||s.d||s.a||!(num(s.w)===""||num(s.w)===num(wAlt)))return;s.w=S[0].w;inp.value=t.value});wAlt=t.value;keep()});
$("#rpe").addEventListener("click",e=>{const b=e.target.closest("[data-r]");if(!b)return;draft.rpe=draft.rpe===+b.dataset.r?null:+b.dataset.r;keep();renderT()});
$("#tSeg").addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b||b.dataset.t===draft.t)return;if(draft.items.some(i=>i.sets.some(x=>x.d))&&!draft.id){draft.t=b.dataset.t;keep();renderT();return}const id=draft.id,dt=draft.date;newDraft(b.dataset.t);if(id){draft.id=id;draft.date=dt}keep();renderT()});
$("#dt").addEventListener("change",e=>{draft.date=e.target.value||today();draft.touched=today();keep();renderT()});
$("#addBtn").addEventListener("click",()=>{const n=$("#addSel").value;if(!n)return;draft.items.push(mk(n));draft.touched=today();keep();renderT()});
let rs=0;$("#reset").addEventListener("click",e=>{if(!rs){rs=1;e.target.textContent="Sicher? Nochmal tippen zum Verwerfen";setTimeout(()=>{rs=0;e.target.textContent="Einheit verwerfen und neu aus Plan laden"},4000);return}rs=0;e.target.textContent="Einheit verwerfen und neu aus Plan laden";newDraft();renderT();say("")});
function say(t){$("#msg").textContent=t}
$("#save").addEventListener("click",async()=>{
  const items=draft.items.map(it=>({ex:it.ex,sets:it.sets.filter(s=>s.d&&s.r!=="").map(s=>({r:+s.r,w:s.w===""||!s.w?null:+s.w,...(s.a?{a:1}:{})}))})).filter(it=>it.sets.length);
  if(!items.length){say("Noch kein Satz abgehakt");$("#msg").scrollIntoView({block:"center"});return}
  const id=draft.id||"s"+Date.now(),doc={kind:"session",typ:draft.t||"kraft",date:draft.date,items,rpe:draft.rpe||null,saved:Date.now()};
  OWN=OWN.filter(s=>s.id!==id).concat([{...doc,id}]);
  try{await put(id,doc);newDraft();say("Gespeichert: "+items.length+" Übungen, "+items.reduce((a,i)=>a+i.sets.length,0)+" Sätze.");okUntil=Date.now()+2500;$("#save").textContent="Gespeichert ✓";setTimeout(()=>{okUntil=0;renderT()},2600);window.scrollTo(0,0)}catch(e){say("Speichern fehlgeschlagen. Die Einheit bleibt hier, versuch es gleich nochmal.")}
  renderAll()});


/* ---------- Übungsfenster ---------- */
const EXI=[[/copenhagen/i,"svg:cop"],[/bird ?dog/i,"rdb:bird-dog"],[/tibialis/i,"svg:tib"],[/wall ?sit/i,"rdb:wall-sit:main"],[/cossack/i,"rdb:cossack-squat"],[/(seitstütz|side plank).*(bein|leg)/i,"rdb:side-plank-leg-lift"],[/seitstütz|side plank|side bridge/i,"Side_Bridge"],[/unterarmstütz|^plank/i,"rdb:plank:main"],[/dead ?bug/i,"Dead_Bug"],[/superman/i,"Superman"],[/hip thrust/i,"Barbell_Hip_Thrust"],[/glute|bridge/i,"Single_Leg_Glute_Bridge"],[/bulgarian|split squat/i,"Split_Squat_with_Dumbbells"],[/single leg deadlift|einbeinig.*kreuz/i,"Kettlebell_One-Legged_Deadlift"],[/deadlift|kreuzheben|rdl/i,"Stiff-Legged_Dumbbell_Deadlift"],[/squat|kniebeuge/i,"Dumbbell_Squat"],[/pull ?up|klimm/i,"Pullups"],[/chin/i,"Chin-Up"],[/rudern|row/i,"Bent_Over_Two-Dumbbell_Row"],[/bench|bankdr/i,"Dumbbell_Bench_Press"],[/schulterdr|shoulder press/i,"Dumbbell_Shoulder_Press"],[/farmer|carry/i,"Farmers_Walk:1"],[/step.?up/i,"Dumbbell_Step_Ups"],[/lunge|ausfallschritt/i,"Dumbbell_Rear_Lunge"],[/handtuch|beinbeuger/i,"Ball_Leg_Curl"],[/(wade|calf).*(einbein|single)|(einbein|single).*(wade|calf)/i,"rdb:single-leg-calf-raise"],[/wade|calf/i,"Calf_Raise_On_A_Dumbbell"],[/russian|twist/i,"Russian_Twist"],[/liegest|push ?up/i,"Pushups"],[/seitheb|lateral raise/i,"Side_Lateral_Raise"],[/face ?pull|reverse fly/i,"Reverse_Flyes"],[/curl/i,"Dumbbell_Bicep_Curl"]];
const exImg=n=>(EXI.find(([r])=>r.test(n))||[])[1];
// Strichfiguren: f = hintere Seite (hell), n = vordere Seite (dunkel), Hände als Punkte, Füße mit Ferse und Spitze
const FC={f:"#b4b2ac",n:"#37352f"},WALL='<rect x="40" y="8" width="18" height="142" fill="#e9e9e7"/>';
const ARW=(d,h)=>`<path d="${d}" fill="none" stroke="#e03e3e" stroke-width="3" stroke-linecap="round"/><path d="${h}" fill="#e03e3e"/>`;
const FG=o=>(o.x||"")+'<g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round">'+o.l.map(([c,pt])=>`<polyline points="${pt}" stroke="${FC[c]}"/>`).join("")+`<circle cx="${o.k[0]}" cy="${o.k[1]}" r="13" stroke="${FC.n}"/></g>`+o.h.map(([x,y,c])=>`<circle cx="${x}" cy="${y}" r="6" fill="${FC[c]}"/>`).join("")+(o.a||"");
// eigene Strichfiguren: zwei Posen, Boden y=150
const SVGX={};
SVGX.tib=[FG({x:WALL,k:[72,22],l:[["f","96,90 122,118 146,146 140,150 182,150"],["f","76,40 98,62 114,94"],["n","92,92 72,40 72,35"],["n","90,92 116,118 140,146 134,150 176,150"],["n","72,42 92,64 106,98"]],h:[[115,98,"f"],[107,102,"n"]]}),
  FG({x:WALL,k:[72,22],l:[["f","96,90 122,118 146,146 140,150 176,122"],["f","76,40 98,62 114,94"],["n","92,92 72,40 72,35"],["n","90,92 116,118 140,146 134,150 170,122"],["n","72,42 92,64 106,98"]],h:[[115,98,"f"],[107,102,"n"]],a:ARW("M196 146 Q206 128 192 112","M188 107 l-1 12 10-6z")})];
// Copenhagen: Unterarmstütz seitlich, oberes Bein am Sofa, Hüfte unten / oben
const SOFA='<path d="M262 150V92a8 8 0 0 1 8-8h62a8 8 0 0 1 8 8v58z" fill="#e9e9e7"/>';
const cop=(hip,top,low,a)=>FG({x:SOFA,k:[72,97],l:[["f",low],["n",top],["n",`100,106 ${hip}`],["n","136,147 100,146 100,106"],["n",`100,106 134,90 ${hip}`]],h:[[136,147,"n"]],a});
SVGX.cop=[cop("176,134","176,134 228,108 282,80","176,134 224,146 270,144"),
  cop("178,98","178,98 230,89 282,80","178,98 226,118 272,124",ARW("M206 142V118","M206 110l-7 11h14z"))];
function exShow(n){const id=exImg(n)||"";$("#exD").classList.remove("big");$("#exDT").textContent=n;
  const B="https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/",RDB="https://raw.githubusercontent.com/sergei-argutin/exercise-dataset/main/images/flat/";
  const img=(u,i)=>`<img class="${i?"f2":""}" src="${u}" alt="" loading="lazy">`,[p,q,one]=id.split(":");
  $("#exDA").innerHTML=p==="svg"?SVGX[q].map((g,i)=>`<svg class="${i?"f2":""}" viewBox="0 0 360 200" aria-hidden="true" style="background:#fff"><path d="M20 150H340" stroke="#e9e9e7" stroke-width="3"/>${g}</svg>`).join("")
    :p==="rdb"?(one?img(RDB+q+"-main.webp",0):["start","peak"].map((x,i)=>img(RDB+q+"-"+x+".webp",i)).join(""))
    :q?img(B+p+"/"+q+".jpg",0):p?[0,1].map(i=>img(B+p+"/"+i+".jpg",i)).join(""):"";
  $("#exDH").textContent=p==="svg"?{tib:"Rücken an die Wand, Fersen am Boden, Zehen hochziehen",cop:"Hüfte kontrolliert senken und heben"}[q]:"";
  $("#exDM").innerHTML=Object.keys(exMus(n)).length?musFig([n])+M_LEG+musTxt(n):"";
  $("#exD").showModal()}
$("#exDX").addEventListener("click",()=>$("#exD").close());
$("#exDA").addEventListener("click",()=>$("#exD").classList.toggle("big"));
$("#exD").addEventListener("click",e=>{if(e.target.id==="exD")$("#exD").close()});

/* ---------- Aktivität im Detail ---------- */
const ZF=["#a9adb3","#2bbbe6","#9ad63a","#f7d000","#f07c1d"];
// pts: [Minute, Wert, Min, Max] (Min/Max optional, ergibt das Band); flip: kleiner Wert oben (Pace)
function miniLine(pts,col,fmtV,xm,steps,flip){
  if(pts.length<3)return"";const W=480,H=160,R=W-52,lo=pts.map(p=>p[2]||p[1]),hi=pts.map(p=>p[3]||p[1]),mn=Math.min(...lo),mx=Math.max(...hi),d=mx-mn||1;
  const X=m=>4+m/(xm||1)*(R-4),Y=y=>10+(flip?y-mn:mx-y)/d*(H-36),line=a=>a.map(([m,y])=>X(m).toFixed(1)+","+Y(y).toFixed(1)).join("L");
  const st=steps.find(s=>d/s<=6)||steps[steps.length-1],g=[];for(let y=Math.ceil(mn/st)*st;y<=mx;y+=st)g.push(y);
  const hl=(y,t)=>`<path d="M4,${Y(y).toFixed(1)}H${R}" style="stroke:var(--mut);opacity:.2"/>`+(t?`<text x="${W}" y="${(Y(y)+4).toFixed(1)}" text-anchor="end">${fmtV(y)}</text>`:"");
  const xs=xm>90?20:10,xt=[0];for(let m=xs;m<xm-xs*.6;m+=xs)xt.push(m);
  const band=pts.some(p=>p[3]>p[2])?`<path d="M${line(pts.map((p,i)=>[p[0],hi[i]]))}L${line(pts.map((p,i)=>[p[0],lo[i]]).reverse())}Z" fill="${col}" opacity=".18"/>`:"";
  return`<svg class="ml" data-p="${esc(JSON.stringify(pts.map(p=>[+X(p[0]).toFixed(1),+Y(p[1]).toFixed(1),"Min "+Math.round(p[0])+": "+fmtV(p[1])])))}" viewBox="0 0 ${W} ${H}">${g.map(y=>hl(y,Math.abs(Y(y)-Y(mn))>13&&Math.abs(Y(y)-Y(mx))>13)).join("")}${hl(mn,1)}${hl(mx,1)}${band}<path d="M${line(pts)}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linejoin="round"/>
${xt.map(m=>`<text x="${X(m)}" y="${H-4}" text-anchor="${m?"middle":"start"}">${m}</text>`).join("")}<text x="${R}" y="${H-4}" text-anchor="end">${int(xm)} min</text></svg>`}
// angebrochene oder ausgelaufene Schlussminuten: deutlich langsamer als der Rest
function ohneAuslauf(p){const v=p.map(x=>x[1]).sort((a,b)=>a-b),grenze=v[v.length>>1]*1.3;let n=p.length;while(n&&p[n-1][1]>grenze)n--;return p.slice(0,n)}
// Aerobe Entkopplung in %: Meter je Herzschlag, 1. gegen 2. Hälfte; ohne 10 min Einlaufen und Auslauf, nur gleichmäßige Läufe
function entkopplung(m){
  let p=m.filter(x=>x[0]>=10&&x[1]&&x[2]>40);
  const mw=a=>a.reduce((s,v)=>s+v,0)/a.length,med=p.map(x=>x[2]).sort((a,b)=>a-b)[p.length>>1];
  while(p.length&&p[p.length-1][2]<med/1.3)p.pop();
  if(p.length<35)return null;
  const v=p.map(x=>x[2]),av=mw(v);if(Math.sqrt(mw(v.map(x=>(x-av)**2)))/av>.1)return null;
  const ef=a=>mw(a.map(x=>x[2]))/mw(a.map(x=>x[1])),h=p.length>>1,a=ef(p.slice(0,h));
  return(a-ef(p.slice(-h)))/a*100}
let shown=null;
function actShow(id,sid){
  const a=acts().find(x=>x.id===id),ses=all().find(x=>x.id===sid);
  if(!a&&!ses){$("#acD").close();return}
  shown=[id,sid];
  const e0={a,s:ses,date:(a||ses).date,type:a?a.type:ses.typ==="core"?"Core":"Kraft"};
  let h="";
  if(ses){const it=ses.items,kg=+(kgNow()?.v||prof().kg)||62,L=all(),vor=L.slice(0,L.findIndex(x=>x.id===ses.id)).reverse(),t=tonnage(ses,kg);
    const row=i=>{const bw=/pull ?up|klimm|chin/i.test(i.ex),old=vor.map(s=>s.items.find(x=>x.ex===i.ex)).find(x=>x&&work(x.sets).length),wt=bw||[...i.sets,...(old?.sets||[])].some(x=>x.w),
        top=S=>Math.max(0,...work(S).map(x=>wt?((x.w||0)+(bw?kg:0))*(1+x.r/30):x.r)),q=old&&top(old.sets)&&top(i.sets)?top(i.sets)/top(old.sets):null,z=q==null?"":q>1.01?'<b class="up">↑</b>':q<.99?'<b class="dn">↓</b>':'<b>=</b>';
      return`<div class="xr"><div class="xh"><strong>${esc(i.ex)}</strong>${z}</div>${musTxt(i.ex)}<div class="xs">${i.sets.map(x=>`<span${x.a?' class="a"':""}>${x.a?"A ":""}${x.w?fmt(x.w)+" kg × "+x.r:x.r+(unit(i.ex)==="Sek"?" s":" Wdh")}</span>`).join("")}</div></div>`};
    h+=`<div class="dc">${musFig(it.map(i=>i.ex))}${M_LEG}${vGrid([["Übungen",it.length],["Tonnage",t?(t>=1000?fmt(t/1000)+" t":int(t)+" kg"):"–"],["kcal",kcalTxt(a,ses.typ==="core")],["Ø Puls",a&&a.hr?int(a.hr):"–"]])}</div><div class="dc">${it.map(row).join("")}<p class="mnote">↑ = ↓ gegenüber dem letzten Mal</p>${ses.imp?"":`<div class="acts"><button class="btn ghost" data-ed="${esc(ses.id)}">Bearbeiten</button><button class="btn ghost" data-dl="${esc(ses.id)}">Löschen</button></div>`}</div>`}
  if(a)h+=actBody(a);
  const v=a&&ev(a),badge=[v?v.k:isZ2(a||{})?"Z2":"",a&&a.src==="hand"?"händisch":"",ses&&ses.imp?"Excel":"",ses&&ses.rpe?"RPE "+(+ses.rpe):""].filter(Boolean);
  const big=ses?[ses.items.reduce((x,i)=>x+i.sets.length,0),"Sätze"]:+a.km?[fmt(a.km),"km"]:[a.min?hms(+a.min):"–",""];
  $("#acD").style.setProperty("--c",{Kraft:"var(--red)",Core:"#c9740f",Lauf:"var(--blue)",Gehen:"#4a86c9",Wandern:"#4a86c9",Rad:"#0f7b6c"}[e0.type]||"#5f5f66");
  $("#acT").innerHTML=`${esc(ANAME[e0.type]||e0.type)}<small>${esc(fdl(e0.date))}${badge.map(b=>" · "+esc(b)).join("")}${v?" · "+v.s+" Punkte":""}</small><span>${big[0]}<em>${big[1]}</em></span>`;
  $("#acB").innerHTML=h;if(!$("#acD").open)$("#acD").showModal()}
// Minuten je vollem Kilometer aus den Minutenwerten (x[2] = Meter in der Minute), auf die Distanz skaliert
function kmSplits(m,km){const sum=m.reduce((s,x)=>s+(+x[2]||0),0);if(!km||sum<km*700)return[];const f=km*1000/sum,R=[];let d=0,t=0,last=0;
  for(const x of m){const v=(+x[2]||0)*f;let rest=1;while(v>0&&d+v*rest>=(R.length+1)*1000-.01){const part=((R.length+1)*1000-d)/v;t+=part;d+=v*part;rest-=part;R.push(t-last);last=t}d+=v*rest;t+=rest}
  return R}
function actBody(a){
  const m=mins(a),xm=m.length?m[m.length-1][0]:0,hr=m.filter(x=>x[1]).map(x=>[x[0],x[1],x[3],x[4]]),foot=/^(Lauf|Gehen|Wandern)$/.test(a.type),R=a.rec||[];
  const e=R.length&&R[0][0]<=15?R[0][1]:hr.length?hr[hr.length-1][1]:null,r1=R.filter(r=>r[0]>=45&&r[0]<=75).sort((p,q)=>Math.abs(p[0]-60)-Math.abs(q[0]-60))[0];
  const K=[["Dauer",a.min?hms(+a.min):"–"],["Distanz",a.km?fmt(a.km)+" km":"–"]];
  if(a.km&&a.min)K.push(foot?["Ø Pace",pace(a.min,a.km)+"/km"]:["Ø Tempo",d1(a.km/a.min*60)+" km/h"]);
  K.push(["Ø Puls",a.hr?int(a.hr):"–"],["Max. Puls",a.hx?int(a.hx):"–"],[/^(Kraft|Core)$/.test(a.type)?"kcal laut Uhr":"kcal",a.kcal?int(a.kcal):"–"],["Erholung 1 min",e&&r1&&e>r1[1]?"−"+int(e-r1[1]):"–"]);
  if(a.type==="Lauf"){const k=entkopplung(m);K.push(["Entkopplung",k==null?"–":d1(k)+" %"])}
  if(foot||a.type==="Rad"){const z=(v,e)=>v==null?"–":int(v)+e;
    if(foot)K.push(["Kadenz",z(a.cad,"/min")]);
    K.push(["Temperatur",z(a.temp," °C")],["Feuchte",z(a.rf," %")],["Höhenmeter",z(a.up," m")])}
  const v=ev(a);let h=`<div class="dc ak">${K.map(([l,v])=>`<div><span>${l}</span><b>${v}</b></div>`).join("")}</div>${v?`<p class="dc mnote">${esc(v.t)}</p>`:""}`;
  if(foot){const S=kmSplits(m,+a.km);if(S.length>1){const best=Math.min(...S);h+=`<div class="dc"><h4>Kilometer <small>ungefähr</small></h4>${S.map((p,i)=>`<div class="kmr"><span>${i+1}</span><i><u style="width:${best/p*100}%"></u></i><b>${pfmt(p)}</b></div>`).join("")}</div>`}}
  if(hr.length>2)h+=`<div class="dc"><h4>Puls</h4>${miniLine(hr,"#e5604d",int,xm,[5,10,15,20,30])}</div>`;
  if(foot){const P=ohneAuslauf(m.filter(x=>x[2]>40).map(x=>[x[0],1000/x[2]]));if(P.length>2)h+=`<div class="dc"><h4>Pace</h4>${miniLine(P,"#2383e2",v=>pace(v,1),xm,[1/12,1/6,.25,.5,1,2,5],true)}</div>`}
  if(hr.length){const mh=hfMax(),z=[0,0,0,0,0];hr.forEach(x=>z[Math.max(0,Math.min(4,Math.floor(x[1]/mh*10)-5))]++);
    h+=`<div class="dc"><h4>Pulszonen</h4>${z.map((n,i)=>`<div class="zr"><span>Z${i+1} ${i?"ab "+int(mh*(.5+i/10)):"unter "+int(mh*.6)}</span><i><u style="width:${n/hr.length*100}%;background:${ZF[i]}"></u></i><span class="n">${n} min</span></div>`).join("")}</div>`}
  const sel=[];
  if(kindOf(a))sel.push(`<label>Schuh<select data-ss="${esc(a.id)}"><option value="-">kein Schuh</option>${shoeList().map(x=>`<option value="${esc(x.id)}"${shoeFor(a)?.id===x.id?" selected":""}>${esc(x.n)}</option>`).join("")}</select></label>`);
  if(a.type==="Gehen")sel.push(`<div>Ort<button class="btn ghost" data-io="${esc(a.id)}">${ioOf(a)==="in"?"indoor":"outdoor"}</button></div>`);
  if(sel.length)h+=`<div class="dc dsel">${sel.join("")}</div>`;
  h+=a.src==="hand"?`<button class="lnk" data-ad="${esc(a.id)}" data-dd="${esc(a.date)}">Aktivität löschen</button>`:`<button class="lnk" data-ah="${esc(a.id)}">Aktivität löschen</button>`;
  return h}
for(const l of ["#aTab","#list"])$(l).addEventListener("click",e=>{const r=e.target.closest(".ac");if(r)actShow(r.dataset.ai,r.dataset.se)});
$("#acX").addEventListener("click",()=>$("#acD").close());
$("#acD").addEventListener("click",e=>{if(e.target.id==="acD")$("#acD").close()});

/* ---------- Verlauf ---------- */
function renderV(){
  const S=entries().filter(e=>e.s);
  $("#allMore").hidden=S.length<=allN;
  $("#list").innerHTML=eList(S,allN)||'<p class="ago">Noch keine Einheiten.</p>';
  renderM();renderG();renderWR();
}
$("#tg").addEventListener("change",e=>{TARGET=+e.target.value;savePlan()});
function runRate(from,to){const n=acts().filter(a=>a.type==="Lauf"&&a.date>from&&a.date<=to).length,w=Math.max(1,(pd(to)-pd(from))/864e5)/7;return n/w}
$("#acB").addEventListener("click",async e=>{const b=e.target.closest("[data-ed],[data-dl]");if(!b)return;
  if(b.dataset.ed){const s=OWN.find(x=>x.id===b.dataset.ed);if(!s)return;draft={id:s.id,t:s.typ||"kraft",date:s.date,rpe:s.rpe||null,items:s.items.map(i=>({ex:i.ex,sets:i.sets.map(x=>({r:x.r,w:x.w??"",a:x.a,d:true}))}))};keep();$("#acD").close();location.hash="training";renderT();return}
  if(b.dataset.dl){if(!b.classList.contains("warn")){b.classList.add("warn");b.textContent="Wirklich löschen?";return}
    const id=b.dataset.dl;OWN=OWN.filter(x=>x.id!==id);try{await del(id)}catch(err){}$("#acD").close();renderAll()}});


/* ---------- Muskelgruppen ---------- */
const MUS={brust:"Brust",vschulter:"Vordere Schulter",sschulter:"Seitliche Schulter",hschulter:"Hintere Schulter",bizeps:"Bizeps",trizeps:"Trizeps",unterarm:"Unterarme, Griff",bauch:"Gerader Bauch",schraeg:"Seitlicher Bauch",lat:"Latissimus",oruecken:"Oberer Rücken, Trapez",uruecken:"Unterer Rücken",gesaess:"Gesäß",quad:"Quadrizeps",beinb:"Beinbeuger",adduk:"Adduktoren",waden:"Waden"};
const EXM=[[/cossack/i,{adduk:1,quad:.5,gesaess:.5}],[/bulgarian|split/i,{quad:1,gesaess:1,adduk:.5,beinb:.25,unterarm:.25}],[/squat|kniebeuge/i,{quad:1,gesaess:1,adduk:.5,uruecken:.25}],[/deadlift|kreuzheben|rdl/i,{beinb:1,gesaess:1,uruecken:.5,adduk:.25,unterarm:.25}],[/glute|bridge|hip thrust/i,{gesaess:1,beinb:.5}],[/pull ?up|klimm|chin/i,{lat:1,bizeps:.5,oruecken:.5,unterarm:.25}],[/rudern|row/i,{oruecken:1,hschulter:.75,lat:.5,bizeps:.5,unterarm:.25}],[/bench|bankdr|liegest|push ?up|dips/i,{brust:1,trizeps:.5,vschulter:.5}],[/schulterdr|shoulder press|military|arnold|overhead/i,{vschulter:1,sschulter:.5,trizeps:.5,oruecken:.25}],[/seitheb|lateral/i,{sschulter:1,oruecken:.25}],[/face ?pull|reverse fly|butterfly reverse/i,{hschulter:1,oruecken:.5}],[/handtuch|leg curl|beinbeuger/i,{beinb:1,gesaess:.5}],[/curl/i,{bizeps:1,unterarm:.5}],[/french|trizeps|kickback|close grip/i,{trizeps:1}],[/copenhagen/i,{adduk:1,schraeg:.5,bauch:.25}],[/side plank/i,{schraeg:1,gesaess:.5}],[/dead ?bug/i,{bauch:1,schraeg:.5}],[/unterarmstütz/i,{bauch:1,schraeg:.25}],[/crunch|plank|hollow/i,{bauch:1}],[/seitstütz/i,{schraeg:1,gesaess:.5}],[/russian|twist|pallof|side plank|seitst/i,{schraeg:1}],[/step.?up/i,{quad:1,gesaess:1}],[/lunge|ausfallschritt/i,{quad:1,gesaess:1,adduk:.5,beinb:.25}],[/hip thrust/i,{gesaess:1,beinb:.5}],[/wall sit/i,{quad:1}],[/tibialis/i,{}],[/suitcase/i,{unterarm:1,schraeg:1,oruecken:.5}],[/superman/i,{uruecken:1,oruecken:.5,gesaess:.5}],[/unterarmstütz/i,{bauch:1,schraeg:.25}],[/dead ?hang/i,{unterarm:1,lat:.25}],[/bird ?dog/i,{uruecken:1,bauch:.5,gesaess:.5}],[/y-t-w/i,{hschulter:1,oruecken:.5}],[/farmer|carry/i,{unterarm:1,oruecken:1,schraeg:.5}],[/wade|calf/i,{waden:1}]];
const exMus=n=>{for(const[re,m]of EXM)if(re.test(n))return m;return{}};
const NEED={oruecken:10,hschulter:8,uruecken:6,schraeg:8,bauch:8,gesaess:10,beinb:10,adduk:8,lat:10,unterarm:6,quad:10,brust:10,vschulter:8,waden:8,trizeps:8,bizeps:8,sschulter:8};
const EX={oruecken:"Rudern",hschulter:"Y-T-W-Heben",uruecken:"Single Leg Deadlift",schraeg:"Copenhagen Plank",bauch:"Dead Bug",gesaess:"Single Leg Glute Bridge",beinb:"Single Leg Deadlift",adduk:"Copenhagen Plank",lat:"Pullups",unterarm:"Dead Hang",quad:"Squat",brust:"Bench Press",vschulter:"Schulterdrücken",waden:"Wadenheben einbeinig",bizeps:"Bizeps Curls",trizeps:"French Press",sschulter:"Seitheben"};
const RUN=new Set(["waden"]);
let mSel=null;
function musData(){
  const per=$("#mPer").value,M={},src={};Object.keys(MUS).forEach(k=>{M[k]=0;src[k]={}});
  const add=(ex,n,w)=>{const m=exMus(ex);for(const[k,f]of Object.entries(m)){M[k]+=n*f/w;src[k][ex]=(src[k][ex]||0)+n*f/w}};
  let head="";
  if(per==="plan"){plan().forEach(p=>add(p.n,3*target(),1));head="So viel bringt dein Plan bei "+target()+" Krafteinheiten pro Woche mit je 3 Sätzen."}
  else{const days=+per,from=addD(today(),-days),S=all().filter(s=>s.date>from);
    S.forEach(s=>s.items.forEach(i=>add(i.ex,work(i.sets).length,days/7)));
    const K=S.filter(s=>s.typ!=="core").length;
    head=S.length?K+" Krafteinheiten seit "+fd(from)+", also "+fmt(K/(days/7))+" pro Woche.":"Keine Krafteinheiten in diesem Zeitraum."}
  return{M,src,head}
}
// Stufe nach Anteil am Satzziel: unter 25 / 50 / 75 / 100 / 125 / 150 %, darüber exzellent
const lvl=(v,k)=>[.25,.5,.75,1,1.25,1.5].filter(g=>v>=NEED[k]*g).length;
const STF=["minimal","schwach","ausbaufähig","solide","gut","sehr gut","exzellent"];
const lcol=["#a9adb3","#f07c1d","#f7d000","#9ad63a","#12763a","#2bbbe6","#2436b8"];
// Eigene Zeichnung, nur linke Körperhälfte; die rechte wird gespiegelt
const BODY={
 sil:'M100 55L91 55L90 68C83 75 72 75 63 79C51 82 44 93 44 108C44 122 42 134 39 148C35 160 33 176 31 192L28 214C23 222 22 233 26 238L32 240C37 235 38 226 38 218C44 201 50 184 52 168C57 153 60 138 62 123C65 132 68 140 70 150C73 164 74 178 74 192C70 204 66 218 66 232C64 264 68 294 74 316C76 326 74 332 74 340C70 358 72 376 78 397L80 416C78 423 70 427 70 432L90 434C93 428 92 420 90 414C92 394 97 370 95 348C95 338 92 332 93 322C96 296 99 266 100 240Z',
 front:{deko:"M91 67C86 72 78 76 71 78L90 79L96 70ZM82 340C85 360 86 386 84 410L80 410C82 388 81 362 80 342ZM72 196C78 200 86 214 98 226L84 221C78 214 73 206 72 196Z",
  sschulter:"M58 82C50 85 46 95 45 108C45 112 47 116 50 117C51 103 55 91 62 83Z",
  vschulter:"M64 82C69 79 75 80 78 83C69 90 63 101 59 114C56 117 53 119 51 117C52 101 56 87 64 82Z",
  brust:"M99 82C91 80 84 80 79 83C71 90 64 101 62 113C68 122 77 127 87 125C94 124 98 121 99 118Z",
  bizeps:"M52 120C56 114 61 116 61 123C60 136 56 149 49 155C45 156 43 150 44 143C45 133 48 126 52 120Z",
  unterarm:"M43 157C46 160 50 159 52 162C50 180 44 199 37 214L30 213C32 197 35 180 38 167C39 162 41 159 43 157Z",
  bauch:"M89 129Q94 126 99 128L99 143L88 144Q88 135 89 129ZM88 147L99 146L99 160L88 161ZM88 164L99 163L99 177L89 178ZM89 181L99 180L99 212Q92 205 89 181Z",
  schraeg:"M70 129C75 130 81 128 86 128C84 148 84 172 86 195C82 196 78 194 76 192C76 171 74 149 70 129Z",
  adduk:"M98 232C94 233 89 230 85 226C87 248 90 268 94 284C97 270 99 252 98 232Z",
  quad:"M72 219C66 237 67 272 74 309C77 313 80 311 80 305C76 275 74 247 78 222ZM80 224C78 250 79 282 83 307C86 309 88 305 89 299C90 271 88 244 82 224ZM91 279C88 292 85 304 86 315C90 321 94 315 94 305C95 293 94 285 91 279Z",
  waden:"M76 339C70 355 72 375 78 395C80 396 81 392 81 386C78 369 78 353 79 341ZM89 340C94 352 93 368 89 383C86 372 85 357 87 344Z"},
 back:{deko:"M75 90C68 96 62 103 60 112C68 117 78 116 87 110C85 101 81 94 75 90ZM80 390C83 398 86 398 89 390L87 412L82 412Z",
  oruecken:"M99 58L93 60C90 72 80 76 68 80C78 84 86 92 90 106C93 121 96 133 99 144Z",
  hschulter:"M65 82C55 82 46 92 45 108C49 112 53 112 56 110C61 100 69 92 77 87C73 83 69 82 65 82Z",
  trizeps:"M55 114C60 115 61 121 60 128C58 140 54 150 49 155C46 153 43 148 44 141C45 129 48 118 55 114Z",
  unterarm:"M43 157C46 160 50 159 52 162C50 180 44 199 37 214L30 213C32 197 35 180 38 167C39 162 41 159 43 157Z",
  lat:"M66 118C72 122 82 120 88 114C91 128 95 144 98 156C95 167 91 177 85 181C79 173 74 163 72 149C69 137 66 128 66 118Z",
  uruecken:"M99 152C96 167 91 180 87 187L88 204L99 209Z",
  schraeg:"M73 167C76 176 81 182 85 186L77 197C76 187 75 177 73 167Z",
  gesaess:"M98 213C90 204 77 204 71 215C66 228 67 244 74 251C84 256 95 251 98 242Z",
  beinb:"M69 258C68 278 72 300 78 320L82 317C80 297 80 277 80 258ZM83 258C84 278 84 298 87 322C92 320 94 306 95 294C96 278 96 266 95 256C91 258 87 259 83 258Z",
  adduk:"M97 250C94 254 92 262 93 272L95 290C97 278 99 262 97 250Z",
  waden:"M76 335C71 346 71 366 78 379C82 377 84 367 84 357C84 346 81 338 76 335ZM86 335C93 342 96 361 89 377C85 373 84 363 84 355C84 346 85 340 86 335Z"}
};
// Stufen: ab 0,75 stark, ab 0,5 mittel, darunter leicht
const mStf=f=>f>=.75?"mp":f>=.5?"mm":"ms";
const M_LEG='<p class="mnote mleg"><i class="mp"></i>stark<i class="mm"></i>mittel<i class="ms"></i>leicht</p>';
const musOf=names=>{const F={};names.forEach(n=>{for(const[k,f]of Object.entries(exMus(n)))F[k]=Math.max(F[k]||0,f)});return F};
const musTxt=n=>{const F=Object.entries(musOf([n])),t=L=>L.map(([k])=>MUS[k]).join(" · "),p=F.filter(x=>x[1]>=.75),s=F.filter(x=>x[1]<.75);
  return F.length?`<span class="mxt">${t(p)}${s.length?`<small>${t(s)}</small>`:""}</span>`:""};
function musFig(names){const F=musOf(names),two=x=>x+`<g transform="translate(200,0) scale(-1,1)">${x}</g>`;
  const fig=(S,dx)=>{const{deko,...G}=S;return`<g transform="translate(${dx},0)">${two(`<path class="sil" d="${BODY.sil}"/>`)}<circle class="sil" cx="100" cy="34" r="19"/>${two(`<path class="deko" d="${deko}"/>`)}${Object.entries(G).map(([k,d])=>two(`<path class="${F[k]?mStf(F[k]):"deko"}" d="${d}"><title>${MUS[k]}</title></path>`)).join("")}</g>`};
  return`<svg class="body mfig" viewBox="0 0 430 448" role="img" aria-label="Trainierte Muskeln">${fig(BODY.front,0)}${fig(BODY.back,230)}</svg>`}
function renderM(){
  document.querySelectorAll("#mSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p===$("#mPer").value));
  const{M,src,head}=musData();$("#mHead").textContent=head;$("#tgW").style.display=$("#mPer").value==="plan"?"flex":"none";$("#tg").value=String(target());
  // Laufen zählt für Waden: 2,5 km pro Woche = 1 Satz
  const per=$("#mPer").value,days=per==="plan"?28:+per,from=addD(today(),-days),rk=acts().filter(a=>a.type==="Lauf"&&a.date>from&&a.date<=today()).reduce((s,a)=>s+(+a.km||0),0)/(days/7);
  if(rk)RUN.forEach(k=>{M[k]+=rk/2.5;src[k]["Laufen"]=rk/2.5});
  $("#mRunTxt").textContent=rk?"Laufen: "+fmt(rk)+" km/Woche, zählt für Waden mit":"";
  $("#mLeg").innerHTML=STF.map((t,i)=>`<span><i style="background:${lcol[i]}"></i>${t}</span>`).join("");
  const two=h=>h+`<g transform="translate(200,0) scale(-1,1)">${h}</g>`;
  const fig=(S,dx)=>{const{deko,...G}=S;return`<g transform="translate(${dx},0)">${two(`<path class="sil" d="${BODY.sil}"/>`)}<circle class="sil" cx="100" cy="34" r="19"/>${two(`<path class="deko" d="${deko}"/>`)}${Object.entries(G).map(([k,d])=>{const L=lvl(M[k],k);return two(`<path class="m${mSel===k?" sel":""}" data-m="${k}" fill="${lcol[L]}" d="${d}"><title>${MUS[k]}: ${STF[L]}</title></path>`)}).join("")}</g>`};
  $("#bodySvg").innerHTML=fig(BODY.front,0)+fig(BODY.back,230)+'<text x="100" y="448">Vorne</text><text x="330" y="448">Hinten</text>';
  mInfo(mSel,M,src);
  const push=M.brust+M.vschulter,pull=M.lat+M.oruecken,q=M.quad,h=M.beinb,ratio='<div class="ratio">'+[[pull?fmt(push/pull)+" : 1":"–","Drücken zu Ziehen (Ziel etwa 1 : 1 oder weniger)"],[h?fmt(q/h)+" : 1":"–","Quadrizeps zu Beinbeuger (Ziel unter 1,5 : 1)"]].map(([v,l])=>`<div><b>${v}</b><span>${l}</span></div>`).join("")+"</div>";
  const q_=k=>NEED[k]?M[k]/NEED[k]:9,ord=Object.keys(MUS).sort((a,b)=>q_(a)-q_(b)),sug=ord.filter(k=>lvl(M[k],k)<4);
  const row=(k,tip)=>{const L=lvl(M[k],k);
    return`<div class="mrow${mSel===k?" sel":""}" data-m="${k}"><b>${MUS[k]}${tip&&EX[k]?`<small> · ${esc(EX[k])}</small>`:""}</b><span class="stf"><i style="background:${lcol[L]}"></i>${fmt(M[k])} / ${NEED[k]} · ${STF[L]}</span></div>`};
  $("#mList").innerHTML=`<h3 class="pgh" style="margin-top:0">Vorschläge</h3>`+(sug.length?sug.map(k=>row(k,1)).join(""):'<p class="ago">Alles mindestens gut.</p>')
   +`<details><summary class="lnk" style="display:inline">Alle Muskelgruppen anzeigen</summary>${ord.filter(k=>NEED[k]).map(k=>row(k,0)).join("")}${ratio}</details>`;
}
function mInfo(k,M,src){
  if(!k){$("#mInfo").innerHTML="";return}
  const names=[...new Set([...Object.keys(src[k]),...plan().map(p=>p.n),...LIB.map(x=>x.n)])].filter(n=>n!=="Laufen"&&exMus(n)[k]&&!/farmer|carry|suitcase/i.test(n));
  names.sort((a,b)=>(src[k][b]||0)-(src[k][a]||0)||exMus(b)[k]-exMus(a)[k]);
  const last=all().filter(s=>s.items.some(i=>(exMus(i.ex)[k]||0)>=.5)).map(s=>s.date).sort().pop(),ago=last?Math.round((pd(today())-pd(last))/864e5):null;
  $("#mInfo").innerHTML=`<h3 class="pgh">${MUS[k]} · ${fmt(M[k])}${NEED[k]?" / "+NEED[k]:""} Sätze</h3><p class="mnote">Zuletzt trainiert: ${ago==null?"–":ago===0?"heute":ago===1?"gestern":"vor "+ago+" Tagen"}</p>`+names.slice(0,8).map(n=>`<div class="mx"><div><b>${esc(n)}</b> <span>${src[k][n]?fmt(src[k][n])+" Sätze":exMus(n)[k]<1?"hilft mit":""}</span></div><button class="ib" data-mx="${esc(n)}" aria-label="${esc(n)} zur Einheit">+</button></div>`).join("");
}
function addEx(n){
  const x=LIB.find(y=>y.n===n),t=x?x.t:grp(plan().find(p=>p.n===n)||{n});
  if(draft.t!==t&&!draft.id&&draft.items.every(i=>i.sets.every(s=>!s.d)))newDraft(t);
  if(!draft.items.some(i=>i.ex===n)){const l=lastOf(n);draft.items.push({ex:n,sets:l?l.sets.map(s=>({r:s.r,w:s.w,a:s.a,d:false})):[0,1].map(()=>({r:x?x.r:"",w:"",d:false}))})}
  draft.touched=today();keep();renderT();say(n+" hinzugefügt");location.hash="training";
}
$("#mInfo").addEventListener("click",e=>{const b=e.target.closest("[data-mx]");if(b)addEx(b.dataset.mx)});
document.getElementById("mSeg").addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(!b)return;$("#mPer").value=b.dataset.p;renderM()});
document.addEventListener("click",e=>{const g=e.target.closest("[data-m]");if(!g)return;mSel=mSel===g.dataset.m?null:g.dataset.m;renderM()});

// Diagramm antippen: nächstgelegenen Wert zeigen, nochmal antippen blendet aus
document.addEventListener("click",e=>{const s=e.target.closest("svg");if(!s)return;const P=s._p||(s.dataset.p&&JSON.parse(s.dataset.p));if(!P||!P.length)return;
  const m=s.getScreenCTM();if(!m)return;const x=new DOMPoint(e.clientX,e.clientY).matrixTransform(m.inverse()).x;
  const p=P.reduce((a,b)=>Math.abs(b[0]-x)<Math.abs(a[0]-x)?b:a),old=s.querySelector(".tip"),same=old&&old.dataset.i===p[2];if(old)old.remove();if(same)return;
  const vb=s.viewBox.baseVal,W=vb&&vb.width?vb.width:s.clientWidth,ns="http://www.w3.org/2000/svg",g=document.createElementNS(ns,"g");g.setAttribute("class","tip");g.dataset.i=p[2];
  g.innerHTML=`<circle cx="${p[0]}" cy="${p[1]}" r="5" fill="var(--ink)" stroke="#fff" stroke-width="2"/><rect y="0" height="20" rx="6" fill="var(--ink)"/><text y="14" text-anchor="middle" style="fill:#fff;font-size:12px;font-weight:600">${esc(p[2])}</text>`;
  s.appendChild(g);const t=g.querySelector("text"),w=t.getComputedTextLength()+14,cx=Math.min(Math.max(p[0],w/2),W-w/2),r=g.querySelector("rect");t.setAttribute("x",cx);r.setAttribute("x",cx-w/2);r.setAttribute("width",w)});

/* ---------- Kalorien- & Schritte-Grafik ---------- */
let gMode=ls.get("kt.g","w");
function buckets(){
  const t=pd(today()),B=[];
  if(gMode==="d"){for(let i=13;i>=0;i--){const d=addD(today(),-i);B.push({l:pd(d).getDate()+"."+(pd(d).getMonth()+1)+".",days:[d]})}}
  else if(gMode==="w"){const m=new Date(t);m.setDate(m.getDate()-((m.getDay()+6)%7));for(let i=15;i>=0;i--){const a=new Date(m);a.setDate(a.getDate()-7*i);const days=[];for(let j=0;j<7;j++){const d=new Date(a);d.setDate(d.getDate()+j);if(d<=t)days.push(ds(d))}B.push({l:a.getDate()+"."+(a.getMonth()+1)+".",days})}}
  else{for(let i=11;i>=0;i--){const a=new Date(t.getFullYear(),t.getMonth()-i,1),dim=new Date(a.getFullYear(),a.getMonth()+1,0).getDate(),days=[];for(let j=1;j<=dim;j++){const d=new Date(a.getFullYear(),a.getMonth(),j);if(d<=t)days.push(ds(d))}B.push({l:a.toLocaleDateString("de-AT",{month:"short"}).replace(".",""),days})}}
  return B.map(b=>{let n=0,g=0,s=0,tr=0,es=0,df=0,en=0,ss=0,sn=0;for(const d of b.days){const c=calc(d);if(c.st!=null||c.eat||c.A.length||c.ses.length){n++;g+=c.bmr+c.tef;s+=c.stK;tr+=c.tr}if(c.eat){es+=c.eat;df+=c.eat-c.burn;en++}if(c.st!=null){ss+=c.st;sn++}}
    return{l:b.l,now:b.days.includes(today()),g:n?g/n:null,s:n?s/n:0,tr:n?tr/n:0,burn:n?(g+s+tr)/n:null,eat:en?es/en:null,df:en?df/en:null,steps:sn?ss/sn:null}})
}
const STEPZ=8000,GC=["color-mix(in srgb,var(--red) 40%,var(--pan))","var(--blue)","var(--orange)"];
function barSvg(svg,B,key,sel){
  const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  const kcal=key==="burn",vals=B.map(b=>b[key]).filter(v=>v!=null);
  if(!vals.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Noch keine Daten</text>`;return}
  const mx=Math.max(...vals,...(kcal?B.map(b=>b.eat||0):[STEPZ])),step=kcal?500:mx>20000?5000:2500,top=Math.ceil(mx/step)*step||1;
  const L=34,R=6,T=14,Bm=22,iw=W-L-R,ih=H-T-Bm,bw=iw/B.length,Y=v=>T+ih-v/top*ih,ev=Math.ceil(B.length/(W<520?5:8));
  let g="";for(let v=0;v<=top;v+=step)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(v)+4}" text-anchor="end">${v>=1000?fmt(v/1000)+"k":v}</text>`;
  B.forEach((b,i)=>{const x=L+i*bw,bx=x+bw*.14,wd=bw*.72;
    if(b[key]!=null){g+=`<g opacity="${i===sel?1:b.now?.45:.82}">`;
      if(kcal){let y=0;[b.g,b.s,b.tr].forEach((v,k)=>{if(v>0)g+=`<rect x="${bx}" y="${Y(y+v)}" width="${wd}" height="${Y(y)-Y(y+v)}" style="fill:${GC[k]}"/>`;y+=v})}
      else g+=`<rect x="${bx}" y="${Y(b.steps)}" width="${wd}" height="${T+ih-Y(b.steps)}" rx="2" style="fill:${b.steps>=STEPZ?"var(--blue)":"color-mix(in srgb,var(--blue) 45%,var(--pan))"}"/>`;
      g+="</g>"}
    if(kcal&&b.eat!=null)g+=`<rect x="${x+bw*.06}" y="${Y(b.eat)-1.5}" width="${bw*.88}" height="3" style="fill:var(--ink)"/>`;
    if(i===sel)g+=`<rect x="${x+bw*.14}" y="${H-Bm+2}" width="${wd}" height="3" rx="1.5" style="fill:var(--ink)"/>`;
    if((B.length-1-i)%ev===0)g+=`<text x="${x+bw/2}" y="${H-4}" text-anchor="middle">${esc(b.l)}</text>`});
  if(!kcal)g+=`<line x1="${L}" x2="${W-R}" y1="${Y(STEPZ)}" y2="${Y(STEPZ)}" style="stroke:var(--ink)" stroke-width="1.5" stroke-dasharray="5 4"/>`;
  svg.innerHTML=g;svg._x=[L,bw];
}
function renderG(){
  document.querySelectorAll("#gSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.g===gMode));
  G=buckets();gSel=G.length-1;$("#gKl").style.display=G.some(b=>b.burn!=null)?"":"none";drawG();
}
let G=[],gSel=0;
function drawG(){if(!G.length)return;const b=G[gSel];
  const wann=gMode==="d"?(b.now?"heute":b.l):(gMode==="w"?"Ø/Tag, Wo. ab "+b.l:"Ø/Tag, "+b.l);
  const big=(id,v,u,t)=>{const c=$("#"+id).closest(".card");let e=c.querySelector(".big");if(!e){c.querySelector(".fig2").insertAdjacentHTML("beforebegin",'<div class="big"></div>');e=c.querySelector(".big")}e.innerHTML=`<b>${v==null?"–":int(v)}<small>${u}</small></b><span>${esc(t)}</span>`};
  big("gKc",b.burn,"kcal",wann+(b.eat==null?" · gegessen –":" · gegessen "+int(b.eat)+" · "+(b.df>0?"+":"−")+int(Math.abs(b.df))));
  big("gSt",b.steps,"Schritte",wann);
  barSvg($("#gKc"),G,"burn",gSel);barSvg($("#gSt"),G,"steps",gSel)}
["gKc","gSt"].forEach(id=>$("#"+id).addEventListener("click",e=>{const s=e.currentTarget;if(!s._x)return;const i=Math.floor((e.clientX-s.getBoundingClientRect().left-s._x[0])/s._x[1]);if(i<0||i>=G.length)return;gSel=i;drawG()}));
const roG=new ResizeObserver(drawG);roG.observe($("#gKc"));roG.observe($("#gSt"));
document.querySelectorAll(".fig2").forEach(f=>f.closest(".card").insertAdjacentHTML("afterbegin",'<button type="button" class="zb" aria-label="Diagramm groß">⤢</button>'));
const zoomOff=()=>{const c=$(".card.zoom");if(c){c.classList.remove("zoom");c.querySelector(".zb").textContent="⤢"}document.body.classList.remove("zoomed")};
document.addEventListener("click",e=>{const b=e.target.closest(".zb");if(!b)return;const c=b.closest(".card"),on=!c.classList.contains("zoom");zoomOff();if(on){c.classList.add("zoom");b.textContent="×";document.body.classList.add("zoomed")}});
addEventListener("hashchange",zoomOff);document.addEventListener("keydown",e=>{if(e.key==="Escape")zoomOff()});
$("#gSeg").addEventListener("click",e=>{const b=e.target.closest("[data-g]");if(!b)return;gMode=b.dataset.g;ls.set("kt.g",gMode);renderG()});

/* ---------- Vorschläge Core & Ergänzung ---------- */
const LIB=[
 {t:"core",n:"Seitstütz mit Beinheben",u:"Wdh",r:12,s:"2 × 12 pro Seite, oberes Bein langsam heben",m:{schraeg:1,gesaess:.5},e:"Seitliche Hüfte hält das Becken beim Laufen stabil, weniger Knieprobleme"},
 {t:"core",n:"Copenhagen Plank",u:"Wdh",r:10,s:"2 × 8–12 pro Seite, oberes Bein auf Sofa oder Sessel",m:{adduk:1,schraeg:.5},e:"Adduktoren und Rumpf stabilisieren Becken und Leiste beim Laufen"},
 {t:"core",n:"Dead Bug",u:"Wdh",r:10,s:"3 × 10 pro Seite, langsam",m:{bauch:1,schraeg:.5},e:"Rumpf bleibt beim Laufen ruhig, auf dem Rad weniger Rückenschmerzen in der Sitzposition"},
 {t:"core",n:"Bird Dog",u:"Wdh",r:10,s:"2 × 10 pro Seite, 2 s halten",m:{uruecken:1,bauch:.5,gesaess:.5},e:"Überkreuz-Stabilität wie beim Laufschritt"},
 {t:"core",n:"Superman",u:"Wdh",r:12,s:"2 × 10–12, Arme und Beine heben, 2 s halten",m:{uruecken:1,oruecken:.5,gesaess:.5},e:"Rückenstrecker halten lange Radtouren in gebeugter Haltung aus"},
 {t:"core",n:"Seitstütz",u:"Sek",r:40,s:"2 × 30–45 s pro Seite",m:{schraeg:1,gesaess:.25},e:"Seitliche Rumpfstabilität für Laufen und Rad"},
 {t:"core",n:"Unterarmstütz",u:"Sek",r:45,s:"2–3 × 30–60 s",m:{bauch:1,schraeg:.25},e:"Rumpfspannung für eine stabile Haltung am Rad"},
 {t:"core",n:"Single Leg Glute Bridge",u:"Wdh",r:12,s:"2 × 12 pro Seite",m:{gesaess:1,beinb:.5},e:"Gesäß ist der Hauptmotor beim Laufen und im Pedaltritt"},
 {t:"core",n:"Tibialis Raises",u:"Wdh",r:20,s:"2 × 15–20, mit dem Rücken an der Wand, Zehenspitzen heben",m:{},e:"Schienbeinmuskel, beugt Schienbeinkantensyndrom vor",run:1},
 {t:"core",n:"Beinbeuger-Curl am Handtuch",u:"Wdh",r:10,s:"2 × 8–12, Fersen auf Handtuch, Hüfte oben",m:{beinb:1,gesaess:.5},e:"Starke Beinbeuger schützen bei schnellen Läufen und bergab",heavyLeg:1},
 {t:"kraft",n:"Wadenheben einbeinig mit KH",u:"Wdh",r:12,s:"3 × 10–15 auf einer Stufe, eine KH in der Hand, langsam runter",m:{waden:1},e:"Laufen trainiert die Waden auf Ausdauer, nicht auf Kraft. Stärkere Waden und Achillessehne bringen besseren Abdruck und weniger Verletzungen",heavyLeg:0},
 {t:"kraft",n:"Step-ups mit KH",u:"Wdh",r:10,s:"3 × 8–10 pro Bein auf einen stabilen Stuhl, 2 × 24 kg",m:{quad:1,gesaess:1},e:"Einbeinige Kraft wie beim Bergauflaufen und im Wiegetritt am Rad",heavyLeg:1},
 {t:"kraft",n:"Reverse Lunges mit KH",u:"Wdh",r:10,s:"3 × 8–10 pro Bein, Schritt nach hinten",m:{quad:1,gesaess:1,adduk:.5},e:"Hüftstreckung und Kniestabilität, schont das Knie mehr als Ausfallschritte nach vorn",heavyLeg:1},
 {t:"kraft",n:"Cossack Squat",u:"Wdh",r:8,s:"2 × 6–8 pro Seite, mit oder ohne KH vor der Brust",m:{adduk:1,quad:.5,gesaess:.5},e:"Seitliche Bewegung und Adduktoren, die beim Laufen und Radeln kaum vorkommen",heavyLeg:1},
 {t:"kraft",n:"Hip Thrust mit KH",u:"Wdh",r:12,s:"3 × 10–12, Rücken an Sofa, KH auf der Hüfte",m:{gesaess:1,beinb:.5},e:"Mehr Kraft im Gesäß gibt Vortrieb beim Laufen und im Pedaltritt"},
 {t:"kraft",n:"Wall Sit",u:"Sek",r:45,s:"2–3 × 45–60 s, Knie 90°",m:{quad:1},e:"Quadrizeps-Ausdauer für lange Anstiege am Rad",heavyLeg:1}
];
function musLast(days){const M={};Object.keys(NEED).forEach(k=>M[k]=0);const from=addD(today(),-days),wk=days/7;all().filter(s=>s.date>from).forEach(s=>s.items.forEach(i=>{for(const[k,f]of Object.entries(exMus(i.ex)))M[k]+=work(i.sets).length*f/wk}));return M}
function suggest(typ){
  const d=today(),M=musLast(28),runOn=runRate(addD(d,-28),d)>=1,used=new Set(draft.t===typ?draft.items.map(i=>i.ex):[]);
  used.forEach(n=>{for(const[k,f]of Object.entries(exMus(n)))M[k]+=work(draft.items.find(i=>i.ex===n).sets).length*f/4});
  const wi=(pd(d).getDay()+6)%7,tom=week()[(wi+1)%7],runSoon=["long","intervall"].includes(tom)||["long","intervall"].includes(week()[wi]);
  const R=LIB.filter(x=>x.t===typ&&!used.has(x.n)).map(x=>{let sc=.5,why=[x.e];
    for(const[k,f]of Object.entries(x.m)){const need=NEED[k]||0;if(!need)continue;const gap=Math.max(0,need-M[k])/need;if(gap>0){sc+=gap*f;why.push(MUS[k]+" "+fmt(M[k])+" / "+need)}}
    if(x.run&&runOn)sc+=.3;
    if(x.heavyLeg&&runSoon)sc-=2;
    return{...x,sc,why}}).filter(x=>x.sc>.2).sort((a,b)=>b.sc-a.sc).slice(0,3);
  return{R,ctx:runSoon?(["long","intervall"].includes(tom)?"Morgen "+WT[tom]+": Beine schonen":"Harter Lauftag: Beine schonen"):""};
}
function renderSug(){
  if(!draft)return;
  const d=today(),ty=week()[(pd(d).getDay()+6)%7],L=recLvl(recovery().v),did=dayDid(d),run=["intervall","z2","long","hiit"].includes(ty);
  $("#vorH").textContent=did?"Erledigt: "+did:L===2?"Pause oder Gehen":L===1?(["intervall","hiit","long"].includes(ty)?"Locker Zone 2 statt "+WT[ty]:ty==="kraft"?"Kraft, 2–3 Wdh. Reserve":ty==="z2"?"Zone 2, kürzer":WT[ty]):ty==="frei"?"Frei":WT[ty];
  const lim=runLimits();
  const typ=ty==="core"?"core":"kraft",show=L!==2&&!run&&ty!=="frei";
  const{R,ctx}=show?suggest(typ):{R:[],ctx:""};
  const PT=!did&&L!==2&&(ty==="intervall"||ty==="hiit")&&L!==1?paceTargets():null;
  const info=[PT&&PT.I?"schnell "+pfmt(PT.I)+"/km · "+trab():"",ctx,!did&&run&&L!==2&&lim.single?"Einzellauf max. "+fmt(lim.single)+" km":"",!did&&run&&L!==2?"Zone 2 bis "+int(+prof().z2||140)+" bpm":""].filter(Boolean).join(" · ");
  $("#sug").innerHTML=(info?`<p class="mnote" style="margin:0 0 6px">${esc(info)}</p>`:"")+R.map((x,i)=>`<div class="sgr"><div><b>${esc(x.n)}</b><span>${esc(x.s)}</span>${x.why[1]?`<span class="gap">${esc(x.why[1])}</span>`:""}</div><button class="btn ghost" data-sg="${i}" aria-label="${esc(x.n)} zur Einheit">+</button></div>`).join("");
  $("#sugC")._R=R;
}
function renderKS(){
  const typ=draft.t==="core"?"core":"kraft",{R,ctx}=suggest(typ);
  $("#kSugH").textContent=typ==="core"?"Vorschlag für heute":"Ergänzung für Laufen und Rad";
  $("#kSug").innerHTML=(ctx?`<p class="mnote" style="margin:0 0 6px">${esc(ctx)}</p>`:"")+(R.length?R.map((x,i)=>`<div class="sgr"><div><b>${esc(x.n)}</b><span>${esc(x.s)}</span>${x.why[1]?`<span class="gap">${esc(x.why[1])}</span>`:""}</div><button class="btn ghost" data-sg="${i}" aria-label="${esc(x.n)} zur Einheit">+</button></div>`).join(""):'<p class="ago">Heute braucht es nichts extra.</p>');
  $("#kS")._R=R}
$("#kSug").addEventListener("click",e=>{const b=e.target.closest("[data-sg]");if(b)addEx($("#kS")._R[+b.dataset.sg].n)});
$("#sug").addEventListener("click",e=>{const b=e.target.closest("[data-sg]");if(b)addEx($("#sugC")._R[+b.dataset.sg].n)});

/* ---------- Sportarten ---------- */
function renderCal(y,S,A){
  const D={},add=(d,c)=>(D[d]=D[d]||new Set).add(c),t=today();
  S.forEach(s=>add(s.date,"k"));
  A.forEach(a=>add(a.date,a.type==="Kraft"||a.type==="Core"?"k":a.type==="Lauf"?"l":a.type==="Gehen"||a.type==="Wandern"?"g":"o"));
  let h="";for(let m=0;m<12;m++){const f=new Date(+y,m,1),n=new Date(+y,m+1,0).getDate();let c="<i></i>".repeat((f.getDay()+6)%7);
    for(let d=1;d<=n;d++){const k=ds(new Date(+y,m,d)),z=D[k];c+=`<i class="${z?(z.size>1?"cm":"c"+[...z][0]):k>t?"cf":""}${k===t?" ct":""}"${z?` title="${esc(fd(k))}"`:""}></i>`}
    h+=`<div><b>${f.toLocaleDateString("de-AT",{month:"short"}).replace(".","")}</b><div class="cg7">${c}</div></div>`}
  $("#cal").innerHTML=h;$("#calT").textContent=new Set([...S.map(s=>s.date),...A.filter(a=>a.type!=="Gehen").map(a=>a.date)]).size+" Tage";
}
const SPI={kraft:'<path d="M6 9v6M18 9v6M3 10.5v3M21 10.5v3M6 12h12"/>',core:'<path d="M4 16h16M7 16l3-6h5l2 6"/><circle cx="8" cy="7" r="1.6"/>',lauf:'<circle cx="14" cy="4.5" r="1.6"/><path d="m9 21 2.5-5.5L15 17v4M7 11l3-3h4l2 4 3 1M11.5 15.5 13 9"/>',gehen:'<circle cx="12" cy="4.5" r="1.6"/><path d="m10 21 1.5-6 2.5 2.5V21M9 13l1.5-5h3l1.5 4M11.5 15l1-7"/>',rad:'<circle cx="6" cy="16" r="3.5"/><circle cx="18" cy="16" r="3.5"/><path d="M6 16l4-7h5l3 7M10 9l3 7h-7M14 6h2"/>',o:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'};
/* ---------- Jahr ---------- */
let yrOff=0;
function renderSp(){
  const t=today(),mon=monday(t),y=String(+t.slice(0,4)-yrOff),S=all().filter(s=>s.date.startsWith(y)),A=acts().filter(a=>a.date.startsWith(y)),ym=t.slice(0,7);
  const first=[...all(),...acts()].reduce((m,x)=>x.date<m?x.date:m,t);
  $("#yrT").textContent=y;$("#yrP").disabled=y<=first.slice(0,4);$("#yrN").disabled=!yrOff;
  const chart=(name,col,val,note)=>{const V=[...Array(12)].map((_,i)=>val(y+"-"+String(i+1).padStart(2,"0"))),sum=V.reduce((s,v)=>s+v,0),mx=Math.max(...V);
    return sum?`<div class="vy"><div class="vyh"><span><i style="background:${col}"></i>${name}${note?` <small>${note}</small>`:""}</span><b>${int(sum)}</b></div><div class="vym">${V.map((v,i)=>{const k=y+"-"+String(i+1).padStart(2,"0");return`<div${k===ym?' class="now"':""}><em>${v?Math.round(v):""}</em><s style="height:${v/mx*56}px;background:${col}"></s><span>${"JFMAMJJASOND"[i]}</span></div>`}).join("")}</div></div>`:""};
  const kraft=new Set([...S.filter(s=>s.typ!=="core").map(s=>s.date),...A.filter(a=>a.type==="Kraft").map(a=>a.date)]);
  const km=type=>m=>A.filter(a=>a.type===type&&a.date.startsWith(m)).reduce((s,a)=>s+(+a.km||0),0);
  const innen=Math.round(A.filter(a=>a.type==="Gehen"&&ioOf(a)==="in").reduce((s,a)=>s+(+a.km||0),0));
  const T={};A.filter(a=>!/^(Kraft|Lauf|Gehen)$/.test(a.type)).forEach(a=>(T[a.type]=T[a.type]||new Set).add(a.date));
  S.filter(s=>s.typ==="core").forEach(s=>(T.Core=T.Core||new Set).add(s.date));
  $("#sp").innerHTML=chart("Krafttage","var(--red)",m=>[...kraft].filter(d=>d.startsWith(m)).length)+chart("Lauf-km","var(--blue)",km("Lauf"))+chart("Geh-km","#8fbcef",km("Gehen"),innen?innen+" indoor":"")
    +(Object.keys(T).length?`<p class="mnote">${Object.entries(T).map(([k,v])=>esc(k)+" "+v.size+" ×").join(" · ")}</p>`:"")||'<p class="ago">–</p>';
  let streak=0,w=mon;const cur=weekStats(mon);if(cur.act<2)w=addD(mon,-7);
  for(let i=0;i<200;i++){if(weekStats(w).act>=2)streak++;else if(!away(w))break;w=addD(w,-7)}
  const hasAer=A.some(a=>a.type!=="Kraft"&&a.min);let wy=0,wh=0,ws=0;
  for(let m=monday(y+"-01-01");m<=mon&&m<=y+"-12-31";m=addD(m,7)){if(m===mon&&cur.act<2)break;const st=weekStats(m);if(away(m)&&!(hasAer?st.who:st.str>=target()))continue;wy++;if(st.who)wh++;if(st.str>=target())ws++}
  const q=hasAer?wh:ws;
  $("#mot").innerHTML=wy?`<div class="whob"><div class="whot"><b>${q}/${wy} Wochen</b><span>${hasAer?"Kraft + Ausdauer erfüllt":target()+" Krafttage erfüllt"}${yrOff?"":" · "+streak+" in Serie"}</span></div><div class="spio"><i style="width:${q/wy*100}%;background:var(--green)"></i></div></div>`:"";
  renderCal(y,S,A)
}
$("#yrP").addEventListener("click",()=>{yrOff++;renderSp()});$("#yrN").addEventListener("click",()=>{if(yrOff){yrOff--;renderSp()}});

/* ---------- Wochenrückblick ---------- */
let wrOff=0;
const clock=m=>Math.floor(Math.round(m)/60)+":"+String(Math.round(m)%60).padStart(2,"0")+" h";
function wrData(a,n){const D=[...Array(n)].map((_,i)=>addD(a,i)),end=D[n-1],V=HL.vit||{},A=acts().filter(x=>x.date>=a&&x.date<=end),S=all().filter(s=>s.date>=a&&s.date<=end);
  const av=L=>L.length?L.reduce((s,v)=>s+v,0)/L.length:null,C=D.map(calc),E=C.filter(c=>c.eat);
  const days=D.map((d,i)=>{const L=A.filter(x=>x.date===d),km=type=>{const M=L.filter(x=>x.type===type);return M.length?M.reduce((s,x)=>s+(+x.km||0),0):null};
    return{d,kraft:S.some(s=>s.date===d&&s.typ!=="core")||L.some(x=>x.type==="Kraft"),lauf:km("Lauf"),gehen:km("Gehen"),andere:S.some(s=>s.date===d&&s.typ==="core")||L.some(x=>!/^(Kraft|Lauf|Gehen)$/.test(x.type)),st:C[i].st,sl:+V[d]?.sl||null}});
  const sum=k=>days.reduce((s,x)=>s+(x[k]||0),0),cnt=k=>days.filter(x=>x[k]).length;
  return{days,kraft:cnt("kraft"),lauf:sum("lauf"),gehen:sum("gehen"),andere:cnt("andere"),st:av(days.filter(x=>x.st!=null).map(x=>x.st)),sl:av(days.map(x=>x.sl).filter(Boolean)),
    kcal:av(E.map(c=>c.eat)),prot:av(E.map(c=>c.prot)),kg:av((HL.kgs||[]).filter(k=>k[0]>=a&&k[0]<=end).map(k=>+k[1]))}}
function renderWR(){const t=today(),mon=addD(monday(t),-7*wrOff),n=wrOff?7:(pd(t).getDay()+6)%7+1,A=wrData(mon,n),B=wrData(addD(mon,-7),n),P=d=>{const x=pd(d);return x.getDate()+"."+(x.getMonth()+1)+"."};
  $("#wrT").innerHTML=`KW ${kw(pd(mon))} <small>${P(mon)}–${P(addD(mon,6))}</small>`;$("#wrN").disabled=!wrOff;
  const D=[...Array(7)].map((_,i)=>A.days[i]||{d:addD(mon,i),zu:1}),now=x=>x.d===t?" now":"";
  const row=(l,cells,v,p)=>`<span class="vl">${l}</span>${cells}<span class="vs"><b>${v}</b><small>${p}</small></span>`;
  const box=(k,col,txt)=>D.map(x=>{const on=k==="kraft"||k==="andere"?x[k]:x[k]!=null;return`<span class="vc${now(x)}${x.zu?" zu":""}"${on?` style="background:${col};color:#fff"`:""}>${on?txt(x):""}</span>`}).join("");
  const bar=(k,col,mx,txt)=>D.map(x=>`<span class="vb${now(x)}">${x[k]?`<em>${txt(x[k])}</em><s style="height:${Math.max(4,Math.min(1,x[k]/mx)*34)}px;background:${col}"></s>`:""}</span>`).join("");
  const km=v=>v?fmt(Math.round(v*10)/10)+" km":"–",tag=x=>"✓",dist=k=>x=>x[k]?String(Math.round(x[k])):"✓";
  const stat=(l,v,p)=>`<div><span>${l}</span><b>${v}</b><small>zuvor ${p}</small></div>`,num=(v,u,f=int)=>v==null?"–":f(v)+u;
  $("#wr").innerHTML=`<div class="vg"><span></span>${D.map((x,i)=>`<span class="vd${now(x)}">${WD[i]}<b>${pd(x.d).getDate()}</b></span>`).join("")}<span></span>`
    +row("Kraft",box("kraft","var(--red)",tag),A.kraft?A.kraft+" ×":"–","zuvor "+(B.kraft?B.kraft+" ×":"–"))
    +row("Laufen",box("lauf","var(--blue)",dist("lauf")),km(A.lauf),"zuvor "+km(B.lauf))
    +row("Gehen",box("gehen","#8fbcef",dist("gehen")),km(A.gehen),"zuvor "+km(B.gehen))
    +(A.andere||B.andere?row("Andere",box("andere","var(--orange)",tag),A.andere?A.andere+" ×":"–","zuvor "+(B.andere?B.andere+" ×":"–")):"")
    +`<i class="vhr"></i>`
    +row("Schritte",bar("st","var(--blue)",12000,v=>fmt(Math.round(v/100)/10)),A.st==null?"–":"Ø "+int(A.st),"zuvor "+num(B.st,""))
    +row("Schlaf",bar("sl","#6a5ae0",9,v=>fmt(Math.round(v*10)/10)),A.sl==null?"–":"Ø "+fmt(A.sl),"zuvor "+num(B.sl,"",fmt))
    +`</div><div class="vf">${stat("Ø kcal",num(A.kcal,""),num(B.kcal,""))}${stat("Ø Eiweiß",num(A.prot," g"),num(B.prot," g"))}${stat("Ø Gewicht",num(A.kg," kg",fmt),num(B.kg," kg",fmt))}</div>`}
$("#wrP").addEventListener("click",()=>{wrOff++;renderWR()});$("#wrN").addEventListener("click",()=>{if(wrOff){wrOff--;renderWR()}});

/* ---------- Motivation ---------- */
function weekStats(mon){const end=addD(mon,6),S=all().filter(s=>s.date>=mon&&s.date<=end),A=acts().filter(a=>a.date>=mon&&a.date<=end);
  const str=new Set(S.filter(s=>s.typ!=="core").map(s=>s.date).concat(A.filter(a=>a.type==="Kraft").map(a=>a.date))).size;
  const aer=A.filter(a=>!/^(Kraft|Core)$/.test(a.type)).reduce((s,a)=>s+(+a.min||0)*(a.type==="Lauf"||a.type==="HIIT"?2:1),0);
  const act=new Set(S.map(s=>s.date).concat(A.map(a=>a.date))).size;
  return{str,aer,act,who:str>=target()&&aer>=AMIN}}
const away=m=>[0,1,2,3,4,5,6].filter(j=>day(addD(m,j)).status).length>=3;

/* ---------- Übersicht: Wochenblatt, Woche, Zone 2 ---------- */
const WT={kraft:"Kraft",core:"Core",intervall:"Intervall",z2:"Zone 2",long:"Long Run",hiit:"HIIT",frei:"frei"};
const WDEF=["kraft","frei","intervall","kraft","long","hiit","z2"];
let WEEK=null,AMIN=150;const week=()=>WEEK||WDEF;
const WD=["Mo","Di","Mi","Do","Fr","Sa","So"];
function monday(d){const x=pd(d);x.setDate(x.getDate()-((x.getDay()+6)%7));return ds(x)}
function doneOn(d,t){const S=all().filter(s=>s.date===d),A=acts().filter(a=>a.date===d);
  if(t==="kraft")return S.some(s=>s.typ!=="core")||A.some(a=>a.type==="Kraft");
  if(t==="core")return S.some(s=>s.typ==="core");
  if(t==="hiit")return A.some(a=>a.type==="HIIT");
  if(t==="z2")return A.some(a=>a.type==="Lauf"&&(!a.hr||isZ2(a)));
  if(t==="intervall"||t==="long")return A.some(a=>a.type==="Lauf");
  return false}
function dayDid(d){const S=all().filter(s=>s.date===d),A=acts().filter(a=>a.date===d&&a.type!=="Gehen");if(S.some(s=>s.typ!=="core"))return"Kraft";if(A.length)return A[0].type;if(S.length)return"Core";return""}
// Minutenwerte [Minute, Puls, Meter]; aufsummierte Meter werden auf Minutenwerte zurückgerechnet
function mins(a){const m=a.m||[];return m.length>2&&m[m.length-1][2]>800&&m.every((x,i)=>!i||x[2]>=m[i-1][2])?m.map((x,i)=>[x[0],x[1],x[2]-(i?m[i-1][2]:0),...x.slice(3)]):m}
const hiBlocks=(m,h)=>{const B=[];let c=[];for(const x of m){if(x[1]>=h)c.push(x);else{if(c.length>=2)B.push(c);c=[]}}if(c.length>=2)B.push(c);return B};
// Harte Blöcke: Pace mind. 20 % schneller als Zone 2 (ab 1 min, Puls bis 80 % HFmax, mind. 2 Blöcke), sonst Puls über 85 % (ab 2 min)
let Z2P;
function workBlocks(a){const m=mins(a).filter(x=>x[1]),hm=hfMax();
  if(Z2P===undefined)Z2P=z2Avg(z2Runs(),addD(today(),-365),today());
  if(a.type==="Lauf"&&Z2P){const thr=1000/(Z2P*.7),P=[];let c=[],prev;const end=()=>{if(c.length>1&&Math.max(...c.map(x=>x[1]))>=hm*.8)P.push(c);c=[]};
    for(const x of m){if(x[0]!==prev+1)end();if(x[2]>=thr)c.push(x);else end();prev=x[0]}end();
    if(P.length>=2)return{B:P,pace:true}}
  return{B:hiBlocks(m,Math.round(hm*.85)),pace:false}}
// Lauf-Bewertung 0-100 gegen die geplante Art laut Wochenplan, ohne passende Planart gegen die erkannte; Richtwert aus Pulsdaten
function runEval(a){
  if(a.type!=="Lauf")return null;
  const hm=hfMax(),z=+prof().z2||140,h=Math.round(hm*.85),m=mins(a).filter(x=>x[1]),{B,pace:sp}=workBlocks(a),n=B.length,t=B.reduce((s,b)=>s+b.length,0),peak=Math.max(0,...m.map(x=>x[1])),min=+a.min||m.length;
  const plan=week()[(pd(a.date).getDay()+6)%7],c=v=>Math.max(0,Math.min(1,v)),r=v=>Math.round(v*100);
  let k=plan==="hiit"?"intervall":["z2","intervall","long"].includes(plan)?plan:n>=2?"intervall":n===1&&t>=8?"tempo":"z2";
  if(k==="intervall"&&n&&t/n>=8)k="tempo";
  if(k==="z2"){const sh=m.length>=5?m.filter(x=>x[1]<=z).length/m.length:a.hr?c(1-Math.max(0,a.hr-z)/20):null;return sh==null||!min?null:{k:"Zone 2",s:r(.7*sh+.3*c(min/45)),t:`${r(sh)} % unter ${int(z)} bpm · ${int(min)} min`}}
  if(m.length<5)return null;
  if(k==="intervall")return{k:"Intervall",s:r(.4*c(n/4)+.4*c(t/12)+.2*c((peak-hm*.85)/(hm*.07))),t:n<2?"Keine Intervalle erkannt":`${n} Blöcke · ${t} min ${sp?"schnell":"ab "+h+" bpm"} · Spitze ${int(peak)}`};
  if(k==="tempo")return{k:"Tempo",s:r(c(t/20)),t:`${t} min ab ${h} bpm in ${n} ${n===1?"Block":"Blöcken"}`};
  if(!+a.km)return null;
  const L=Math.max(0,...acts().filter(x=>x.type==="Lauf"&&+x.km&&x.date<a.date&&x.date>=addD(a.date,-30)).map(x=>+x.km));if(!L)return null;
  const over=a.km>L*1.1+.05;return{k:"Long Run",s:Math.min(r(c(a.km/L)),over?70:100),t:`${fmt(a.km)} km · Grenze ${fmt(L*1.1)} km${over?" · darüber":""}`}}
const mPace=L=>{const d=L.reduce((s,x)=>s+(+x[2]||0),0);return d?L.length/(d/1000):null};
const byDate=(a,b)=>a.date<b.date?-1:1;
// Läufe nach harter Arbeit: Intervall = mind. 2 Blöcke unter 6 min im Mittel, sonst zählt das Schwellen-Pulsband (83-92 %)
function hardRuns(){const hm=hfMax(),lo=Math.round(hm*.83),hi=Math.round(hm*.92),I=[],T=[];
  for(const a of acts()){if(a.type!=="Lauf")continue;const{B}=workBlocks(a),all_=B.flat();
    if(B.length>=2&&all_.length/B.length<6){const p=mPace(all_);if(p)I.push({date:a.date,p,n:B.length,min:all_.length,peak:Math.max(...mins(a).map(x=>x[1]||0))});continue}
    const L=mins(a).slice(3,-1).filter(x=>x[1]>=lo&&x[1]<=hi&&x[2]>50),p=L.length>=8&&mPace(L);if(p)T.push({date:a.date,p})}
  return{I:I.sort(byDate),T:T.sort(byDate)}}
// Schnellster Abschnitt über k km (min/km): aus den Minutenwerten, sonst Schnitt des ganzen Laufs
function segPace(a,k){let best=+a.km>=k&&a.min?a.min/a.km:null;const m=mins(a);
  for(let i=0,j=0,d=0;i<m.length;i++){d+=+m[i][2]||0;while(d-(+m[j][2]||0)>=k*1000)d-=+m[j++][2]||0;if(d>=k*1000){const p=(m[i][0]-m[j][0]+1)/(d/1000);if(!best||p<best)best=p}}
  return best}
// Schnellste 5 km der letzten 90 Tage als Ersatz für eine Testzeit
function auto5(){const from=addD(today(),-90),L=acts().filter(a=>a.type==="Lauf"&&a.date>=from).map(a=>segPace(a,5)).filter(Boolean);return L.length?Math.min(...L):null}
// Ziel-Pace: Testzeit (Schwelle = 5-km-Pace + 16 s) gemittelt mit den letzten 3 Einheiten; ohne Testzeit zählen die Einheiten
function paceTargets(R=hardRuns()){const m=/^(\d{1,2}):([0-5]\d)$/.exec(prof().t5||""),p5=m?(+m[1]+m[2]/60)/5:null,from=addD(today(),-90);
  const last=L=>{const l=L.filter(x=>x.date>=from).slice(-3);return l.length?l.reduce((s,x)=>s+x.p,0)/l.length:null};
  const li=last(R.I),lt=last(R.T),a=p5||(li&&lt?null:auto5()),mixP=(f,r)=>p5?(r?(f+r)/2:f):r||f;
  const I=mixP(a,li);let T=mixP(a&&a+16/60,lt);if(T&&I&&T<=I)T=I+16/60;
  return{I,T}}
const trab=()=>Z2P?"Trab "+pfmt(Z2P)+" oder langsamer":"Trab bis Puls unter "+int(+prof().z2||140);
function z2Runs(){const z=+prof().z2||140,R=[];for(const a of acts()){if(a.type!=="Lauf")continue;const m=mins(a);
  if(m.length){const L=m.slice(5,-1).filter(x=>x[1]>=z-20&&x[1]<=z&&x[2]>50);if(L.length>=10)R.push({date:a.date,p:mPace(L)})}
  else if(a.hr&&a.hr<=z&&a.hr>=z-20&&a.km>=3&&a.min)R.push({date:a.date,p:a.min/a.km})}
  return R.sort(byDate)}
function z2Avg(R,from,to){const r=R.filter(x=>x.date>from&&x.date<=to);return r.length?r.reduce((s,x)=>s+x.p,0)/r.length:null}
const pfmt=p=>p?pace(p,1):"–";
const hms=m=>{const s=Math.round(m*60),h=s/3600|0,mm=(s%3600)/60|0,p=x=>String(x).padStart(2,"0");return(h?h+":"+p(mm):mm)+":"+p(s%60)};
// Belastung: Minuten × Intensität (Pulszonen vom Maximalpuls), Kraft über Anstrengung 1–10
const hfMax=()=>+prof().hfmax||DEFPROF.hfmax;
const KF=.3;
const zf=p=>p<.5?0:p<.6?.75:p<.7?2:p<.8?3:p<.9?4:5;
const TF={Lauf:3,Gehen:.75,Wandern:1.5,Rad:2.5,HIIT:3.5,Volleyball:2,Schwimmen:3};
const median=L=>L.slice().sort((a,b)=>a-b)[L.length>>1];
const clamp=v=>Math.max(0,Math.min(100,v));
function loadMap(){const M={},P={},S={},A=acts(),hm=hfMax();
  const add=(d,v,l)=>{M[d]=(M[d]||0)+v;(P[d]=P[d]||[]).push([l,v])};
  all().forEach(x=>(S[x.date]=S[x.date]||[]).push(x));
  const rpe=d=>Math.max(0,...(S[d]||[]).filter(x=>x.typ!=="core").map(x=>+x.rpe||0))||6;
  for(const a of A){const m=(a.m||[]).filter(x=>x[1]),walk=a.type==="Gehen"||a.type==="Wandern",min=+a.min||0;
    const hr=m.length?m.reduce((n,x)=>n+zf(x[1]/hm),0):a.hr?min*zf(a.hr/hm):min*(walk?.75:TF[a.type]??1.5);
    add(a.date,a.type==="Kraft"?(min||60)*rpe(a.date)*KF:a.type==="Core"?(min||20)*1.5:hr,a.type+(min?" "+int(min)+" min":""))}
  for(const[d,L]of Object.entries(S)){const has=t=>A.some(a=>a.date===d&&a.type===t);
    if(!has("Kraft")&&L.some(x=>x.typ!=="core"))add(d,60*rpe(d)*KF,"Kraft (geschätzt 60 min)");
    if(!has("Core")&&L.some(x=>x.typ==="core"))add(d,30,"Core (geschätzt)")}
  return{M,P}}
// 100 % = fester Bezug, z. B. 100 min Zone 2
const REF=200;
const vKeys=()=>Object.keys(HL.vit||{}).sort();
function vLast(k){const V=HL.vit||{},K=vKeys(),from=today();for(let i=K.length-1;i>=0;i--)if(V[K[i]][k]!=null&&V[K[i]][k]!=="")return K[i]>=from?[K[i],+V[K[i]][k]]:null;return null}
function vBase(k,d,n=30){const L=vKeys().filter(x=>x<d&&x>=addD(d,-n)).map(x=>HL.vit[x][k]).filter(v=>v!=null&&v!=="").map(Number);return L.length>=5?median(L):null}
function recovery({M,P:parts}=loadMap()){
  const t=today(),h=vLast("hrv"),w=h?vKeys().filter(x=>x<=h[0]&&x>addD(h[0],-7)).map(x=>HL.vit[x].hrv).filter(v=>v!=null&&v!=="").map(Number):[],h7=w.length?w.reduce((a,b)=>a+b,0)/w.length:0,r=vLast("rhr"),sl=vLast("sl"),hb=h&&vBase("hrv",h[0],60),rb=r&&vBase("rhr",r[0]),P=[];
  if(hb)P.push([clamp(75+(h7/hb-1)*150),.35,"HRV 7 T",int(h7)+" ms (60 T: "+int(hb)+")"]);
  if(rb)P.push([clamp(75-(r[1]-rb)*7),.25,"Ruhepuls",int(r[1])+" bpm (30 T: "+int(rb)+")"]);
  if(sl)P.push([sleepScore().v,.25,"Schlaf",hm_(sl[1])]);
  if(P.length){const L=[.6,.3,.1].reduce((n,w,i)=>n+w*(M[addD(t,-i-1)]||0)/REF*100,0);P.push([clamp(100-Math.max(0,L-40)*.6),.15,"Vortage",int(L)+" % Last"])}
  return{P,v:P.length?Math.round(P.reduce((n,[v,w])=>n+v*w,0)/P.reduce((n,[,w])=>n+w,0)):null,h,r,sl,hb,rb,train:Math.round((M[t]||0)/REF*100),parts:parts[t]||[]}}
const recLvl=v=>v==null?0:v>=67?0:v>=34?1:2;
const TGT=[[50,80],[30,50],[0,30]],RCOL=["var(--green)","var(--orange)","var(--red)"];
const mix=(a,b,t)=>"#"+[1,3,5].map(i=>Math.round(parseInt(a.substr(i,2),16)*(1-t)+parseInt(b.substr(i,2),16)*t).toString(16).padStart(2,"0")).join("");
const RG=[["#c9dc6a","#4f9a3a"],["#f5cd6a","#d97d1e"],["#f2a79a","#c8392b"]];
function bigRing(id,v,[c1,c2],band){const R=50,C=2*Math.PI*R,W=9,x=v||0;
  const circ=(from,len,col,w,extra="")=>`<circle cx="60" cy="60" r="${R}" stroke="${col}" stroke-width="${w}" stroke-dasharray="${len/100*C} 999" transform="rotate(${from*3.6} 60 60)" ${extra}/>`;
  const dot=(q,col,extra="")=>`<circle cx="${60+R*Math.cos(q*Math.PI/50)}" cy="${60+R*Math.sin(q*Math.PI/50)}" r="${W/2}" fill="${col}" stroke="none" ${extra}/>`;
  const arc=(q,a,b,glow)=>{if(q<=0)return"";q=Math.min(q,100);const n=Math.ceil(q*.8);let s=dot(0,a);for(let i=0;i<n;i++)s+=circ(i*q/n,Math.min(q/n+.4,q-i*q/n),mix(a,b,(i+.5)/n),W);return s+dot(q,b,glow?'style="filter:drop-shadow(0 0 2px rgb(0 0 0/.35))"':"")};
  let under="",over="";
  if(band){const[lo,hi]=band;under=circ(lo,hi-lo,c1,W,'opacity=".45"');
    over=circ(lo,hi-lo,`url(#h${id})`,W)+[lo,hi].map(q=>`<path d="M${60+R-W/2} 60h${W}" stroke="#fff" stroke-width="1.6" transform="rotate(${q*3.6} 60 60)"/>`).join("")}
  $("#"+id).innerHTML=`<svg viewBox="-1 -1 122 122" aria-hidden="true"><defs><pattern id="h${id}" width="2.4" height="2.4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="1" height="2.4" fill="#fff" opacity=".75"/></pattern></defs><g transform="rotate(-90 60 60)" fill="none"><circle cx="60" cy="60" r="${R}" stroke="var(--pan)" stroke-width="${W}"/>${under}${arc(x,c1,c2)}${x>100?arc(x-100,c2,"#b4380c",1)+arc(x-200,"#c92a2a","#8f1d1d",1):""}${over}</g></svg><div class="rc"><b>${v==null?"–":v+"<small>%</small>"}</b></div>`}
// Schlaf: Dauer (Ziel 8 h) 40 %, Effizienz (75–95 %) 16 %, Tief+REM (Ziel 40 %) 14 %, Regelmäßigkeit der Einschlafzeit 30 % (Streuung 30 min = 100, 90 min = 0, letzte 7 Nächte, ab 4 Werten); fehlende Teile zählen nicht
function sleepScore(){
  const x=vLast("sl");if(!x)return null;
  const V=HL.vit[x[0]],sl=x[1],deep=+V.deep||0,rem=+V.rem||0,core=+V.core||0,awake=+V.awake||0,bed=+V.inbed||(awake?sl+awake:0),P=[["Dauer",clamp(sl/8*100),.4]];
  if(bed)P.push(["Effizienz",clamp((Math.min(1,sl/bed)-.75)*500),.16]);
  if(deep||rem)P.push(["Tief + REM",clamp((deep+rem)/sl*250),.14]);
  const B=Object.keys(HL.vit).filter(d=>d<=x[0]&&d>addD(x[0],-7)).map(d=>+HL.vit[d].bed).filter(v=>v>0);let sd=null;
  if(B.length>=4){const mu=B.reduce((a,b)=>a+b,0)/B.length;sd=Math.sqrt(B.reduce((a,b)=>a+(b-mu)**2,0)/B.length);P.push(["Regelmäßigkeit",clamp(100-(sd-30)/60*100),.3])}
  return{v:Math.round(P.reduce((n,p)=>n+p[1]*p[2],0)/P.reduce((n,p)=>n+p[2],0)),P,sl,bed,deep,rem,core,awake,sd,bt:+V.bed||null}}
const hm_=h=>{const m=Math.round(h*60);return Math.floor(m/60)+":"+String(m%60).padStart(2,"0")+" h"};
let rgOpen=null;
function rgDetail(R,S){
  const el=$("#rgD"),row=(l,v)=>`<div class="mx"><span>${esc(l)}</span><b class="n">${v}</b></div>`;el.hidden=!rgOpen;
  if(rgOpen==="E")el.innerHTML=R.P.length?R.P.map(([v,,l,t])=>row(l+" · "+t,Math.round(v)+" %")).join("")+`<p class="mnote">Schätzwert · Gewicht: ${R.P.map(p=>p[2]+" "+Math.round(p[1]*100)+" %").join(" · ")}</p>`:'<p class="ago">–</p>';
  if(rgOpen==="T")el.innerHTML=(R.parts.length?R.parts.map(([l,v])=>row(l,int(v/REF*100)+" %")).join(""):'<p class="ago">Heute noch kein Training</p>')+`<p class="mnote">100 % = ${REF} Punkte</p>`;
  if(rgOpen==="S")el.innerHTML=S?[["Schlaf",S.sl],["Im Bett",S.bed],["Tief",S.deep],["REM",S.rem],["Kern",S.core],["Wach",S.awake]].filter(p=>p[1]).map(([l,v])=>row(l,hm_(v))).join("")+(S.bt?row("Einschlafen",(h=>String(Math.floor(h/60)).padStart(2,"0")+":"+String(h%60).padStart(2,"0"))((S.bt+720)%1440)+" Uhr"):"")+(S.sd!=null?row("Streuung","±"+int(S.sd)+" min"):"")+`<p class="mnote">Schätzwert · ${S.P.map(p=>p[0]+" "+Math.round(p[1])+" %").join(" · ")}</p>`:'<p class="ago">Keine Schlafdaten</p>';
}
const TI={heart:"M12 20S3 14.5 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14.5 12 20 12 20z",pulse:"M22 12h-4l-3 9L9 3l-3 9H2",drop:"M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z",temp:"M14 14.8V5a2 2 0 0 0-4 0v9.8a4 4 0 1 0 4 0z",cardio:"M12 20S3 14.5 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14.5 12 20 12 20zM6 12h3l1.5-3 3 6 1.5-3h3",heartDown:"M12 20S3 14.5 3 8.5A4.5 4.5 0 0 1 12 6a4.5 4.5 0 0 1 9 2.5C21 14.5 12 20 12 20zM12 9.5v6M9.5 13l2.5 2.5 2.5-2.5",bolt:"M13 2 4 14h7l-1 8 9-12h-7z",run:"M13 4a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0M7 21l4-5-2-4 4-4 3 4h4M9 12l-4 1M11 16l4 2v4"};
const tile=(i,c,l,v,u,extra="")=>`<div class="tl"><h3><svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${TI[i]}"/></svg>${l}</h3><p><b>${v}</b>${u&&v!=="–"?` <small>${u}</small>`:""}</p>${extra}</div>`;
// Einstufung 0 schwach bis 3 stark; VO2max nach Cooper-Tabelle (Männer), Ruhepuls und Erholungspuls Faustwerte
const RTW=["schwach","mäßig","gut","stark"],VO2R={2:[41.7,45.4,51.1],3:[40.5,44,48.3]};
const rate=(i,w=RTW[i])=>`<em class="r${i}">${w}</em>`;
function rateVo2(v){const p=prof();if(!v||p.sex==="w"||!p.dob)return"";const g=VO2R[Math.floor((pd(today())-pd(p.dob))/315576e5/10)];return g?rate(g.filter(x=>v>=x).length):""}
const rateRhr=v=>rate(v<60?3:v<70?2:v<=80?1:0),rateHrr=v=>rate(v>30?3:v>=20?2:v>12?1:0);
// HRV gegen die eigenen letzten 60 Tage: außerhalb Mittel ± 1 Standardabweichung
// Normalbereich: Mittel ± Standardabweichung der 60 Tage davor, ab 14 Werten
function band(k,day_){const L=vKeys().filter(d=>d<day_&&d>=addD(day_,-60)).map(d=>+HL.vit[d][k]).filter(v=>v>0);if(L.length<14)return null;
  const m=L.reduce((a,b)=>a+b,0)/L.length,sd=Math.sqrt(L.reduce((a,b)=>a+(b-m)**2,0)/L.length);return[m-sd,m+sd]}
const hrvBand=d=>band("hrv",d);
function rateHrv(h){const s=hrvBand(h[0]);if(!s)return"";return h[1]<s[0]?rate(1,"niedrig"):h[1]>s[1]?rate(3,"hoch"):rate(2,"normal")}
function renderEr(){
  const R=recovery(),L=recLvl(R.v),T=R.v==null?null:TGT[L];
  const S=sleepScore();
  bigRing("rgT",R.train,["#f7c873","#e27a2b"],T);
  bigRing("rgE",R.v,RG[L]);
  bigRing("rgS",S&&S.v,["#aec3f2","#6457c4"]);
  rgDetail(R,S);
  if(rgOpen==="S")$("#rgD").insertAdjacentHTML("beforeend",'<button class="lnk" data-go="k:vSl">Verlauf ansehen ›</button>');
  $("#rgES").textContent=R.v==null?"–":["bereit","moderat","schonen"][L];
  $("#rgTS").textContent=T?"Ziel "+T[0]+"–"+T[1]+" %":"";
  $("#rgSS").textContent=S?hm_(S.sl):"–";
  const st=calc(today()).st,vo2=(k=>k.length?+HL.vit[k[k.length-1]].vo2:0)(vKeys().filter(d=>HL.vit[d].vo2&&d>=addD(today(),-30))),hr=(L=>L.length<3?null:[0,median(L)])(hrrList().slice(-5).map(x=>x[1])),kc=((HL.days||{})[today()]||{}).kc;
  $("#er").innerHTML=[["heart","#e0493e","Ruhepuls",R.r?int(R.r[1]):"–","bpm",R.r?rateRhr(Math.round(R.r[1])):""],["pulse","#2f7cf0","HRV",R.h?int(R.h[1]):"–","ms",R.h?rateHrv(R.h):""],["cardio","#0f9d7a","VO2max",vo2?fmt(vo2):"–","",rateVo2(vo2)],["heartDown","#2f7cf0","Pulsabfall 60 s",hr?int(hr[1]):"–","bpm",hr?rateHrr(Math.round(hr[1])):""],["bolt","#e27a2b","Aktive kcal",kc?int(kc):"–","kcal"],["run","#c2569b","Schritte",st==null?"–":int(st),""]].map(t=>tile(...t)).join("");
  ["k:vRhr","k:vHrv","k:vVo2","k:vHrr","c:gKc","c:gSt"].forEach((to,i)=>{const e=$("#er").children[i];e.dataset.go=to;e.tabIndex=0;e.setAttribute("role","button")});
  const W=[];for(const[k,lim,l,u]of[["resp",1.5,"Atemfrequenz","/min"],["temp",.4,"Hauttemperatur"," °C"]]){const x=vLast(k),b=x&&vBase(k,x[0]);if(b!=null&&x[1]-b>=lim)W.push(l+" +"+fmt(x[1]-b)+u)}
  $("#erW").textContent=W.length?"Frühzeichen: "+W.join(" · "):"";
}
// Laufpensum: Einzellauf +10 % auf den längsten der letzten 30 Tage, Woche nur als Vergleich zum Schnitt der letzten 4 Wochen mit Läufen, ohne krank/Urlaub (ab 3 Tagen)
function runLimits(){
  const t=today(),mon=monday(t),R=acts().filter(a=>a.type==="Lauf"&&+a.km),km=(a,b)=>R.filter(x=>x.date>=a&&x.date<b).reduce((n,x)=>n+ +x.km,0),longest=d=>Math.max(0,...R.filter(x=>x.date<d&&x.date>=addD(d,-30)).map(x=>+x.km));
  const Wk=[];for(let i=1;i<=8&&Wk.length<4;i++){const w=addD(mon,-7*i);const k=km(w,addD(w,7));if(k>0&&[0,1,2,3,4,5,6].filter(j=>day(addD(w,j)).status).length<3)Wk.push(k)}
  const long=R.filter(x=>x.date>=mon&&longest(x.date)&&x.km>longest(x.date)*1.1+.05).sort((a,b)=>b.km-a.km)[0];
  return{single:longest(t)*1.1,week:Wk.length?Wk.reduce((n,v)=>n+v,0)/Wk.length:0,now:km(mon,addD(mon,7)),long,longMax:long?longest(long.date)*1.1:0}}
function renderLP(){
  const L=runLimits();
  const km=v=>v?fmt(v):"–";
  $("#lp").innerHTML=`<div class="tiles">`+tile("run","#e27a2b","Woche",fmt(L.now),"km",`<div class="meter"><i class="mid" style="width:${L.week?Math.min(100,L.now/L.week*100):0}%"></i></div><em>ø 4 Wo. ${km(L.week)} km</em>`)+tile("run","#e27a2b","Einzellauf",km(L.single),"km","<em>max. heute</em>")+`</div>`
   +(L.long?`<p class="mnote old">${esc(fd(L.long.date))}: ${fmt(L.long.km)} km, Grenze war ${fmt(L.longMax)} km</p>`:"");
}
function hrrList(){const D={},hm=hfMax();for(const a of acts()){const R=a.rec||[];if(!R.length||!/^(Lauf|HIIT)$/.test(a.type))continue;const m=(a.m||[]).filter(x=>x[1]);
    const e=R[0][0]<=15?R[0][1]:m.length?m[m.length-1][1]:null,x=R.filter(r=>r[0]>=45&&r[0]<=75).sort((p,q)=>Math.abs(p[0]-60)-Math.abs(q[0]-60))[0];
    if(e>=hm*.75&&x&&e>x[1])(D[a.date]=D[a.date]||[]).push(e-x[1])}
  return Object.keys(D).sort().map(d=>[d,D[d].reduce((a,b)=>a+b,0)/D[d].length])}
function renderFit(){
  const t=today(),hm=hfMax(),z=+prof().z2||140,A=acts(),V=HL.vit||{};
  // Intensität 4 Wochen
  let easy=0,hard=0;for(const a of A){if(a.date<=addD(t,-28)||/^(Gehen|Wandern|Kraft|Core)$/.test(a.type))continue;const m=(a.m||[]).filter(x=>x[1]);
    if(m.length)m.forEach(x=>x[1]<=z?easy++:hard++);else if(a.hr&&a.min)a.hr<=z?easy+=+a.min:hard+=+a.min}
  const q=easy+hard?Math.round(easy/(easy+hard)*100):null;
  $("#int").innerHTML=q==null?'<p class="ago">Noch keine Pulsdaten</p>':`<div class="ibar"><i style="width:${q}%;background:var(--blue)"></i><i style="flex:1;background:var(--red)"></i></div><div class="split"><span class="n">locker ${q} % · ${int(easy)} min</span><span class="n">hart ${100-q} % · ${int(hard)} min</span></div><p class="mnote">Richtwert 80 % locker · Grenze ${int(z)} bpm</p>`;
  trend("vVo2",vKeys().filter(d=>V[d].vo2).map(d=>[d,+V[d].vo2]),"");
  trend("vHrr",hrrList()," bpm");
  const HR=hardRuns(),PT=paceTargets(HR);
  // HIIT: Blöcke ab 2 Minuten über 85 %
  const h85=Math.round(hm*.85),H=[];
  for(const a of A){if(!/^(Lauf|HIIT|Rad)$/.test(a.type))continue;const m=mins(a),{B,pace:sp}=workBlocks(a);
    if(B.length>=2||a.type==="HIIT"&&m.length){const all_=B.flat(),p=a.type==="Lauf"&&all_.length?mPace(all_):null;
      H.push(`<div class="hi"><b>${esc(fd(a.date))} · ${esc(a.type)}</b><span>${B.length} ${B.length===1?"Block":"Blöcke"} · ${all_.length} min ${sp?"schnell":"ab "+h85+" bpm"} · Spitze ${int(Math.max(0,...m.map(x=>x[1]||0)))}${p?" · "+pfmt(p)+"/km":""}</span></div>`)}
    if(H.length>=8)break}
  $("#hiit").innerHTML=H.join("")||'<p class="ago">Noch keine Intervalle erkannt</p>';
  paceTrend("hiC",HR.I,"Noch keine Intervalle erkannt");
  $("#hiZ").innerHTML=PT.I?`schnell <b>${pfmt(PT.I)}/km</b> · ${trab()}`:"";
  const li=HR.I[HR.I.length-1];$("#hiL").textContent=li?"Zuletzt "+fd(li.date)+": "+li.n+" Blöcke · "+li.min+" min · Spitze "+int(li.peak):"";
}
["T","E","S"].forEach(k=>{const e=$("#rg"+k),tog=()=>{rgOpen=rgOpen===k?null:k;renderEr()};e.addEventListener("click",tog);e.addEventListener("keydown",v=>{if(v.key==="Enter"||v.key===" "){v.preventDefault();tog()}})});
// Tag antippen: was an dem Tag war; krank/Urlaub nur in der Statistik
$("#wk").addEventListener("click",e=>{const c=e.target.closest("[data-d]");if(!c)return;const d=c.dataset.d,el=$("#wkD");
  if(!el.hidden&&el.dataset.d===d){el.hidden=true;return}
  const A=acts().filter(x=>x.date===d),L=A.map(x=>x.type+(+x.km?" "+fmt(x.km)+" km":x.min?" "+int(x.min)+" min":""));
  all().filter(s=>s.date===d&&!inWatch(s,A)).forEach(s=>L.unshift(s.typ==="core"?"Core":"Kraft"));
  const st=day(d).status;if(st)L.push(st==="krank"?"krank":"Urlaub");
  el.dataset.d=d;el.hidden=false;el.textContent=fdl(d)+": "+(L.join(" · ")||"–")});
function renderSt(){const R=[];for(const d of Object.keys(DAYS).filter(d=>DAYS[d].status).sort()){const x=DAYS[d].status,l=R[R.length-1];if(l&&l.s===x&&addD(l.b,1)===d)l.b=d;else R.push({s:x,a:d,b:d})}
  $("#stL").innerHTML=R.slice(-5).reverse().map(r=>`<div class="mx"><span>${r.s==="krank"?"krank":"Urlaub"} · ${fd(r.a)}${r.b>r.a?" bis "+fd(r.b):""}</span><button class="btn ghost" data-sx="${r.a},${r.b}" aria-label="Löschen">×</button></div>`).join("")}
// Status für einen Zeitraum setzen, ohne Status löschen
async function setSt(a,b,s){const L=[];for(let d=a;d<=b;d=addD(d,1)){const x=day(d);if(s)x.status=s;else if(x.status)delete x.status;else continue;x.statusAt=Date.now();x.saved=Date.now();DAYS[d]=x;L.push([d,x])}
  renderAll();for(const[d,x]of L)try{await put("d_"+d,x)}catch(e){}}
$("#verlauf").addEventListener("click",e=>{const x=e.target.closest("[data-sx]");if(x)return void setSt(...x.dataset.sx.split(","),null);
  const k=e.target.closest("[data-st]");if(!k)return;const a=$("#stV").value,b=$("#stB").value||a,ok=a&&b>=a&&b<=addD(a,92);$("#stM").textContent=ok?"":a?"Zeitraum prüfen":"Von wählen";if(ok)setSt(a,b,k.dataset.st)});
const roF=new ResizeObserver(()=>{renderFit();renderZ()});["vVo2","vHrr","hiC","z2c"].forEach(i=>roF.observe($("#"+i)));

// Verlauf: Linie mit Punkten und Fläche, Zeitraum je Diagramm; ab 6 M Wochenmittel
const RNG=[["30 T",30],["3 M",91],["6 M",182],["1 J",365]],TR={};
const TC={vVo2:"#f0a23c",vHrr:"#2383e2",vRhr:"#e5604d",vHrv:"#3b82f6",vSl:"#6a5ae0",vResp:"#0f9d8a",vTemp:"#d9730d",vSpo:"#2a9fd6",kgc:"#0f7b6c",vBal:"#0f7b6c",vShr:"#e5604d",vDip:"#2383e2"};
// Minuten seit 12:00 als Uhrzeit
const clk=v=>{const m=(Math.round(v)+720)%1440;return String(m/60|0).padStart(2,"0")+":"+String(m%60).padStart(2,"0")};
const FM={vBal:v=>(v>0?"+":"")+d1(v)};
const d1=v=>v.toLocaleString("de-AT",{maximumFractionDigits:1});
// Zonen im Diagramm: Grenzen aufsteigend, dazu Wort und Farbe je Abschnitt von unten
function zones(id){const c=["red","orange","green","blue"],up=b=>({b,l:RTW.map((w,i)=>[w,c[i]])});
  if(id==="vVo2"){const p=prof(),g=p.sex!=="w"&&p.dob&&VO2R[Math.floor((pd(today())-pd(p.dob))/315576e5/10)];return g?up(g):null}
  if(id==="vHrr")return up([12,20,30]);
  if(id==="vBal")return{b:[0],l:[["Defizit","orange"],["Überschuss","green"]]};
  const N={vRhr:["rhr","niedrig","blue","erhöht","orange"],vSl:["sl","kurz","orange","lang","blue"],vResp:["resp","niedrig","blue","erhöht","orange"],vTemp:["temp","niedrig","blue","erhöht","orange"],vSpo:["spo2","niedrig","orange","hoch","blue"],vShr:["shr","niedrig","blue","erhöht","orange"]}[id];
  if(N){const[k,a,ca,z,cz]=N,x=vKeys().filter(d=>+HL.vit[d][k]>0),d=x[x.length-1],s=d&&band(k,d);return s?{b:s,l:[[a,ca],["normal","green"],[z,cz]]}:null}
  if(id==="vHrv"){const x=vKeys().filter(d=>+HL.vit[d].hrv>0),d=x[x.length-1],s=d&&hrvBand(d);return s?{b:s,l:[["niedrig","orange"],["normal","green"],["hoch","blue"]]}:null}
  return null}
function rngBtns(id,n){const fig=$("#"+id).parentElement;
  if(!fig.parentElement.querySelector(`.rng [data-c="${id}"]`))fig.insertAdjacentHTML("afterend",`<div class="seg rng" role="group" aria-label="Zeitraum">${RNG.map(([l,d])=>`<button data-r="${d}" data-c="${id}">${l}</button>`).join("")}</div>`);
  document.querySelectorAll(`[data-c="${id}"]`).forEach(b=>b.setAttribute("aria-pressed",+b.dataset.r===n))}
function paceTrend(id,R,empty){TR[id]=[R,empty,paceTrend];const n=ls.get("kt.rng",{})[id]||365;rngBtns(id,n);paceChart($("#"+id),R.filter(x=>x.date>addD(today(),-n)),empty)}
const STEP={vVo2:2,vRhr:5,vShr:5,vHrr:5,vDip:5,vHrv:10,vSl:1,vBal:2,vResp:1,vTemp:.5,vSpo:1,kgc:.5,vTimes:60};
// Achse auf Vielfachen des Schritts, höchstens 6 Abschnitte
function axis(mn,mx,s,max=6){let lo,hi;for(;;s*=2){lo=Math.floor(mn/s+1e-9)*s;hi=Math.ceil(mx/s-1e-9)*s;if(hi-lo<2*s){hi+=s;if(hi-lo<2*s)lo-=s}if((hi-lo)/s<=max+1e-9)return[lo,hi,s]}}
// Schlafzeiten: je Nacht ein Balken von Einschlafen bis Aufwachen
function times(id,R){TR[id]=[R,null,times];const t=today(),svg=$("#"+id),c=svg.closest(".card"),fig=svg.parentElement,n=ls.get("kt.rng",{})[id]||30;
  if(!c.querySelector(".big"))fig.insertAdjacentHTML("beforebegin",'<div class="big"></div>');
  rngBtns(id,n);svg._p=null;
  let K=R.filter(k=>k[0]>addD(t,-n));const last=K[K.length-1],av=i=>K.reduce((s,k)=>s+k[i],0)/K.length;
  c.querySelector(".big").innerHTML=`<b>${last&&last[0]===t?clk(last[1])+" – "+clk(last[2]):"–"}</b>${K.length?`<span>Ø ${clk(av(1))} – ${clk(av(2))}</span>`:""}`;
  const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  if(!K.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Keine Daten im Zeitraum</text>`;return}
  if(n>91){const w={};K.forEach(k=>(w[monday(k[0])]=w[monday(k[0])]||[]).push(k));K=Object.keys(w).sort().map(d=>[d,...[1,2].map(i=>w[d].reduce((s,k)=>s+k[i],0)/w[d].length)])}
  const[lo,hi,st]=axis(Math.min(...K.map(k=>k[1])),Math.max(...K.map(k=>k[2])),STEP[id],12),L=8,Rr=40,T=18,B=22,iw=W-L-Rr,ih=H-T-B;
  const bw=iw/(n>91?n/7:n),X=d=>L+Math.min(iw-bw,Math.max(0,(+pd(d)-+pd(addD(t,1-n)))/864e5/n*iw)),Y=v=>T+(v-lo)/(hi-lo)*ih;
  let g="";for(let v=lo;v<=hi+st/2;v+=st)g+=`<line x1="0" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--line)"/><text x="${W}" y="${Y(v)-4}" text-anchor="end">${clk(v)}</text>`;
  K.forEach(k=>g+=`<rect x="${X(k[0])+bw*.15}" y="${Y(k[1])}" width="${Math.max(1.5,bw*.7)}" height="${Math.max(1,Y(k[2])-Y(k[1]))}" rx="2" style="fill:#6a5ae0;opacity:${k[0]===t?1:.7}"/>`);
  [0,1,2,3].forEach(i=>{const d=addD(t,Math.round((1-n)*(3-i)/3));g+=`<text x="${L+iw*i/3}" y="${H-5}" text-anchor="${i?i<3?"middle":"end":"start"}">${esc(pd(d).toLocaleDateString("de-AT",{day:"numeric",month:"short"}))}</text>`});
  svg.innerHTML=g;svg._p=K.map(k=>[X(k[0])+bw/2,Y(k[1]),(n>91?"Wo. ":"")+fd(k[0])+": "+clk(k[1])+" – "+clk(k[2])])}
function trend(id,K,u){TR[id]=[K,u];$("#"+id)._p=null;
  const t=today(),svg=$("#"+id),c=svg.closest(".card"),fig=svg.parentElement,n=ls.get("kt.rng",{})[id]||91;
  if(!c.querySelector(".big"))fig.insertAdjacentHTML("beforebegin",'<div class="big"></div>');
  rngBtns(id,n);
  K=K.filter(k=>k[0]>addD(t,-n));
  const last=K[K.length-1],col=TC[id];
  const F=FM[id]||d1;
  const unr=/^(vVo2|vHrr|kgc)$/.test(id),kopf=last&&(unr||last[0]===t);
  const R=K.map(k=>k[1]);let wk="";
  let sub=R.length?`<span>Tief ${F(Math.min(...R))} · Ø ${F(R.reduce((s,v)=>s+v,0)/R.length)} · Hoch ${F(Math.max(...R))}</span>`:"";
  if(id==="kgc"){const m=(a,b)=>{const L=TR.kgc[0].filter(x=>x[0]>addD(t,-a)&&x[0]<=addD(t,-b));return L.length?L.reduce((s,x)=>s+x[1],0)/L.length:null},x=m(7,0),y=m(35,28),q=x!=null&&y!=null?(x-y)/4:null;
    wk=" · "+(q==null?"–":(q>0?"+":"")+q.toLocaleString("de-AT",{maximumFractionDigits:2}))+" kg/Woche"}
  c.querySelector(".big").innerHTML=(kopf?`<b>${F(last[1])}<small>${esc(u)}</small></b>${unr?`<span>${esc(fd(last[0]))+wk}</span>`:""}`:"<b>–</b>")+sub;
  const W=svg.clientWidth,H=svg.clientHeight;if(!W)return;
  if(!K.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">Keine Daten im Zeitraum</text>`;return}
  if(n>91){const w={};K.forEach(([d,v])=>(w[monday(d)]=w[monday(d)]||[]).push(v));K=Object.keys(w).sort().map(d=>[d,w[d].reduce((a,b)=>a+b,0)/w[d].length])}
  const vs=K.map(k=>k[1]),Z=zones(id);let mn=Math.min(...vs),mx=Math.max(...vs);
  if(Z){const a=Z.b.find(v=>v>mx),b=[...Z.b].reverse().find(v=>v<mn);if(a!=null)mx=a;if(b!=null)mn=b}
  if(id==="vBal"){mn=Math.min(mn,0);mx=Math.max(mx,0)}
  const[lo,hi,st]=axis(mn,mx,STEP[id]),L=8,Rr=40,T=18,B=22,iw=W-L-Rr,ih=H-T-B;
  const t0=+pd(addD(t,1-n)),t1=+pd(t),X=d=>L+Math.max(0,(+pd(d)-t0)/(t1-t0))*iw,Y=v=>T+(hi-v)/(hi-lo)*ih;
  let g=`<defs><linearGradient id="g${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".28"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient></defs>`;
  if(Z)Z.l.forEach(([w,c],i)=>{const a=Math.max(lo,i?Z.b[i-1]:lo),b=Math.min(hi,i<Z.b.length?Z.b[i]:hi);if(b<=a)return;const y=Y(b),h=Y(a)-y;
    g+=`<rect x="0" y="${y}" width="${W}" height="${h}" style="fill:var(--${c});opacity:.09"/>`+(h>=13?`<text x="2" y="${y+11}" style="fill:var(--${c});font-size:11px;font-weight:600">${w}</text>`:"")});
  for(let v=lo;v<=hi+st/2;v+=st)(g+=`<line x1="0" x2="${W}" y1="${Y(v)}" y2="${Y(v)}" stroke="${id==="vBal"&&!v?"var(--mut)":"var(--line)"}"/><text x="${W}" y="${Y(v)-4}" text-anchor="end">${F(v)}</text>`);
  const P=K.map(k=>[X(k[0]),Y(k[1])]),line=P.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join(""),e=P[P.length-1],r=P.length>45?2.2:4;
  g+=`<path d="${line}L${e[0]},${H-B}L${P[0][0]},${H-B}Z" fill="url(#g${id})"/><path d="${line}" fill="none" stroke="${col}" stroke-width="${r<4?2:3}" stroke-linejoin="round" stroke-linecap="round"/>`;
  if(id==="kgc"&&n<=91){const all7=TR[id][0];g+=`<path d="${K.map((k,i)=>{const w=all7.filter(x=>x[0]<=k[0]&&x[0]>addD(k[0],-7));return(i?"L":"M")+P[i][0].toFixed(1)+","+Y(w.reduce((s,x)=>s+x[1],0)/w.length).toFixed(1)}).join("")}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="5 4"/>`}
  g+=P.slice(0,-1).map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#fff" stroke="${col}" stroke-width="${r<4?1.5:2.5}"/>`).join("")+`<circle cx="${e[0]}" cy="${e[1]}" r="10" fill="${col}" opacity=".22"/><circle cx="${e[0]}" cy="${e[1]}" r="5.5" fill="${col}" stroke="#fff" stroke-width="2"/>`;
  [0,1,2,3].forEach(i=>{const d=addD(t,Math.round((1-n)*(3-i)/3));g+=`<text x="${L+iw*i/3}" y="${H-5}" text-anchor="${i?i<3?"middle":"end":"start"}">${esc(pd(d).toLocaleDateString("de-AT",{day:"numeric",month:"short"}))}</text>`});
  svg.innerHTML=g;svg._p=K.map((k,i)=>[P[i][0],P[i][1],(n>91?"Wo. ":"")+fd(k[0])+": "+F(k[1])+u])}
document.addEventListener("click",e=>{const b=e.target.closest("[data-r][data-c]");if(!b)return;const r=ls.get("kt.rng",{}),c=b.dataset.c,[x,y,f]=TR[c];r[c]=+b.dataset.r;ls.set("kt.rng",r);(f||trend)(c,x,y)});
const VIT=[["vRhr","rhr",""],["vHrv","hrv"," ms"],["vSl","sl"," h"],["vResp","resp",""],["vTemp","temp"," °C"],["vSpo","spo2"," %"],["vShr","shr"," bpm"],["vDip","dip"," %"]];
function renderKg(){const K=HL.kgs||[];$("#kgcd").style.display=K.length?"":"none";if(K.length)trend("kgc",K," kg")}
function renderVit(){const V=HL.vit||{},ks=Object.keys(V).sort(),has=["resp","temp","spo2"].filter(k=>ks.some(d=>V[d][k]));["resp","temp","spo2"].forEach(k=>$("#"+k+"C").style.display=has.includes(k)?"":"none");VIT.forEach(([id,k,u])=>trend(id,ks.filter(d=>V[d][k]).map(d=>[d,+V[d][k]]),u));
  ["shr","dip"].forEach(k=>$("#"+k+"C").style.display=ks.some(d=>V[d][k]!=null)?"":"none");
  times("vTimes",ks.filter(d=>V[d].bed!=null&&V[d].inbed).map(d=>[d,+V[d].bed,+V[d].bed+V[d].inbed*60]));
  // Schlafbilanz: Summe der letzten 7 Nächte gegenüber 8 h, ab 4 Nächten
  trend("vBal",ks.map(d=>{const L=ks.filter(x=>x<=d&&x>addD(d,-7)&&V[x].sl);return V[d].sl&&L.length>=4?[d,L.reduce((s,x)=>s+(V[x].sl-8),0)]:null}).filter(Boolean)," h")}
const roK=new ResizeObserver(()=>{renderKg();renderVit()});["kgc","vRhr","vHrv","vSl","vResp","vTemp","vSpo","vTimes","vBal","vShr","vDip"].forEach(i=>roK.observe($("#"+i)));
function renderO(){
  const mon=monday(today()),t=today();let kd=0,pts=0;
  $("#wkT").textContent="KW "+kw(pd(mon));
  $("#wk").innerHTML=WD.map((n,i)=>{const d=addD(mon,i),A=acts().filter(a=>a.date===d&&!/^(Kraft|Core)$/.test(a.type)),sx=day(d).status;
    if(doneOn(d,"kraft"))kd++;pts+=A.reduce((s,a)=>s+(+a.min||0)*(a.type==="Lauf"||a.type==="HIIT"?2:1),0);
    const ok=!!dayDid(d),walk=!ok&&A.reduce((s,a)=>s+(+a.min||0),0)>=30,st=ok?"ok":walk?"walk":sx==="krank"?"sick":sx?"vac":"";
    return`<div class="wd ${st}${d===t?" now":""}" data-d="${d}" title="${ok?"Training":walk?"Gehen":sx==="krank"?"krank":sx?"Urlaub":""}"><b>${n}</b></div>`}).join("");
  const z=target(),e=Math.round(pts);
  $("#wkS").innerHTML=`<span>Kraft<span class="wkseg">${Array.from({length:z},(_,i)=>`<i${i<kd?' class="on"':""}></i>`).join("")}</span><b class="n">${kd}/${z}</b></span><span>Ausdauer<span class="wkbar"><i style="width:${Math.min(100,e/AMIN*100)}%"></i></span><b class="n">${e>=AMIN?"✓":e+"/"+AMIN}</b></span>`;
}
function kw(d){const x=new Date(d);x.setDate(x.getDate()+3-((x.getDay()+6)%7));const w1=new Date(x.getFullYear(),0,4);return 1+Math.round(((x-w1)/864e5-3+((w1.getDay()+6)%7))/7)}
function paceChart(svg,R,empty){
  const W=svg.clientWidth,H=svg.clientHeight;svg._p=null;
  if(!W)return;if(!R.length){svg.innerHTML=`<text x="${W/2}" y="${H/2}" text-anchor="middle">${empty}</text>`;return}
  const L=44,Rr=8,T=10,B=22,iw=W-L-Rr,ih=H-T-B,t0=+pd(R[0].date),t1=Math.max(+pd(R[R.length-1].date),t0+864e5);
  const ps=R.map(r=>r.p),lo=Math.floor(Math.min(...ps)*4)/4,hi=Math.max(Math.ceil(Math.max(...ps)*4)/4,lo+.5),st=hi-lo>2.5?.5:.25;
  const X=d=>L+(+pd(d)-t0)/(t1-t0)*iw,Y=p=>T+(p-lo)/(hi-lo)*ih;
  let g="";for(let p=Math.ceil(lo/st)*st;p<=hi+1e-9;p+=st)g+=`<line x1="${L}" x2="${W-Rr}" y1="${Y(p)}" y2="${Y(p)}" stroke="var(--line)"/><text x="${L-6}" y="${Y(p)+4}" text-anchor="end">${pfmt(p)}</text>`;
  g+=R.map(r=>`<circle cx="${X(r.date)}" cy="${Y(r.p)}" r="3" fill="color-mix(in srgb,var(--blue) 45%,transparent)"/>`).join("");
  const M={};R.forEach(r=>{const k=r.date.slice(0,7);(M[k]=M[k]||[]).push(r.p)});
  const pts=Object.entries(M).sort().map(([k,v])=>[X(k+"-15"),Y(v.reduce((a,b)=>a+b,0)/v.length)]);
  g+=`<path d="${pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join("")}" fill="none" stroke="var(--blue)" stroke-width="2.5"/>`+pts.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="4" fill="var(--blue)"/>`).join("");
  const ks=Object.keys(M).sort(),ev=Math.ceil(ks.length/(W<520?4:7));ks.forEach((k,i)=>{if((ks.length-1-i)%ev===0){const xx=Math.min(Math.max(X(k+"-15"),L+14),W-Rr-14);g+=`<text x="${xx}" y="${H-6}" text-anchor="middle">${esc(pd(k+"-01").toLocaleDateString("de-AT",{month:"short"}).replace(".",""))}</text>`}});
  svg.innerHTML=g;svg._p=R.map(r=>[X(r.date),Y(r.p),fd(r.date)+": "+pfmt(r.p)+" /km"]);
}
function renderZ(){
  const R=z2Runs(),a=z2Avg(R,addD(today(),-30),today());
  $("#z2h").textContent=a?"30 Tage "+pfmt(a)+"/km":"";
  paceTrend("z2c",R,"Noch keine Zone-2-Läufe");
}
function renderWP(){$("#vWz").textContent=target()+" × Kraft";$("#wK").value=target();$("#wA").value=AMIN;$("#wplan").innerHTML=week().map((t,i)=>`<label class="fl">${WD[i]}<select data-wd="${i}">${Object.entries(WT).map(([k,v])=>`<option value="${k}"${k===t?" selected":""}>${v}</option>`).join("")}</select></label>`).join("")}
$("#wK").addEventListener("change",e=>{TARGET=+e.target.value;savePlan()});$("#wA").addEventListener("change",e=>{AMIN=+e.target.value;savePlan()});
$("#wplan").addEventListener("change",e=>{const s=e.target.closest("[data-wd]");if(!s)return;const w=week().slice();w[+s.dataset.wd]=s.value;WEEK=w;savePlan()});

/* ---------- Plan & Profil ---------- */
function renderP(){
  const P=plan(),p=prof();
  [["#pDob","dob"],["#pSex","sex"],["#pCm","cm"],["#pKg","kg"],["#pZ2","z2"],["#pMax","hfmax"],["#pGoal","goal"],["#pProt","prot"],["#pT5","t5"]].forEach(([s,k])=>{if(document.activeElement!==$(s))$(s).value=p[k]??""});
  $("#pMax").placeholder=DEFPROF.hfmax;
  const dob=p.dob&&pd(p.dob),now=new Date(),kn=kgNow();
  $("#vProf").textContent=[dob?now.getFullYear()-dob.getFullYear()-(now<new Date(now.getFullYear(),dob.getMonth(),dob.getDate())?1:0)+" Jahre":"",p.cm?fmt(p.cm)+" cm":"",fmt(+(kn?kn.v:p.kg))+" kg"].filter(Boolean).join(" · ");
  $("#vEx").textContent=P.length;
  const kh=[IMP.kg,HL.kg].filter(Boolean).sort((a,b)=>a.d<b.d?1:-1)[0];$("#pWt").textContent=kh?"Health: "+fmt(kh.v)+" kg am "+fd(kh.d)+", der neuere Wert zählt.":"Gewicht aus Health, sobald vorhanden.";
  $("#plan").innerHTML=["kraft","core"].map(t=>`<h3 class="pgh">${TYPN[t]}</h3>`+P.map((q,i)=>[q,i]).filter(([q])=>grp(q)===t).map(([q,i])=>`<div class="pl" data-i="${i}"><b>${esc(q.n)}</b><button class="ib u" data-a="g" aria-label="In andere Einheit verschieben">${t==="kraft"?"→ Core":"→ Kraft"}</button><button class="ib u" data-a="u" aria-label="Einheit umschalten">${esc(q.u)}</button><button class="ib" data-a="up" aria-label="Nach oben"${i?"":" disabled"}>${IC.up}</button><button class="ib" data-a="dn" aria-label="Nach unten"${i<P.length-1?"":" disabled"}>${IC.dn}</button><button class="ib" data-a="x" aria-label="Entfernen">${IC.x}</button></div>`).join("")).join("");
  const N=exNames();$("#allEx").innerHTML=N.map(n=>`<option value="${esc(n)}">`).join("");
  const raw=new Set();HIST.concat(OWN).forEach(s=>s.items.forEach(i=>raw.add(i.ex)));
  $("#alFrom").innerHTML=[...raw].filter(n=>!ALIAS[n]).sort().map(n=>`<option>${esc(n)}</option>`).join("");
  $("#alTo").innerHTML=N.map(n=>`<option>${esc(n)}</option>`).join("");
  $("#alList").innerHTML=Object.keys(ALIAS).length?"<table><tbody>"+Object.entries(ALIAS).map(([a,b])=>`<tr><td>${esc(a)} → ${esc(b)}</td><td class="n"><button class="lnk" data-al="${esc(a)}">aufheben</button></td></tr>`).join("")+"</tbody></table>":"";
}
["#pDob","#pSex","#pCm","#pKg","#pZ2","#pMax","#pGoal","#pProt","#pT5"].forEach(s=>$(s).addEventListener("change",()=>{const n=v=>+String(v).replace(",",".");
  PROF={t5:$("#pT5").value.trim(),dob:$("#pDob").value,sex:$("#pSex").value,cm:n($("#pCm").value),kg:n($("#pKg").value),z2:n($("#pZ2").value),hfmax:n($("#pMax").value)||null,goal:+$("#pGoal").value,prot:n($("#pProt").value),kgSet:s==="#pKg"?today():(PROF?.kgSet||"")};savePlan()}));
$("#plan").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const i=+b.closest(".pl").dataset.i,P=plan().map(q=>({...q}));
  if(b.dataset.a==="u"){P[i].u=P[i].u==="Wdh"?"Sek":"Wdh";P[i].uSet=true}
  if(b.dataset.a==="g")P[i].g=grp(P[i])==="kraft"?"core":"kraft";
  if(b.dataset.a==="up")[P[i-1],P[i]]=[P[i],P[i-1]];
  if(b.dataset.a==="dn")[P[i+1],P[i]]=[P[i],P[i+1]];
  if(b.dataset.a==="x"){if(!b.classList.contains("warn")){b.classList.add("warn");b.textContent="Löschen?";return}P.splice(i,1)}
  PLAN=P;savePlan()});
$("#newBtn").addEventListener("click",()=>{const n=$("#newEx").value.trim();if(!n||plan().some(q=>q.n===n))return;PLAN=plan().concat([{n,u:/plank|carry/i.test(n)?"Sek":"Wdh",g:$("#newG").value}]);$("#newEx").value="";savePlan()});
$("#alBtn").addEventListener("click",()=>{const a=$("#alFrom").value,b=$("#alTo").value;if(!a||!b||a===b)return;ALIAS={...ALIAS,[a]:b};PLAN=plan();savePlan()});
$("#alList").addEventListener("click",e=>{const b=e.target.closest("[data-al]");if(!b)return;const n={...ALIAS};delete n[b.dataset.al];ALIAS=n;PLAN=plan();savePlan()});

$("#exSeg").addEventListener("click",e=>{const b=e.target.closest("[data-ex]");if(!b)return;
  document.querySelectorAll("#exSeg button").forEach(x=>x.setAttribute("aria-pressed",x===b));
  document.querySelectorAll("[data-exp]").forEach(x=>x.classList.toggle("off",x.dataset.exp!==b.dataset.ex))});

$("#auSeg").addEventListener("click",e=>{const b=e.target.closest("[data-au]");if(!b)return;
  document.querySelectorAll("#auSeg button").forEach(x=>x.setAttribute("aria-pressed",x===b));
  document.querySelectorAll("[data-aup]").forEach(x=>x.classList.toggle("off",x.dataset.aup!==b.dataset.au))});

/* ---------- Schuhe ---------- */
const DEFSHOES=[{id:"s1",n:"Hoka Challenger 8",t:"Gehen outdoor",ab:"2026-07-17",bis:"2026-11-25",lim:1000,km0:0},{id:"s2",n:"Brooks Ghost 17",t:"Lauf",ab:"2026-06-01",bis:"",lim:700,km0:0},{id:"s3",n:"Adidas Terrex Free Hiker SL GTX",t:"Gehen outdoor",ab:"2026-11-26",bis:"",lim:1000,km0:0},{id:"s4",n:"Salomon Sense Ride 5",t:"Gehen indoor",ab:"2025-08-05",bis:"",lim:1000,km0:0}];
const shoeList=()=>(SHOES||DEFSHOES).map(s=>s.t==="Gehen"?{...s,t:"Gehen outdoor"}:s.id==="s4"&&s.ab==="2025-12-19"?{...s,ab:"2025-08-05"}:s);
const ioOf=a=>SHIO[a.id]||a.io||"out";
const kindOf=a=>a.type==="Lauf"?"Lauf":a.type==="Wandern"?"Gehen outdoor":a.type==="Gehen"?(ioOf(a)==="in"?"Gehen indoor":"Gehen outdoor"):null;
// passende Schuhe am Datum, Vorrang: jüngstes Startdatum bzw. "Standard seit"
function shoesAt(k,d){const key=s=>s.sd&&s.sd<=d?s.sd:s.ab;return shoeList().filter(s=>s.t===k&&s.ab<=d&&(!s.bis||d<=s.bis)).sort((x,y)=>key(x)<key(y)?1:-1)}
function shoeFor(a){const k=kindOf(a);if(!k)return null;const sel=SHSEL[a.id];if(sel==="-")return null;return shoeList().find(s=>s.id===sel)||shoesAt(k,a.date)[0]||null}
function saveShoes(L,o={}){SHOES=L;if(o.io)SHIO=o.io;if(o.sel)SHSEL=o.sel;if(o.hide)HIDE=o.hide;renderAll();if($("#acD").open&&shown)actShow(...shown);put("shoes",{kind:"shoes",list:L,io:SHIO,sel:SHSEL,hide:HIDE,saved:Date.now()})}
document.addEventListener("click",e=>{const b=e.target.closest("[data-io],[data-ah]");if(!b)return;
  if(b.dataset.ah){if(!b.classList.contains("warn")){b.classList.add("warn");b.textContent="Wirklich?";return}return saveShoes(shoeList(),{hide:[...HIDE,b.dataset.ah]})}
  const id=b.dataset.io,a=acts().find(x=>x.id===id);if(!a)return;
  saveShoes(shoeList(),{io:{...SHIO,[id]:ioOf(a)==="in"?"out":"in"}})});
document.addEventListener("change",e=>{const b=e.target.closest("[data-ss]");if(b)saveShoes(shoeList(),{sel:{...SHSEL,[b.dataset.ss]:b.value}})});
const SHOEP='<path d="M3 18h18v-3l-7-2-3-6-3 3H3z"/>';
function renderShoes(){const A=acts().filter(a=>a.km),t=today(),w8=addD(t,-56);
  $("#shoes").innerHTML=shoeList().slice().sort((x,y)=>(!!x.bis-!!y.bis)||(x.ab<y.ab?1:-1)).map(s=>{const L=A.filter(a=>shoeFor(a)?.id===s.id),km=(+s.km0||0)+L.reduce((x,a)=>x+ +a.km,0),lim=+s.lim||700,q=km/lim;
    const wk=L.filter(a=>a.date>=w8).reduce((x,a)=>x+ +a.km,0)/Math.min(8,Math.max(1,(pd(t)-pd(s.ab>w8?s.ab:w8))/6048e5)),rest=Math.max(0,lim-km);let eta="";
    if(!s.bis&&q<1&&wk>0){const d=pd(addD(t,Math.round(rest/wk*7)));eta=", ca. "+String(d.getMonth()+1).padStart(2,"0")+"/"+d.getFullYear()}
    const std=!s.bis&&shoesAt(s.t,t)[0]?.id===s.id,c=q>=1?"over":q>=.7?"mid":"ok",st=s.bis?"ausgemustert":q>=1?"tauschen":q>=.7?"bald tauschen, noch "+int(rest)+" km"+eta:"gut, noch "+int(rest)+" km"+eta;
    return`<div class="shoe"><div class="ah"><span class="aic a-orange">${SVG(SHOEP)}</span><div class="at"><b>${esc(s.n)}</b>${std?'<em>Standard</em>':""}<span>${esc(s.t)}, ${esc(fd(s.ab))}${s.bis?"–"+esc(fd(s.bis)):""}</span></div></div><div class="meter"><i class="${s.bis?"":c}" style="width:${Math.min(100,q*100)}%"></i></div><div class="split"><span class="n">${fmt(Math.round(km*10)/10)} / ${int(lim)} km</span><span class="${s.bis?"":"t-"+c}">${esc(st)}</span></div><div class="row" style="justify-content:flex-end">${std?"":`<button class="lnk" data-shs="${esc(s.id)}">als Standard</button>`}${s.bis?"":`<button class="lnk" data-sho="${esc(s.id)}">ausmustern</button>`}<button class="lnk" data-shd="${esc(s.id)}">löschen</button></div></div>`}).join("")||'<p class="ago">Noch keine Schuhe.</p>';
  $("#vSh").textContent=shoeList().filter(x=>!x.bis).length;
  if(!$("#shAb").value)$("#shAb").value=t}
$("#shoes").addEventListener("click",e=>{const o=e.target.closest("[data-sho]"),d=e.target.closest("[data-shd]"),sd=e.target.closest("[data-shs]");
  if(sd)return saveShoes(shoeList().map(s=>s.id===sd.dataset.shs?{...s,sd:today(),bis:""}:s));
  if(o)return saveShoes(shoeList().map(s=>s.id===o.dataset.sho?{...s,bis:addD(today(),-1)}:s));
  if(d){if(!d.classList.contains("warn")){d.classList.add("warn");d.textContent="Wirklich löschen?";return}saveShoes(shoeList().filter(s=>s.id!==d.dataset.shd))}});
$("#shAdd").addEventListener("click",()=>{const n=$("#shN").value.trim();if(!n)return $("#shN").focus();const t=$("#shT").value,v=x=>+String(x).replace(",",".")||0;
  const ab=$("#shAb").value||today(),old=shoesAt(t,ab)[0],ns={id:"s"+Date.now(),n,t,ab,bis:"",lim:v($("#shLim").value)||(t==="Lauf"?700:1000),km0:v($("#shK0").value)};
  if(!$("#shStd").checked&&old)ns.sd=addD(ab,-1);
  saveShoes([...shoeList().map(s=>!ns.sd||s.id!==old?.id?s:{...s,sd:ab}),ns]);$("#shN").value=$("#shLim").value=$("#shK0").value=""});
$("#shT").addEventListener("change",()=>$("#shLim").placeholder=$("#shT").value==="Lauf"?"700":"1000");

/* ---------- Apple-Health-Import ---------- */
function typeDe(t){t=String(t||"");return/strength|kraft/i.test(t)?"Kraft":/core/i.test(t)?"Core":/running|lauf/i.test(t)?"Lauf":/walking|hiking|gehen|wandern/i.test(t)?"Gehen":/cycling|\brad/i.test(t)?"Rad":/interval|hiit|cross|intervall/i.test(t)?"HIIT":/volley/i.test(t)?"Volleyball":/swim|schwimm/i.test(t)?"Schwimmen":"Sonstiges"}

/* ---------- Statistik-Bereiche ---------- */
function stShow(g){ls.set("kt.sp",g);document.querySelectorAll("#stSeg button").forEach(b=>b.setAttribute("aria-pressed",b.dataset.sp===g));
  document.querySelectorAll("#verlauf [data-grp]").forEach(e=>e.classList.toggle("off",e.dataset.grp!==g))}
$("#stSeg").addEventListener("click",e=>{const b=e.target.closest("[data-sp]");if(b)stShow(b.dataset.sp)});
function go(to){const id=to.split(":")[1];stShow($("#"+id).closest("[data-grp]").dataset.grp);location.hash="verlauf";setTimeout(()=>$("#"+id).closest(".card").scrollIntoView({block:"start"}),80)}
$("#heute").addEventListener("click",e=>{const b=e.target.closest("[data-go]");if(b)go(b.dataset.go)});
$("#er").addEventListener("keydown",e=>{const b=e.target.closest("[data-go]");if(b&&(e.key==="Enter"||e.key===" ")){e.preventDefault();go(b.dataset.go)}});
stShow(ls.get("kt.sp","h"));

/* ---------- Routing & Start ---------- */
const views=["heute","training","ausdauer","essen","verlauf","uebungen"];
function route(){const v=views.includes(location.hash.slice(1))?location.hash.slice(1):"heute";document.body.dataset.tab=v;requestAnimationFrame(tint);
  views.forEach(x=>$("#"+x).classList.toggle("on",x===v));document.querySelectorAll("nav a,.gear").forEach(a=>a.getAttribute("href")==="#"+v?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  draw(v);window.scrollTo(0,0);requestAnimationFrame(()=>window.scrollTo(0,0))}
addEventListener("hashchange",route);
// Gezeichnet wird nur der sichtbare Reiter, die anderen beim Wechsel
let dirty=new Set(),drawn="";
function draw(v){
  if(!dirty.delete(v))return;
  const F={heute:[renderEr,renderLP,renderFit,renderO,renderT],training:[renderT,renderV],ausdauer:[renderFit,renderA,renderZ,renderShoes],essen:[renderH],verlauf:[renderSt,renderFit,renderKg,renderVit,renderSp,renderV],uebungen:[renderP,renderWP]}[v];
  actsM=null;drawing=true;try{F.forEach(f=>f())}finally{drawing=false;actsM=null}
}
// Statusleiste in der Farbe des Reiters
function tint(){const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(document.body).getPropertyValue("--c").trim()}
function renderAll(){Z2P=undefined;drawn=today();status();dirty=new Set(views);draw(document.body.dataset.tab)}
function local(){mode="local";absorb(Object.entries(ls.get("kt.own",{})));fresh();status();renderAll()}

draft=ls.get("kt.draft",null);
if(!draft||!Array.isArray(draft.items))newDraft();
route();renderAll();
fetch("history.json").then(r=>r.json()).then(j=>{HIST=j;fresh();renderAll()}).catch(()=>{});
absorb(Object.entries(ls.get("kt.own",{})));fresh();renderAll();pull();
addEventListener("online",()=>{flush();pull()});
document.addEventListener("visibilitychange",()=>{if(!document.hidden)pull()});
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
function gsUI(){const g=GS()||{};$("#gsUrl").value=g.url||"";$("#gsCode").value=g.code||""}
gsUI();
$("#bkGo").addEventListener("click",async()=>{const o=ls.get("kt.own",{}),n=Object.keys(o).length,f=new File([JSON.stringify({v:1,at:Date.now(),docs:o})],"fitness-sicherung-"+today()+".json",{type:"application/json"});
  try{if(navigator.canShare&&navigator.canShare({files:[f]}))await navigator.share({files:[f]});else{const a=document.createElement("a");a.href=URL.createObjectURL(f);a.download=f.name;a.click()}$("#bkMsg").textContent=n+" Einträge gesichert"}catch(e){}});
$("#bkIn").addEventListener("click",()=>$("#bkF").click());
$("#bkF").addEventListener("change",async e=>{const f=e.target.files[0];e.target.value="";if(!f)return;
  try{const d=JSON.parse(await f.text()).docs,E=Object.entries(d||{}).filter(([,v])=>v&&typeof v==="object");if(!E.length)throw 0;
    if(!confirm(E.length+" Einträge wiederherstellen? Vorhandene mit gleicher Kennung werden überschrieben."))return;
    E.forEach(([id,doc])=>queue(id,{doc:{...doc,saved:Date.now()},raw:true}));absorb(Object.entries(ls.get("kt.own",{})));renderAll();$("#bkMsg").textContent=E.length+" Einträge wiederhergestellt"}
  catch(x){$("#bkMsg").textContent="Datei nicht lesbar"}});
$("#gsGo").addEventListener("click",()=>{const url=$("#gsUrl").value.trim().split("?")[0],code=$("#gsCode").value.trim();if(!/^https:\/\/script\.google\.com\//.test(url)||!code){$("#gsMsg").textContent="Web-App-Adresse und Code eingeben";return}ls.set("kt.gs",{url,code});$("#gsMsg").textContent="";mode="load";status();pull().then(()=>{$("#gsMsg").textContent=mode==="db"?"Verbunden":mode==="code"?"Code stimmt nicht":"Keine Verbindung"})});
}
