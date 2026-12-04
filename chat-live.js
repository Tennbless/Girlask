/* chat-live.js : visitor chat / messenger. Guides, collects contact details, and holds real conversations with your team. */
(function(){
var SB_URL="https://kosqflmclgcqducyhafp.supabase.co",SB_KEY="sb_publishable_i9MieaJffsgewx35yMUO3Q_HW08mdoT";

/* ===== EDIT YOUR WORDING HERE ===== */
var GREETING="Hey, girl. Welcome. Pick a question below, or type your own and our team will reply right here. If you want to keep talking off the chat, leave your email and we will follow up there.";
var TOPICS=[
 {q:"Which book is right for me?",a:"Pick the one closest to your life right now. Beyond the Chair is for hairstylists and beauty salon owners. The Furnished Property Blueprint is for property owners and aspiring furnished-rental entrepreneurs. Your Home. Your Asset. is for professionals who travel for work.",btns:[["See the library","#library"]]},
 {q:"What is in the Inner Vault?",a:"A new sealed file every month, live Ask Me sessions, and real numbers, scripts and teardowns. It opens to the waitlist first, so get on the list to be first in.",btns:[["Join the waitlist","#join"]]},
 {q:"How do I buy a book?",a:"Choose a book in the Library and check out securely. Your PDF is delivered electronically after checkout. Digital product sales are final, except where the law requires otherwise.",btns:[["Shop the library","#library"]]},
 {q:"How do I reset my password?",a:"Members and team administrators can reset their password securely. Open the password reset page, enter the email on the account, and follow the link sent to your inbox.",btns:[["Reset my password","reset-password.html"]]},
 {q:"Talk to the team",a:"Happy to. Type your message here and our team will answer. You can also leave your name and email below so we can keep the conversation going by email.",contact:true,btns:[["Open Contact Us","#contact"]]}
];
var FREE_FIRST="Thanks, I passed your message to our team and they will reply right here. To continue by email too, leave your details below.";
var FREE_KNOWN="Thanks, our team has your message and will reply here and at your email.";
var FREE_MORE="To give this the attention it deserves, our team can continue with you by email. Leave your details below, or use Contact Us.";
var DONE="Thank you. A team member will follow up at the email you shared. While you wait, here is where to go next.";
var DONE_BTNS=[["See the library","#library"],["Join the waitlist","#join"]];
/* ================================== */

function $(i){return document.getElementById(i)}
function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function rpc(fn,a){return fetch(SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(a)}).then(function(r){return r.text().then(function(t){if(!r.ok)throw new Error(fn+' '+r.status+' '+t);return t?JSON.parse(t):null})})}
function enc(text,btns){var s=text;(btns||[]).forEach(function(b){s+=' [[btn:'+b[0]+'|'+b[1]+']]'});return s}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
var CSS='.qchips{display:flex;flex-direction:column;align-items:flex-start;gap:8px;margin:8px 0}.qchips button{background:transparent;border:1px solid rgba(226,184,87,.65);color:var(--gold2);font:500 14px Jost,sans-serif;padding:8px 13px;border-radius:16px;cursor:pointer;text-align:left}.qchips button:hover{background:var(--gold);color:var(--ink)}'+
'#log .m a{color:var(--gold2);text-decoration:underline;word-break:break-all}#log .m a.qlink{display:inline-block;margin:8px 8px 0 0;padding:8px 14px;background:var(--gold);color:var(--ink);text-decoration:none;font:600 12px Jost,sans-serif;letter-spacing:.14em;text-transform:uppercase;word-break:normal}'+
'#log .m.typing{letter-spacing:.3em}.qc{display:grid;gap:8px;margin:8px 0;padding:12px;border:1px solid rgba(226,184,87,.5);background:rgba(4,19,15,.6)}.qc input[type=text],.qc input[type=email]{width:100%;padding:10px;background:var(--ink);color:var(--cream);border:1px solid rgba(226,184,87,.5);font:16px Jost,sans-serif;border-radius:2px}'+
'.qc label{font-size:14px;display:flex;gap:8px;align-items:flex-start;color:var(--cream)}.qc .row{display:flex;gap:10px;align-items:center}.qc button.go{background:var(--gold);color:var(--ink);border:0;padding:10px 16px;font:600 12px Jost,sans-serif;letter-spacing:.14em;text-transform:uppercase;cursor:pointer}.qc button.no{background:transparent;border:0;color:var(--mute);cursor:pointer;text-decoration:underline;font:14px Jost,sans-serif}.qc .err{color:#e0705a;font-size:14px;min-height:18px}'+
'#askBtn.has-new:after{content:"1";position:absolute;top:-6px;right:-6px;min-width:22px;height:22px;border-radius:11px;background:#e0705a;color:#fff;font:600 12px Jost,sans-serif;display:grid;place-items:center;box-shadow:0 0 0 3px var(--ink)}';
function start(){
 var b0=$('askBtn'),panel=$('panel'),log=$('log'),f0=$('cf');if(!b0||!panel||!log||!f0)return;
 var st=h('style');st.textContent=CSS;document.head.appendChild(st);
 function strip(e){var c=e.cloneNode(true);e.parentNode.replaceChild(c,e);return c}
 var btn=strip(b0),form=strip(f0),c0=$('closeBtn'),closeB=c0?strip(c0):null,q=$('q'),sendBtn=$('sendBtn');
 if(getComputedStyle(btn).position==='static')btn.style.position='fixed';
 var token=ls('gjam_chat');
 if(!token){token=crypto.randomUUID?crypto.randomUUID():'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0;return(c==='x'?r:r&3|8).toString(16)});ls('gjam_chat',token)}
 var loaded=false,busy=false,timer=null,sig='',lastRows=[];
 function contact(){try{return JSON.parse(ls('gjam_contact')||'null')}catch(e){return null}}
 function linkify(el,t){String(t).split(/(https?:\/\/[^\s)]+)/g).forEach(function(x,i){if(i%2){var a=h('a',0,x);a.href=x;a.target='_blank';a.rel='noopener noreferrer';el.appendChild(a)}else if(x)el.appendChild(document.createTextNode(x))})}
 function add(role,body,cls){var d=h('div','m '+(role==='visitor'?'you':'bot')+(cls?' '+cls:''));if(role==='team')d.appendChild(document.createTextNode('Team: '));
  var btns=[],text=String(body).replace(/\s*\[\[btn:([^|\]]+)\|([^\]]+)\]\]/g,function(m,l,u){btns.push([l,u]);return''});linkify(d,text);
  btns.forEach(function(b){if(!/^(#|https:\/\/)/.test(b[1]))return;var a=h('a','qlink',b[0]);a.href=b[1];if(b[1].charAt(0)!=='#'){a.target='_blank';a.rel='noopener noreferrer'}else a.addEventListener('click',function(){open(false)});d.appendChild(document.createElement('br'));d.appendChild(a)});
  log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
 function chips(){var w=h('div','qchips');TOPICS.forEach(function(t){var b=h('button',0,t.q);b.type='button';b.onclick=function(){ask(t)};w.appendChild(b)});log.appendChild(w);log.scrollTop=log.scrollHeight}
 function contactForm(){if(log.querySelector('.qc'))return;var f=h('form','qc'),n=h('input'),e=h('input'),l=h('label'),cb=h('input'),err=h('div','err'),row=h('div','row'),go=h('button','go','Send my details'),no=h('button','no','No thanks');
  n.type='text';n.placeholder='Your name';n.autocomplete='name';e.type='email';e.placeholder='Your email';e.required=true;e.autocomplete='email';cb.type='checkbox';l.appendChild(cb);l.appendChild(document.createTextNode('Also add me to the waitlist for launch news'));go.type='submit';no.type='button';
  row.append(go,no);f.append(n,e,l,err,row);log.appendChild(f);log.scrollTop=log.scrollHeight;
  no.onclick=function(){ls('gjam_need_contact',null);f.remove()};
  f.onsubmit=function(ev){ev.preventDefault();var em=e.value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){err.textContent='Please enter a valid email.';return}go.disabled=true;err.textContent='';
   rpc('chat_set_contact',{p_token:token,p_name:n.value.trim(),p_email:em,p_reply:enc(DONE,DONE_BTNS)}).then(function(){
    ls('gjam_contact',JSON.stringify({name:n.value.trim(),email:em}));ls('gjam_need_contact',null);
    if(cb.checked)fetch(SB_URL+'/rest/v1/waitlist',{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({email:em})}).catch(function(){});
    return refresh(true)}).catch(function(x){console.error(x);go.disabled=false;err.textContent='That did not send. Please try again, or use Contact Us.'})}}
 function render(rows){log.innerHTML='';add('assistant',GREETING);rows.forEach(function(r){add(r.role,r.body)});
  var last=rows.length?rows[rows.length-1].role:null;
  if(ls('gjam_need_contact')==='1'&&!contact())contactForm();else if(!rows.length)chips()}
 function refresh(force){return rpc('ai_history',{p_token:token}).then(function(rows){rows=rows||[];lastRows=rows;if(panel.classList.contains('open'))ls('gjam_seen',String(rows.length));var s=rows.length+':'+(ls('gjam_need_contact')||'')+':'+(contact()?1:0);if(!force&&s===sig)return;sig=s;render(rows)})}
 function badge(){if(panel.classList.contains('open')||document.hidden||!ls('gjam_started'))return;rpc('ai_history',{p_token:token}).then(function(rows){rows=rows||[];var seen=parseInt(ls('gjam_seen')||'0',10),last=rows.length?rows[rows.length-1].role:'';btn.classList.toggle('has-new',rows.length>seen&&last!=='visitor')}).catch(function(){})}
 function open(o){panel.classList.toggle('open',o);btn.setAttribute('aria-expanded',o);clearInterval(timer);
  if(o){btn.classList.remove('has-new');if(!loaded){loaded=true;refresh(true).catch(function(){render([])})}else refresh(false).catch(function(){});timer=setInterval(function(){if(!document.hidden&&!busy&&!log.querySelector('.qc input:focus'))refresh(false).catch(function(){})},3000);q.focus()}
  else{timer=setInterval(badge,10000)}}
 btn.addEventListener('click',function(){open(!panel.classList.contains('open'))});if(closeB)closeB.addEventListener('click',function(){open(false)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.classList.contains('open'))open(false)});
 timer=setInterval(badge,10000);setTimeout(badge,1500);
 function done(){busy=false;if(sendBtn)sendBtn.disabled=false}
 function fail(e,restore){console.error('chat failed',e);if(restore&&!q.value)q.value=restore;add('assistant','I could not send that just now. Your question is still in the box so you can try again. If it keeps happening, use Contact Us below.[[btn:Open Contact Us|#contact]]');if(restore)q.focus()}
 function refreshAfterSend(reply){return refresh(true).then(function(){var last=lastRows.length?lastRows[lastRows.length-1]:null;if(!last||last.role==='visitor')add('assistant',reply||'Thanks, your question was sent to the team. You can keep asking another question here.')}).catch(function(e){console.error('chat history refresh failed',e);add('assistant',reply||'Your question was sent to the team. Replies will appear here when available.')})}
 function ask(t){if(busy)return;busy=true;if(sendBtn)sendBtn.disabled=true;ls('gjam_started','1');var w=log.querySelector('.qchips');if(w)w.remove();add('visitor',t.q);
  rpc('chat_visitor_send',{p_token:token,p_body:t.q,p_reply:enc(t.a,t.btns),p_flag:!!t.contact}).then(function(){if(t.contact&&!contact())ls('gjam_need_contact','1');return refreshAfterSend(enc(t.a,t.btns))},function(e){fail(e)}).then(done)}
 function free(text){if(busy||!text)return;busy=true;if(sendBtn)sendBtn.disabled=true;ls('gjam_started','1');var w=log.querySelector('.qchips');if(w)w.remove();
  var n=parseInt(ls('gjam_free')||'0',10)+1,c=contact(),r=null,team=lastRows.some(function(x){return x.role==='team'});
  if(!team){if(n===1)r=enc(c?FREE_KNOWN:FREE_FIRST);else if(n===3&&!c)r=enc(FREE_MORE,[["Open Contact Us","#contact"]])}
  add('visitor',text);
  rpc('chat_visitor_send',{p_token:token,p_body:text,p_reply:r,p_flag:true}).then(function(){ls('gjam_free',String(n));if(!c&&(n===1||n===3))ls('gjam_need_contact','1');return refreshAfterSend(r)},function(e){fail(e,text)}).then(done)}
 form.addEventListener('submit',function(e){e.preventDefault();if(busy)return;var t=q.value.trim().slice(0,600);if(!t)return;q.value='';free(t)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
