const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const KEY='pocketdeck.v1';let sets=[];
try{const r=localStorage.getItem(KEY);sets=r?JSON.parse(r):[{id:uid(),title:'Spanish basics',cards:[['hola','hello'],['gracias','thank you'],['adiós','goodbye'],['por favor','please'],['agua','water'],['casa','house']].map(([t,d])=>({id:uid(),t,d}))}]}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(sets))}catch{}};
const get=id=>sets.find(s=>s.id===id);
let cleanup=()=>{};
const norm=s=>s.trim().toLowerCase().replace(/\s+/g,' ');

function route(){cleanup();cleanup=()=>{};
  const [,r,id,mode]=location.hash.split('/'),s=get(id);
  if(r==='edit')return edit(s);
  if(r==='set'&&s)return overview(s);
  if(r==='study'&&s&&s.cards.length)return study(s,mode);
  library();}
addEventListener('hashchange',route);route();

function library(){
  const draw=q=>{const list=sets.filter(s=>s.title.toLowerCase().includes(q.toLowerCase()));
    $('#list').innerHTML=list.length?list.map(s=>`<a class="set" href="#/set/${s.id}"><b>${esc(s.title||'Untitled')}</b><span>${s.cards.length} cards</span></a>`).join(''):'<p class="mut">No sets found. Create one to start studying.</p>'};
  app.innerHTML=`<h1>Your sets</h1><div class="bar"><input id="q" class="grow" placeholder="Search sets" aria-label="Search sets"><a class="btn" href="#/edit/new">New set</a></div><div id="list" class="sets"></div>`;
  draw('');$('#q').oninput=e=>draw(e.target.value);}

