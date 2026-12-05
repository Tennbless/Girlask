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
/* ===== ANSWER ENGINE: scored topics, small talk, safety, follow-up memory ===== */
var GJAM_ENGINE=(function(){
var SHOP='https://shop.girljustaskme.live/b/';
var PRODUCTS={
 travel:{name:'Your Home. Your Asset.',url:SHOP+'bL4lv',who:'traveling professionals',blurb:'It explores making a home work as an asset while you travel for work.'},
 property:{name:'The Furnished Property Blueprint',url:SHOP+'ovJjS',who:'property owners and aspiring furnished-rental entrepreneurs',blurb:'It is about knowing what to do with a property once you have it.'},
 beauty:{name:'Beyond the Chair: Five Income Streams',url:SHOP+'rv4Ru',who:'hairstylists and beauty salon owners',blurb:'It explores ways to create income beyond appointments.'}
};
function prod(k){var p=PRODUCTS[k];return p.name+' is the $49 PDF e-book for '+p.who+'. '+p.blurb+' You can buy it securely here: '+p.url}
var CATALOG='The three digital guides are $49 each: '+PRODUCTS.travel.name+' for '+PRODUCTS.travel.who+' '+PRODUCTS.travel.url+' ; '+PRODUCTS.property.name+' for '+PRODUCTS.property.who+' '+PRODUCTS.property.url+' ; and '+PRODUCTS.beauty.name+' for '+PRODUCTS.beauty.who+' '+PRODUCTS.beauty.url+' . They are PDF e-books delivered electronically after checkout. Digital product sales are final, except where the law requires otherwise.';
var LIB=[['See the digital guides','#library']],WAIT=[['Join the waitlist','#join']],CONTACT=[['Open Contact Us','#contact']];

var TYPOS=[[/\b(buisness|bussiness|busines|bizness|buissness)(es)?\b/g,'business'],[/\b(pasword|passowrd|passwrd|passwod)s?\b/g,'password'],[/\brefun\b/g,'refund'],[/\bprise\b/g,'price'],[/\b(hairstylest|hair stylest)\b/g,'hairstylist'],[/\bsallon\b/g,'salon'],[/\btaxs\b/g,'taxes'],[/\b(ebok|ebooks)\b/g,'ebook'],[/\bwaitlst\b/g,'waitlist'],[/\bmarkting\b/g,'marketing'],[/\binvestor\b/g,'investor']];
function norm(raw){
 var s=String(raw||'').toLowerCase().replace(/[\u2018\u2019`]/g,"'");
 s=s.replace(/\bwhat's\b/g,'what is').replace(/\bwhere's\b/g,'where is').replace(/\bhow's\b/g,'how is').replace(/\bthat's\b/g,'that is').replace(/\bit's\b/g,'it is').replace(/\bi'm\b/g,'i am').replace(/\bi've\b/g,'i have').replace(/\bi'll\b/g,'i will').replace(/\bi'd\b/g,'i would').replace(/\bcan't\b/g,'cannot').replace(/\bwon't\b/g,'will not').replace(/\bdon't\b/g,'do not').replace(/\bdoesn't\b/g,'does not').replace(/\bdidn't\b/g,'did not').replace(/\bisn't\b/g,'is not').replace(/\baren't\b/g,'are not').replace(/\bwasn't\b/g,'was not').replace(/\bshouldn't\b/g,'should not').replace(/\bcouldn't\b/g,'could not').replace(/\bwouldn't\b/g,'would not').replace(/\byou're\b/g,'you are').replace(/\bthey're\b/g,'they are').replace(/\bwe're\b/g,'we are').replace(/\blet's\b/g,'let us');
 s=s.replace(/[^a-z0-9\s-]/g,' ').replace(/-/g,' ').replace(/\s+/g,' ').trim();
 TYPOS.forEach(function(t){s=s.replace(t[0],t[1])});
 return s;
}
function R(re,w){return [re,w||2]}

/* Each topic: id, rx (weighted patterns on the cleaned text), text, btns, product (remembered for follow-ups), maxWords */
var T=[
 {id:'crisis',rx:[R(/\b(kill myself|end my life|suicid\w*|want to die|do not want to live|hurt myself|self harm|no reason to live)\b/,6)],
  text:'I am really sorry you are hurting. You deserve support from a real person right now. If you are in immediate danger, call your local emergency number. In the U.S., you can call or text 988 to reach the Suicide and Crisis Lifeline at any hour. Outside the U.S., please contact your local emergency services or crisis line. If you can, tell someone you trust how you are feeling today.'},
 {id:'rude',rx:[R(/\b(fuck\w*|shit\w*|bitch\w*|stupid|idiot|useless|dumb bot|trash)\b/,4)],
  text:'I am sorry I missed the mark. Tell me what you are trying to do, in a sentence, and I will point you the right way. If you would rather talk to a person, our team will reply by email.',btns:CONTACT},
 {id:'greet',maxWords:4,rx:[R(/^(hi|hello|hey|hiya|howdy|yo|greetings|good (morning|afternoon|evening)|hey there|hi there|hello there)( there| girl| team)?$/,6)],
  text:'Hi! What are you working on today? I can help with our guides, pricing, your account, or business basics. What would you like to know?',btns:LIB},
 {id:'thanks',maxWords:9,rx:[R(/\b(thanks|thank you|thx|ty|appreciate (it|that|you)|much appreciated|that helps|that helped|helpful|perfect|awesome|great answer|great help|you were (so |very )?(helpful|great|amazing))\b/,4)],
  text:'You are so welcome, girl. Anything else I can help you with?'},
 {id:'bye',maxWords:6,rx:[R(/^(bye|goodbye|good bye|see you|see ya|talk later|that is all|that is it|i am done|no thanks|nope|nothing else|all set|i am good|never mind|nevermind|forget it)( now| later| soon)?$/,6)],
  text:'Take care, girl. Come back any time you have a question.'},
 {id:'ok',maxWords:3,rx:[R(/^(ok|okay|k|cool|got it|alright|sure|yes|yep|yeah|great|nice|sounds good|i see|understood)$/,6)],
  text:'Great. What else would you like to know? I can help with the guides, pricing, your account, or business basics.',btns:LIB},
 {id:'howareyou',maxWords:7,rx:[R(/\bhow are you\b|\bhow is it going\b|\bhow are things\b|\bwhat is up\b|\bwhats up\b/,5)],
  text:'I am doing well, thank you for asking. What can I help you with today?'},
 {id:'whoareyou',rx:[R(/\bare you (a |an )?(real|human|person|bot|robot|ai|machine|live)\b/,5),R(/\bwho (are|is) (you|this)\b(?! for)/,4),R(/\bwhat are you\b/,4),R(/\bis (this|there) (a |an )?(real )?(person|human|bot|someone)\b/,6),R(/\bam i (talking|speaking|chatting) (to|with)\b/,4),R(/\byour name\b/,3)],
  text:'I am the automated assistant on this site, not a person. I can answer questions about our guides, pricing, accounts, and business basics. If you would like a real person, send a message through Contact Us and our team will reply by email.',btns:CONTACT},
 {id:'human',rx:[R(/\b(talk|speak|chat|connect|reach|get in touch) (to|with) (a |an |the |your |someone|somebody|anyone)?\b/,4),R(/\b(real|live|actual) (person|human|agent|someone)\b/,5),R(/\b(contact|email|call|phone|text) (you|us|the team|support|someone|your team)\b/,4),R(/\b(customer (service|support|care)|support team|help desk|speak to|talk to)\b/,3),R(/\bphone number\b|\bcall you\b|\bmailing address\b|\bsupport email\b|\bemail address\b|\bcontact (the )?(administrator|admin|owner|manager|founder|team)\b/,4),R(/\b(complaint|complain|problem with my order|issue with my order)\b/,3)],
  text:'Happy to get you to our team. Send your name, email, and message through Contact Us and they will reply by email.',btns:CONTACT,handoff:true},
 {id:'password',rx:[R(/\b(forgot|forget|reset|change|lost|cannot remember|do not remember)\b.*\bpassword\b/,5),R(/\bpassword\b/,3),R(/\b(cannot|can not|unable to|trouble|problem) (log ?in|sign ?in|get in|access my account)\b/,4),R(/\b(log ?in|sign ?in|login)\b/,2),R(/\blocked out\b/,3)],
  text:'Members and team administrators can reset their password securely. Open the password reset page, enter the email on the account, and follow the link sent to your inbox. Check spam if it does not arrive.',btns:[['Reset my password','reset-password.html']]},
 {id:'memberarea',rx:[R(/\b(member|members) (area|login|portal|dashboard|page|account|site)\b/,4),R(/\b(my )?(dashboard|vault) (access|login)\b/,3),R(/\bhow (do|can) i (access|enter|open|get into) (the |my )?(vault|members|dashboard|account)\b/,4),R(/\bwhere (do|can) i (log ?in|sign ?in)\b/,4),R(/\bcreate (an |my )?account\b|\bsign ?up\b/,3)],
  text:'Members have their own vault with a welcome, a personal dashboard, and alerts when something new drops. Open the members page to log in or create your account. If you forgot your password, use the reset page.',btns:[['Members login','members.html'],['Reset my password','reset-password.html']]},
 {id:'privatetable',rx:[R(/\bprivate table\b/,5),R(/\b(one on one|group coaching|coaching|intensive|strategy session|mentor\w*|consult\w*)\b/,3)],
  text:'The Private Table offers group coaching and intensives with strategy for your specific business. Spots are limited, and it opens to the waitlist first. I do not have a price to share yet.',btns:WAIT},
 {id:'vault',rx:[R(/\binner vault\b/,5),R(/\b(vault|sealed file|ask me session|ask me live|monthly drop|membership|subscribe|subscription|monthly)\b/,3),R(/\bwhat is (in|inside) the\b/,2)],
  text:'The Inner Vault is a members-only vault with a new sealed file every month, live Ask Me sessions, and real numbers, scripts and teardowns. It opens to the waitlist first, so get on the list to be first in. I do not have a price to share yet.',btns:WAIT},
 {id:'waitlist',rx:[R(/\bwait ?list\b/,5),R(/\b(launch|opening|open up|when (does|will|is)) .*\b(open|launch|start|ready)\b/,3),R(/\b(notify|keep me posted|updates|news|early access|first to know)\b/,3)],
  text:'Join the waitlist and you will hear first about launches, openings and new guides. You will find the signup at the bottom of the home page.',btns:WAIT},
 {id:'beauty',product:'beauty',rx:[R(/\bbeyond the chair\b|\bfive income streams\b/,6),R(/\b(hairstylist\w*|hair stylist\w*|salon\w*|beauty|barber\w*|braid\w*|nail tech\w*|lash\w*|esthetician\w*|cosmetolog\w*|makeup artist\w*|loctician\w*|hair)\b/,3),R(/\bbooth rent\w*|\bchair rent\w*\b/,3)],
  text:null,dyn:'beauty',btns:LIB},
 {id:'property',product:'property',rx:[R(/\bfurnished property\b|\bproperty blueprint\b/,6),R(/\b(airbnb|vrbo|short term rental|mid term rental|furnished rental|furnished apartment|landlord|rental propert\w*|investment propert\w*|real estate|house hack\w*|vacation rental)\b/,3),R(/\b(property owner\w*|own a (house|home|condo|property|building)|rent out)\b/,3)],
  text:null,dyn:'property',btns:LIB},
 {id:'travel',product:'travel',rx:[R(/\byour home your asset\b|\bhome as an asset\b/,6),R(/\b(travel nurse\w*|travelling|traveling|traveler\w*|traveller\w*|travel for work|on assignment|contractor housing|military spouse\w*|relocat\w*|remote worker\w*|digital nomad\w*)\b/,3),R(/\btravel\w*\b/,2)],
  text:null,dyn:'travel',btns:LIB},
 {id:'whichbook',rx:[R(/\bwhich (book|guide|ebook|one|product)\b/,4),R(/\b(recommend|suggest|best (book|guide|ebook)|right for me|good for me|fit me|should i (buy|get|start))\b/,3),R(/\bwhat (do you|does she) (offer|sell|have)\b|\bwhat products\b|\bwhat guides\b|\bwhat books\b/,4),R(/\b(difference|compare|comparison|versus|vs)\b.*\b(books?|guides?|ebooks?|three|products?)\b/,5)],
  text:'Choose the guide that matches your situation. '+PRODUCTS.travel.name+' is for '+PRODUCTS.travel.who+'. '+PRODUCTS.property.name+' is for '+PRODUCTS.property.who+'. '+PRODUCTS.beauty.name+' is for '+PRODUCTS.beauty.who+'. Each guide is $49. Tell me a little about your situation and I can point you to the closest one.',btns:LIB},
 {id:'refund',rx:[R(/\b(refund\w*|money back|chargeback|return policy|returns?(?! address)|cancel (my )?(order|purchase)|chang(e|ed) my mind|not satisfied|unhappy with)\b/,4)],
  text:'All digital product sales are final, except where the law requires otherwise. The full Digital Products and Final Sale Policy is linked in the footer of this page. If something is wrong with your purchase, such as a missing file, use Contact Us and our team will help.',btns:CONTACT},
 {id:'delivery',rx:[R(/\b(download\w*|deliver\w*|receive|did not (get|receive)|never (got|received)|where is my (book|guide|ebook|pdf|order|file)|access my (book|guide|purchase|order|pdf)|link (to|for) my|email with|how long (until|before|does it take)|cannot open|will not open|does not open|file (is )?(blank|corrupt\w*|not working)|bought the (book|guide|ebook))\b/,4),R(/\bship\w*|\binternational\w*|\boverseas\b|\bworldwide\b/,3),R(/\b(pdf|format|kindle|epub|print(ed)?|paperback|hard ?copy|physical|audiobook|device|tablet|phone|ipad)\b/,3)],
  text:'Our guides are PDF e-books delivered electronically after checkout, so there is nothing physical to ship. PDFs open on most phones, tablets and computers. If your file did not arrive, check your spam folder and then use Contact Us so our team can help.',btns:CONTACT},
 {id:'payment',rx:[R(/\b(pay with|payment method\w*|credit card|debit card|paypal|apple pay|google pay|klarna|afterpay|installment\w*|payment plan\w*|is checkout|secure checkout|accept)\b/,4)],
  text:'Checkout is secure, and the payment options available are shown at checkout. I do not have a full list here, so use Contact Us if you need to confirm a specific method.',btns:LIB},
 {id:'discount',rx:[R(/\b(discount\w*|coupon\w*|promo\w*|code|sale|deal|bundle\w*|all three|all of them|cheaper|student|free (book|guide|ebook|sample|chapter|trial)|sample)\b/,3)],
  text:'I do not have a discount, coupon, bundle or student rate to offer right now. The best way to hear about launches and offers first is the waitlist.',btns:WAIT},
 {id:'legit',rx:[R(/\b(legit\w*|scam|trust\w*|reviews?|testimonial\w*|proof|guarantee\w*|results|work for real|does it work)\b/,4)],
  text:'Smart question. We sell educational digital guides and we do not guarantee income or results; outcomes depend on your effort, situation and market. Our Terms and Conditions, Privacy Policy and Digital Products and Final Sale Policy are linked in the footer so you can read exactly what you are buying. I do not have customer reviews to share in this chat.'},
 {id:'price',rx:[R(/\b(how much|price\w*|cost\w*|pricing for)\b/,3),R(/\b(buy|purchase|checkout|shop|order)\b/,1),R(/\b(digital products?|e ?books?|guides?|books?|pdfs?)\b/,2),R(/\bhow (do|can) i (get|buy|order|purchase) (a |the |your |one |it|them|these)/,3)],
  text:CATALOG,btns:LIB,catalog:true},
 {id:'about',rx:[R(/\bwhat (is|does) (girl|this (site|brand|company|business|place)|your (brand|company|business|site))\b/,5),R(/\b(what do you do|who is this for|tell me about|about you|about this|about the (brand|company|site)|your mission|what is the vault|the business vault)\b/,4),R(/\bwhat is this\b/,4)],
  text:'Girl, Why Did You Not Just Ask Me? is a faith-rooted, straight-talking business education brand for women. We create digital guides, templates and a members-only vault so you can start, run and grow a business without guessing, whether you already have a business or want something you can do from home.',btns:LIB},
 {id:'whofor',rx:[R(/\b(only (for )?)?(women|men|christian\w*|faith|religio\w*|god|jesus|church|pray\w*|spiritual\w*|bible)\b/,3),R(/\bwho (is|are) (this|it|these|your guides?) for\b/,5),R(/\bcan (a )?(man|guy|husband|non christian|anyone)\b/,4)],
  text:'We are faith-rooted, and every woman is welcome here, whether or not you share our faith. Our guides are for women who want to start, run or grow a business, or who want something they can do from home. I am not able to speak for everyone on the team, but you will find respectful, practical guidance here.'},
 /* Business basics: educational answers only */
 {id:'wfh',rx:[R(/\b(work (from|at) home|from home|stay at home|remote (job|work|business)|home based|home business|side (hustle|income|gig|business)|extra income|passive income|make money|earn (money|income)|income stream\w*)\b/,3),R(/\bhow (do|can) i (make|earn) (money|income|a living)\b/,4)],
  text:'There is no shortcut, but there are real options. List what you already know or do well, then look at which of those people already pay for: services (like virtual support or coaching), products (like digital guides or templates), or skills you can package. Start small, test with a few real customers, and watch your costs. I cannot promise income, but I can help you think it through if you tell me your skills.',btns:LIB},
 {id:'start',rx:[R(/\b(start|starting|begin|launch|open|create|build)\b.*\b(business|company|brand|shop|store)\b/,4),R(/\b(business idea\w*|first customer|first client|new business|startup|entrepreneur\w*)\b/,3),R(/\bwhere (do|should) i (even )?start\b|\bget(ting)? started\b|\bdo not know where to start\b/,4)],
  text:'Start with the customer and the problem you want to solve. Write down one clear offer, speak with a few likely buyers, estimate the costs, and test demand before taking on large expenses. Then check the registration, license, tax and insurance steps that apply where you operate.',btns:LIB},
 {id:'pricing',rx:[R(/\b(how (should|do|can) i price|price my|pricing my|undercharg\w*|overcharg\w*|what should i charge|how much (should|do) i charge|set (my )?(prices?|rates?)|raise (my )?(prices?|rates?)|profit margin\w*|markup)\b/,5),R(/\brates?\b/,2)],
  text:'List the direct cost of delivering the offer, the time it takes, and the overhead it must help cover. Compare that with the value and alternatives your customer sees, then choose a price you can explain and review after real sales. If you keep hearing yes right away, you are probably undercharging.'},
 {id:'getclients',rx:[R(/\b(get|find|attract|land|win|keep|retain) (new |more |my first |my |paying |repeat )?(clients?|customers?|buyers?|leads?|sales)\b/,5),R(/\bmarketing\b|\bmarket (my|the)\b|\bpromot\w*|\badvertis\w*|\bbrand(ing)?\b|\bfollowers\b|\bsocial media\b|\binstagram\b|\btiktok\b|\bfacebook\b|\bemail list\b|\bnewsletter\b/,3),R(/\b(need|want|looking for) (more |new |some )?(clients?|customers?|sales|leads|buyers)\b/,4),R(/\bno (clients?|customers?|sales|one is buying)\b|\bnobody (is )?buy\w*\b/,4)],
  text:'Make the offer easy to understand: who it helps, what problem it solves, and the next step. Choose one or two channels your likely customers already use, share useful proof of your work, and track inquiries and sales so you can improve what is working. Referrals from happy customers are often your strongest source.'},
 {id:'digitalproduct',rx:[R(/\b(create|make|sell|build|launch|write|publish) (a |an |my |your )?(digital|ebooks?|e books?|online courses?|courses?|templates?|planners?|guides?|downloads?|printables?)\b/,5),R(/\b(digital products?|online course|sell (online|courses|downloads))\b/,3)],
  text:'A good digital product solves one specific problem for one specific person. Pick a topic you can already help with, outline the result your buyer wants, create a simple first version, and sell it to a small group before polishing. Digital products can be sold repeatedly, but they still need an audience, so plan how people will find it.'},
 {id:'structure',rx:[R(/\b(llc|s corp|sole proprietor\w*|business structure|incorporat\w*|register (my|a|the) business|business licen[cs]e|ein|dba|business name|name my business|trademark)\b/,4)],
  text:'The right business structure depends on your location, risk, taxes, ownership and plans. Requirements vary, so compare the current filing and ongoing requirements in your jurisdiction with a qualified attorney or tax professional.'},
 {id:'bank',rx:[R(/\b(business (bank )?account|separate (my )?(finances|accounts)|bookkeep\w*|accountant|record keeping|receipts|quickbooks|budget\w*|save money|saving)\b/,4)],
  text:'Use a dedicated business account for business income and expenses, keep receipts, and reconcile activity regularly. Decide how owner pay will be recorded before taking money out. A bookkeeper or tax professional can help set up categories that fit your business and location.'},
 {id:'credit',rx:[R(/\b(business credit|credit score)\b/,6),R(/\b(funding|loan\w*|grant\w*|investor|financing|line of credit|borrow\w*|debt)\b/,4)],
  text:'Start with accurate business records, a separate business bank account and consistent on-time payments. Compare lenders and programs carefully, and avoid anything that promises guaranteed credit or funding; approval depends on the lender and your situation. For debt or major financing decisions, talk with a licensed professional.'},
 {id:'tax',rx:[R(/\b(tax|taxes|write offs?|deductions?|estimated tax\w*|sales tax|1099|irs|self employment tax)\b/,4)],
  text:'Tax rules vary by location, business structure, product and customer. Keep complete income and expense records, set money aside for tax obligations, and confirm filing, estimated payment, payroll and sales tax requirements with a qualified tax professional. I can help you organize questions for that conversation, but I cannot determine your tax liability.'},
 {id:'profit',rx:[R(/\b(profit\w*|revenue|cash ?flow|expenses|margins?|break even|business numbers|know my numbers|financials?)\b/,3)],
  text:'Track sales separately from costs, including labor, payment fees, supplies, software, taxes and your own time. Review profit and cash flow together, because a business can make sales and still run short on cash. Start with a monthly income and expense statement and review the largest cost categories.'},
 {id:'hire',rx:[R(/\b(hire|hiring|employee\w*|contractor\w*|virtual assistant\w*|delegat\w*|outsourc\w*|team members?|payroll)\b/,3)],
  text:'Hire when a task is eating the hours you need for higher-value work. Write down the task, the result you expect and how you will measure it, then start with a small trial project. Employment and contractor rules vary by location, so check with a qualified professional before you hire.'},
 {id:'systems',rx:[R(/\b(system\w*|automat\w*|workflow\w*|processes|time management|organi[sz]\w*|schedul\w*|productiv\w*|overwhelm\w*|too much to do|juggl\w*|balance)\b/,3),R(/\bwork life balance\b|\bwear(ing)? all the hats\b/,4)],
  text:'Write down everything you do every week, then sort it into what only you can do, what can be templated, and what can be handed off. Build one simple checklist or template for the task you repeat the most. Small systems done consistently beat big systems you never finish.'},
 {id:'scale',rx:[R(/\b(scal\w*|grow (my|the) (business|company|income|revenue)|expand\w*|next level|bigger|plateau\w*|stuck)\b/,3)],
  text:'Before you scale, find out what is already working: which offer sells, which customers love it, and what it really costs to deliver. Strengthen that first, make it repeatable, then add one new lever at a time such as a higher-priced offer, a new audience or a team member.'},
 {id:'online',rx:[R(/\b(website|web site|domain|online store|e ?commerce|shopify|etsy|sell (online|products|on)|landing page|logo|canva|link in bio)\b/,3)],
  text:'You can start simple: one clear page that says who you help, what you offer, the price or next step, and an easy way to buy or book. Add proof of your work as you collect it. Improve the design after you know people want what you are selling.'},
 {id:'contracts',rx:[R(/\b(contract\w*|agreement\w*|terms of service|policies|disclaimer\w*|insurance|liabilit\w*|copyright\w*|legal|lawyer|attorney|sue|lawsuit|permit\w*)\b/,3)],
  text:'Put your terms in writing: what you deliver, the price, timelines, payment, and what happens if plans change. Legal and insurance needs depend on what you sell and where you operate, so have a qualified attorney or insurance professional review your documents before you rely on them.'},
 {id:'mindset',rx:[R(/\b(afraid|scared|fear\w*|nervous|anxious|doubt\w*|confidence|confident|imposter|not ready|not good enough|burn(ed|t)? out|burnout|tired|discourage\w*|giv(e|ing) up|motivat\w*|stressed|stress|failure|fail)\b/,3)],
  text:'What you are feeling is common, and it does not mean you are not meant for this. Shrink the next step until it is doable today: one message, one offer, one conversation. Rest matters too, so protect your energy as seriously as your calendar. If the stress feels heavy, please talk with someone you trust or a licensed professional.'},
 {id:'faithbiz',rx:[R(/\b(faith|god|pray\w*|bible|purpose|calling|called|christian) .*\b(business|work|money|career)\b/,5),R(/\b(business|work|money|career) .*\b(faith|god|pray\w*|purpose|calling|called)\b/,5),R(/\b(feel|am|felt) called\b/,5)],
  text:'Many of our women build with faith at the center. A helpful starting point is to ask what problem you are called to serve, then take wise, practical steps: a clear offer, honest pricing and consistent follow-through. Faith and action work together here.'},
 {id:'quitjob',rx:[R(/\b(quit (my )?(job|work)|leave (my )?(job|work)|9 to 5|nine to five|keep my job)\b/,6),R(/\b(full time|side hustle while|while working|part time (business|income))\b/,5)],
  text:'A common path is to build alongside your job first. Test your offer with a few paying customers, track what you earn and what it costs, and set a savings and income target before you leave. Review your employment agreement for any limits, and talk with a financial professional about benefits and timing.'},
 {id:'niche',rx:[R(/\b(niche|target (audience|market)|ideal (client|customer)|who (should|do) i (sell|serve|target)|my offer|my packages?|package my|what should i sell)\b/,4)],
  text:'Choose one group of people with one clear problem you can solve well. Describe that person in a sentence, name the result you help them reach, and turn it into one simple offer with a clear price. You can widen later; a focused offer is easier to sell.'},
 {id:'education',rx:[R(/\b(teacher\w*|tutor\w*|educator\w*|professor\w*|school|homeschool\w*|instructor\w*|curriculum)\b/,3)],
  text:'Educators often earn only when they are in the room, so packaging what you know into something you can share with many people is a smart direction. We have an education edition planned. Join the waitlist and you will hear first when it is ready.',btns:WAIT},
 {id:'health',rx:[R(/\b(nurse\w*|therapist\w*|healthcare|health care|doctor\w*|physician\w*|dental\w*|pharmac\w*|caregiver\w*|medical)\b/,3)],
  text:'Healthcare professionals trade hours for pay, so planning a second stream before burnout is wise. Check your license rules and employer policies first. If you travel for work, Your Home. Your Asset. may fit; for a healthcare edition, join the waitlist and you will hear first.',btns:WAIT},
 {id:'creative',rx:[R(/\b(freelanc\w*|photograph\w*|designer\w*|writer\w*|artist\w*|creative\w*|videograph\w*|musician\w*|content creator\w*|influencer\w*)\b/,3)],
  text:'Many creatives are booked solid and still struggling because busy is not the same as profitable. Start by knowing your numbers, pricing for the value you deliver, and building offers that do not depend on every hour you work. A creatives edition is planned, so join the waitlist to hear first.',btns:WAIT},
 {id:'details',rx:[R(/\b(how many pages|page count|how long is|chapters?|table of contents|what is (in|inside)|inside the (book|guide|ebook)|does (the|it|this) (book|guide|ebook) (have|include|cover|contain)|sample pages?|preview|templates? (in|included)|include templates?)\b/,4)],
  text:'I do not have a page count or chapter list to share in this chat. The product page at checkout has the full description, and each guide is a PDF e-book designed to be practical and easy to follow. If you want to know whether a guide fits your situation, tell me about it and I will point you to the closest one.',btns:LIB},
 {id:'license',rx:[R(/\b(resell|re sell|redistribut\w*|share (it|the|these|them|my)|give (it|them) to|team license|for my team|my team|employees|staff|multiple (people|users)|white ?label)\b/,4),R(/\bcan i (use|share|resell|give|copy)\b.*\b(books?|guides?|ebooks?|templates?|pdfs?|them|it)\b/,4)],
  text:'Each purchase includes a limited, personal license for the buyer. Reselling, redistributing, posting publicly or sharing the files with others is not permitted. The Digital Products and Final Sale Policy and the Intellectual Property Policy in the footer explain the details. If you need access for a team, use Contact Us and ask about licensing.',btns:CONTACT},
 {id:'billing',handoff:true,rx:[R(/\b(charged twice|double charged|wrong charge|unauthori[sz]ed|card (was )?declined|payment (failed|not working|problem|issue|error)|trouble with (my )?payment|billing|invoice|receipt|cancel (my )?(membership|subscription|account)|update (my )?(card|payment|email))\b/,5)],
  text:'I am sorry you are dealing with that. Billing, receipts and account changes need a real person to look at your order. Send your name, email and the details through Contact Us and our team will reply by email.',btns:CONTACT},
 {id:'careers',handoff:true,rx:[R(/\b(are you hiring|job (opening|opportunit)\w*|careers?|work for you|work with you|join (your|the) team|give me a job|internship|volunteer)\b/,6),R(/\b(affiliate\w*|partner\w*|sponsor\w*|collaborat\w*|advertise with|speak at|speaker|media|press|interview|podcast guest|wholesale|reseller)\b/,4)],
  text:'Thank you for your interest. Send your name, email and a short note through Contact Us and our team will reply by email.',btns:CONTACT},
 {id:'age',rx:[R(/\b(i am|im) (1[0-7]|under 18|a minor|a teen\w*)\b|\b(under 18|minor|teen\w*|my (daughter|son|child|kid)s?)\b.*\b(buy|purchase|sign|join|account)\b|\bhow old\b|\bage (limit|requirement)\b/,5)],
  text:'Our Terms say customers must be at least 18 years old to create an account or buy our products. A parent or guardian is welcome to explore the guides for themselves. You can read the full Terms and Conditions in the footer.'},
 {id:'privacy',rx:[R(/\b(privacy|my (data|information|details)|personal (data|information)|sell my (data|information)|share my (data|information)|cookies|trust you with|data safe|secure my)\b/,4)],
  text:'We take privacy seriously. Our Privacy Policy explains what we collect and why, and it states that we do not sell personal information to third-party data brokers. You can read the full policy in the footer, and you can send privacy requests through Contact Us.',btns:CONTACT},
 {id:'whatsdifferent',rx:[R(/\b(what makes you different|why (should|do) i (choose|pick|buy|trust)|why you|how are you different|what sets you apart|what do i get)\b/,5)],
  text:'We are faith-rooted and straight-talking: practical business guidance for women, built around real situations like running a salon, renting out a property, or working while you travel, with templates and systems you can use. We keep it clear, honest and free of income promises.',btns:LIB},
 {id:'location',rx:[R(/\b(where are you (located|based|from)|your (location|address|office|headquarters|hq)|who (owns|runs|founded|started|created|is behind)|who is the (founder|owner|ceo)|business hours|hours of operation|are you open|opening hours|what time do you)\b/,5)],
  text:'We are an online business, and I do not have location, ownership or office-hour details to share in this chat. Our team replies to messages by email, so use Contact Us and they will get back to you.',btns:CONTACT},
 {id:'unknownoffer',rx:[R(/\b(podcast|mobile app|your app|an app|youtube|webinar|workshop\w*|conference|events?|merch\w*|swag|book club|live class\w*|video course|membership site)\b/,4)],
  text:'I do not have information about that right now. What I can tell you about is our three digital guides, the Inner Vault membership and the Private Table, which open to the waitlist first. Join the waitlist and you will hear first about anything new.',btns:WAIT},
 {id:'plan',rx:[R(/\b(business plan|write a plan|plan for my business|one page plan|plan my business|goals? for my business)\b/,5)],
  text:'Keep your first plan to one page: who you help and what problem you solve, what you will sell and at what price, how customers will find you, what it costs to deliver, and what you need to earn each month to call it working. Review it every month and adjust as you learn from real customers.'},
 {id:'incomegoal',rx:[R(/\b(make|earn|bring in|get to)\b.*\b(\d+ ?k|\d+,?000|thousand|million|six figures|7 figures|\$ ?\d+)\b/,5),R(/\b(get rich|rich quick|quick money|fast money|overnight)\b/,5)],
  text:'It is great to have a number in mind, and I cannot promise or guarantee any income. A practical way to use it: divide your goal by the price of your offer to see how many customers it takes, then work out where those customers will come from and what it costs to serve them. Build from small, real sales first.'},
 {id:'toolate',rx:[R(/\btoo (late|old)\b|\b(start|starting) (at|in my) (4\d|5\d|6\d|7\d)\b|\bmy age\b/,5)],
  text:'It is not too late. Experience, relationships and good judgment are real advantages, and many people start businesses later in life. Pick one offer you can test with a few people, keep your costs low at first, and build from there. I cannot guarantee results, but you do not need to be young to begin.'},
 {id:'lowbudget',rx:[R(/\b(no|little|limited|low|small|tight|not much) (money|budget|capital|savings|startup (money|funds|costs?))\b|\b(broke|afford|cheap(est)?|low cost|free ways?|single (mom|mother|parent)|on a budget)\b/,5)],
  text:'You can start lean. Choose an offer with low startup costs, such as a service you already know how to do or a simple digital product, sell it to a few people before you spend on anything extra, and reinvest what you earn. Avoid anything that asks for large upfront payments or promises guaranteed income.',btns:LIB},
 {id:'noexp',rx:[R(/\b(no experience|beginner|never (done|started|owned|run)|new to (this|business)|first time|do not have (any )?(experience|skills))\b/,5)],
  text:'Everyone starts somewhere. Look at what you already know from work, family, hobbies or life, and ask who would value that help. Start with one small offer, learn from your first customers, and build your skills as you go. Our guides are written to be practical and easy to follow.',btns:LIB},
 {id:'howto',rx:[R(/\bhow (do|can|should) i\b/,1),R(/\b(advice|tips?|help me|help with|need help|guidance|strategy)\b/,1)],
  text:null,vague:true}
];

function words(s){return s?s.split(' ').length:0}
function score(t,s){var n=0;for(var i=0;i<t.rx.length;i++){if(t.rx[i][0].test(s))n+=t.rx[i][1]}return n}
function build(t){
 if(t.dyn)return {id:t.id,text:prod(t.dyn),btns:t.btns,product:t.product};
 return {id:t.id,text:t.text,btns:t.btns,product:t.product,handoff:!!t.handoff};
}
/* ctx: {product: last product key discussed} */
function respond(raw,ctx){
 var s=norm(raw);ctx=ctx||{};if(!s)return null;
 if(ctx.product&&PRODUCTS[ctx.product]&&words(s)<=7&&/\b(it|that|this|the one|that one)\b/.test(s)){var p0=PRODUCTS[ctx.product];
  if(/\b(price|cost|how much)\b/.test(s))return {id:'ctx-price',text:p0.name+' is $49. You can buy it securely here: '+p0.url,btns:LIB,product:ctx.product};
  if(/\b(buy|link|purchase|get it)\b/.test(s)||/^where\b/.test(s))return {id:'ctx-buy',text:'Here is the secure checkout link for '+p0.name+': '+p0.url,btns:LIB,product:ctx.product};
  if(/\b(who|for)\b/.test(s))return {id:'ctx-who',text:p0.name+' is written for '+p0.who+'. '+p0.blurb,btns:LIB,product:ctx.product};}
 var best=null,bs=0;
 for(var i=0;i<T.length;i++){var t=T[i];if(t.vague)continue;if(t.maxWords&&words(s)>t.maxWords)continue;var sc=score(t,s);if(sc>bs){bs=sc;best=t}}
 /* a product mentioned together with a price/how-much word answers about that product */
 var follow=/\b(how much|price|cost|buy|link|purchase|where (can|do) i (get|buy|find)|checkout)\b/.test(s)||/^(it|that|this|the one|that one)\b/.test(s);
 if(best&&best.product&&follow){bs+=1}
 if(bs>=2&&best)return build(best);
 /* pronoun follow-ups about the last product discussed */
 if(ctx.product&&PRODUCTS[ctx.product]&&(follow||/\b(it|that|this)\b/.test(s)||/^(what|who|how)\b/.test(s)&&words(s)<=5)){
  var p=PRODUCTS[ctx.product];
  if(/\b(price|cost|how much)\b/.test(s))return {id:'ctx-price',text:p.name+' is $49. You can buy it securely here: '+p.url,btns:LIB,product:ctx.product};
  if(/\b(buy|link|purchase|get it|where)\b/.test(s))return {id:'ctx-buy',text:'Here is the secure checkout link for '+p.name+': '+p.url,btns:LIB,product:ctx.product};
  if(/\b(who|for)\b/.test(s))return {id:'ctx-who',text:p.name+' is written for '+p.who+'. '+p.blurb,btns:LIB,product:ctx.product};
 }
 if(bs>=1&&best&&best.vague)return null;
 return null;
}
return {respond:respond,norm:norm,PRODUCTS:PRODUCTS,topics:T};
})();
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
'#log .m.typing{letter-spacing:.35em;opacity:.75}'+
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
 var misses=0,lastProduct=null,E=GJAM_ENGINE,QUIET={greet:1,thanks:1,bye:1,ok:1,howareyou:1,rude:1,crisis:1};
 function linkify(el,t){String(t).split(/(https?:\/\/[^\s)]+)/g).forEach(function(x,i){if(i%2){var a=h('a',0,x);a.href=x;a.target='_blank';a.rel='noopener noreferrer';el.appendChild(a)}else if(x)el.appendChild(document.createTextNode(x))})}
 function add(role,body,cls){var d=h('div','m '+(role==='visitor'?'you':role==='team'?'team':'bot')+(cls?' '+cls:''));if(role==='team')d.appendChild(document.createTextNode('Team: '));
  var btns=[],text=String(body).replace(/\s*\[\[btn:([^|\]]+)\|([^\]]+)\]\]/g,function(m,l,u){btns.push([l,u]);return''});linkify(d,text);
  btns.forEach(function(b){if(!/^(#|https:\/\/|reset-password\.html(?:[?#]|$)|members\.html(?:[?#]|$))/.test(b[1]))return;var a=h('a','qlink',b[0]);a.href=b[1];if(/^https:\/\//.test(b[1])){a.target='_blank';a.rel='noopener noreferrer'}else if(b[1].charAt(0)==='#')a.addEventListener('click',function(e){e.preventDefault();open(false);if(b[1]==='#contact'){var c=document.querySelector('[data-open="contact"]');if(c)c.click()}else{var target=$(b[1].slice(1));if(target)setTimeout(function(){target.scrollIntoView({behavior:'smooth',block:'start'})},80)}});d.appendChild(document.createElement('br'));d.appendChild(a)});
  log.appendChild(d);log.scrollTop=log.scrollHeight;return d}
 function chips(list){list=list||TOPICS;var w=h('div','qchips');list.forEach(function(t){var b=h('button',0,t.q);b.type='button';b.onclick=function(){ask(t)};w.appendChild(b)});log.appendChild(w);log.scrollTop=log.scrollHeight}
 function render(){log.innerHTML='';add('assistant',GREETING);transcript.forEach(function(r){add(r.role,r.body)});if(!transcript.length)chips()}
 function refresh(){render();return Promise.resolve()}
 function open(o){panel.classList.toggle('open',o);btn.setAttribute('aria-expanded',o);if(o){btn.classList.remove('has-new');if(!loaded){loaded=true;refresh()}q.focus()}}
 btn.addEventListener('click',function(){open(!panel.classList.contains('open'))});if(closeB)closeB.addEventListener('click',function(){open(false)});
 document.addEventListener('keydown',function(e){if(e.key==='Escape'&&panel.classList.contains('open'))open(false)});
 function done(){busy=false;if(sendBtn)sendBtn.disabled=false}
 function append(role,body){transcript.push({role:role,body:body});transcript=transcript.slice(-50);save();add(role,body)}
 var CLARIFY=[{q:'I want to start a business'},{q:'I need help pricing my offer'},{q:'How can I work from home?'},{q:'Which book is right for me?'},{q:'Talk to the team'}];
 var CLARIFY_MSG='I want to point you the right way, and I am not sure I understood that one. Is it closest to one of these? You can also tell me a little more in your own words.';
 var HANDOFF_MSG='I want you to get a real answer to this one. Send your question through Contact Us and our team will reply by email.[[btn:Open Contact Us|#contact]]';
 function typing(){return add('assistant','\u2026','typing')}
 function say(body,after){var t=typing(),ms=380+Math.min(String(body).length*3,650);setTimeout(function(){if(t.parentNode)t.parentNode.removeChild(t);transcript.push({role:'assistant',body:body});transcript=transcript.slice(-50);save();add('assistant',body);if(after)after();done()},ms)}
 function submitQuestion(text,quick){if(busy||!text)return;busy=true;if(sendBtn)sendBtn.disabled=true;ls('gjam_started','1');var w=log.querySelector('.qchips');if(w)w.remove();
  add('visitor',text);transcript.push({role:'visitor',body:text});transcript=transcript.slice(-50);save();
  if(quick&&quick.a){misses=0;rpc('chat_send',{p_visitor_id:token,p_question:text}).catch(function(){});say(enc(quick.a,quick.btns));return}
  var known=E.respond(text,{product:lastProduct});
  if(known){misses=0;if(known.product)lastProduct=known.product;if(!QUIET[known.id])rpc('chat_send',{p_visitor_id:token,p_question:text}).catch(function(e){console.warn('chat logging unavailable',e)});say(enc(known.text,known.btns||[]));return}
  rpc('chat_send',{p_visitor_id:token,p_question:text}).then(function(res){return res&&typeof res.reply==='string'&&res.reply&&res.matched!==false?res.reply:null}).catch(function(){return null}).then(function(server){
   if(server){misses=0;say(server);return}
   misses++;
   if(misses===1)say(CLARIFY_MSG,function(){chips(CLARIFY)});
   else{misses=0;say(HANDOFF_MSG)}})}
 function ask(t){submitQuestion(t.q,t)}
 function free(text){submitQuestion(text,null)}
 form.addEventListener('submit',function(e){e.preventDefault();if(busy)return;var t=q.value.trim().slice(0,600);if(!t)return;q.value='';free(t)})
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
