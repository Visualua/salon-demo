/* Общее для страницы записи и страницы настроек. Формат правок мастера описан в store.py, класс Cat. */
const P=new URLSearchParams(location.search),tg=window.Telegram?.WebApp,$=i=>document.getElementById(i);
const inTg=!!(tg&&tg.platform&&tg.platform!=="unknown");
const esc=s=>String(s).replace(/[&<>"]/g,m=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[m]));
const pad=n=>String(n).padStart(2,"0");
const lum=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*r+.7152*g+.0722*b};
const buzz=()=>{try{tg?.HapticFeedback?.selectionChanged()}catch(e){}};
const SHAPE={
 almond:"M14 150C10 100 20 24 50 8 80 24 90 100 86 150Q84 174 50 174 16 174 14 150Z",
 oval:"M14 150V72C14 30 30 12 50 12 70 12 86 30 86 72V150Q84 174 50 174 16 174 14 150Z",
 square:"M15 150L13 27Q13 13 27 13H73Q87 13 87 27L85 150Q83 174 50 174 17 174 15 150Z"};
function nail(i,c,shape,look,u="n"+i){
  let top="";
  if(look==="french")top=`<rect width="100" height="180" fill="var(--skin)"/><path d="M0 0H100V46Q50 92 0 46Z" fill="${c}"/>`;
  else if(look==="ombre")top=`<rect width="100" height="180" fill="var(--skin)"/><rect width="100" height="180" fill="url(#o${u})"/>`;
  else top=`<rect width="100" height="180" fill="${c}"/>`;
  if(look==="cat")top+=`<rect x="-60" y="${70-i*5}" width="220" height="44" fill="url(#k${u})" transform="rotate(-32 50 90)"/>`;
  return `<svg viewBox="0 0 100 180" style="--a:${(i-2)*15}deg"><defs><clipPath id="${u}"><path d="${SHAPE[shape]}"/></clipPath>
  <linearGradient id="o${u}" x2="0" y2="1"><stop offset=".12" stop-color="${c}"/><stop offset=".85" stop-color="${c}" stop-opacity="0"/></linearGradient>
  <linearGradient id="k${u}" x2="0" y2="1"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".78"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
  <linearGradient id="s${u}"><stop stop-opacity=".2"/><stop offset=".25" stop-opacity="0"/><stop offset=".7" stop-opacity="0"/><stop offset="1" stop-opacity=".3"/></linearGradient></defs>
  <g clip-path="url(#${u})">${top}<rect width="100" height="180" fill="url(#s${u})"/><path d="M28 146C24 104 28 62 41 36" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".62"/><circle cx="29" cy="160" r="3.4" fill="#fff" opacity=".6"/></g></svg>`}

function readDiff(key="c"){try{const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob((P.get(key)||"").replace(/-/g,"+").replace(/_/g,"/")),c=>c.charCodeAt(0))));return d&&typeof d==="object"?d:{}}catch(e){return{}}}
/* salon.json + правки; скрытые остаются с off=true */
function merge(base,d){const j=structuredCloneSafe(base);
  const mix=(list,diff,f)=>{const m=new Map(list.map(x=>[x.id,{...x}]));
    for(const[i,v]of Object.entries(diff||{})){if(!/^\w+$/.test(i))continue;const x=m.get(i)||{id:i,own:true};f(x,v);if(v.n)x.ru=x.uk=x.pl=x.en=String(v.n);x.off=!!v.x;m.set(i,x)}
    return[...m.values()]};
  j.services=mix(j.services,d.s,(x,v)=>{if(+v.p)x.price=+v.p;if(+v.m)x.min=+v.m}).filter(x=>x.min&&x.price);
  j.shades=mix(j.shades,d.c,(x,v)=>{if(/^#[0-9a-f]{6}$/i.test(v.h))x.hex=v.h}).filter(x=>x.hex);
  if(+d.o)j.open=pad(+d.o)+":00";if(+d.e)j.close=pad(+d.e)+":00";if(Array.isArray(d.w))j.closed_weekdays=d.w;return j}
const structuredCloneSafe=x=>JSON.parse(JSON.stringify(x));
function theme(after){const f=()=>document.documentElement.classList.toggle("dark",(P.get("theme")||tg?.colorScheme)==="dark");f();tg?.onEvent?.("themeChanged",()=>{f();after?.()})}

/* Язык: из адреса, а если человек переключил его на странице, помним выбор, пока бот не пришлет новый адрес */
const LANGS={ru:"RU",uk:"UA",pl:"PL",en:"EN"},urlLang=LANGS[P.get("l")]?P.get("l"):"ru";
let L=urlLang;try{const m=JSON.parse(localStorage.getItem("lang")||"0");if(m&&m.from===urlLang&&LANGS[m.to])L=m.to}catch(e){}
function langs(paint){const el=$("langs"),f=()=>{el.innerHTML=Object.entries(LANGS).map(([k,v])=>`<button data-l="${k}" lang="${k}" aria-pressed="${k===L}">${v}</button>`).join("");document.documentElement.lang=L};
  f();el.onclick=e=>{const b=e.target.closest("button");if(!b||b.dataset.l===L)return;L=b.dataset.l;try{localStorage.setItem("lang",JSON.stringify({from:urlLang,to:L}))}catch(e){}buzz();f();paint()}}
