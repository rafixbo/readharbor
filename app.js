'use strict';
const C=window.ReadHarborCore,$=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const LS='readharbor-v1';
const SEED=[
 ['The Quiet Power of Reading Slowly','Maya Rahman',['reading','focus'],'Essays',`Speed is a strange virtue to bring to a book. We skim headlines at breakfast, race through reports between meetings, and then wonder why so little of it stays with us. Slow reading is not nostalgia. It is a practical response to an attention economy that profits when we move on quickly.\n\nWhen you read slowly, you notice the joints in an argument. You see where a writer earns a conclusion and where they merely assert one. That noticing is the beginning of independent thought, and it cannot be automated or outsourced.\n\n## A small practice\n\nTry twenty minutes with one article and a notebook. Underline one sentence. Write one disagreement. That tiny friction is what turns information into knowledge you can actually use later.\n\nThe harbor metaphor matters here: a harbor is not where ships go to stop forever. It is where they refuel, repair, and choose their next heading. Your reading list should do the same for your mind.`],
 ['Local-First Software, Explained Simply','Dev Okafor',['technology','privacy'],'Research',`Most apps you use keep your data on someone else's computer. That is convenient until the company shuts down, raises prices, or changes the rules. Local-first software flips the order: your data lives on your device first, and sync, if it exists at all, is a copy rather than the original.\n\nThe benefits are concrete. The app works on a plane. It opens instantly. Nobody can lock you out of your own notes. And when a service dies, your library does not die with it.\n\n## The trade-off\n\nLocal-first asks a little more of you: backups become your responsibility. A single export file, kept somewhere safe, solves most of that. In exchange you get software that treats you as the owner, not the product.`],
 ['How Memory Actually Works','Dr. Lena Fischer',['science','learning'],'Research',`Memory is not a recording. Every time you recall an event, your brain rebuilds it from fragments, and the rebuild can quietly edit the original. This sounds like a flaw, but it is also why learning is possible at all: each recall is a chance to connect old knowledge to new context.\n\nSpaced repetition exploits this. Reviewing material just as you are about to forget it forces a stronger rebuild. The effort feels uncomfortable, and that discomfort is precisely the signal that learning is happening.\n\n## What this means for readers\n\nHighlighting alone does almost nothing. Writing a one-line summary from memory, a day later, does a great deal. The gap between reading and recalling is where understanding is forged.`],
 ['A Field Guide to Better Mornings','Sofia Alvarez',['habits','life'],'Essays',`The best mornings are boring in the best way. Light before screens. Water before coffee. One clear priority written down before the inbox gets a vote. None of this is glamorous, and that is exactly why it works.\n\nResearchers who study habit formation keep finding the same thing: environment beats willpower. Put the book on the pillow and the phone in another room, and the decision makes itself.\n\n## Start smaller than you think\n\nA five-minute morning you repeat beats a perfect routine you abandon by Thursday. Shrink the habit until it is almost too easy, then let consistency do the heavy lifting.`],
 ['The Economics of Attention','Ken Watanabe',['technology','society'],'Research',`Attention is the one resource every platform competes for and nobody can manufacture more of. When a product is free, your focus is usually the inventory being sold. Understanding that single sentence explains most design decisions on the modern internet.\n\nInfinite scroll, autoplay, and push notifications are not accidents. They are answers to the question: how do we keep this person here one minute longer?\n\n## Choosing differently\n\nTools that charge money, or that run entirely on your device, answer a different question: how do we help this person finish and leave? That alignment is worth paying for, or building for yourself.`],
 ['Notes on Walking and Thinking','Amara Diallo',['life','creativity'],'Essays',`Darwin had a sand walk. Beethoven carried manuscript paper through the Vienna woods. There is something about a steady walking pace that loosens stuck thoughts in a way a desk never does.\n\nStudies back the intuition: creative output rises measurably during and shortly after a walk, indoors or out. The mechanism is not fully understood, but the effect is robust.\n\n## A walking practice\n\nLeave the headphones home once a week. Carry one question. Walk until the question changes shape. It usually does, somewhere around the second kilometer.`]
];
let state;
function seedState(){return{articles:SEED.map(([title,author,tags,collection,text],i)=>C.createArticle({title,author,tags,collection,text,paragraphs:text.split(/\n{2,}/),status:i===1?'reading':'unread',favorite:i===0,queued:i<2,progress:i===1?35:0,createdAt:new Date(Date.now()-i*864e5).toISOString(),source:'demo'})),settings:{theme:'light',fontSize:18,autoArchive:false,darkUi:false}};}
function load(){try{state=JSON.parse(localStorage.getItem(LS))||seedState();}catch{state=seedState();}if(!state.articles)state=seedState();}
function save(){localStorage.setItem(LS,JSON.stringify(state));}
let filter='all',tagFilter='',colFilter='',selectedId=null,openId=null,checked=new Set();
const FILTERS=[['all','All articles'],['unread','Unread'],['reading','Reading'],['queued','Up next'],['favorite','Favorites'],['archived','Archived']];
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),3200);}
function download(name,content,type='text/plain'){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),500);}
function visible(){return C.filterSort(C.searchArticles(state.articles,$('#search').value),{filter,sort:$('#sort').value,tag:tagFilter,collection:colFilter});}
function render(){
 document.body.classList.toggle('dark',!!state.settings.darkUi);
 $('#filters').innerHTML=FILTERS.map(([k,label])=>{const n=k==='all'?state.articles.length:k==='favorite'?state.articles.filter(a=>a.favorite).length:k==='queued'?state.articles.filter(a=>a.queued).length:state.articles.filter(a=>a.status===k).length;return`<button data-filter="${k}" class="${filter===k?'active':''}"><span>${label}</span><span>${n}</span></button>`;}).join('');
 const tags=[...new Set(state.articles.flatMap(a=>a.tags||[]))].sort(),cols=[...new Set(state.articles.map(a=>a.collection).filter(Boolean))].sort();
 $('#tagList').innerHTML=tags.map(t=>`<button data-tag="${C.esc(t)}" class="${tagFilter===t?'active':''}">#${C.esc(t)}</button>`).join('')||'<span>No tags yet</span>';
 $('#colList').innerHTML=cols.map(t=>`<button data-col="${C.esc(t)}" class="${colFilter===t?'active':''}">${C.esc(t)}</button>`).join('')||'<span>None yet</span>';
 const list=visible();
 $('#articleList').innerHTML=list.length?list.map(a=>`<div class="card ${a.id===selectedId?'selected':''}" role="listitem" tabindex="0" data-id="${a.id}" aria-label="${C.esc(a.title)}">
  <div class="cardTop"><span class="meta">${C.esc(a.collection||a.source||'article')} · ${a.readingMinutes} min · ${a.wordCount} words</span><input type="checkbox" data-check="${a.id}" ${checked.has(a.id)?'checked':''} aria-label="Select ${C.esc(a.title)}"></div>
  <h3>${a.favorite?'<span class="fav">★</span> ':''}${C.esc(a.title)}</h3><p>${C.esc(a.excerpt||'')}</p>
  <div class="cardFoot">${(a.tags||[]).map(t=>`<span class="tag">#${C.esc(t)}</span>`).join('')}<span class="meta">${a.status}${a.queued?' · up next':''}${a.progress?' · '+a.progress+'%':''}</span></div>
  ${a.progress?`<div class="miniProgress"><i style="width:${a.progress}%"></i></div>`:''}</div>`).join('')
 :`<div class="empty"><h3>Nothing here yet</h3><p>No articles match. Save a URL or clear the search.</p></div>`;
 $('#bulkBar').hidden=!checked.size;$('#bulkCount').textContent=checked.size+' selected';
 $$('#filters button').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;$('#statsView').hidden=true;render();});
 $$('#tagList button').forEach(b=>b.onclick=()=>{tagFilter=tagFilter===b.dataset.tag?'':b.dataset.tag;render();});
 $$('#colList button').forEach(b=>b.onclick=()=>{colFilter=colFilter===b.dataset.col?'':b.dataset.col;render();});
 $$('.card').forEach(card=>{card.onclick=e=>{if(e.target.matches('input'))return;openArticle(card.dataset.id);};card.onkeydown=e=>{if(e.key==='Enter')openArticle(card.dataset.id);};});
 $$('[data-check]').forEach(cb=>cb.onchange=()=>{cb.checked?checked.add(cb.dataset.check):checked.delete(cb.dataset.check);render();});
}
function current(){return state.articles.find(a=>a.id===openId);}
function applyReaderPrefs(){const inner=$('#readerInner');inner.style.fontSize=state.settings.fontSize+'px';inner.style.fontFamily=$('#fontFamily').value==='serif'?'Georgia,"Times New Roman",serif':$('#fontFamily').value==='mono'?'ui-monospace,Menlo,monospace':'Inter,system-ui,sans-serif';inner.style.lineHeight=$('#lineHeight').value;inner.style.maxWidth=$('#widthSel').value+'px';
 document.body.classList.remove('reader-sepia','reader-dark');if($('#themeSel').value!=='light')document.body.classList.add('reader-'+$('#themeSel').value);}
function openArticle(id){const a=state.articles.find(x=>x.id===id);if(!a)return;openId=id;selectedId=id;if(a.status==='unread')a.status='reading';
 $('#readerEmpty').hidden=true;$('#reader').hidden=false;$('#readerPane').classList.add('open');
 $('#rTitle').textContent=a.title;$('#rMeta').textContent=[a.author,a.date?new Date(a.date).toLocaleDateString():'',a.readingMinutes+' min read',a.wordCount+' words'].filter(Boolean).join(' · ');
 const hero=$('#rHero');if(a.hero){hero.src=a.hero;hero.hidden=false;}else hero.hidden=true;
 $('#rBody').innerHTML=(a.paragraphs||[]).map(p=>{let html=C.esc(p);(a.highlights||[]).forEach(h=>{const e=C.esc(h.text);if(html.includes(e))html=html.replace(e,'<mark>'+e+'</mark>');});
  return p.startsWith('## ')?`<h2>${C.esc(p.slice(3))}</h2>`:p.startsWith('> ')?`<blockquote>${html.slice(5)}</blockquote>`:`<p>${html}</p>`;}).join('')||'<p>No text extracted. Open the original or paste the article text.</p>';
 $('#notes').value=a.notes||'';$('#editTags').value=(a.tags||[]).join(', ');$('#editCol').value=a.collection||'';
 $('#favBtn').textContent=a.favorite?'★':'☆';$('#archBtn').textContent=a.status==='archived'?'Unarchive':'Archive';$('#queueBtn').textContent=a.queued?'Queued ✓':'Up next';
 renderHighlights();applyReaderPrefs();
 requestAnimationFrame(()=>{const sc=$('#readerScroll');sc.scrollTop=a.scroll||0;$('#progressBar').style.width=(a.progress||0)+'%';});
 save();render();}
function renderHighlights(){const a=current();if(!a)return;$('#hlList').innerHTML=(a.highlights||[]).map(h=>`<li>${C.esc(h.text)}<button data-hl="${h.id}">Jump</button><button data-hldel="${h.id}">Delete</button></li>`).join('')||'<li>No highlights yet.</li>';
 $$('[data-hl]').forEach(b=>b.onclick=()=>{const m=[...$$('#rBody mark')].find(x=>x.textContent===(a.highlights.find(h=>h.id===b.dataset.hl)||{}).text);if(m)m.scrollIntoView({behavior:'smooth',block:'center'});else toast('Highlight text not found in view');});
 $$('[data-hldel]').forEach(b=>b.onclick=()=>{a.highlights=a.highlights.filter(h=>h.id!==b.dataset.hldel);save();openArticle(a.id);});}
function addArticle(data){if(data.url&&C.isDuplicate(state.articles,data.url)){toast('Already in your harbor — duplicate URL skipped.');return null;}
 const a=C.createArticle(data);state.articles.unshift(a);save();render();toast('Saved: '+a.title);return a;}
async function fetchUrl(){const url=$('#urlInput').value.trim();if(!url)return toast('Paste a URL first');
 if(C.isDuplicate(state.articles,url))return toast('Already saved — duplicate detected.');
 $('#fetchBtn').textContent='Fetching…';
 try{const res=await fetch(url);if(!res.ok)throw new Error('HTTP '+res.status);const html=await res.text();const ex=C.extractArticle(html,url);
  const a=addArticle({...ex,url});if(a){$('#addDialog').close();openArticle(a.id);}}
 catch(e){$('#fetchHint').textContent='Fetch blocked ('+e.message+'). This is usually CORS — paste the article text below and it will be extracted locally. The URL alone was saved as a stub so you do not lose it.';
  const a=addArticle({title:url,url,text:'',paragraphs:[]});if(a)openArticle(a.id);}
 $('#fetchBtn').textContent='Fetch & extract';}
function importCsv(file){file.text().then(t=>{const isPocket=/time_added/i.test(t.slice(0,200));const arts=isPocket?C.parsePocketCsv(t):C.parseInstapaperCsv(t);
 let added=0;arts.forEach(a=>{if(!C.isDuplicate(state.articles,a.url)){state.articles.push(a);added++;}});
 save();render();toast(`Imported ${added} articles (${arts.length-added} duplicates skipped)`);$('#addDialog').close();});}
function renderStats(){const s=C.stats(state.articles);const top=Object.entries(s.tags).sort((a,b)=>b[1]-a[1]).slice(0,6);const max=Math.max(1,...top.map(x=>x[1]));
 $('#statsView').hidden=false;$('#statsView').innerHTML=`<h2>Your harbor in numbers</h2><div class="statGrid">
 ${[['Saved',s.saved],['Finished',s.read],['Unread',s.unread],['Favorites',s.favorites],['Highlights',s.highlights],['Words saved',s.words.toLocaleString()],['Minutes of reading',s.minutes],['Day streak',s.streak]].map(([l,v])=>`<div class="stat"><b>${v}</b><span>${l}</span></div>`).join('')}</div>
 <h3>Top tags</h3>${top.map(([t,n])=>`<div class="barRow"><span>#${C.esc(t)}</span><div class="bar"><i style="width:${n/max*100}%"></i></div><span>${n}</span></div>`).join('')||'<p>No tags yet.</p>'}`;}
// events
$('#addBtn').onclick=$('#emptyAdd').onclick=()=>$('#addDialog').showModal();
$('#fetchBtn').onclick=fetchUrl;
$('#pasteBtn').onclick=()=>{const v=$('#pasteInput').value.trim();if(!v)return toast('Paste something first');const ex=C.parsePasted(v);const a=addArticle({...ex,url:$('#urlInput').value.trim()});if(a){$('#addDialog').close();openArticle(a.id);}};
$('#csvInput').onchange=e=>e.target.files[0]&&importCsv(e.target.files[0]);
$('#restoreInput').onchange=e=>{const f=e.target.files[0];if(!f)return;f.text().then(t=>{try{const r=C.restore(t);state.articles=r.articles;state.settings={...state.settings,...r.settings};save();render();toast('Backup restored: '+r.articles.length+' articles');$('#addDialog').close();}catch(err){toast('Restore failed: '+err.message);}});};
$('#backupBtn').onclick=()=>download('readharbor-backup.json',C.backup(state.articles,state.settings),'application/json');
$('#exportJson').onclick=()=>download('readharbor-library.json',JSON.stringify(state.articles,null,2),'application/json');
$('#exportCsv').onclick=()=>download('readharbor-library.csv',C.libraryCsv(state.articles),'text/csv');
$('#exportHl').onclick=()=>download('readharbor-highlights.md',C.highlightsExport(state.articles));
$('#search').oninput=render;$('#sort').onchange=render;
$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
$('#backBtn').onclick=()=>$('#readerPane').classList.remove('open');
$('#statsBtn').onclick=()=>{renderStats();$('#sidebar').classList.remove('open');};
$('#helpBtn').onclick=()=>$('#helpDialog').showModal();
$('#settingsBtn').onclick=()=>{$('#setTheme').value=state.settings.theme;$('#setFont').value=state.settings.fontSize;$('#setAutoArchive').checked=state.settings.autoArchive;$('#setDarkUi').checked=state.settings.darkUi;$('#settingsDialog').showModal();};
$('#setTheme').onchange=e=>{state.settings.theme=e.target.value;$('#themeSel').value=e.target.value;save();applyReaderPrefs();};
$('#setFont').oninput=e=>{state.settings.fontSize=+e.target.value;save();applyReaderPrefs();};
$('#setAutoArchive').onchange=e=>{state.settings.autoArchive=e.target.checked;save();};
$('#setDarkUi').onchange=e=>{state.settings.darkUi=e.target.checked;save();render();};
$('#resetDemo').onclick=()=>{state=seedState();save();openId=null;$('#reader').hidden=true;$('#readerEmpty').hidden=false;render();toast('Demo library reset');};
$('#fontUp').onclick=()=>{state.settings.fontSize=Math.min(26,state.settings.fontSize+1);save();applyReaderPrefs();};
$('#fontDown').onclick=()=>{state.settings.fontSize=Math.max(14,state.settings.fontSize-1);save();applyReaderPrefs();};
['fontFamily','lineHeight','widthSel','themeSel'].forEach(id=>$('#'+id).onchange=applyReaderPrefs);
$('#readerScroll').onscroll=e=>{const a=current();if(!a)return;const el=e.target;a.scroll=el.scrollTop;a.progress=C.progressFromScroll(el.scrollTop,el.scrollHeight,el.clientHeight);$('#progressBar').style.width=a.progress+'%';
 if(a.progress>=100&&state.settings.autoArchive&&a.status!=='archived'){a.status='archived';toast('Finished — auto-archived');}save();};
$('#hlBtn').onclick=()=>{const a=current();const sel=String(window.getSelection()||'').trim();if(!a||!sel)return toast('Select some article text first');C.addHighlight(a,sel);save();openArticle(a.id);toast('Highlighted');};
$('#notes').oninput=e=>{const a=current();if(a){a.notes=e.target.value;save();}};
$('#saveMeta').onclick=()=>{const a=current();if(!a)return;a.tags=$('#editTags').value.split(',').map(s=>s.trim()).filter(Boolean);a.collection=$('#editCol').value.trim();save();render();toast('Organized');};
$('#favBtn').onclick=()=>{const a=current();if(a){a.favorite=!a.favorite;save();openArticle(a.id);}};
$('#archBtn').onclick=()=>{const a=current();if(a){a.status=a.status==='archived'?'unread':'archived';save();openArticle(a.id);toast(a.status==='archived'?'Archived':'Back in library');}};
$('#queueBtn').onclick=()=>{const a=current();if(a){a.queued=!a.queued;save();openArticle(a.id);}};
$('#delBtn').onclick=()=>{const a=current();if(a&&confirm('Delete "'+a.title+'"?')){state.articles=state.articles.filter(x=>x.id!==a.id);openId=null;$('#reader').hidden=true;$('#readerEmpty').hidden=false;save();render();toast('Deleted');}};
$('#expMd').onclick=()=>{const a=current();if(a)download(a.title.replace(/[^\w]+/g,'-')+'.md',C.exportMarkdown(a));};
$('#expHtml').onclick=()=>{const a=current();if(a)download(a.title.replace(/[^\w]+/g,'-')+'.html',C.exportHtml(a),'text/html');};
let speaking=false;
$('#ttsBtn').onclick=()=>{const a=current();if(!a)return;if(speaking){speechSynthesis.cancel();speaking=false;$('#ttsBtn').textContent='▶ Listen';return;}
 const u=new SpeechSynthesisUtterance(a.title+'. '+(a.text||''));u.rate=+$('#ttsRate').value;u.onend=()=>{speaking=false;$('#ttsBtn').textContent='▶ Listen';};speechSynthesis.speak(u);speaking=true;$('#ttsBtn').textContent='■ Stop';};
$$('[data-bulk]').forEach(b=>b.onclick=()=>{const act=b.dataset.bulk;state.articles=state.articles.filter(a=>!(act==='delete'&&checked.has(a.id)));
 state.articles.forEach(a=>{if(!checked.has(a.id))return;if(act==='archive')a.status='archived';if(act==='favorite')a.favorite=true;if(act==='queue')a.queued=true;});
 checked.clear();save();render();toast('Bulk '+act+' done');});
$('#bulkClear').onclick=()=>{checked.clear();render();};
document.addEventListener('keydown',e=>{if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))return;const list=visible();let i=list.findIndex(a=>a.id===selectedId);
 if(e.key==='j'||e.key==='k'){i=Math.min(list.length-1,Math.max(0,i+(e.key==='j'?1:-1)));if(list[i]){selectedId=list[i].id;render();}}
 else if(e.key==='o'||e.key==='Enter'){if(selectedId)openArticle(selectedId);}
 else if(e.key==='a'&&selectedId){const a=state.articles.find(x=>x.id===selectedId);a.status='archived';save();render();toast('Archived');}
 else if(e.key==='f'&&selectedId){const a=state.articles.find(x=>x.id===selectedId);a.favorite=!a.favorite;save();render();}
 else if(e.key==='q'&&selectedId){const a=state.articles.find(x=>x.id===selectedId);a.queued=!a.queued;save();render();}
 else if(e.key==='n')$('#addDialog').showModal();
 else if(e.key==='/'){e.preventDefault();$('#search').focus();}
 else if(e.key==='?')$('#helpDialog').showModal();});
load();$('#themeSel').value=state.settings.theme||'light';render();
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
