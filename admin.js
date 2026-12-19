/* Admin panel: open it from the footer "Admin" link or with  yourwebsite/#admin  */
(function(){
'use strict';
var AR=window.AR,Store=window.Store,esc=AR.esc,toast=AR.toast;
var ICONS=['students','teachers','attendance','fees','results','classes','reports','records','parents','backup','central','monitor','shield','support','bell','clock','mail','csv'];
var root=document.createElement('div');root.className='adm';root.id='adm';root.setAttribute('role','dialog');root.setAttribute('aria-label','Admin panel');document.body.appendChild(root);
var tab='soft',draft=null,busy=false;
function $(s,r){return (r||root).querySelector(s);}
function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,30)||'item';}
function lines(s){return String(s||'').split('\n').map(function(x){return x.trim();}).filter(Boolean);}
function copy(o){return JSON.parse(JSON.stringify(o));}

function open(){root.classList.add('on');document.body.style.overflow='hidden';draw();}
function close(){root.classList.remove('on');document.body.style.overflow='';if(location.hash==='#admin')history.replaceState(null,'',location.pathname+location.search);}
async function draw(){
  var ok=await Store.session();
  if(!ok){login();return;}
  if(!draft)draft=copy(AR.get());
  shell();
}
function login(msg){
  root.innerHTML='<div class="top"><div class="wrap"><b>Admin</b><button class="btn btn-ghost sm" id="x">Close</button></div></div><div class="wrap"><div class="panel login"><h2 style="font-size:26px">Admin login</h2>'+
  (Store.demo?'<div class="note2" style="margin-top:14px"><b>Demo mode.</b> Type any email and password. Your changes stay only in this browser until you connect Firebase (see README).</div>':'<p style="color:var(--mut);margin:8px 0 0">Only the site owner can sign in.</p>')+
  '<form id="lf"><label>Email</label><input id="le" type="email" required autocomplete="username"><label>Password</label><input id="lp" type="password" required autocomplete="current-password"><div class="err" id="le2">'+esc(msg||'')+'</div><button class="btn btn-primary btn-block" style="margin-top:6px">Sign in</button></form></div></div>';
  $('#x').onclick=close;
  $('#lf').onsubmit=async function(e){e.preventDefault();$('#le2').textContent='';
    try{await Store.login($('#le').value.trim(),$('#lp').value);draft=null;draw();}
    catch(x){$('#le2').textContent=(x.code&&/credential|password|user-not-found/.test(x.code))?'Wrong email or password.':(x.message||'Login failed');}};
}
function shell(){
  var t={soft:'Software',cat:'Categories',prof:'Profile',set:'Settings',inq:'Inquiries'};
  root.innerHTML='<div class="top"><div class="wrap"><b>Admin · AR Software Solutions</b><button class="btn btn-ghost sm" id="vw">View website</button><button class="btn btn-dark sm" id="lo">Log out</button></div></div><div class="wrap body">'+
   (Store.demo?'<div class="note2"><b>Demo mode:</b> changes are saved only in this browser. To publish for everyone, connect Firebase (README).</div>':'')+
   '<div class="tabs2">'+Object.keys(t).map(function(k){return '<button class="chip" role="tab" aria-selected="'+(k===tab)+'" data-t="'+k+'">'+t[k]+'</button>';}).join('')+'</div><div id="pane"></div></div><div class="modal" id="md"><div class="box" id="mb"></div></div>';
  $('#vw').onclick=close;$('#lo').onclick=async function(){await Store.logout();draft=null;login();};
  root.querySelector('.tabs2').onclick=function(e){var b=e.target.closest('[data-t]');if(b){tab=b.dataset.t;shell();}};
  ({soft:softTab,cat:catTab,prof:profTab,set:setTab,inq:inqTab})[tab]();
}
async function persist(msg){
  if(busy)return;busy=true;
  try{var c=AR.norm(draft);await Store.save(c);AR.set(c);draft=copy(c);toast(msg||'Saved');}
  catch(x){toast(/permission/i.test(x.message||x.code||'')?'Permission denied. Check Firebase rules and admin login.':(x.message||'Could not save'));}
  busy=false;
}
function modal(html){$('#mb').innerHTML=html;$('#md').classList.add('on');}
function closeModal(){$('#md').classList.remove('on');}

