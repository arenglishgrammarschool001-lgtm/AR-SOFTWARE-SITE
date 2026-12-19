/* AR Software Solutions – site behaviour. Settings live in js/config.js */
(function(){
'use strict';
var C=window.SITE_CONFIG||{};
var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var WA_TEXT='Hello! I am interested in your School Management System. Please share pricing and demo details.';
var CAT=null,waNum='';
function calcWa(){var n=(CAT&&CAT.profile&&CAT.profile.whatsapp)||C.whatsapp||'';waNum=String(n).replace(/\D/g,'');}calcWa();
function waUrl(t){return 'https://wa.me/'+waNum+'?text='+encodeURIComponent(t||WA_TEXT);}
function safeUrl(u){u=String(u||'').trim();return /^https?:\/\//i.test(u)?u:'';}
function toast(m){var t=document.createElement('div');t.className='toast';t.textContent=m;document.body.appendChild(t);setTimeout(function(){t.remove();},3600);}
function goContact(msg,pkg,prod){
  var el=$('#contact');if(el)el.scrollIntoView({behavior:'smooth'});
  if(msg){var m=$('#message');if(m&&!m.value)m.value=msg;}
  if(pkg!=null)$('#pkg').value=pkg;
  if(prod)$('#soft').value=prod;
  setTimeout(function(){var s=$('#school');if(s)s.focus({preventScroll:true});},600);
}
$('#yr').textContent=new Date().getFullYear();

/* header: shadow + mobile menu */
var hdr=$('#hdr');function sc(){hdr.classList.toggle('scrolled',window.scrollY>8);}sc();window.addEventListener('scroll',sc,{passive:true});
var burger=$('#burger'),nav=$('#nav');
function closeNav(){nav.classList.remove('open');burger.setAttribute('aria-expanded','false');}
burger.addEventListener('click',function(){var o=nav.classList.toggle('open');burger.setAttribute('aria-expanded',o?'true':'false');});
$$('#nav a').forEach(function(a){a.addEventListener('click',closeNav);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){closeNav();closeLb();}});

/* WhatsApp buttons: real link when a number is configured, otherwise the contact form */
['#waRow','#waBtn','#waFab'].forEach(function(s){$(s).addEventListener('click',function(e){if(!waNum){e.preventDefault();goContact(WA_TEXT);toast('Please send your details here and we will contact you on WhatsApp.');}});});
function applyContacts(){calcWa();
  ['#waRow','#waBtn','#waFab'].forEach(function(s){var a=$(s);if(waNum){a.href=waUrl();a.target='_blank';a.rel='noopener';}else{a.href='#contact';a.removeAttribute('target');}});
  var em=(CAT&&CAT.profile&&CAT.profile.email)||C.email,mr=$('#mailRow');if(em){mr.hidden=false;mr.href='mailto:'+em;$('#mailTxt').textContent=em;}else mr.hidden=true;
  var sl=safeUrl(CAT&&CAT.profile&&CAT.profile.social),sr=$('#socRow');if(sr){sr.hidden=!sl;if(sl)sr.href=sl;}}
applyContacts();

/* demo buttons */
/* settings: values saved in the Admin panel override js/config.js */
function settings(){var s=(CAT&&CAT.settings)||{},dl=s.demoLogin||{};
  return {demoUrl:s.demoUrl||C.demoUrl||'',videoUrl:s.videoUrl||C.videoUrl||'',demoLogin:{email:dl.email||(C.demoLogin&&C.demoLogin.email)||'',password:dl.password||(C.demoLogin&&C.demoLogin.password)||''}};}

/* screenshots can be replaced from the admin panel (Settings > Screenshots) */
var SHOT_KEYS=['dashboard','students','attendance','fees','defaulters','parents','results','teachers','reports','settings','rescard'];
function shotSrc(k){var o=((CAT&&CAT.settings&&CAT.settings.shots)||{})[k];return(typeof o==='string'&&o.indexOf('data:image/')===0)?o:k+'.webp';}
function shotKey(v){var x=/^([a-z]+)\.webp$/.exec(v||'');return x&&SHOT_KEYS.indexOf(x[1])>-1?x[1]:'';}
function applyShots(){
  $$('img').forEach(function(im){var k=shotKey(im.getAttribute('data-sk0')||im.getAttribute('src'));if(k){im.setAttribute('data-sk0',k+'.webp');im.src=shotSrc(k);}});
  $$('.gi').forEach(function(b){var k=shotKey(b.getAttribute('data-sk0')||b.getAttribute('data-img'));if(k){b.setAttribute('data-sk0',k+'.webp');b.dataset.img=shotSrc(k);}});
}
var demo='';
$$('[data-demo]').forEach(function(a){a.addEventListener('click',function(e){if(demo)return;e.preventDefault();$('#demoNote').hidden=false;if(a.closest('#demo')){$('#demoNote').scrollIntoView({behavior:'smooth',block:'center'});}else{$('#demo').scrollIntoView({behavior:'smooth'});}});});
function applyDemo(){var s=settings();demo=safeUrl(s.demoUrl);
  $$('[data-demo]').forEach(function(a){if(demo){a.href=demo;a.target='_blank';a.rel='noopener';}else{a.href='#contact';a.removeAttribute('target');}});
  if(demo)$('#demoNote').hidden=true;
  var dl=s.demoLogin,has=!!(dl&&dl.email);$('#cred').hidden=!has;if(has){$('#credE').textContent=dl.email;$('#credP').textContent=dl.password||'';}}
$$('[data-msg]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();goContact(a.getAttribute('data-msg'),'');});});
/* quote buttons (static and dynamic) */
document.addEventListener('click',function(e){var a=e.target.closest('[data-quote]');if(!a)return;e.preventDefault();
  var pd=$('#pd');if(pd)pd.classList.remove('on');
  var prod=a.getAttribute('data-prod')||'',tier=a.getAttribute('data-tier')||'';
  var p=PRODUCTS.filter(function(x){return x.id===prod;})[0];
  var txt=p?(tier?'I am interested in the '+tier+' package of '+p.name+'. Please send pricing.':'I am interested in '+p.name+'. Please send pricing and demo details.'):'';
  goContact(txt,tier,p?p.name:'');});

/* ---------- product catalogue ---------- */
var PRODUCTS=[],CATS=[],TIERS=window.TIERS||['Basic','Premium','Advanced'];
var catSel='All';
function ico(n){return '<svg aria-hidden="true"><use href="#i-'+n+'"/></svg>';}
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function renderCats(){
  var list=['All'].concat(CATS);
  $('#cats').innerHTML=list.map(function(c){return '<button class="chip" role="tab" aria-selected="'+(c===catSel)+'" data-cat="'+esc(c)+'">'+esc(c)+'</button>';}).join('');
}
function renderProducts(){
  var l=PRODUCTS.filter(function(p){return catSel==='All'||p.cat===catSel;});
  if(!l.length){$('#pgrid').innerHTML='<div class="pc empty"><div class="ico">'+ico('central')+'</div><h3>'+esc(catSel)+' software is coming soon</h3><p>We are preparing software for this category. Tell us what you need and we will plan it with you.</p><a class="btn btn-primary" href="#contact" data-quote>Tell us what you need</a></div>';return;}
  $('#pgrid').innerHTML=l.map(function(p,i){
    var badge=p.status==='available'?'<span class="bd ok">Available</span>':p.status==='soon'?'<span class="bd">Coming soon</span>':'<span class="bd">On request</span>';
    var tiers=p.tiers?'<div class="tg3">'+TIERS.map(function(t){return '<span>'+t+'</span>';}).join('')+'</div>':'';
    return '<article class="pc" style="animation-delay:'+(i*70)+'ms"><div class="top"><div class="ico">'+ico(p.icon||'central')+'</div>'+badge+'</div><small class="cat">'+esc(p.cat)+'</small><h3>'+esc(p.name)+'</h3><p>'+esc(p.summary)+'</p>'+tiers+
      '<div class="act"><button class="btn btn-primary" type="button" data-open="'+esc(p.id)+'">'+(p.tiers?'View packages':'Request now')+'</button>'+(p.spotlight?'<a class="btn btn-ghost" href="#demo">Live demo</a>':'')+'</div></article>';}).join('');
}
$('#cats').addEventListener('click',function(e){var b=e.target.closest('[data-cat]');if(!b)return;catSel=b.dataset.cat;renderCats();renderProducts();});
function closePd(){$('#pd').classList.remove('on');}
$('#pgrid').addEventListener('click',function(e){var b=e.target.closest('[data-open]');if(!b)return;var p=PRODUCTS.filter(function(x){return x.id===b.dataset.open;})[0];if(!p)return;
  if(!p.tiers){goContact('I need custom software. Here is what I need: ','', p.name);return;}
  var h='<button type="button" class="pdx" id="pdx" aria-label="Close">✕</button><small class="cat">'+esc(p.cat)+'</small><h2>'+esc(p.name)+'</h2><p class="lead">'+esc(p.summary)+'</p><div class="plans small">'+TIERS.map(function(t,i){return planHTML(p,t,i===1);}).join('')+'</div>'+(p.spotlight?'<div class="cta" style="justify-content:center"><a class="btn btn-ghost" href="#demo" id="pdDemo">See live demo &amp; screenshots</a></div>':'');
  $('#pdb').innerHTML=h;$('#pd').classList.add('on');$('#pd').scrollTop=0;
  var d=$('#pdDemo');if(d)d.addEventListener('click',closePd);$('#pdx').addEventListener('click',closePd);});
$('#pd').addEventListener('click',function(e){if(e.target===$('#pd'))closePd();});
function planHTML(p,t,pop){
  return '<div class="plan'+(pop?' pop':'')+'">'+(pop?'<span class="tg">Most popular</span>':'')+'<h3>'+t+'</h3><div class="pr">Contact for Pricing</div><div class="sb">'+esc(p.name)+'</div><ul>'+(p.tiers[t]||[]).map(function(x){return '<li><svg aria-hidden="true"><use href="#i-check"/></svg><span>'+esc(x)+'</span></li>';}).join('')+'</ul><a class="btn '+(pop?'btn-primary':'btn-ghost')+' btn-block" href="#contact" data-quote data-prod="'+esc(p.id)+'" data-tier="'+t+'">Get a Quote</a></div>';
}
/* packages section */
var avail=[],curP='';
function renderPlans(){
  var p=avail.filter(function(x){return x.id===curP;})[0];if(!p){$('#ptabs').innerHTML='';$('#plans').innerHTML='<div class="pc empty" style="grid-column:1/-1"><h3>Packages coming soon</h3><p>Contact us for details.</p></div>';return;}
  $('#ptabs').innerHTML=avail.length>1?avail.map(function(x){return '<button class="chip" role="tab" aria-selected="'+(x.id===curP)+'" data-p="'+esc(x.id)+'">'+esc(x.name)+'</button>';}).join(''):'<span class="pill">'+esc(p.name)+'</span>';
  $('#plans').innerHTML=TIERS.map(function(t,i){return planHTML(p,t,i===1);}).join('');
}
$('#ptabs').addEventListener('click',function(e){var b=e.target.closest('[data-p]');if(!b)return;curP=b.dataset.p;renderPlans();});
/* contact form: software list */
function fillSoft(){var cur=$('#soft').value;$('#soft').innerHTML=PRODUCTS.filter(function(p){return p.status!=='soon';}).map(function(p){return '<option>'+esc(p.name)+'</option>';}).join('')+'<option>Other / not sure</option>';if(cur)$('#soft').value=cur;}
/* profile section */
function renderProfile(){var p=(CAT&&CAT.profile)||{};
  $('#abName').textContent=p.name||'AR Software Solutions';$('#abTag').textContent=p.tag||'';$('#abBio').textContent=p.bio||'';
  $('#abPhoto').src=p.photo||window.DEFAULT_PHOTO||'profile.webp';
  $('#ftName').textContent=p.name||'AR Software Solutions';}
/* apply a catalogue (defaults or saved) */
function normCatalog(c,d){c=c||{};var cats=Array.isArray(c.categories)?c.categories.filter(Boolean):d.categories.slice();
  var prods=(Array.isArray(c.products)?c.products:Object.values(c.products||{})).filter(function(p){return p&&p.id&&p.name;}).map(function(p){
    var t=null;if(p.tiers){t={};TIERS.forEach(function(n){var a=p.tiers[n];t[n]=Array.isArray(a)?a:(a?Object.values(a):[]);});}
    return {id:String(p.id),cat:p.cat||'Services & Custom',name:p.name,status:p.status||'available',icon:p.icon||'central',summary:p.summary||'',tiers:t,spotlight:!!p.spotlight};});
  if(!Array.isArray(c.products)&&!c.products)prods=d.products.slice();
  prods.forEach(function(p){if(cats.indexOf(p.cat)<0)cats.push(p.cat);});
  return {categories:cats,products:prods,profile:Object.assign({},d.profile,c.profile||{}),settings:Object.assign({},c.settings||{})};}
function defaults(){return JSON.parse(JSON.stringify({categories:window.CATEGORIES||[],products:window.PRODUCTS||[],profile:window.PROFILE||{},settings:{}}));}
function setCatalog(c){CAT=c;PRODUCTS=c.products;CATS=c.categories;
  avail=PRODUCTS.filter(function(p){return p.tiers&&p.status!=='custom';});if(!avail.some(function(x){return x.id===curP;}))curP=avail[0]&&avail[0].id;
  if(catSel!=='All'&&CATS.indexOf(catSel)<0)catSel='All';
  renderCats();renderProducts();renderPlans();fillSoft();renderProfile();applyContacts();applyDemo();renderVideo();applyShots();}
setCatalog(normCatalog(null,defaults()));
window.AR={defaults:defaults,norm:function(c){return normCatalog(c,defaults());},set:setCatalog,get:function(){return CAT;},toast:toast,esc:esc,safeUrl:safeUrl};
if(window.Store){Store.load().then(function(c){if(c)setCatalog(normCatalog(c,defaults()));}).catch(function(){});}
document.addEventListener('keydown',function(e){if(e.key==='Escape')closePd();});

/* feature walkthrough tabs */
var tabs=$$('.tab');
tabs.forEach(function(t){t.addEventListener('click',function(){
  tabs.forEach(function(x){x.setAttribute('aria-selected','false');});t.setAttribute('aria-selected','true');
  var im=$('#walkImg'),n=im.cloneNode();n.src=shotSrc(t.dataset.k);n.setAttribute('data-sk0',t.dataset.k+'.webp');n.alt=t.textContent+' screen';im.replaceWith(n);n.id='walkImg';$('#walkTxt').textContent=t.dataset.d;});});

/* screenshot lightbox */
var lb=$('#lb');
function closeLb(){lb.classList.remove('on');}
$$('.gi').forEach(function(b){b.addEventListener('click',function(){$('#lbi').src=b.dataset.img;$('#lbi').alt=b.dataset.cap;$('#lbc').textContent=b.dataset.cap;lb.classList.add('on');});});
lb.addEventListener('click',function(e){if(e.target===lb||e.target.id==='lbx')closeLb();});

/* video player */
function renderVideo(){
  var box=$('#player'),u=safeUrl(settings().videoUrl),h='';
  if(u){
    var y=u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/),v=u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
    if(y)h='<iframe src="https://www.youtube-nocookie.com/embed/'+y[1]+'" title="Software video demonstration" loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    else if(v)h='<iframe src="https://player.vimeo.com/video/'+v[1]+'" title="Software video demonstration" loading="lazy" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>';
    else if(/\.(mp4|webm|ogg)(\?|$)/i.test(u))h='<video controls preload="metadata" src="'+u.replace(/"/g,'&quot;')+'"></video>';
    else h='<div class="ph"><div><div class="play"><svg aria-hidden="true"><use href="#i-play"/></svg></div><h3>Watch the video</h3><p>Open the video on its own page.</p><a class="btn btn-primary" target="_blank" rel="noopener" href="'+u.replace(/"/g,'&quot;')+'">Watch video</a></div></div>';
  }
  if(!h){h='<div class="ph"><div><div class="play"><svg aria-hidden="true"><use href="#i-play"/></svg></div><h3>Video walkthrough</h3><p>Want to see it in action? Request a walkthrough and we will show you the software step by step.</p><a class="btn btn-primary" href="#contact" id="vidBtn">Request a walkthrough</a></div></div>';}
  box.innerHTML=h;var vb=$('#vidBtn');if(vb)vb.addEventListener('click',function(e){e.preventDefault();goContact('Hello! I would like a video walkthrough of your School Management System.','');});
}

/* contact form */
var form=$('#form'),msg=$('#msg');
function show(t,ok){msg.className='msg '+(ok?'ok':'er');msg.textContent=t;}
form.addEventListener('submit',function(e){
  e.preventDefault();msg.className='msg';
  if(!form.checkValidity()){form.reportValidity();return;}
  if($('[name=bot-field]').value)return;
  var btn=$('#send');btn.disabled=true;btn.textContent='Sending...';
  var data=new FormData(form),mode=C.formMode,req;
  if(mode==='firebase'&&window.Store){
    if(Date.now()-(window.__lastSend||0)<15000){show('Please wait a few seconds before sending again.',false);btn.disabled=false;btn.textContent='Send Inquiry';return;}
    var g=function(k){return String(data.get(k)||'').trim();};
    req=Store.addInquiry({school:g('school').slice(0,120),person:g('person').slice(0,80),phone:g('phone').slice(0,25),email:g('email').slice(0,120),software:g('software').slice(0,80),package:g('package').slice(0,20),message:g('message').slice(0,1500),at:Date.now()}).then(function(){window.__lastSend=Date.now();return {ok:true};});
  }else if(mode==='endpoint'&&safeUrl(C.formEndpoint)){
    req=fetch(C.formEndpoint,{method:'POST',headers:{'Accept':'application/json'},body:data});
  }else{
    var body=new URLSearchParams(data).toString();
    req=fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:body});
  }
  req.then(function(r){if(!r.ok)throw new Error('bad');form.reset();show('Thank you! Your inquiry has been sent. We will contact you soon.',true);})
  .catch(function(){
    var alt=waNum?' You can also message us directly on WhatsApp.':'';
    show('Sorry, the form could not be sent right now.'+alt+' Please try again in a moment.',false);
    if(waNum){var a=document.createElement('a');a.href=waUrl();a.target='_blank';a.rel='noopener';a.textContent=' Open WhatsApp';msg.appendChild(a);}
  })
  .then(function(){btn.disabled=false;btn.textContent='Send Inquiry';});
});

/* scroll reveal */
var els=$$('.rv');
if('IntersectionObserver' in window){var io=new IntersectionObserver(function(en){en.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target);}});},{threshold:.12,rootMargin:'0px 0px -40px 0px'});els.forEach(function(el,i){el.style.transitionDelay=(i%4)*70+'ms';io.observe(el);});}
else els.forEach(function(el){el.classList.add('in');});
})();