function overview(s){
  const m=[['flash','Flashcards'],['learn','Learn'],['write','Write'],['match','Match']];
  app.innerHTML=`<h1>${esc(s.title)}</h1><p class="mut">${s.cards.length} cards</p>
  <div class="bar">${m.map(([k,l])=>`<a class="btn" href="#/study/${s.id}/${k}">${l}</a>`).join('')}<span class="grow"></span><a class="btn alt" href="#/edit/${s.id}">Edit</a><button class="btn alt" id="ej">Export JSON</button><button class="btn alt" id="ec">Export CSV</button></div>
  ${s.cards.map(c=>`<div class="row" style="grid-template-columns:1fr 1fr"><span>${esc(c.t)}</span><span class="mut">${esc(c.d)}</span></div>`).join('')}`;
  const dl=(n,t,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([t],{type}));a.download=n;a.click();URL.revokeObjectURL(a.href)};
  const name=s.title.replace(/\W+/g,'-')||'set';
  $('#ej').onclick=()=>dl(name+'.json',JSON.stringify(s,null,2),'application/json');
  $('#ec').onclick=()=>dl(name+'.csv',s.cards.map(c=>[c.t,c.d].map(v=>'"'+v.replace(/"/g,'""')+'"').join(',')).join('\n'),'text/csv');}

function parseLines(txt){return txt.split('\n').map(l=>{l=l.trim();if(!l)return null;
  let p=l.includes('\t')?l.split('\t'):(l.match(/^"((?:[^"]|"")*)","((?:[^"]|"")*)"$/)?.slice(1).map(x=>x.replace(/""/g,'"'))||l.split(/,(.+)/));
  return p[1]?{id:uid(),t:p[0].trim(),d:p[1].trim()}:null}).filter(Boolean)}

function edit(existing){
  const isNew=!existing,w=existing?JSON.parse(JSON.stringify(existing)):{id:uid(),title:'',cards:[{id:uid(),t:'',d:''},{id:uid(),t:'',d:''}]};
  const draw=()=>{app.innerHTML=`<h1>${isNew?'New set':'Edit set'}</h1>
  <label>Title<input id="ti" value="${esc(w.title)}" placeholder="e.g. Biology chapter 4"></label><div class="bar"></div>
  <div id="rows">${w.cards.map((c,i)=>`<div class="row"><input data-i="${i}" data-k="t" value="${esc(c.t)}" placeholder="Term" aria-label="Term ${i+1}"><input data-i="${i}" data-k="d" value="${esc(c.d)}" placeholder="Definition" aria-label="Definition ${i+1}"><button class="btn alt" data-del="${i}" aria-label="Delete card ${i+1}">Delete</button></div>`).join('')}</div>
  <div class="bar"><button class="btn alt" id="add">Add card</button></div>
  <details><summary>Bulk import</summary><p class="mut">One card per line: term, definition (comma or tab separated).</p><textarea id="bulk" rows="5"></textarea><div class="bar"><button class="btn alt" id="imp">Add pasted cards</button></div></details>
  <div class="bar"><button class="btn" id="save">Save set</button><a class="btn alt" href="#/${isNew?'':'set/'+w.id}">Cancel</a>${isNew?'':'<span class="grow"></span><button class="btn danger" id="rm">Delete set</button>'}</div>`;
  $('#ti').oninput=e=>w.title=e.target.value;
  $('#rows').oninput=e=>{const d=e.target.dataset;if(d.k)w.cards[d.i][d.k]=e.target.value};
  $('#rows').onclick=e=>{const i=e.target.dataset.del;if(i!=null){w.cards.splice(i,1);draw()}};
  $('#add').onclick=()=>{w.cards.push({id:uid(),t:'',d:''});draw();app.querySelector('#rows .row:last-child input').focus()};
  $('#imp').onclick=()=>{w.cards.push(...parseLines($('#bulk').value));draw()};
  $('#save').onclick=()=>{w.cards=w.cards.filter(c=>c.t.trim()&&c.d.trim());
    if(!w.title.trim())return alert('Add a title before saving.');
    if(!w.cards.length)return alert('Add at least one card with a term and a definition.');
    const i=sets.findIndex(s=>s.id===w.id);i<0?sets.unshift(w):sets[i]=w;save();location.hash='#/set/'+w.id};
  if($('#rm'))$('#rm').onclick=()=>{if(confirm('Delete this set? This cannot be undone.')){sets=sets.filter(s=>s.id!==w.id);save();location.hash='#/'}}};
  draw();}

function study(s,mode){
  const names={flash:'Flashcards',learn:'Learn',write:'Write',match:'Match'};
  app.innerHTML=`<div class="bar"><a class="btn alt" href="#/set/${s.id}">Back</a><h2 style="margin:0">${esc(s.title)} · ${names[mode]||''}</h2></div><div id="box"></div>`;
  const box=$('#box');({flash,learn:quiz,write:quiz,match}[mode]||flash)(s,box,mode);}

function flash(s,box){
  let deck=[...s.cards],i=0,f=false;
  const draw=()=>{const c=deck[i];
    box.innerHTML=`<p class="center mut">${i+1} / ${deck.length}</p><div class="stage"><div class="card ${f?'flip':''}" id="fc" tabindex="0" role="button" aria-label="Flip card"><div class="face">${esc(c.t)}</div><div class="face back">${esc(c.d)}</div></div></div>
    <div class="bar" style="justify-content:center"><button class="btn alt" id="pv">Previous</button><button class="btn alt" id="sh">Shuffle</button><button class="btn" id="nx">Next</button></div><p class="center mut">Space flips · arrow keys move</p>`;
    $('#fc').onclick=flip;$('#pv').onclick=()=>go(-1);$('#nx').onclick=()=>go(1);$('#sh').onclick=()=>{deck=shuffle(deck);i=0;f=false;draw()}};
  const flip=()=>$('#fc').classList.toggle('flip',f=!f);
  const go=d=>{i=(i+d+deck.length)%deck.length;f=false;draw()};
  const key=e=>{if(e.target.tagName==='BUTTON')return;if(e.key===' '){e.preventDefault();flip()}else if(e.key==='ArrowRight')go(1);else if(e.key==='ArrowLeft')go(-1)};
  document.addEventListener('keydown',key);cleanup=()=>document.removeEventListener('keydown',key);draw();}

function quiz(s,box,mode){
  let queue=shuffle(s.cards),done=0,misses=0;const total=s.cards.length;
  const next=()=>{
    if(!queue.length)return box.innerHTML=`<div class="center"><h2>Set complete</h2><p>You mastered ${total} cards with ${misses} miss${misses==1?'':'es'}.</p><a class="btn" href="#/study/${s.id}/${mode}" onclick="setTimeout(route)">Study again</a></div>`;
    const c=queue[0],head=`<div class="prog"><i style="width:${done/total*100}%"></i></div><p class="mut">${done} of ${total} mastered</p><div class="q">${esc(c.t)}</div>`;
    const result=ok=>{ok?(queue.shift(),done++):(misses++,queue.push(queue.shift()))};
    if(mode==='learn'){
      const opts=shuffle([c,...shuffle(s.cards.filter(x=>x.id!==c.id)).slice(0,3)]);
      box.innerHTML=head+`<div class="opts">${opts.map(o=>`<button class="opt" data-id="${o.id}">${esc(o.d)}</button>`).join('')}</div>`;
      box.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=b.dataset.id===c.id;
        box.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(x.dataset.id===c.id)x.classList.add('ok')});
        if(!ok)b.classList.add('no');result(ok);setTimeout(next,ok?600:1600)});
    }else{
      box.innerHTML=head+`<div class="bar"><input id="ans" class="grow" placeholder="Type the definition" autocomplete="off" aria-label="Your answer"><button class="btn" id="ck">Check</button></div><p id="fb" role="status"></p>`;
      const ans=$('#ans');ans.focus();let checked=false;
      const check=()=>{if(checked)return next();checked=true;const ok=norm(ans.value)===norm(c.d);result(ok);
        $('#fb').innerHTML=ok?'<b style="color:var(--ok)">Correct</b>':`<b style="color:var(--bad)">Not quite.</b> Answer: ${esc(c.d)}`;
        $('#ck').textContent='Next';ans.disabled=true;if(ok)setTimeout(next,700)};
      $('#ck').onclick=check;ans.onkeydown=e=>{if(e.key==='Enter')check()};
      box.onkeydown=e=>{if(e.key==='Enter'&&checked)next()};
    }};
  next();}

function match(s,box){
  const pick=shuffle(s.cards).slice(0,8);let sel=null,left=pick.length,t0=Date.now();
  const tiles=shuffle(pick.flatMap(c=>[{id:c.id,x:c.t},{id:c.id,x:c.d}]));
  box.innerHTML=`<p class="mut" id="st">Match each term with its definition.</p><div class="grid">${tiles.map((t,i)=>`<button class="tile" data-i="${i}">${esc(t.x)}</button>`).join('')}</div>`;
  box.querySelectorAll('.tile').forEach(b=>b.onclick=()=>{
    if(sel===b){b.classList.remove('sel');sel=null;return}
    if(!sel){sel=b;b.classList.add('sel');return}
    const a=tiles[sel.dataset.i],c=tiles[b.dataset.i];
    if(a.id===c.id&&a.x!==c.x||a.id===c.id){[sel,b].forEach(x=>x.classList.add('gone'));left--;
      if(!left)$('#st').innerHTML=`<b>Cleared in ${((Date.now()-t0)/1000).toFixed(1)} seconds.</b>`}
    else{[sel,b].forEach(x=>x.classList.add('wrong'));const p=[sel,b];setTimeout(()=>p.forEach(x=>x.classList.remove('wrong')),500)}
    sel.classList.remove('sel');sel=null});}