/* ----- categories ----- */
function catTab(){
  var cats=draft.categories;
  $('#pane').innerHTML='<div class="panel"><h3 style="margin-bottom:6px">Categories</h3><p style="color:var(--mut);margin-bottom:16px">Add the groups your software belongs to, for example Education, Retail or Hospitality.</p>'+
   '<div class="add"><input id="nc" placeholder="New category name" maxlength="40"><button class="btn btn-primary" id="ac">Add</button></div>'+
   cats.map(function(c,i){var n=draft.products.filter(function(p){return p.cat===c;}).length;return '<div class="row" data-i="'+i+'"><div class="nm"><b>'+esc(c)+'</b><small>'+n+' software</small></div><div class="acts"><button class="btn btn-ghost sm" data-a="up">↑</button><button class="btn btn-ghost sm" data-a="dn">↓</button><button class="btn btn-ghost sm" data-a="rn">Rename</button><button class="btn btn-ghost sm dng" data-a="del">Delete</button></div></div>';}).join('')+'</div>';
  $('#ac').onclick=function(){var v=$('#nc').value.trim();if(!v)return;if(cats.some(function(c){return c.toLowerCase()===v.toLowerCase();})){toast('That category already exists');return;}cats.push(v);persist('Category added').then(catTab);};
  $('#nc').onkeydown=function(e){if(e.key==='Enter')$('#ac').click();};
  $('#pane').onclick=function(e){var b=e.target.closest('[data-a]');if(!b)return;var i=+b.closest('.row').dataset.i,a=b.dataset.a;
    if(a==='up'&&i>0){var t=cats[i];cats[i]=cats[i-1];cats[i-1]=t;persist('Saved').then(catTab);}
    else if(a==='dn'&&i<cats.length-1){var t2=cats[i];cats[i]=cats[i+1];cats[i+1]=t2;persist('Saved').then(catTab);}
    else if(a==='rn'){var nv=prompt('New name for "'+cats[i]+'"',cats[i]);if(nv&&nv.trim()){nv=nv.trim();var old=cats[i];cats[i]=nv;draft.products.forEach(function(p){if(p.cat===old)p.cat=nv;});persist('Renamed').then(catTab);}}
    else if(a==='del'){var used=draft.products.some(function(p){return p.cat===cats[i];});if(used){toast('Move or delete the software in this category first');return;}if(confirm('Delete category "'+cats[i]+'"?')){cats.splice(i,1);persist('Deleted').then(catTab);}}};
}
/* ----- software ----- */
function softTab(){
  var P=draft.products;
  $('#pane').innerHTML='<div class="panel"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:16px"><div><h3>Software</h3><p style="color:var(--mut)">Each software has Basic, Premium and Advanced packages.</p></div><button class="btn btn-primary" id="as">+ Add software</button></div>'+
   (P.length?P.map(function(p,i){return '<div class="row" data-i="'+i+'"><div class="nm"><b>'+esc(p.name)+'</b><small>'+esc(p.cat)+' · '+esc(p.status==='available'?'Available':p.status==='soon'?'Coming soon':'On request')+'</small></div><div class="acts"><button class="btn btn-ghost sm" data-a="up">↑</button><button class="btn btn-ghost sm" data-a="dn">↓</button><button class="btn btn-ghost sm" data-a="ed">Edit</button><button class="btn btn-ghost sm dng" data-a="del">Delete</button></div></div>';}).join(''):'<p style="color:var(--mut)">No software yet.</p>')+
   '<p style="margin-top:22px"><button class="btn btn-ghost sm dng" id="rs">Reset everything to the original content</button></p></div>';
  $('#as').onclick=function(){softForm();};
  $('#rs').onclick=async function(){if(confirm('Remove all your changes and go back to the original content?')){await Store.reset();var d=AR.norm(null);AR.set(d);draft=copy(d);toast('Reset done');softTab();}};
  $('#pane').onclick=function(e){var b=e.target.closest('[data-a]');if(!b)return;var i=+b.closest('.row').dataset.i,a=b.dataset.a;
    if(a==='ed')softForm(P[i]);
    else if(a==='up'&&i>0){var t=P[i];P[i]=P[i-1];P[i-1]=t;persist('Saved').then(softTab);}
    else if(a==='dn'&&i<P.length-1){var t2=P[i];P[i]=P[i+1];P[i+1]=t2;persist('Saved').then(softTab);}
    else if(a==='del'&&confirm('Delete "'+P[i].name+'"?')){P.splice(i,1);persist('Deleted').then(softTab);}};
}
function softForm(p){
  var e=!!p;p=p||{name:'',cat:draft.categories[0]||'',status:'available',icon:'central',summary:'',tiers:{Basic:[],Premium:[],Advanced:[]}};
  var T=p.tiers||{Basic:[],Premium:[],Advanced:[]};
  modal('<h3 style="margin-bottom:6px">'+(e?'Edit software':'Add software')+'</h3><form id="sf"><label>Software name *</label><input name="name" required maxlength="60" value="'+esc(p.name)+'" placeholder="e.g. Shop POS &amp; Inventory">'+
   '<div class="two"><div><label>Category *</label><select name="cat">'+draft.categories.map(function(c){return '<option'+(c===p.cat?' selected':'')+'>'+esc(c)+'</option>';}).join('')+'</select></div>'+
   '<div><label>Status</label><select name="status"><option value="available"'+(p.status==='available'?' selected':'')+'>Available (show packages)</option><option value="soon"'+(p.status==='soon'?' selected':'')+'>Coming soon</option><option value="custom"'+(p.status==='custom'?' selected':'')+'>On request (no packages)</option></select></div></div>'+
   '<label>Icon</label><select name="icon">'+ICONS.map(function(i){return '<option'+(i===p.icon?' selected':'')+'>'+i+'</option>';}).join('')+'</select>'+
   '<label>Short description</label><input name="summary" maxlength="170" value="'+esc(p.summary)+'">'+
   '<div id="tiers"><p style="margin:16px 0 0;color:var(--mut);font-size:14px">Features of each package (one per line):</p>'+
   ['Basic','Premium','Advanced'].map(function(t){return '<label>'+t+' package</label><textarea name="t_'+t+'" placeholder="One feature per line">'+esc((T[t]||[]).join('\n'))+'</textarea>';}).join('')+'</div>'+
   '<div class="err" id="fe"></div><div style="display:flex;gap:10px;margin-top:16px"><button class="btn btn-primary">Save</button><button class="btn btn-ghost" type="button" id="cn">Cancel</button></div></form>');
  var st=$('#sf [name=status]'),tiers=$('#tiers');function vis(){tiers.style.display=st.value==='custom'?'none':'';}st.onchange=vis;vis();
  $('#cn').onclick=closeModal;
  $('#sf').onsubmit=function(ev){ev.preventDefault();var f=ev.target,fd=new FormData(f),name=String(fd.get('name')).trim();if(!name){$('#fe').textContent='Please enter a name.';return;}
    var status=fd.get('status'),np={id:e?p.id:slug(name),cat:fd.get('cat'),name:name,status:status,icon:fd.get('icon'),summary:String(fd.get('summary')).trim(),spotlight:!!p.spotlight};
    if(status!=='custom'){np.tiers={Basic:lines(fd.get('t_Basic')),Premium:lines(fd.get('t_Premium')),Advanced:lines(fd.get('t_Advanced'))};
      if(!np.tiers.Basic.length&&!np.tiers.Premium.length&&!np.tiers.Advanced.length){$('#fe').textContent='Add at least one feature to a package.';return;}}
    if(!e){var base=np.id,n=2;while(draft.products.some(function(x){return x.id===np.id;}))np.id=base+'-'+(n++);draft.products.push(np);}
    else draft.products[draft.products.indexOf(p)]=np;
    closeModal();persist(e?'Saved':'Software added').then(softTab);};
}
/* ----- profile ----- */
function shrink(file,max){return new Promise(function(res,rej){var r=new FileReader();r.onerror=function(){rej(new Error('Could not read the image'));};r.onload=function(){var im=new Image();im.onerror=function(){rej(new Error('That file is not an image'));};im.onload=function(){var s=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=Math.min(max,s);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.86));};im.src=r.result;};r.readAsDataURL(file);});}
function profTab(){
  var p=draft.profile;
  $('#pane').innerHTML='<div class="panel"><h3 style="margin-bottom:6px">Profile</h3><p style="color:var(--mut)">This appears in the About section and the footer of your website.</p><form id="pf">'+
   '<label>Profile picture / logo</label><div class="avatar"><img id="pv" alt="" src="'+esc(p.photo||'profile.webp')+'"><div><input type="file" id="pi" accept="image/*" style="max-width:280px"><button type="button" class="btn btn-ghost sm" id="pr" style="margin-top:8px">Use the default AR logo</button></div></div>'+
   '<div class="two"><div><label>Business name</label><input name="name" required maxlength="60" value="'+esc(p.name)+'"></div><div><label>Tagline</label><input name="tag" maxlength="100" value="'+esc(p.tag)+'"></div></div>'+
   '<label>About (a few lines)</label><textarea name="bio" style="min-height:140px">'+esc(p.bio)+'</textarea>'+
   '<div class="two"><div><label>WhatsApp number (country code, digits only)</label><input name="whatsapp" value="'+esc(p.whatsapp)+'" placeholder="923001234567"></div><div><label>Email</label><input name="email" type="email" value="'+esc(p.email)+'"></div></div>'+
   '<label>Facebook / Instagram / TikTok link</label><input name="social" value="'+esc(p.social)+'" placeholder="https://..."><div class="err" id="pe"></div><button class="btn btn-primary" style="margin-top:10px">Save profile</button></form></div>';
  $('#pi').onchange=async function(ev){var f=ev.target.files[0];if(!f)return;try{p.photo=await shrink(f,420);$('#pv').src=p.photo;}catch(x){$('#pe').textContent=x.message;}};
  $('#pr').onclick=function(){p.photo='';$('#pv').src='profile.webp';$('#pi').value='';};
  $('#pf').onsubmit=function(ev){ev.preventDefault();var fd=new FormData(ev.target);['name','tag','bio','whatsapp','email','social'].forEach(function(k){p[k]=String(fd.get(k)||'').trim();});
    if(p.social&&!AR.safeUrl(p.social)){$('#pe').textContent='Please enter the link starting with https://';return;}
    persist('Profile saved');};
}
/* ----- inquiries ----- */
async function inqTab(){
  $('#pane').innerHTML='<div class="panel"><h3>Inquiries</h3><p style="color:var(--mut)">Messages sent from the contact form. Newest first.</p><div id="il">Loading...</div></div>';
  var l;try{l=await Store.listInquiries();}catch(x){$('#il').innerHTML='<div class="err">Could not load inquiries. Check your Database Rules.</div>';return;}
  if(!l.length){$('#il').innerHTML='<p style="color:var(--mut)">No inquiries yet.</p>';return;}
  $('#il').innerHTML=l.map(function(q){var ph=String(q.phone||'').replace(/\D/g,''),wa=ph?'https://wa.me/'+(ph.charAt(0)==='0'?'92'+ph.slice(1):ph):'';
    return '<div class="row" data-id="'+esc(q.id)+'" style="align-items:flex-start"><div class="nm"><b>'+esc(q.school)+' · '+esc(q.person)+'</b><small>'+esc(new Date(q.at||0).toLocaleString())+' · '+esc(q.software||'')+(q.package?' · '+esc(q.package):'')+'</small><div style="margin-top:8px;white-space:pre-line">'+esc(q.message)+'</div><div style="margin-top:8px;font-size:14px">'+esc(q.phone)+(q.email?' · '+esc(q.email):'')+'</div></div><div class="acts">'+(wa?'<a class="btn btn-wa sm" target="_blank" rel="noopener" href="'+esc(wa)+'">WhatsApp</a>':'')+'<button class="btn btn-ghost sm dng" data-a="del">Delete</button></div></div>';}).join('');
  $('#il').onclick=async function(e){var b=e.target.closest('[data-a=del]');if(!b)return;var id=b.closest('.row').dataset.id;if(confirm('Delete this inquiry?')){try{await Store.delInquiry(id);inqTab();}catch(x){toast('Could not delete');}}};
}
/* ----- settings (demo link, video, demo login) ----- */
function setTab(){
  var s=draft.settings=draft.settings||{},dl=s.demoLogin||{};
  $('#pane').innerHTML='<div class="panel"><h3 style="margin-bottom:6px">Website settings</h3><p style="color:var(--mut)">Change these any time. No need to upload the website again.</p><form id="sg">'+
   '<label>Live demo link (your demo software)</label><input name="demoUrl" value="'+esc(s.demoUrl||'')+'" placeholder="https://your-demo.netlify.app"><small style="color:var(--mut)">Use a demo copy with sample data only, never the real school data.</small>'+
   '<div class="two"><div><label>Demo login email (optional)</label><input name="de" value="'+esc(dl.email||'')+'"></div><div><label>Demo login password (optional)</label><input name="dp" value="'+esc(dl.password||'')+'"></div></div>'+
   '<div class="note2" style="margin-top:12px">The demo login is shown publicly on the website. Use a demo account only, never a real password.</div>'+
   '<label>Video link (YouTube, Vimeo or a direct .mp4 link)</label><input name="videoUrl" value="'+esc(s.videoUrl||'')+'" placeholder="https://www.youtube.com/watch?v=..."><div class="err" id="ge"></div><button class="btn btn-primary" style="margin-top:10px">Save settings</button></form></div>'+
   '<div class="panel" style="margin-top:18px"><h3 style="margin-bottom:6px">Screenshots</h3><p style="color:var(--mut)">These pictures show on your website. Upload your own and they change right away. No need to upload the website again.</p><div class="shotgrid" id="shots"></div><div class="err" id="shErr"></div></div>';
  drawShots();
  $('#sg').onsubmit=function(ev){ev.preventDefault();var fd=new FormData(ev.target),g=function(k){return String(fd.get(k)||'').trim();};
    var du=g('demoUrl'),vu=g('videoUrl');
    if(du&&!AR.safeUrl(du)){$('#ge').textContent='Demo link must start with https://';return;}
    if(vu&&!AR.safeUrl(vu)){$('#ge').textContent='Video link must start with https://';return;}
    draft.settings={demoUrl:du?AR.safeUrl(du):'',videoUrl:vu?AR.safeUrl(vu):'',demoLogin:{email:g('de'),password:g('dp')},shots:(draft.settings&&draft.settings.shots)||{}};
    persist('Settings saved');};
}

