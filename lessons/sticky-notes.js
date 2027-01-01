/* Sticky notes for every lesson. Add <script src="sticky-notes.js" defer></script> before </body>.
   Notes stay in this browser only (localStorage), separately for each lesson.
   On the main site (index.html) data-only lists the lesson pages that get notes, by address after #. */
(()=>{
const ONLY=(document.currentScript&&document.currentScript.dataset.only||'').split(',').filter(Boolean),here=()=>location.hash.slice(1),on=()=>!ONLY.length||ONLY.includes(here()),
key=()=>'notes:'+(ONLY.length?here():(location.pathname.split('/').pop()||'index').replace('.html','')),COL=['#fbeb9b','#d9d0f3','#d5dcb0','#f7c6d6'],CN=['yellow','lilac','green','pink'];
let N=[],hidden=false,ok=true;
const load=()=>{N=[];hidden=false;try{const d=JSON.parse(localStorage.getItem(key())||'{}');N=Array.isArray(d.n)?d.n:[];hidden=!!d.h}catch(e){ok=false}};
const save=()=>{try{localStorage.setItem(key(),JSON.stringify({n:N,h:hidden}));ok=true}catch(e){ok=false}};
const css=document.createElement('style');css.textContent=`
#sn-bar{position:fixed;left:16px;bottom:16px;z-index:70;display:flex;gap:8px;flex-wrap:wrap;max-width:calc(100vw - 32px);font:500 16px/1.2 Outfit,system-ui,sans-serif}
#sn-bar button,#sn-toast button{font:inherit;min-height:44px;padding:0 16px;border-radius:999px;border:1px solid #324b3e;background:#fff;color:#324b3e;cursor:pointer;box-shadow:0 1px 6px rgba(0,0,0,.1)}
#sn-bar .add{background:#fbeb9b;color:#3b2a35;border-color:#3b2a35}#sn-bar button:hover{background:#324b3e;color:#fff}#sn-bar [hidden]{display:none}
#sn-layer{position:absolute;left:0;top:0;width:0;height:0;z-index:55}
.sn{position:absolute;width:226px;box-sizing:border-box;color:#3b2a35;box-shadow:0 6px 16px rgba(40,25,35,.22);font:400 17px/1.4 Outfit,system-ui,sans-serif}
.sn-top{display:flex;align-items:center;cursor:grab;touch-action:none;background:rgba(59,42,53,.07)}.sn-top:active{cursor:grabbing}
.sn-top span{flex:1;padding-left:12px;font-size:14px;opacity:.75;user-select:none;-webkit-user-select:none}
.sn-top button{width:40px;height:40px;border:0;background:none;font:400 22px/1 Outfit,system-ui,sans-serif;color:inherit;cursor:pointer}.sn-top button:hover{background:rgba(59,42,53,.12)}
.sn-top i{display:block;width:16px;height:16px;margin:auto;border-radius:50%;border:1px solid #3b2a35}
.sn textarea{display:block;width:100%;box-sizing:border-box;min-height:104px;border:0;background:none;color:inherit;font:inherit;padding:10px 12px 14px;resize:none;overflow:hidden}.sn textarea::placeholder{color:#3b2a35;opacity:.6}
.sn :focus-visible,#sn-bar :focus-visible{outline:2px solid #7162a9;outline-offset:1px}
#sn-toast{position:fixed;left:16px;bottom:74px;z-index:71;display:flex;gap:12px;align-items:center;max-width:calc(100vw - 32px);box-sizing:border-box;background:#3b2a35;color:#fff;padding:8px 10px 8px 18px;border-radius:14px;font:400 16px/1.35 Outfit,system-ui,sans-serif}#sn-toast[hidden]{display:none}
@media print{#sn-bar,#sn-layer,#sn-toast{display:none}}`;
document.head.append(css);
/* outside <body>, because the lesson body is zoomed */
const R=document.documentElement,layer=document.createElement('div'),bar=document.createElement('div'),toast=document.createElement('div');
layer.id='sn-layer';bar.id='sn-bar';toast.id='sn-toast';toast.hidden=true;toast.setAttribute('role','status');
bar.innerHTML='<button type="button" class="add">+ Note</button><button type="button" class="tog"></button><button type="button" class="cp">Copy all</button>';
R.append(layer,bar,toast);
const [bAdd,bTog,bCp]=bar.children;let tt;
const say=(m,undo)=>{toast.textContent=m;if(undo){const b=document.createElement('button');b.type='button';b.textContent='Undo';b.onclick=()=>{undo();toast.hidden=true};toast.append(b)}toast.hidden=false;clearTimeout(tt);tt=setTimeout(()=>toast.hidden=true,undo?8000:4500)};
const secs=()=>[...document.querySelectorAll('header.hero,section[id]')];
const spots=()=>ONLY.length?[...document.querySelectorAll('main :is(h1,h2,h3,h4,p,ul,ol,table,figure,details)')].map((c,i)=>['page',i,c]):secs().flatMap(s=>[[s.id||'top',-1,s],...[...((s.querySelector('.room')||s).children)].map((c,i)=>[s.id||'top',i,c])]);
const find=n=>{const s=spots();return (s.find(a=>a[0]===n.s&&a[1]===n.i)||s.find(a=>a[0]===n.s)||s[0]||[0,0,document.body])[2]};
const W=()=>document.documentElement.clientWidth;
const put=(n,el)=>{const r=find(n).getBoundingClientRect();el.style.left=Math.max(4,Math.min(n.x*W(),W()-230))+'px';el.style.top=Math.max(4,r.top+scrollY+n.y)+'px'};
const pin=(n,x,y)=>{let a=spots().filter(q=>q[2].getClientRects().length&&q[2].getBoundingClientRect().top+scrollY<=y).pop()||spots()[0];n.x=x/W();if(a){n.s=a[0];n.i=a[1];n.y=y-(a[2].getBoundingClientRect().top+scrollY)}};
const grow=t=>{t.style.height='auto';t.style.height=t.scrollHeight+'px'};
const ui=()=>{layer.style.display=hidden?'none':'';bTog.hidden=bCp.hidden=!N.length;bTog.textContent=(hidden?'Show':'Hide')+' notes ('+N.length+')'};
const lay=()=>{if(!hidden)[...layer.children].forEach(e=>{const n=N.find(q=>q.id===e.dataset.id);if(n&&!e.dataset.drag)put(n,e)})};
const make=n=>{const e=document.createElement('div');e.className='sn';e.dataset.id=n.id;e.style.background=COL[n.c]||COL[0];
 e.innerHTML='<div class="sn-top" tabindex="0" role="group" aria-label="Move the note with the arrow keys"><span>Drag me</span><button type="button" class="c"><i></i></button><button type="button" class="x" aria-label="Delete the note">×</button></div><textarea aria-label="Note" placeholder="Write here…"></textarea>';
 const h=e.firstChild,t=e.lastChild,c=h.querySelector('.c'),paint=()=>{const k=(n.c+1)%COL.length;e.style.background=COL[n.c];c.firstChild.style.background=COL[k];c.setAttribute('aria-label','Change colour to '+CN[k])};
 paint();t.value=n.t;t.oninput=()=>{n.t=t.value;grow(t);save();if(!ok)say('This browser won’t save notes. Copy them before you close the page.')};
 c.onclick=()=>{n.c=(n.c+1)%COL.length;paint();save()};
 h.querySelector('.x').onclick=()=>{const i=N.indexOf(n);N.splice(i,1);e.remove();save();ui();if(n.t.trim())say('Note deleted.',()=>{N.splice(i,0,n);make(n);save();ui()});else bAdd.focus()};
 h.onpointerdown=v=>{if(v.target.closest('button')||v.button)return;const ox=v.pageX-e.offsetLeft,oy=v.pageY-e.offsetTop;h.setPointerCapture(v.pointerId);e.dataset.drag=1;layer.append(e);
  h.onpointermove=m=>{e.style.left=Math.max(4,Math.min(m.pageX-ox,W()-230))+'px';e.style.top=Math.max(4,m.pageY-oy)+'px'};
  h.onpointerup=h.onpointercancel=()=>{h.onpointermove=h.onpointerup=h.onpointercancel=null;delete e.dataset.drag;pin(n,e.offsetLeft,e.offsetTop);save()}};
 h.onkeydown=v=>{const d={ArrowLeft:[-20,0],ArrowRight:[20,0],ArrowUp:[0,-20],ArrowDown:[0,20]}[v.key];if(!d||v.target!==h)return;v.preventDefault();pin(n,Math.max(4,Math.min(e.offsetLeft+d[0],W()-230)),Math.max(4,e.offsetTop+d[1]));put(n,e);save()};
 layer.append(e);put(n,e);grow(t);return e};
bAdd.onclick=()=>{hidden=false;const k=N.length%4,n={id:Date.now().toString(36)+k,t:'',c:N.length?N[N.length-1].c:0};
 pin(n,Math.max(4,W()-(W()>1000?256:240)-k*14),scrollY+Math.min(innerHeight*.28,220)+k*26);N.push(n);ui();lay();make(n).querySelector('textarea').focus({preventScroll:true});save();
 if(!ok)say('This browser won’t save notes. Copy them before you close the page.')};
bTog.onclick=()=>{hidden=!hidden;save();ui();lay()};
bCp.onclick=async()=>{const name=n=>{if(ONLY.length)return 'Note';const s=secs().find(q=>(q.id||'top')===n.s),h=s&&s.querySelector('h2');return n.s==='top'||!h?'Opening':h.textContent.trim()},all=spots(),pos=n=>all.findIndex(a=>a[0]===n.s&&a[1]===n.i);
 const txt=(ONLY.length?(document.querySelector('main h1')||{}).textContent||document.title:document.title)+'\n\n'+N.filter(n=>n.t.trim()).sort((a,b)=>pos(a)-pos(b)||a.y-b.y).map(n=>name(n)+': '+n.t.trim()).join('\n\n');
 let done=false;try{await navigator.clipboard.writeText(txt);done=true}catch(e){const a=document.createElement('textarea');a.value=txt;a.style.cssText='position:fixed;left:-999px';R.append(a);a.select();try{done=document.execCommand('copy')}catch(x){}a.remove()}
 say(done?'All notes copied. Paste them into a message or a document.':'Copying didn’t work in this browser.')};
const start=()=>{layer.textContent='';toast.hidden=true;const a=on();bar.style.display=a?'':'none';if(a){load();N.forEach(make)}else N=[];ui()};
start();if(ONLY.length)addEventListener('hashchange',()=>setTimeout(()=>{start();setTimeout(lay,300)},60));
addEventListener('resize',lay);addEventListener('load',lay);if(document.fonts)document.fonts.ready.then(()=>{lay();document.querySelectorAll('.sn textarea').forEach(grow)});new ResizeObserver(lay).observe(document.body);
})();
