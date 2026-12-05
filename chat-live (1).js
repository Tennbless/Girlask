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
var DONE="Thank you. A team member will follow up at the email you shared. While you wait, here is where to go next.";
var DONE_BTNS=[["See the library","#library"],["Join the waitlist","#join"]];
var FAQ_CATALOG="The three digital guides are $49 each: Your Home. Your Asset. for traveling professionals https://shop.girljustaskme.live/b/bL4lv ; The Furnished Property Blueprint for property owners and furnished-rental entrepreneurs https://shop.girljustaskme.live/b/ovJjS ; and Beyond the Chair: Five Income Streams for hairstylists and salon owners https://shop.girljustaskme.live/b/rv4Ru . They are PDF e-books delivered electronically after checkout. Digital product sales are final, except where the law requires otherwise.";
function answerQuestion(raw){
 var q=String(raw||'').toLowerCase().replace(/[^a-z0-9\s'-]/g,' ').replace(/\s+/g,' ').trim();
 if(/\b(password|forgot|reset|sign ?in|log ?in|member account)\b/.test(q))return {text:TOPICS[3].a,btns:TOPICS[3].btns};
 if(/\b(private table|one.?on.?one|group coaching|intensive|strategy session)\b/.test(q))return {text:"The Private Table offers group coaching and intensives with strategy for your specific business. Spots are limited, and it opens to the waitlist first. The current page does not list a price.",btns:[["Join the waitlist","#join"]]};
 if(/\b(inner vault|wait ?list|waitlist|sealed file|ask me session|membership|subscribe|subscription)\b/.test(q))return {text:TOPICS[1].a+" The current page does not list a price.",btns:TOPICS[1].btns};
 if(/\b(beyond the chair|hairstyl(?:ist|ists)|hair stylist|salon|beauty|five income streams|five ways.*income)\b/.test(q))return {text:"Beyond the Chair: Five Income Streams is the $49 PDF e-book for hairstylists and beauty salon owners. It explores ways to create income beyond appointments. Buy it securely here: https://shop.girljustaskme.live/b/rv4Ru",btns:[["See all digital guides","#library"]]};
 if(/\b(furnished|rental|real estate|property owner|property owners|airbnb|short.?term rental|furnished property)\b/.test(q))return {text:"The Furnished Property Blueprint is the $49 PDF e-book for property owners and aspiring furnished-rental entrepreneurs. Buy it securely here: https://shop.girljustaskme.live/b/ovJjS",btns:[["See all digital guides","#library"]]};
 if(/\b(travel|traveling|travelling|traveler|traveller|your home|your asset|home as an asset)\b/.test(q))return {text:"Your Home. Your Asset. is the $49 PDF e-book for traveling professionals. It explores making a home work as an asset while you travel for work. Buy it securely here: https://shop.girljustaskme.live/b/bL4lv",btns:[["See all digital guides","#library"]]};
 if(/\b(which|recommend|right for me|best guide|what do you offer|what is this|what do you do)\b/.test(q))return {text:"Choose the guide that matches your situation: Your Home. Your Asset. is for traveling professionals; The Furnished Property Blueprint is for property owners and aspiring furnished-rental entrepreneurs; Beyond the Chair is for hairstylists and beauty salon owners. Each guide is $49.",btns:[["Shop the digital guides","#library"]]};
 if(/\b(how much|price|prices|pricing|cost|buy|purchase|checkout|payment|shop|digital products?|ebooks?|e-books?|books?|guides?)\b/.test(q))return {text:FAQ_CATALOG,btns:[["Shop the digital guides","#library"]]};
 if(/\b(refund|return|cancel|download|delivery|deliver|pdf|digital sale)\b/.test(q))return {text:"Digital guides are PDF e-books delivered electronically after checkout. All digital product sales are final, except where the law requires otherwise. Prices are shown on each product and at secure checkout.",btns:[["Shop the digital guides","#library"]]};
 if(/\b(contact|human|person|team|administrator|admin|someone|talk to|speak to)\b/.test(q))return {text:TOPICS[4].a,btns:TOPICS[4].btns,contact:true};
 return null;
}
/* ================================== */

function $(i){return document.getElementById(i)}
function h(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function rpc(fn,a){return fetch(SB_URL+'/rest/v1/rpc/'+fn,{method:'POST',headers:{apikey:SB_KEY,'Content-Type':'application/json'},body:JSON.stringify(a)}).then(function(r){return r.text().then(function(t){if(!r.ok)throw new Error(fn+' '+r.status+' '+t);return t?JSON.parse(t):null})})}
function enc(text,btns){var s=text;(btns||[]).forEach(function(b){s+=' [[btn:'+b[0]+'|'+b[1]+']]'});return s}
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}return null}
var CSS='#askBtn{background:linear-gradient(135deg,#78B9DD,#B8DDF0)!important;color:#183A55!important;border:1px solid #C9A24E!important;border-radius:22px 22px 7px 22px!important;box-shadow:0 9px 28px rgba(37,103,139,.25)!important;font-weight:600;letter-spacing:.1em}'+
'#askBtn:hover{background:linear-gradient(135deg,#5FA8D1,#A9D4ED)!important;color:#183A55!important}#askBtn.has-new:after{content:"1";background:#C9A24E;color:#183A55;box-shadow:0 0 0 3px #FFFDFA}'+
'#panel{background:#FFFDFA!important;border:2px solid #6AA9CB!important;border-radius:18px!important;overflow:hidden;box-shadow:0 22px 62px rgba(24,58,85,.24),0 0 0 3px rgba(201,162,78,.16)!important}'+
'.ph{background:linear-gradient(115deg,#8FC9E7 0%,#DDF0F8 58%,#FFFDFA 100%)!important;border-bottom:2px solid rgba(201,162,78,.72)!important;padding:16px 18px!important}.ph strong{color:#183A55!important;font-size:23px!important}.ph button{color:#183A55!important;background:rgba(255,253,250,.55)!important;border:1px solid rgba(57,141,184,.3)!important;border-radius:50%!important;width:34px;height:34px;padding:0!important}.ph button:hover{background:#FFFDFA!important}'+
'#log{background:linear-gradient(180deg,#F2F8FA,#FFFDFA 55%)!important;padding:16px!important}#log .m{border-radius:14px!important;box-shadow:0 4px 12px rgba(24,58,85,.06)}#log .m.bot{background:#E8F4F9!important;border:1px solid rgba(57,141,184,.28)!important;color:#183A55!important}#log .m.you{background:#FFFDFA!important;border:1px solid rgba(201,162,78,.55)!important;color:#183A55!important}#log .m.team{background:#78B9DD!important;border:1px solid #5FA8D1!important;color:#183A55!important}'+
'.qchips{gap:9px!important;margin:12px 0!important}.qchips button{background:#FFFDFA!important;border:1px solid rgba(57,141,184,.45)!important;color:#286E96!important;border-radius:18px!important;box-shadow:0 3px 9px rgba(24,58,85,.06)}.qchips button:hover{background:#DDF0F8!important;color:#183A55!important;border-color:#C9A24E!important}'+
'#log .m a{color:#286E96!important}#log .m a.qlink{background:linear-gradient(120deg,#8FC9E7,#B8DDF0)!important;color:#183A55!important;border:1px solid #C9A24E!important;border-radius:9px!important}'+
'#cf{background:#FFFDFA!important;border-top:1px solid rgba(57,141,184,.25)!important;padding:12px!important;align-items:center}#cf input{background:#FFFDFA!important;color:#183A55!important;border:1px solid rgba(57,141,184,.45)!important;border-radius:10px!important}#cf input:focus{outline:3px solid rgba(130,194,229,.35);border-color:#398DB8!important}#sendBtn{background:linear-gradient(120deg,#8FC9E7,#B8DDF0)!important;color:#183A55!important;border:1px solid #C9A24E!important;border-radius:9px!important;font-weight:600}#sendBtn:hover{background:#78B9DD!important}'+
'.qc{background:linear-gradient(145deg,#FFFDFA,#EAF6FC)!important;border:1px solid rgba(57,141,184,.34)!important;border-top:2px solid rgba(201,162,78,.65)!important;border-radius:12px!important}.qc input[type=text],.qc input[type=email]{background:#FFFDFA!important;color:#183A55!important;border:1px solid rgba(57,141,184,.42)!important;border-radius:8px!important}.qc label{color:#183A55!important}.qc button.go{background:linear-gradient(120deg,#8FC9E7,#B8DDF0)!important;color:#183A55!important;border:1px solid #C9A24E!important;border-radius:9px!important}.qc button.no{color:#286E96!important}.qc .err{color:#B9554B!important}'+
'.fine{background:#FFFDFA;color:#60788D!important;padding:0 12px 12px!important;margin:0!important}'+
'@media(max-width:520px){#askBtn{right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));padding:12px 16px!important}#panel{right:10px!important;bottom:calc(72px + env(safe-area-inset-bottom,0px))!important;width:calc(100vw - 20px)!important;height:min(600px,calc(100vh - 105px))!important;border-radius:16px!important}}'+
'@media(prefers-reduced-motion:reduce){#askBtn{animation:none!important;transition:none!important}}';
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
 function add(role,body,cls){var d=h('div','m '+(role==='visitor'?'you':role==='team'?'team':'bot')+(cls?' '+cls:''));if(role==='team')d.appendChild(document.createTextNode('Team: '));
  var btns=[],text=String(body).replace(/\s*\[\[btn:([^|\]]+)\|([^\]]+)\]\]/g,function(m,l,u){btns.push([l,u]);return''});linkify(d,text);
  btns.forEach(function(b){if(!/^(#|https:\/\/|reset-password\.html(?:[?#]|$))/.test(b[1]))return;var a=h('a','qlink',b[0]);a.href=b[1];if(/^https:\/\//.test(b[1])){a.target='_blank';a.rel='noopener noreferrer'}else if(b[1].charAt(0)==='#')a.addEventListener('click',function(e){e.preventDefault();open(false);if(b[1]==='#contact'){var c=document.querySelector('[data-open="contact"]');if(c)c.click()}else{var target=$(b[1].slice(1));if(target)setTimeout(function(){target.scrollIntoView({behavior:'smooth',block:'start'})},80)}});d.appendChild(document.createElement('br'));d.appendChild(a)});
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
  var c=contact(),known=answerQuestion(text),reply=null,n=0;
  if(known){ls('gjam_unresolved','0');reply=enc(known.text,known.btns||[]);if(known.contact&&!c)ls('gjam_need_contact','1')}
  else{n=parseInt(ls('gjam_unresolved')||'0',10)+1;ls('gjam_unresolved',String(n));reply=n>=3?enc('I do not have a verified answer for that yet. I sent your question to our team so they can help. Share a little more context and your email if you would like a follow-up.',[['Open Contact Us','#contact']]):'I do not have a verified answer for that yet, so I sent your question to our team. They can reply here. You can keep asking, or contact us if you need a follow-up.';if(n>=3&&!c)ls('gjam_need_contact','1')}
  add('visitor',text);
  rpc('chat_visitor_send',{p_token:token,p_body:text,p_reply:reply,p_flag:!known||!!known.contact}).then(function(){return refreshAfterSend(reply)},function(e){fail(e,text)}).then(done)}
 form.addEventListener('submit',function(e){e.preventDefault();if(busy)return;var t=q.value.trim().slice(0,600);if(!t)return;q.value='';free(t)})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