/* ----- screenshots (replace the pictures shown on the website) ----- */
var SHOTS=[['dashboard','Dashboard'],['students','Students'],['attendance','Attendance'],['fees','Fees'],['defaulters','Fee defaulters'],['parents','Parents'],['results','Results'],['teachers','Teachers'],['reports','Reports'],['settings','Settings screen'],['rescard','Result card']];
function shotImg(file,max){return new Promise(function(res,rej){var r=new FileReader();r.onerror=function(){rej(new Error('Could not read the image'));};r.onload=function(){var im=new Image();im.onerror=function(){rej(new Error('That file is not an image'));};im.onload=function(){var w=Math.min(max,im.width),h=Math.round(im.height*w/im.width),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(im,0,0,w,h);var d=c.toDataURL('image/webp',.8);if(d.indexOf('data:image/webp')!==0)d=c.toDataURL('image/jpeg',.82);res(d);};im.src=r.result;};r.readAsDataURL(file);});}
function drawShots(){
  var box=$('#shots');if(!box)return;var sh=(draft.settings&&draft.settings.shots)||{};
  box.innerHTML=SHOTS.map(function(s){var cu=typeof sh[s[0]]==='string'&&sh[s[0]].indexOf('data:image/')===0;
    return '<div class="shot"><img alt="" src="'+(cu?esc(sh[s[0]]):s[0]+'.webp')+'"><b>'+s[1]+'</b><label class="btn btn-ghost" style="cursor:pointer">'+(cu?'Change':'Upload')+' picture<input type="file" accept="image/*" data-k="'+s[0]+'" style="display:none"></label>'+(cu?'<button type="button" class="btn btn-ghost" data-r="'+s[0]+'">Use original</button>':'')+'</div>';}).join('');
  box.querySelectorAll('input[type=file]').forEach(function(i){i.onchange=async function(){var f=i.files[0],k=i.dataset.k;if(!f)return;$('#shErr').textContent='';
    try{var d=await shotImg(f,1100);draft.settings=draft.settings||{};draft.settings.shots=Object.assign({},draft.settings.shots||{});draft.settings.shots[k]=d;await persist('Picture saved');}
    catch(x){$('#shErr').textContent=x.message;}drawShots();};});
  box.querySelectorAll('[data-r]').forEach(function(b){b.onclick=async function(){var k=b.dataset.r;draft.settings.shots=Object.assign({},draft.settings.shots||{});delete draft.settings.shots[k];await persist('Original picture restored');drawShots();};});
}
/* open / close */
function check(){if(location.hash==='#admin'){draft=null;open();}}
window.addEventListener('hashchange',check);check();
document.addEventListener('click',function(e){var a=e.target.closest('#admLink');if(a){e.preventDefault();draft=null;open();}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&root.classList.contains('on')){if($('#md')&&$('#md').classList.contains('on'))closeModal();else close();}});
})();
