(function(){
const SECTIONS={buy:{n:'Buy & Sell',e:'🛍️',s:'New and used items'},business:{n:'Businesses',e:'🍛',s:'Shops, food and vendors'},pro:{n:'Professionals',e:'🔧',s:'Services and skills'},lost:{n:'Lost & Found',e:'🔎',s:'Report or claim items'}};
const app=document.querySelector('#app');
const SAMPLES=window.LISTINGS.slice();
function setReal(l){window.LISTINGS=(window.SHOW_SAMPLES===false?[]:SAMPLES).concat(l)}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function filterListings(list,section,q){
  q=(q||'').trim().toLowerCase();
  return list.filter(l=>(section==='all'||l.section===section)&&(!q||[l.title,l.cat,l.loc,l.desc,l.seller].join(' ').toLowerCase().includes(q)));
}
function card(l){
  const t=l.type?`<span class="tag ${l.type==='lost'?'lostt':'found'}">${esc(l.tag)}</span>`:`<span class="tag">${esc(l.tag)}</span>`;
  return `<a class="card" href="#/listing/${l.id}"><div class="thumb" aria-hidden="true">${l.emoji}</div><div><h3>${esc(l.title)}</h3><div class="price">${esc(l.price)}</div><div class="meta">${t}${esc(l.loc)}</div></div></a>`;
}
function home(){
  const cats=Object.entries(SECTIONS).map(([k,v])=>`<a class="cat ${k}" href="#/browse/${k}"><span class="e">${v.e}</span><span><b>${v.n}</b><br><small>${v.s}</small></span></a>`).join('');
  return `<section class="hero"><div class="wrap"><h1>Your campus. Your marketplace.</h1><p>Buy, sell and find trusted services around LASUSTECH, Ikorodu.</p>
  <form class="search" role="search" id="sf"><input name="q" type="search" placeholder="Search products, businesses..." aria-label="Search listings"><button class="btn">Search</button></form></div></section>
  <div class="wrap"><h2>Explore categories</h2><div class="cats">${cats}</div>
  <h2>Latest listings</h2><div class="grid">${window.LISTINGS.slice().reverse().slice(0,6).map(card).join('')}</div>
  <div class="box"><b>Have something to sell or offer?</b><br>Post a listing in a minute.<br><br><a class="btn" href="#/post">Post a listing</a></div></div>`;
}
function browse(section,q){
  const items=filterListings(window.LISTINGS,section,q);
  const chips=['all',...Object.keys(SECTIONS)].map(k=>`<a class="chip ${k===section?'on':''}" href="#/browse/${k}">${k==='all'?'All':SECTIONS[k].n}</a>`).join('');
  const title=section==='all'?(q?`Results for “${esc(q)}”`:'All listings'):SECTIONS[section].n;
  return `<div class="wrap"><h1>${title}</h1><form class="search" id="sf" style="margin:12px 0"><input name="q" type="search" value="${esc(q||'')}" placeholder="Search in ${section==='all'?'all listings':SECTIONS[section].n}" aria-label="Search listings"><button class="btn ghost">Search</button></form>
  <div class="chips">${chips}</div>${items.length?`<div class="grid">${items.map(card).join('')}</div>`:'<p class="empty">No listings match. Try a different word or <a href="#/post">post one</a>.</p>'}</div>`;
}
function waLink(l){return `https://wa.me/${l.phone}?text=${encodeURIComponent(`Hi ${l.seller}, I saw "${l.title}" on Globo.ng. Is it still available?`)}`}
function detail(id){
  const l=window.LISTINGS.find(x=>String(x.id)===String(id));
  if(!l)return '<div class="wrap empty">Listing not found. <a href="#/">Back to home</a></div>';
  const tip=l.section==='lost'?'To claim an item, describe something only the owner would know. Meet on campus in a public place.':'Meet in a public campus spot and check the item before paying. Never send money in advance.';
  return `<div class="wrap detail"><a href="#/browse/${l.section}">← ${SECTIONS[l.section].n}</a><div class="big" aria-hidden="true" style="margin-top:12px">${l.emoji}</div>
  <h1>${esc(l.title)}</h1><div class="price">${esc(l.price)}</div><div class="meta"><span class="tag">${esc(l.cat)}</span>${esc(l.loc)}</div>
  <p>${esc(l.desc)}</p><p class="meta">Posted by <b>${esc(l.seller)}</b></p>
  <a class="btn wa" href="${waLink(l)}" target="_blank" rel="noopener">Chat on WhatsApp</a><div class="box"><b>Stay safe.</b> ${tip}</div></div>`;
}
function post(){
  if(Store.enabled&&!Store.user)return '<div class="wrap"><h1>Post a listing</h1><div class="box">Sign in with Google to post. Every listing is checked before it appears.</div><button class="btn" id="signin2">Sign in with Google</button></div>';
  const note=Store.enabled?'Your listing will be checked by the Globo.ng team before it appears.':'Demo only: your listing shows on this device until you refresh.';
  const opts=Object.entries(SECTIONS).map(([k,v])=>`<option value="${k}">${v.n}</option>`).join('');
  return `<div class="wrap"><h1>Post a listing</h1><div class="box">${note}</div>
  <form id="pf" novalidate><label>Section<select name="section">${opts}</select></label>
  <label>Title<input name="title" maxlength="80" placeholder="e.g. HP laptop, 8GB RAM"><span class="err" data-for="title"></span></label>
  <label>Price (₦) or “Free”<input name="price" placeholder="e.g. 25000"></label>
  <label>Location<input name="loc" placeholder="e.g. Hostel Block A"><span class="err" data-for="loc"></span></label>
  <label>Description<textarea name="desc" rows="4" maxlength="400"></textarea></label>
  <label>Your name<input name="seller"><span class="err" data-for="seller"></span></label>
  <label>WhatsApp number<input name="phone" inputmode="tel" placeholder="08012345678"><span class="err" data-for="phone"></span></label>
  <button class="btn">Submit listing</button></form></div>`;
}
function normPhone(p){p=p.replace(/[\s\-+]/g,'');if(/^0\d{10}$/.test(p))return '234'+p.slice(1);if(/^234\d{10}$/.test(p))return p;return null}
function bind(){
  const sf=document.querySelector('#sf');
  if(sf)sf.addEventListener('submit',e=>{e.preventDefault();const q=new FormData(sf).get('q');const sec=(location.hash.match(/#\/browse\/(\w+)/)||[])[1]||'all';location.hash=`#/browse/${sec}/${encodeURIComponent(q)}`});
  const s2=document.querySelector('#signin2');if(s2)s2.addEventListener('click',()=>Store.signIn());
  document.querySelectorAll('[data-act]').forEach(b=>b.addEventListener('click',()=>{b.disabled=true;(b.dataset.act==='delete'?Store.remove(b.dataset.id):Store.setStatus(b.dataset.id,'approved')).then(()=>Store.loadApproved()).then(l=>{setReal(l);admin()}).catch(()=>{b.disabled=false})}));
  const pf=document.querySelector('#pf');
  if(pf)pf.addEventListener('submit',e=>{
    e.preventDefault();const d=Object.fromEntries(new FormData(pf));const er={};
    if(!d.title.trim())er.title='Enter a title.';
    if(!d.loc.trim())er.loc='Enter where the item or service is.';
    if(!d.seller.trim())er.seller='Enter your name.';
    const ph=normPhone(d.phone||'');if(!ph)er.phone='Enter a Nigerian number like 08012345678.';
    pf.querySelectorAll('.err').forEach(x=>x.textContent=er[x.dataset.for]||'');
    if(Object.keys(er).length)return;
    const rec={section:d.section,title:d.title.trim(),price:d.price.trim()||'Ask seller',tag:'New',cat:SECTIONS[d.section].n,loc:d.loc.trim(),seller:d.seller.trim(),phone:ph,desc:d.desc.trim()||'No description yet.',emoji:SECTIONS[d.section].e,type:''};
    if(!Store.enabled){rec.id=window.LISTINGS.length+1;window.LISTINGS.push(rec);location.hash='#/listing/'+rec.id;return}
    const b=pf.querySelector('button');b.disabled=true;b.textContent='Sending...';
    Store.submit(rec).then(()=>{app.innerHTML='<div class="wrap empty"><h2>Thanks! Your listing is waiting for approval.</h2><p><a class="btn" href="#/">Back to home</a></p></div>'}).catch(()=>{b.disabled=false;b.textContent='Submit listing';pf.insertAdjacentHTML('afterbegin','<div class="box err">Could not send. Check your connection and try again.</div>')});
  });
}
function admin(){
  if(!Store.isAdmin()){app.innerHTML='<div class="wrap empty">Admins only. <a href="#/">Back to home</a></div>';return}
  app.innerHTML='<div class="wrap"><h1>Pending listings</h1><p class="empty">Loading...</p></div>';
  Store.loadPending().then(list=>{app.innerHTML=`<div class="wrap"><h1>Pending listings</h1>${list.length?list.map(l=>`<div class="box"><b>${l.emoji} ${esc(l.title)}</b> · ${esc(l.price)}<br>${esc(l.desc)}<br><span class="meta">${esc(l.seller)} · ${esc(l.phone)} · ${esc(l.loc)}</span><br><br><button class="btn small" data-act="approved" data-id="${esc(l.id)}">Approve</button> <button class="btn small ghost" data-act="delete" data-id="${esc(l.id)}">Reject</button></div>`).join(''):'<p class="empty">Nothing waiting.</p>'}</div>`;bind()}).catch(()=>{app.innerHTML='<div class="wrap empty">Could not load. Check your connection.</div>'});
}
function route(){
  const p=(location.hash||'#/').slice(2).split('/');
  const secs=['all',...Object.keys(SECTIONS)];
  let html;
  if(p[0]==='browse'&&secs.includes(p[1]))html=browse(p[1],p[2]?decodeURIComponent(p[2]):'');
  else if(p[0]==='listing')html=detail(p[1]);
  else if(p[0]==='post')html=post();
  else if(p[0]==='admin'){admin();return}
  else html=home();
  app.innerHTML=html;bind();if(typeof scrollTo==='function')scrollTo(0,0);
}
window.GloboTest={filterListings,normPhone,waLink,route};
const authBtn=document.querySelector('#auth'),adm=document.querySelector('#adminlink');
function paintAuth(){if(authBtn){authBtn.hidden=false;authBtn.textContent=Store.user?'Sign out':'Sign in'}if(adm)adm.hidden=!Store.isAdmin()}
if(authBtn)authBtn.addEventListener('click',()=>{if(!Store.enabled){app.innerHTML='<div class="wrap"><h1>Sign-in is not connected</h1><div class="box err">'+esc(Store.error||'Unknown problem.')+'</div><a class="btn" href="#/">Back to home</a></div>';return}Store.user?Store.signOut():Store.signIn()});paintAuth();
Store.onAuth(()=>{paintAuth();route()});
if(Store.enabled)Store.loadApproved().then(l=>{setReal(l);route()}).catch(e=>console.error(e));
addEventListener('hashchange',route);route();
})();
