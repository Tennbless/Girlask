/* chat-live.js : visitor chat / messenger. Guides, collects contact details, and holds real conversations with your team. */
(function(){
var SB_URL="https://kosqflmclgcqducyhafp.supabase.co",SB_KEY="sb_publishable_i9MieaJffsgewx35yMUO3Q_HW08mdoT";

/* ===== EDIT YOUR WORDING HERE ===== */
var GREETING="Hey, girl. Welcome. Pick a question below or type your own. I’ll look for the closest answer in our guidance library. If you need a personal follow-up, use Contact Us and our team will reply by email.";
var TOPICS=[
 {q:"Which book is right for me?",a:"Pick the one closest to your life right now. Beyond the Chair is for hairstylists and beauty salon owners. The Furnished Property Blueprint is for property owners and aspiring furnished-rental entrepreneurs. Your Home. Your Asset. is for professionals who travel for work.",btns:[["See the library","#library"]]},
 {q:"What is in the Inner Vault?",a:"A new sealed file every month, live Ask Me sessions, and real numbers, scripts and teardowns. It opens to the waitlist first, so get on the list to be first in.",btns:[["Join the waitlist","#join"]]},
 {q:"How do I buy a book?",a:"Choose a book in the Library and check out securely. Your PDF is delivered electronically after checkout. Digital product sales are final, except where the law requires otherwise.",btns:[["Shop the library","#library"]]},
 {q:"How do I reset my password?",a:"Members and team administrators can reset their password securely. Open the password reset page, enter the email on the account, and follow the link sent to your inbox.",btns:[["Reset my password","reset-password.html"]]},
 {q:"Talk to the team",a:"For a personal follow-up, send your name, email, and message through Contact Us. Our team will reply by email.",contact:true,btns:[["Open Contact Us","#contact"]]}
];
var DONE="Thank you. A team member will follow up at the email you shared. While you wait, here is where to go next.";
var DONE_BTNS=[["See the library","#library"],["Join the waitlist","#join"]];
var FAQ_CATALOG="The three digital guides are $49 each: Your Home. Your Asset. for traveling professionals https://shop.girljustaskme.live/b/bL4lv ; The Furnished Property Blueprint for property owners and furnished-rental entrepreneurs https://shop.girljustaskme.live/b/ovJjS ; and Beyond the Chair: Five Income Streams for hairstylists and salon owners https://shop.girljustaskme.live/b/rv4Ru . They are PDF e-books delivered electronically after checkout. Digital product sales are final, except where the law requires otherwise.";
function answerQuestion(raw){
 var q=String(raw||'').toLowerCase().replace(/[^a-z0-9\s'-]/g,' ').replace(/\s+/g,' ').trim();
 if(/^(hi|hello|hey|good morning|good afternoon|good evening)( girl)?$/.test(q))return {text:"Hi! What are you working on today? I can help with our guides, pricing, account access, or business basics. What would you like to know?",btns:[["Browse the guides","#library"]],localOnly:true};
 if(/\b(password|forgot|reset|sign ?in|log ?in|member account)\b/.test(q))return {text:TOPICS[3].a,btns:TOPICS[3].btns};
 if(/\b(private table|one.?on.?one|group coaching|intensive|strategy session)\b/.test(q))return {text:"The Private Table offers group coaching and intensives with strategy for your specific business. Spots are limited, and it opens to the waitlist first. The current page does not list a price.",btns:[["Join the waitlist","#join"]]};
 if(/\b(inner vault|wait ?list|waitlist|sealed file|ask me session|membership|subscribe|subscription)\b/.test(q))return {text:TOPICS[1].a+" The current page does not list a price.",btns:TOPICS[1].btns};
 if(/\b(beyond the chair|hairstyl(?:ist|ists)|hair stylist|salon|beauty|five income streams|five ways.*income)\b/.test(q))return {text:"Beyond the Chair: Five Income Streams is the $49 PDF e-book for hairstylists and beauty salon owners. It explores ways to create income beyond appointments. Buy it securely here: https://shop.girljustaskme.live/b/rv4Ru",btns:[["See all digital guides","#library"]]};
 if(/\b(furnished|rental|real estate|property owner|property owners|airbnb|short.?term rental|furnished property)\b/.test(q))return {text:"The Furnished Property Blueprint is the $49 PDF e-book for property owners and aspiring furnished-rental entrepreneurs. Buy it securely here: https://shop.girljustaskme.live/b/ovJjS",btns:[["See all digital guides","#library"]]};
 if(/\b(travel|traveling|travelling|traveler|traveller|your home|your asset|home as an asset)\b/.test(q))return {text:"Your Home. Your Asset. is the $49 PDF e-book for traveling professionals. It explores making a home work as an asset while you travel for work. Buy it securely here: https://shop.girljustaskme.live/b/bL4lv",btns:[["See all digital guides","#library"]]};
 if(/\b(start a business|starting a business|business idea|first customer|begin a business)\b/.test(q))return {text:"Start with the customer and the problem you want to solve. Write down one clear offer, speak with a few likely buyers, estimate the costs, and test demand before taking on large expenses. Then check the registration, license, tax, and insurance steps that apply where you operate."};
 if(/\b(how should i price|pricing|price my product|price my service|undercharging|rates|profit margin|what should i charge)\b/.test(q))return {text:"List the direct cost of delivering the offer, the time it takes, and the overhead it must help cover. Compare that with the value and alternatives your customer sees, then choose a price you can explain and review after real sales."};
 if(/\b(marketing|market(?:ing)? my business|market my product|promote|promotion|find customers|get clients|advertising)\b/.test(q))return {text:"Make the offer easy to understand: who it helps, what problem it addresses, and the next step. Choose one or two channels your likely customers already use, share useful proof of your work, and track inquiries and sales so you can improve what is working."};
 if(/\b(llc|business structure|register my business|incorporate|sole proprietor)\b/.test(q))return {text:"The right business structure depends on your location, risk, taxes, ownership, and plans. Requirements vary, so compare the current filing and ongoing requirements in your jurisdiction with a qualified attorney or tax professional."};
 if(/\b(business bank account|separate finances|business money|bookkeeping|personal and business)\b/.test(q))return {text:"Use a dedicated business account for business income and expenses, keep receipts, and reconcile activity regularly. Decide how owner pay will be recorded before taking money out. A bookkeeper or tax professional can help set up categories that fit your business and location."};
 if(/\b(business credit|credit score|business funding|credit profile)\b/.test(q))return {text:"Start with accurate business records, a separate business bank account, and consistent on-time payments. Check whether suppliers and accounts report payment history before relying on them to build a file. Avoid products that promise guaranteed credit or funding; approval depends on the lender and your situation."};
 if(/\b(tax|taxes|write off|deduction|estimated tax|sales tax)\b/.test(q))return {text:"Tax rules vary by location, business structure, product, and customer. Keep complete income and expense records, set money aside for tax obligations, and confirm filing, estimated-payment, payroll, and sales-tax requirements with a qualified tax professional. I can help organize questions for that conversation, but I can’t determine your tax liability."};
 if(/\b(profit|profitable|revenue|cash flow|expenses|business numbers)\b/.test(q))return {text:"Track sales separately from costs, including labor, payment fees, supplies, software, taxes, and owner time. Review profit and cash flow together; a business can make sales and still run short on cash. Start with a monthly income-and-expense statement and review the largest cost categories."};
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
 var loaded=false,busy=false,transcript=[];
 try{transcript=JSON.parse(ls('gjam_transcript')||'[]');if(!Array.isArray(transcript))transcript=[]}catch(e){transcript=[]}
 function save(){ls('gjam_transcript',JSON.stringify(transcript.slice(-50)))}
 function linkify(el,t){String(t).split(/(https?:\/\/[^\s)]+)/g).forEach(function(x,i){if(i%2){var a=h('a',0,x);a.href=x;a.target='_blank';a.rel='noopener noreferrer';el.appendChild(a)}else if(x)el.appendChild(document.createTextNode(x))})}
 function add(role,body,cls){var d=h('div','m '+(role==='visitor'?'you':role==='team'?'team':'bot')+(cls?' '+cls:''));if(role==='team')d.appendChild(document.createTextNode('Team: '));
  var btns=[],text=String(body).replace(/\s*\[\[btn:([^|\]]+)\|([^\]]+)\]\]/g,function(m,l,u){btns.push([l,u]);return''});linkify(d,text);
  btns.forEach(function(b){if(!/^(#|https:\/\/|reset-password\.html(?:[?#]|$))/.test(b[1]))return;var a=h('a','qlink',b[0]);a.href=b[1];if(/^https:\/\//.test(b[1])){a.target='_blank';a.rel='noopener noreferrer'}else if(b[1].charAt(0)==='#')a.addEventListener('click',function(e){e.preventDefault();open(false);if(b[1]==='#contact'){var c=document.querySelector('[data-open="contact"]');if(c)c.click()}else{var target=$(b[1].slice(1));if(target)setTimeout(function(){target.scrollIntoView({behavior:'smooth',block:'start'})},80)}});d.appendChild(document.createElement('br'));d.appendChild(a)});
  log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
 function chips(){var w=h('div','qchips');TOPICS.forEach(function(t){var b=h('button',0,t.q);b.type='button';b.onclick=function(){ask(t)};w.appendChild(b)});log.appendChild(w);log.scrollTop=log.scrollHeight}
 function render(){log.innerHTML='';add('assistant',GREETING);transcript.forEach(function(r){add(r.role,r.body)});if(!transcript.length)chips()}
 function refresh(){render();return Promise.resolve()}
 function open(o){panel.classList.toggle('open',o);btn.setAttribute('aria-expanded',o);if(o){btn.classList.remove('has-new');if(!loaded){loaded=true;refresh()}q.focus()}}
 btn.addEventListener('click',function(){open(!panel.classList.contains('open'))});if(closeB)closeB.addEventListener('click',function(){open(false)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.classList.contains('open'))open(false)});
 function done(){busy=false;if(sendBtn)sendBtn.disabled=false}
 function append(role,body){transcript.push({role:role,body:body});transcript=transcript.slice(-50);save();add(role,body)}
 function fallbackReply(){return 'I do not have a verified answer for that yet. Please use Contact Us and our team can follow up by email.[[btn:Open Contact Us|#contact]]'}
 function saveAnswer(text,reply){transcript.push({role:'visitor',body:text});transcript=transcript.slice(-50);save();append('assistant',reply)}
 function submitQuestion(text,quick){if(busy||!text)return;busy=true;if(sendBtn)sendBtn.disabled=true;ls('gjam_started','1');var w=log.querySelector('.qchips');if(w)w.remove();add('visitor',text);
  var known=answerQuestion(text),fallback=quick&&quick.a?enc(quick.a,quick.btns):null;if(known){saveAnswer(text,enc(known.text,known.btns||[]));rpc('chat_send',{p_visitor_id:token,p_question:text}).catch(function(e){console.warn('chat answer logging unavailable',e)});done();return}
  rpc('chat_send',{p_visitor_id:token,p_question:text}).then(function(result){var reply=fallback||(result&&typeof result.reply==='string'?result.reply:fallbackReply());if(result&&result.matched===false)reply+=' [[btn:Open Contact Us|#contact]]';saveAnswer(text,reply)}).catch(function(e){console.warn('chat answer service unavailable',e);saveAnswer(text,fallbackReply())}).then(done)}
 function ask(t){submitQuestion(t.q,t)}
 function free(text){submitQuestion(text,null)}
 form.addEventListener('submit',function(e){e.preventDefault();if(busy)return;var t=q.value.trim().slice(0,600);if(!t)return;q.value='';free(t)})
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
