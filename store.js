/* =====================================================================
   Data store for the catalogue (categories, software, profile).
   - Visitors: read-only (plain fetch, no Firebase library needed).
   - Admin: Firebase sign-in + save. Without Firebase settings the site
     runs in DEMO MODE and keeps your changes only in this browser.
   ===================================================================== */
(function(){
'use strict';
var C=window.SITE_CONFIG||{},FB=C.firebase||{};
var DEMO=!FB.apiKey||!FB.databaseURL;
var LS='ar_catalog_v1',db=null,auth=null,booted=null;
function loadJS(src){return new Promise(function(res,rej){var s=document.createElement('script');s.src=src;s.onload=res;s.onerror=function(){rej(new Error('Could not load '+src));};document.head.appendChild(s);});}
function boot(){
  if(booted)return booted;
  booted=(async function(){
    var b='https://www.gstatic.com/firebasejs/10.12.2/';
    await loadJS(b+'firebase-app-compat.js');await Promise.all([loadJS(b+'firebase-auth-compat.js'),loadJS(b+'firebase-database-compat.js')]);
    firebase.initializeApp(FB);auth=firebase.auth();db=firebase.database();
    await new Promise(function(r){var f=true;auth.onAuthStateChanged(function(){if(f){f=false;r();}});});
  })();
  return booted;
}
var Store={
  demo:DEMO,
  /* read the saved catalogue (or null when nothing has been saved yet) */
  load:async function(){
    if(DEMO){try{return JSON.parse(localStorage.getItem(LS)||'null');}catch(e){return null;}}
    var r=await fetch(FB.databaseURL.replace(/\/$/,'')+'/site/catalog.json',{cache:'no-store'});
    if(!r.ok)throw new Error('load failed');return await r.json();
  },
  save:async function(cat){
    if(DEMO){try{localStorage.setItem(LS,JSON.stringify(cat));}catch(e){throw new Error('Browser storage is full. Use a smaller photo.');}return;}
    await boot();await db.ref('site/catalog').set(cat);
  },
  reset:async function(){if(DEMO){try{localStorage.removeItem(LS);}catch(e){}return;}await boot();await db.ref('site/catalog').remove();},
  /* returns true when signed in as admin */
  session:async function(){
    if(DEMO){try{return sessionStorage.getItem('ar_admin')==='1';}catch(e){return false;}}
    await boot();var u=auth.currentUser;if(!u)return false;
    try{var s=await db.ref('site/admins/'+u.uid).once('value');return s.val()===true;}catch(e){return false;}
  },
  login:async function(email,pw){
    if(DEMO){try{sessionStorage.setItem('ar_admin','1');}catch(e){}return true;}
    await boot();var cr=await auth.signInWithEmailAndPassword(email,pw),u=cr.user;
    var s=await db.ref('site/admins/'+u.uid).once('value');
    if(s.val()!==true){try{await db.ref('site/admins/'+u.uid).set(true);s=await db.ref('site/admins/'+u.uid).once('value');}catch(e){}}
    if(s.val()!==true){await auth.signOut();throw new Error('This account is not an admin of this site.');}
    return true;
  },
  /* inquiries from the contact form */
  addInquiry:async function(o){
    if(DEMO){var l=[];try{l=JSON.parse(localStorage.getItem(LS+'_inq')||'[]');}catch(e){}l.push(o);localStorage.setItem(LS+'_inq',JSON.stringify(l));return;}
    var r=await fetch(FB.databaseURL.replace(/\/$/,'')+'/site/inquiries.json',{method:'POST',body:JSON.stringify(o)});
    if(!r.ok)throw new Error('send failed');
  },
  listInquiries:async function(){
    if(DEMO){var l=[];try{l=JSON.parse(localStorage.getItem(LS+'_inq')||'[]');}catch(e){}return l.map(function(x,i){x.id='d'+i;return x;}).reverse();}
    await boot();var s=await db.ref('site/inquiries').once('value'),o=s.val()||{};
    return Object.keys(o).map(function(k){var x=o[k];x.id=k;return x;}).sort(function(a,b){return (b.at||0)-(a.at||0);});
  },
  delInquiry:async function(id){
    if(DEMO){var l=[];try{l=JSON.parse(localStorage.getItem(LS+'_inq')||'[]');}catch(e){}var i=+String(id).slice(1);l.splice(i,1);localStorage.setItem(LS+'_inq',JSON.stringify(l));return;}
    await boot();await db.ref('site/inquiries/'+id).remove();
  },
  logout:async function(){if(DEMO){try{sessionStorage.removeItem('ar_admin');}catch(e){}return;}await boot();await auth.signOut();}
};
window.Store=Store;
})();
