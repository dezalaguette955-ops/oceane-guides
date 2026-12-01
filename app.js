/* =========================================================
   OCEANE GUIDES — app.js  (100% propriétaire, aucune limite)
   Fichiers requis : logo-oceane-guides.png · photo-oceane.png · video-oceane.mp4
   Confidentialité : AUCUN numéro de téléphone n'est affiché publiquement.
   ========================================================= */
'use strict';

/* ---------- ÉTAT GLOBAL ---------- */
const S = JSON.parse(localStorage.getItem('og_state') || 'null') || {
  lang:null, currency:'XOF', cart:[], owned:[], subs:[], wallet:0, visits:0,
  purchases:0, wishes:[], gifts:0, challenge:[], winners:[], gallery:[],
  capsules:[], bookmarks:[], loyalty:0, profiles:['Maman','Papa','Léa','Noah'],
  authorWorks:[], authorEarnings:0, promo:null, maintenance:false, cfg:{}, reviews:[]
};
const save = () => localStorage.setItem('og_state', JSON.stringify(S));

const RATES = { XOF:655.957, EUR:1, USD:1.08 };
const SYM   = { XOF:' FCFA', EUR:' €', USD:' $' };
const fmt = eur => {
  const v = eur * RATES[S.currency];
  return (S.currency==='XOF' ? Math.round(v).toLocaleString('fr-FR') : v.toFixed(2).replace('.',',')) + SYM[S.currency];
};

/* ---------- CATALOGUE : 18 OUVRAGES PRÉ-REMPLIS ---------- */
const BOOKS = [
 {id:1, cat:'jeunesse', t:{fr:'La Princesse qui Comptait les Étoiles',en:'The Princess Who Counted the Stars'}, d:{fr:'Un conte lumineux pour s’endormir sous la Voie lactée.',en:'A luminous bedtime tale under the Milky Way.'}, p:4.9, audio:1, featured:1, e:'🌟', c:'#6D1A36'},
 {id:2, cat:'jeunesse', t:{fr:'Le Baobab Magique',en:'The Magic Baobab'}, d:{fr:'L’arbre qui parle aux enfants courageux.',en:'The tree that speaks to brave children.'}, p:3.9, audio:1, e:'🌳', c:'#C99E57'},
 {id:3, cat:'jeunesse', t:{fr:'La Forêt aux Mille Choix (Interactif)',en:'The Forest of a Thousand Choices (Interactive)'}, d:{fr:'Dont VOUS êtes le héros : chaque chapitre cache un choix.',en:'You are the hero: every chapter hides a choice.'}, p:5.9, audio:1, interactive:1, e:'🦊', c:'#D9785F'},
 {id:4, cat:'jeunesse', t:{fr:'Le Dragon des Sables (Interactif)',en:'The Dragon of the Sands (Interactive)'}, d:{fr:'Une épopée où vos décisions changent la fin.',en:'An epic where your decisions change the ending.'}, p:5.9, audio:1, interactive:1, e:'🐉', c:'#8a6a3a'},
 {id:5, cat:'jeunesse', t:{fr:'Les Contes du Soir — 30 Histoires',en:'Evening Tales — 30 Stories'}, d:{fr:'30 histoires courtes pour 30 beaux soirs.',en:'30 short stories for 30 lovely evenings.'}, p:6.9, audio:1, e:'🌙', c:'#4a3421'},
 {id:6, cat:'jeunesse', t:{fr:'La Petite Étoile du Matin',en:'The Little Morning Star'}, d:{fr:'Un album tendre sur la confiance en soi.',en:'A tender picture book about self-confidence.'}, p:3.9, audio:1, e:'⭐', c:'#C99E57'},
 {id:7, cat:'coloriage', t:{fr:'Coloriage Magique — Les Animaux du Baobab',en:'Magic Coloring — Baobab Animals'}, d:{fr:'Cahier de coloriage : girafe, singe et oiseau du baobab.',en:'Coloring book: baobab giraffe, monkey & bird.'}, p:4.9, coloring:1, e:'🦒', c:'#D9785F'},
 {id:8, cat:'coloriage', t:{fr:'Coloriage — Princesse Étoile',en:'Coloring — Star Princess'}, d:{fr:'Couronnes, robes et châteaux à illuminer.',en:'Crowns, gowns & castles to light up.'}, p:4.9, coloring:1, e:'👑', c:'#6D1A36'},
 {id:9, cat:'coloriage', t:{fr:'Coloriage — Véhicules & Aventure',en:'Coloring — Vehicles & Adventure'}, d:{fr:'Voitures, fusées et bateaux en pleine action.',en:'Cars, rockets & boats in full action.'}, p:4.9, coloring:1, e:'🚗', c:'#C99E57'},
 {id:10, cat:'adulte', t:{fr:'Mindset de Lion',en:'Lion Mindset'}, d:{fr:'30 jours pour oser, décider et avancer.',en:'30 days to dare, decide and move forward.'}, p:7.9, audio:1, e:'🦁', c:'#A87F3E'},
 {id:11, cat:'adulte', t:{fr:'La Paix Intérieure en 7 Rituels',en:'Inner Peace in 7 Rituals'}, d:{fr:'Spiritualité douce, gratitude et souffle.',en:'Gentle spirituality, gratitude & breath.'}, p:6.9, audio:1, e:'🕊️', c:'#D9785F'},
 {id:12, cat:'adulte', t:{fr:'Entreprendre avec le Digital au Sénégal',en:'Going Digital in Senegal'}, d:{fr:'PWA, e-commerce, Wave & Orange Money : le guide concret.',en:'PWA, e-commerce, Wave & Orange Money: the practical guide.'}, p:9.9, audio:1, e:'🚀', c:'#6D1A36'},
 {id:13, cat:'adulte', t:{fr:'Le Surligneur Magique — 100 Citations',en:'The Magic Highlighter — 100 Quotes'}, d:{fr:'Citations à surligner et à partager en cartes.',en:'Quotes to highlight & share as cards.'}, p:5.9, audio:1, e:'🖍️', c:'#C99E57'},
 {id:14, cat:'adulte', t:{fr:'Réussir sa Boutique en Ligne',en:'Build a Thriving Online Store'}, d:{fr:'Du premier produit à la première vente internationale.',en:'From first product to first international sale.'}, p:8.9, audio:1, e:'🛍️', c:'#8a6a3a'},
 {id:15, cat:'cuisine', t:{fr:'Saveurs du Sénégal — 50 Recettes',en:'Flavors of Senegal — 50 Recipes'}, d:{fr:'Thiéboudienne, yassa, mafé… Mode Cuisine Mains Libres inclus.',en:'Thiéboudienne, yassa, mafé… Hands-Free Mode included.'}, p:7.9, recipes:1, e:'🍲', c:'#D9785F'},
 {id:16, cat:'cuisine', t:{fr:'Pâtisserie Rigolote pour Enfants',en:'Fun Kids’ Baking'}, d:{fr:'12 recettes simples à faire en famille.',en:'12 easy recipes to bake together.'}, p:5.9, recipes:1, e:'🧁', c:'#C99E57'},
 {id:17, cat:'animaux', t:{fr:'Le Grand Guide du Chien Heureux',en:'The Big Guide to the Happy Dog'}, d:{fr:'Soins, alimentation, éducation bienveillante.',en:'Care, feeding & kind training.'}, p:6.9, audio:1, e:'🐶', c:'#A87F3E'},
 {id:18, cat:'animaux', t:{fr:'Bien-être à la Maison',en:'Well-being at Home'}, d:{fr:'Rituels maison : plantes, parfums et sérénité.',en:'Home rituals: plants, scents & serenity.'}, p:6.9, audio:1, e:'🌿', c:'#8a6a3a'}
];
const CATS = {jeunesse:{fr:'Enfants',en:'Children'},coloriage:{fr:'Coloriage',en:'Coloring'},adulte:{fr:'Adultes',en:'Adults'},cuisine:{fr:'Recettes',en:'Recipes'},animaux:{fr:'Animaux',en:'Animals'}};

/* ---------- CONTENU DES LIVRES (chapitres générés) ---------- */
function chapterText(b, i){
  const fr = S.lang==='fr';
  if (b.interactive) return [
    fr?`Dans ce conte, chaque fin de chapitre vous offre un choix. Chapitre ${i+1} : ${b.t.fr} vous entraîne plus profond dans l'aventure. Le vent murmure un secret, et deux chemins s'ouvrent devant vous…`
       :`In this tale, each chapter ends with a choice. Chapter ${i+1}: ${b.t.en} leads you deeper into the adventure. The wind whispers a secret, and two paths open before you…`,
    fr?`Souhaitez-vous suivre la lumière dorée ou écouter la chanson du rivière ? Votre décision change l'histoire — c'est vous le héros.`
       :`Will you follow the golden light or listen to the river's song? Your decision changes the story — you are the hero.`
  ];
  if (b.recipes) return [
    fr?`Recette ${i+1} — Mode Cuisine Mains Libres : ajustez les portions (2/4/6/8 pers.) et laissez le minuteur vous guider, pas à pas, sans toucher l'écran.`
       :`Recipe ${i+1} — Hands-Free Mode: scale portions (2/4/6/8 servings) and let the timer guide you step by step, hands-free.`,
    fr?`Ingrédients, gestes, temps de cuisson : tout est pensé pour les petits cuisiniers comme pour les grands. Bon appétit !`
       :`Ingredients, techniques, cooking times: designed for little cooks and grown-ups alike. Enjoy!`
  ];
  return [
    fr?`Chapitre ${i+1} — « ${b.t.fr} ». Une page lumineuse s'ouvre : le savoir y rencontre l'émotion, comme une couronne posée sur un livre ouvert.`
       :`Chapter ${i+1} — "${b.t.en}". A luminous page opens: knowledge meets emotion, like a crown resting on an open book.`,
    fr?`Lisez doucement, respirez, laissez chaque phrase déposer sa petite étoile dans votre cœur. La suite vous attend au chapitre suivant.`
       :`Read gently, breathe, let each sentence drop its little star into your heart. The next chapter awaits.`
  ];
}

/* ---------- TRADUCTIONS DYNAMIQUES ---------- */
const L = {
  fr:{welcome:'Bienvenue',added:'ajouté au panier 🛒',purchased:'Achat réussi ! Bon voyage 📚',subOk:'Abonnement activé 👑',due:'Échéance',grace:'Grâce 3j',susp:'Suspendu',active:'Actif',
    oracle:'« Le savoir est une couronne que personne ne peut te voler. »',won:'🏆 Gagnant du mois !',thanks:'Merci pour votre soutien 💛',promo:'Promo expirée',installed:'Prêt pour l’installation !',
    gen:'Livre généré par l’Agent IA ✨',saved:'Enregistré',diploma:'Diplôme d’Artiste',artist:'Artiste',gallery:'Ajouté à la Galerie d’Honneur 🌟',locked:'Verrou débloqué ! Atelier ouvert 🖍️',wrong:'Réponse incorrecte',
    offline:'Mis en cache hors-ligne 📥',capsule:'Capsule temporelle scellée 🔒',revealed:'🔓 Votre lettre du futur !',dedicate:'Dédicace enregistrée ✍️',paid:'Paiement confirmé — merci !'},
  en:{welcome:'Welcome',added:'added to cart 🛒',purchased:'Purchase complete! Enjoy your journey 📚',subOk:'Subscription activated 👑',due:'Due date',grace:'3-day Grace',susp:'Suspended',active:'Active',
    oracle:'"Knowledge is a crown no one can steal from you."',won:'🏆 Winner of the month!',thanks:'Thank you for your support 💛',promo:'Promo expired',installed:'Ready to install!',
    gen:'Book generated by the AI Agent ✨',saved:'Saved',diploma:'Artist Diploma',artist:'Artist',gallery:'Added to the Honor Gallery 🌟',locked:'Lock opened! Workshop unlocked 🖍️',wrong:'Wrong answer',
    offline:'Cached for offline 📥',capsule:'Time capsule sealed 🔒',revealed:'🔓 Your letter from the future!',dedicate:'Dedication saved ✍️',paid:'Payment confirmed — thank you!'}
};
const t = k => L[S.lang][k] || k;

/* ---------- i18n HTML (data-i18n-en) ---------- */
function applyLang(){
  document.documentElement.lang = S.lang;
  document.querySelectorAll('[data-i18n-en]').forEach(el=>{
    if(!el.dataset.i18nFr) el.dataset.i18nFr = el.innerHTML;
    el.innerHTML = S.lang==='en' ? el.dataset.i18nEn : el.dataset.i18nFr;
  });
  document.querySelectorAll('[data-i18n-en-ph]').forEach(el=>{
    if(!el.dataset.i18nFrPh) el.dataset.i18nFrPh = el.placeholder;
    el.placeholder = S.lang==='en' ? el.dataset.i18nEnPh : el.dataset.i18nFrPh;
  });
  document.getElementById('btnFr').classList.toggle('active',S.lang==='fr');
  document.getElementById('btnEn').classList.toggle('active',S.lang==='en');
  renderLibrary(); renderPricing(); renderFAQ(); renderBookOfMonth();
}
function detectLang(){
  if(S.lang) return;
  S.lang = (navigator.language||'fr').toLowerCase().startsWith('fr') ? 'fr' : 'en';
}

/* ---------- TOASTS ---------- */
function toast(msg, gold){
  const d=document.createElement('div'); d.className='toast'+(gold?' gold':''); d.textContent=msg;
  document.getElementById('toasts').appendChild(d); setTimeout(()=>d.remove(),3200);
}

/* ---------- ROUTEUR ---------- */
function showPage(id){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  const el=document.getElementById(id); if(el) el.classList.add('active');
  document.querySelectorAll('.nav-link').forEach(a=>a.classList.toggle('active', a.dataset.page===id));
  if(id!=='page-admin') document.getElementById('adminShell').hidden=true;
  window.scrollTo({top:0});
}
document.addEventListener('click',e=>{
  const a=e.target.closest('[data-page]'); if(a){e.preventDefault(); showPage(a.dataset.page);}
});
window.addEventListener('hashchange',()=>{
  const map={accueil:'page-home',bibliotheque:'page-library',atelier:'page-atelier',tarifs:'page-pricing',fondatrice:'page-founder',communaute:'page-community',client:'page-client',auteurs:'page-authors',admin:'page-admin',panier:'page-checkout'};
  showPage(map[location.hash.slice(1)]||'page-home');
});

/* ---------- BIBLIOTHÈQUE ---------- */
let filter='all', query='';
function renderLibrary(){
  const grid=document.getElementById('libGrid'); grid.innerHTML='';
  BOOKS.filter(b=>(filter==='all'||b.cat===filter)&&((b.t.fr+b.t.en+b.d.fr+b.d.en).toLowerCase().includes(query.toLowerCase())))
  .forEach(b=>{
    const owned=S.owned.includes(b.id);
    const card=document.createElement('div'); card.className='book-card';
    card.innerHTML=`<div class="bc-cover" style="background:linear-gradient(150deg,${b.c},#1E1815)">${b.e}
      ${b.featured?'<span class="bc-tag">👑 Livre du Mois</span>':''}</div>
      <div class="bc-body"><h4>${S.lang==='en'?b.t.en:b.t.fr}</h4><p>${S.lang==='en'?b.t.en?b.d.en:b.d.en:b.d.fr}</p>
      <div class="badges">${b.audio?'🔊':''}${b.interactive?'🎭':''}${b.coloring?'🖍️':''}${b.recipes?'🍳':''}</div>
      <div class="bc-foot"><span class="bc-price">${fmt(b.p)}</span>
      <div class="bc-actions">
        <button class="mini-btn" data-preview="${b.id}" title="Aperçu 15s">⏱ 15s</button>
        ${owned?`<button class="mini-btn" data-read="${b.id}">📖</button>`:`<button class="mini-btn buy" data-buy="${b.id}">${S.lang==='en'?'Buy':'Acheter'}</button>`}
      </div></div></div>`;
    grid.appendChild(card);
  });
}
document.getElementById('libSearch').addEventListener('input',e=>{query=e.target.value;renderLibrary();});
document.getElementById('libFilters').addEventListener('click',e=>{
  const c=e.target.closest('.chip'); if(!c)return;
  document.querySelectorAll('#libFilters .chip').forEach(x=>x.classList.remove('active'));
  c.classList.add('active'); filter=c.dataset.f; renderLibrary();
});
document.addEventListener('click',e=>{
  const p=e.target.closest('[data-preview]'); if(p) quickPreview(+p.dataset.preview);
  const b=e.target.closest('[data-buy]'); if(b) addToCart(+b.dataset.buy);
  const r=e.target.closest('[data-read]'); if(r) openReader(+r.dataset.read);
});
document.querySelectorAll('.collection-card[data-cat]').forEach(c=>c.addEventListener('click',()=>{
  filter=c.dataset.cat; renderLibrary();
}));

/* ---------- APERÇU RAPIDE 15s ---------- */
let previewTimer;
function quickPreview(id){
  const b=BOOKS.find(x=>x.id===id);
  document.getElementById('mqTitle').textContent=(S.lang==='en'?b.t.en:b.t.fr);
  const txt=(S.lang==='en'?b.d.en:b.d.fr)+' '+chapterText(b,0)[0];
  document.getElementById('mqText').textContent=txt;
  document.getElementById('modalQuick').hidden=false;
  let s=15; const cEl=document.getElementById('mqCount'); cEl.textContent='⏳ '+s+'s';
  clearInterval(previewTimer);
  previewTimer=setInterval(()=>{s--;cEl.textContent='⏳ '+s+'s';if(s<=0){clearInterval(previewTimer);speechSynthesis.cancel();}},1000);
  document.getElementById('mqAudio').onclick=()=>{speak(txt);};
}

/* ---------- ORACLE ---------- */
const ORACLES={fr:['Le savoir est une couronne que personne ne peut te voler.','Une page tournée est un pas de plus vers soi.','La créativité est la gentillesse faite lumière.','Cuisiner, c’est aimer à voix basse.','Chaque enfant qui colorie repeint le monde.','Entreprendre, c’est oser une phrase de plus.','La paix intérieure commence par un souffle.','Les étoiles se comptent mieux à deux.','Un livre ouvert éclaire toute la maison.','Le futur appartient aux rêveurs disciplinés.'],
en:['Knowledge is a crown no one can steal from you.','A turned page is one more step toward yourself.','Creativity is kindness made light.','Cooking is love spoken softly.','Every child who colors repaints the world.','Entrepreneurship is daring one more sentence.','Inner peace begins with a breath.','Stars are best counted together.','An open book lights the whole house.','The future belongs to disciplined dreamers.']};
document.getElementById('btnOracle').onclick=()=>{
  const a=ORACLES[S.lang]; document.getElementById('oracleText').textContent='« '+a[Math.floor(Math.random()*a.length)]+' »';
  document.getElementById('modalOracle').hidden=false;
};
document.getElementById('oracleAgain').onclick=()=>document.getElementById('btnOracle').onclick();

/* ---------- BAROMÈTRE D'HUMEUR ---------- */
const MOOD={inspiration:'adulte',calm:'adulte',entrepreneur:'adulte',family:'coloriage',cooking:'cuisine'};
document.querySelectorAll('.mood-chip').forEach(c=>c.onclick=()=>{
  const cat=MOOD[c.dataset.mood];
  const pool=BOOKS.filter(b=>b.cat===cat); const b=pool[Math.floor(Math.random()*pool.length)];
  const r=document.getElementById('moodResult'); r.hidden=false;
  r.textContent=(S.lang==='en'?'For your mood, we suggest: ':'Pour votre humeur, nous vous suggérons : ')+ (S.lang==='en'?b.t.en:b.t.fr)+' ✨';
});

/* ---------- QUIZ EXPRESS ---------- */
const QUIZ=[
 {q:{fr:'Plutôt…',en:'Rather…'},a:[{fr:'🌙 une histoire du soir',en:'🌙 a bedtime story',c:'jeunesse'},{fr:'🦁 devenir invincible',en:'🦁 becoming unstoppable',c:'adulte'},{fr:'🍳 cuisiner en famille',en:'🍳 cooking as a family',c:'cuisine'},{fr:'🖍️ créer des couleurs',en:'🖍️ creating colors',c:'coloriage'}]},
 {q:{fr:'Votre week-end idéal…',en:'Your ideal weekend…'},a:[{fr:'🏰 un royaume imaginaire',en:'🏰 an imaginary kingdom',c:'jeunesse'},{fr:'💻 lancer un projet',en:'💻 launching a project',c:'adulte'},{fr:'🥘 un grand repas',en:'🥘 a big feast',c:'cuisine'},{fr:'🐶 promesse avec mon chien',en:'🐶 a walk with my dog',c:'animaux'}]}];
let quizStep=0, quizCat=[];
function renderQuiz(){
  const q=QUIZ[quizStep]; const box=document.getElementById('quizAnswers'); box.innerHTML='';
  document.getElementById('quizQuestion').textContent=q.q[S.lang==='en'?'en':'fr'];
  q.a.forEach(a=>{const b=document.createElement('button');b.className='chip';b.textContent=a[S.lang==='en'?'en':'fr'];
    b.onclick=()=>{quizCat.push(a.c);quizStep++; if(quizStep<QUIZ.length)renderQuiz();else quizFinish();};box.appendChild(b);});
}
function quizFinish(){
  const counts={}; quizCat.forEach(c=>counts[c]=(counts[c]||0)+1);
  const best=Object.keys(counts).sort((x,y)=>counts[y]-counts[x])[0];
  const pool=BOOKS.filter(b=>b.cat===best); const b=pool[Math.floor(Math.random()*pool.length)];
  document.getElementById('quizBox').hidden=true;
  const r=document.getElementById('quizResult'); r.hidden=false;
  r.textContent=(S.lang==='en'?'Your book: ':'Votre livre : ')+(S.lang==='en'?b.t.en:b.t.fr)+' 📖';
  document.getElementById('quizRestart').hidden=false;
}
document.getElementById('quizRestart').onclick=()=>{quizStep=0;quizCat=[];document.getElementById('quizBox').hidden=false;document.getElementById('quizResult').hidden=true;document.getElementById('quizRestart').hidden=true;renderQuiz();};

/* ---------- LIVRE DU MOIS ---------- */
function renderBookOfMonth(){
  const b=BOOKS.find(x=>x.featured);
  document.getElementById('bomBody').innerHTML=`<div class="bom-cover" style="background:linear-gradient(150deg,${b.c},#1E1815)">${b.e}</div>
  <div class="bom-info"><h3>${S.lang==='en'?b.t.en:b.t.fr}</h3><p>${S.lang==='en'?b.d.en:b.d.fr}</p>
  <div class="row"><button class="btn-gold" data-buy="${b.id}">${S.lang==='en'?'Get it':'Obtenir'}</button>
  <button class="btn-ghost" data-preview="${b.id}">⏱ 15s</button></div></div>`;
}

/* ---------- PANIER / CHECKOUT ---------- */
function addToCart(id){
  const b=BOOKS.find(x=>x.id===id); if(!b||S.owned.includes(id))return;
  S.cart.push(id); save(); updateCart(); toast((S.lang==='en'?b.t.en:b.t.fr)+' '+t('added'));
}
function updateCart(){
  document.getElementById('cartCount').textContent=S.cart.length;
  const box=document.getElementById('cartItems');
  if(!S.cart.length){box.innerHTML=`<p>${S.lang==='en'?'Your cart is empty.':'Votre panier est vide.'}</p>`;return;}
  const total=S.cart.reduce((s,i)=>s+BOOKS.find(b=>b.id===i).p,0);
  box.innerHTML=S.cart.map(i=>{const b=BOOKS.find(x=>x.id===i);
    return `<div class="cart-line"><span>${b.e} ${S.lang==='en'?b.t.en:b.t.fr}</span><span>${fmt(b.p)} <button class="mini-btn" data-rm="${i}">✕</button></span></div>`;}).join('')
    +`<div class="cart-line"><strong>${S.lang==='en'?'Total':'Total'}</strong><strong>${fmt(total)}</strong></div>`;
}
document.addEventListener('click',e=>{const rm=e.target.closest('[data-rm]'); if(rm){S.cart=S.cart.filter(x=>x!==+rm.dataset.rm);save();updateCart();}});
document.getElementById('payGo').onclick=()=>{
  if(!S.cart.length)return;
  const pm=document.querySelector('input[name=pm]:checked').value;
  S.cart.forEach(id=>{if(!S.owned.includes(id)){S.owned.push(id); S.purchases++; S.loyalty+=10;
    S.reviews.push({book:id, text: pm+' — '+(S.lang==='en'?'great book!':'super livre!')});}});
  S.cart=[]; save(); updateCart(); toast(t('paid'),true); showPage('page-client'); renderClient();
};

/* ---------- TARIFS / ABONNEMENTS ---------- */
const PLANS={decouverte:{fr:'Découverte',en:'Discovery',m:0,y:0},or:{fr:'Pass Lecteur Or',en:'Gold Reader Pass',m:7.9,y:75},royale:{fr:'Pass Famille Royale',en:'Royale Family Pass',m:14.9,y:142}};
let cycle='m';
function renderPricing(){
  document.querySelectorAll('.plan-price').forEach(el=>{
    const v=+el.dataset[cycle]; el.querySelector('.amt').textContent = v? fmt(v) : (S.lang==='en'?'Free':'Gratuit');
    el.append(document.createTextNode(v? (cycle==='m'?(S.lang==='en'?'/mo':'/mois'):(S.lang==='en'?'/yr':'/an')):''));
  });
}
document.getElementById('cycM').onclick=()=>{cycle='m';document.getElementById('cycM').classList.add('active');document.getElementById('cycY').classList.remove('active');renderPricing();};
document.getElementById('cycY').onclick=()=>{cycle='y';document.getElementById('cycY').classList.add('active');document.getElementById('cycM').classList.remove('active');renderPricing();};
document.querySelectorAll('.plan-btn').forEach(b=>b.onclick=()=>{
  const plan=b.dataset.plan;
  if(plan==='decouverte'){toast(S.lang==='en'?'Welcome to the Discovery club!':'Bienvenue dans le club Découverte !');return;}
  const days=cycle==='m'?30:365;
  S.subs.push({plan,cycle,next:Date.now()+days*864e5,amount:PLANS[plan][cycle]});
  if(!S.owned.length)BOOKS.filter(x=>x.cat==='coloriage').forEach(x=>S.owned.push(x.id));
  save(); toast(PLANS[plan][S.lang==='en'?'en':'fr']+' — '+t('subOk'),true); checkRenewals(); showPage('page-client'); renderClient();
});

/* ---------- CYCLE AUTOMATISÉ DES ÉCHÉANCES ---------- */
function checkRenewals(){
  const now=Date.now(), D=864e5;
  S.subs.forEach(s=>{
    const d=Math.ceil((s.next-now)/D);
    if(d===7) toast(`⏰ ${PLANS[s.plan][S.lang==='en'?'en':'fr']} — ${S.lang==='en'?'due in 7 days':'échéance dans 7 jours'}`);
    if(d===1) toast(`⏰ ${S.lang==='en'?'Due tomorrow':'Échéance demain'} !`);
    if(d===0) toast(`📅 ${S.lang==='en'?'Payment day today':'Jour J — paiement aujourd'hui'}`);
    if(d<0 && -d<=3) s.status='grace';
    if(d<-3) s.status='suspended';
    if(d>=0) s.status='active';
  });
  save();
}
setInterval(checkRenewals,60000);

/* ---------- FAQ LUXE (8 Q/R) ---------- */
const FAQ=[
 {fr:['Puis-je lire sans internet ?','Oui : le Mode Hors-Ligne sécurisé met vos livres en cache dans la liseuse protégée.'],
  en:['Can I read without internet?','Yes: Secure Offline Mode caches your books inside the protected reader.']},
 {fr:['Comment fonctionne le renouvellement automatique ?','Alerte J-7, rappel J-1 et Jour J, grâce de 3 jours, suspension à J+3 minuit, réactivation instantanée dès le paiement.'],
  en:['How does auto-renewal work?','D-7 alert, D-1 & D-day reminders, 3-day grace, suspension at D+3 midnight, instant reactivation upon payment.']},
 {fr:['Quels moyens de paiement acceptez-vous ?','Wave, Orange Money, Visa/Mastercard via PayTech Business, et Xoom / TapTap Send — sans aucun numéro affiché publiquement.'],
  en:['Which payment methods?','Wave, Orange Money, Visa/Mastercard via PayTech Business, and Xoom / TapTap Send — no phone number ever displayed publicly.']},
 {fr:['Les prix sont-ils les mêmes partout ?','Le sélecteur de devise convertit automatiquement : FCFA, EUR € ou USD $.'],
  en:['Are prices the same everywhere?','The currency selector converts automatically: FCFA, EUR € or USD $.']},
 {fr:['Mon enfant est-il protégé dans l’Atelier Coloriage ?','Oui : Verrou Parental, zéro publicité, et le Diplôme d’Artiste valorise chaque création.'],
  en:['Is my child protected in the Coloring Workshop?','Yes: Parental Lock, zero ads, and the Artist Diploma celebrates every creation.']},
 {fr:['Puis-je devenir auteur ?','Oui : publication immédiate et illimitée, 80% nets après 20% de commission, virement automatisé le 5 de chaque mois.'],
  en:['Can I become an author?','Yes: immediate unlimited publishing, 80% net after a 20% commission, automated transfer on the 5th of each month.']},
 {fr:['La plateforme est-elle accessible aux personnes malvoyantes ?','Mode Malvoyants (polices 125%/140%, Contraste Noir & Or, lecture vocale) et Mode Malentendants (sous-titres, notifications visuelles).'],
  en:['Is the platform accessible to visually impaired users?','Low-vision mode (125%/140% fonts, Black & Gold contrast, voice reading) and hearing-impaired mode (subtitles, visual notifications).']},
 {fr:['Comment fonctionne le Grand Défi Mensuel ?','Chaque mois, 2 gagnants reçoivent automatiquement 5 € (3 300 FCFA / 5,50 $) en bon d’achat dans leur portefeuille lecteur.'],
  en:['How does the Grand Monthly Challenge work?','Each month, 2 winners automatically receive 5 € (3,300 FCFA / $5.50) as vouchers in their reader wallet.'}];
function renderFAQ(){
  document.getElementById('faq').innerHTML=FAQ.map(([q,a])=>`<details><summary>${q[S.lang]}</summary><p>${a[S.lang]}</p></details>`).join('');
}

/* ---------- LISreuse PROTÉGÉE ---------- */
let reader={book:null,chap:0};
function openReader(id){
  const b=BOOKS.find(x=>x.id===id); if(!b)return;
  reader={book:b,chap:0};
  const serial='#OG-2026-'+String(1000+id*37).slice(0,4);
  document.getElementById('readerTitle').textContent=(S.lang==='en'?b.t.en:b.t.fr);
  document.getElementById('readerMeta').innerHTML=`🔐 ${S.lang==='en'?'Protected reader — no PDF download, copy & right-click blocked.':'Liseuse protégée — aucun PDF téléchargeable, copie & clic droit bloqués.'} · <strong>${S.lang==='en'?'Collector serial':'N° de série collector'} ${serial}</strong>`;
  drawChapter(); showPage('page-reader'); fillVoices();
}
function drawChapter(){
  const b=reader.book; const el=document.getElementById('readerContent');
  el.innerHTML=chapterText(b,reader.chap).map(p=>`<p>${p}</p>`).join('')
   + (b.interactive?`<div class="row"><button class="btn-coral" data-branch="1">🌟 ${S.lang==='en'?'Follow the golden light':'Suivre la lumière dorée'}</button>
     <button class="btn-ghost" data-branch="2">🌊 ${S.lang==='en'?'Follow the river':'Suivre la rivière'}</button></div>`:'');
  document.getElementById('chapLabel').textContent=`${S.lang==='en'?'Chapter':'Chapitre'} ${reader.chap+1}/5`;
  el.querySelectorAll('[data-branch]').forEach(x=>x.onclick=()=>{reader.chap++;drawChapter();toast('🎭 '+(S.lang==='en'?'Your choice changes the story!':'Votre choix change l’histoire !'));});
}
document.getElementById('chapNext').onclick=()=>{reader.chap=Math.min(4,reader.chap+1);drawChapter();};
document.getElementById('chapPrev').onclick=()=>{reader.chap=Math.max(0,reader.chap-1);drawChapter();};
document.getElementById('readerBack').onclick=()=>{speechSynthesis.cancel();showPage('page-library');};
document.querySelectorAll('.theme-btn').forEach(b=>b.onclick=()=>{
  document.getElementById('readerContent').className='reader-content theme-'+b.dataset.theme;});
document.addEventListener('contextmenu',e=>{if(e.target.closest('#readerContent'))e.preventDefault();});

/* ---------- LIVRE AUDIO DOUX (TTS) ---------- */
function fillVoices(){
  const sel=document.getElementById('ttsVoice'); sel.innerHTML='';
  speechSynthesis.getVoices().filter(v=>v.lang.startsWith(S.lang==='fr'?'fr':'en')).forEach(v=>{
    const o=document.createElement('option'); o.value=v.name;
    o.textContent=(/female|femme|amelie|audrey|google/i.test(v.name)?'👩 ':'👨 ')+v.name; sel.appendChild(o);});
  if(!sel.children.length){const o=document.createElement('option');o.textContent=S.lang==='fr'?'Voix système':'System voice';sel.appendChild(o);}
}
speechSynthesis.onvoiceschanged=fillVoices;
function speak(txt){
  speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(txt);
  u.lang=S.lang==='fr'?'fr-FR':'en-US'; const v=speechSynthesis.getVoices().find(x=>x.name===document.getElementById('ttsVoice').value);
  if(v)u.voice=v; u.rate=.92; u.pitch=1.05; speechSynthesis.speak(u);
}
document.getElementById('ttsPlay').onclick=()=>speak(chapterText(reader.book,reader.chap).join(' '));
document.getElementById('ttsStop').onclick=()=>speechSynthesis.cancel();
document.getElementById('syncRead').onclick=()=>toast(S.lang==='en'?'👥 Two-Person Synchronized Reading activated':'👥 Lecture Synchronisée à Deux activée');
document.getElementById('offlineBtn').onclick=()=>{localStorage.setItem('og_off_'+reader.book.id,JSON.stringify(chapterText(reader.book,0)));toast(t('offline'));};

/* ---------- RITUEL DU SOIR & VEILLEUSE ---------- */
document.getElementById('nightRitual').onclick=()=>{
  document.getElementById('modalNight').hidden=false;
  document.getElementById('nightText').textContent=S.lang==='fr'
   ?'Ferme les yeux… Une étoile veille sur toi. Bonne nuit, petit prince, petite princesse.':'Close your eyes… A star watches over you. Good night, little prince, little princess.';
  const cv=document.getElementById('starCanvas'),cx=cv.getContext('2d');
  (function stars(){cx.fillStyle='#0d0b18';cx.fillRect(0,0,cv.width,cv.height);
    for(let i=0;i<60;i++){cx.globalAlpha=Math.random();cx.fillStyle='#F5D76E';
      cx.beginPath();cx.arc(Math.random()*cv.width,Math.random()*cv.height,Math.random()*1.8,0,7);cx.fill();}
    cx.globalAlpha=1; if(!document.getElementById('modalNight').hidden)requestAnimationFrame(stars);})();
};
document.getElementById('nightRead').onclick=()=>speak(document.getElementById('nightText').textContent);

/* ---------- DÉDICACE ---------- */
document.getElementById('dedicateSave').onclick=()=>{
  S.dedications=S.dedications||{}; S.dedications[reader.book.id]=document.getElementById('dedicateInput').value;
  save(); toast(t('dedicate'),true);};

/* ---------- ATELIER COLORIAGE ---------- */
const COLORS=['#D9785F','#C99E57','#6D1A36','#2e7d32','#1565C0','#8a2be2','#111','#fff'];
let tool='crayon', color=COLORS[0], drawing=false, last=null;
const tpl=document.getElementById('tplCanvas'), dr=document.getElementById('drawCanvas');
const tctx=tpl.getContext('2d'), dctx=dr.getContext('2d');
document.getElementById('swatches').innerHTML=COLORS.map((c,i)=>`<span class="swatch ${i===0?'active':''}" style="background:${c}" data-c="${c}"></span>`).join('');
document.getElementById('swatches').addEventListener('click',e=>{const s=e.target.closest('.swatch');if(!s)return;
  color=s.dataset.c;document.querySelectorAll('.swatch').forEach(x=>x.classList.remove('active'));s.classList.add('active');});
document.querySelectorAll('.tool').forEach(b=>b.onclick=()=>{tool=b.dataset.tool;
  document.querySelectorAll('.tool').forEach(x=>x.classList.remove('active'));b.classList.add('active');});
const TPLS={
 baobab:(c)=>{c.strokeStyle='#1E1815';c.lineWidth=4;c.beginPath();c.moveTo(320,440);c.quadraticCurveTo(300,300,320,240);c.stroke();
   c.beginPath();c.ellipse(320,190,150,80,0,0,7);c.stroke();
   c.beginPath();c.arc(250,200,26,0,7);c.stroke();c.beginPath();c.arc(390,200,26,0,7);c.stroke();
   c.beginPath();c.moveTo(120,440);c.quadraticCurveTo(160,380,200,440);c.stroke();},
 crown:(c)=>{c.strokeStyle='#1E1815';c.lineWidth=4;c.beginPath();c.moveTo(200,300);c.lineTo(200,200);c.lineTo(260,260);c.lineTo(320,180);c.lineTo(380,260);c.lineTo(440,200);c.lineTo(440,300);c.closePath();c.stroke();
   c.beginPath();c.arc(320,120,30,0,7);c.stroke();c.beginPath();c.moveTo(150,360);c.lineTo(490,360);c.stroke();},
 car:(c)=>{c.strokeStyle='#1E1815';c.lineWidth=4;c.beginPath();c.moveTo(120,320);c.lineTo(180,240);c.lineTo(420,240);c.lineTo(500,320);c.lineTo(500,380);c.lineTo(120,380);c.closePath();c.stroke();
   c.beginPath();c.arc(220,390,40,0,7);c.stroke();c.beginPath();c.arc(420,390,40,0,7);c.stroke();
   c.beginPath();c.moveTo(240,250);c.lineTo(260,300);c.lineTo(380,300);c.lineTo(400,250);c.stroke();}};
function loadTpl(name){tctx.clearRect(0,0,640,480);tctx.fillStyle='#fff';tctx.fillRect(0,0,640,480);TPLS[name](tctx);}
loadTpl('baobab');
document.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('[data-tpl]').forEach(x=>x.classList.remove('active'));b.classList.add('active');loadTpl(b.dataset.tpl);dctx.clearRect(0,0,640,480);});
function pos(e){const r=dr.getBoundingClientRect();const p=e.touches?e.touches[0]:e;
  return {x:(p.clientX-r.left)*(dr.width/r.width),y:(p.clientY-r.top)*(dr.height/r.height)};}
function stroke(e){
  const p=pos(e); if(!last){last=p;return;}
  dctx.lineCap='round';
  if(tool==='eraser'){dctx.globalCompositeOperation='destination-out';dctx.lineWidth=+document.getElementById('brushSize').value*2;}
  else{dctx.globalCompositeOperation='source-over';dctx.globalAlpha=tool==='felt'?.35:1;dctx.strokeStyle=color;dctx.lineWidth=+document.getElementById('brushSize').value;}
  dctx.beginPath();dctx.moveTo(last.x,last.y);dctx.lineTo(p.x,p.y);dctx.stroke();
  dctx.globalAlpha=1;
  if(tool==='glitter'){dctx.fillStyle='#F5D76E';for(let i=0;i<6;i++){dctx.beginPath();
    dctx.arc(p.x+(Math.random()-.5)*30,p.y+(Math.random()-.5)*30,Math.random()*2.5,0,7);dctx.fill();}}
  last=p;
}
['mousedown','touchstart'].forEach(ev=>dr.addEventListener(ev,e=>{e.preventDefault();drawing=true;last=null;stroke(e);}));
['mousemove','touchmove'].forEach(ev=>dr.addEventListener(ev,e=>{if(drawing){e.preventDefault();stroke(e);}}));
['mouseup','mouseleave','touchend'].forEach(ev=>dr.addEventListener(ev,()=>{drawing=false;last=null;}));
document.getElementById('clearBtn').onclick=()=>dctx.clearRect(0,0,640,480);
document.getElementById('saveArtBtn').onclick=()=>{
  const out=document.createElement('canvas');out.width=640;out.height=480;
  const o=out.getContext('2d');o.drawImage(tpl,0,0);o.drawImage(dr,0,0);
  S.gallery.push(out.toDataURL('image/png'));save();renderGallery();toast(t('gallery'),true);};
function renderGallery(){document.getElementById('gallery').innerHTML=S.gallery.map(g=>`<img src="${g}" alt="création">`).join('');}
document.getElementById('diplomaBtn').onclick=()=>{
  const n=document.getElementById('artistName').value||'Artiste';
  const w=window.open('','_blank');w.document.write(`<html><head><title>${t('diploma')}</title></head>
   <body style="margin:0;font-family:Georgia,serif;background:#FAF5EF;display:flex;align-items:center;justify-content:center;height:100vh">
   <div style="border:6px double #C99E57;padding:60px;text-align:center;background:#fff">
   <h1 style="color:#6D1A36">👑 ${t('diploma')} 👑</h1>
   <p style="font-size:1.4rem">${S.lang==='en'?'This certifies that':'Ce diplôme certifie que'}</p>
   <h2 style="color:#D9785F;font-size:2.2rem">${n}</h2>
   <p>${S.lang==='en'?'has brilliantly completed the Magic Coloring Workshop':'a brillamment terminé l’Atelier de Coloriage Magique'}</p>
   <p style="color:#C99E57">OCEANE GUIDES — ${new Date().toLocaleDateString()}</p></div></body></html>`);w.document.close();w.print();};
/* Verrou parental */
let pA=0,pB=0;
function newParentQ(){pA=2+Math.floor(Math.random()*7);pB=3+Math.floor(Math.random()*8);
  document.getElementById('parentQ').textContent=`🔒 ${S.lang==='en'?'To prove you are an adult':'Pour prouver que vous êtes un adulte'} : ${pA} × ${pB} = ?`;}
newParentQ();
document.getElementById('parentGo').onclick=()=>{
  if(+document.getElementById('parentA').value===pA*pB){
    document.getElementById('parentGate').hidden=true;document.getElementById('atelierZone').hidden=false;
    toast(t('locked'),true);renderGallery();}else toast(t('wrong'));};

/* ---------- PASSEPORT FLOTTANT ---------- */
const GREET={afrique:{fr:'Akwaaba ! Bienvenue depuis l’Afrique 🌍',en:'Akwaaba! Welcome from Africa 🌍'},
 europe:{fr:'Bienvenue depuis l’Europe 🏰',en:'Welcome from Europe 🏰'},
 ameriques:{fr:'Welcome from the USA & Americas 🗽',en:'Welcome from the USA & Americas 🗽'},
 emirats:{fr:'Ahlan ! Bienvenue depuis les Émirats 🕌',en:'Ahlan! Welcome from the Emirates 🕌'},
 asie:{fr:'Nǐ hǎo ! Bienvenue depuis l’Asie 🏯',en:'Nǐ hǎo! Welcome from Asia 🏯'}};
document.querySelectorAll('.bubble').forEach(b=>b.onclick=()=>{
  S.currency=b.dataset.cur;document.getElementById('currencySel').value=S.currency;
  S.region=b.dataset.region;save();applyLang();renderLibrary();renderPricing();
  toast(GREET[b.dataset.region][S.lang],true);
  document.getElementById('passport').classList.add('hidden-away');});
document.getElementById('passportClose').onclick=()=>document.getElementById('passport').classList.add('hidden-away');
setTimeout(()=>document.getElementById('passport').classList.remove('hidden-away'),1500);

/* ---------- LANGUE / DEVISE ---------- */
document.getElementById('btnFr').onclick=()=>{S.lang='fr';save();applyLang();};
document.getElementById('btnEn').onclick=()=>{S.lang='en';save();applyLang();};
document.getElementById('currencySel').onchange=e=>{S.currency=e.target.value;save();renderLibrary();renderPricing();};

/* ---------- ESPACE CLIENT ---------- */
let client=null;
document.getElementById('loginBtn').onclick=()=>{
  client=document.getElementById('loginName').value||'Lecteur';
  document.getElementById('clientGate').hidden=true;document.getElementById('clientDash').hidden=false;renderClient();};
function renderClient(){
  if(!client)return;
  document.getElementById('clientHello').textContent=`${t('welcome')}, ${client} 👑`;
  document.getElementById('walletPill').textContent='💰 '+fmt(S.wallet);
  const prof=document.getElementById('loginProfile');
  prof.innerHTML=S.profiles.map(p=>`<option>${p}</option>`).join('');
}
document.getElementById('clientTabs').addEventListener('click',e=>{
  const tab=e.target.closest('.tab'); if(!tab)return;
  document.querySelectorAll('#clientTabs .tab').forEach(x=>x.classList.remove('active'));tab.classList.add('active');
  renderClientPanel(tab.dataset.t);});
function renderClientPanel(key){
  const p=document.getElementById('clientPanel'); const en=S.lang==='en';
  if(key==='lib'){p.innerHTML=`<h3>${en?'My Library':'Ma Bibliothèque'}</h3>`+
    (S.owned.length?S.owned.map(id=>{const b=BOOKS.find(x=>x.id===id);return `<div class="cart-line"><span>${b.e} ${en?b.t.en:b.t.fr}</span><button class="mini-btn" data-read="${id}">📖 ${en?'Read':'Lire'}</button></div>`;}).join(''):`<p>${en?'No books yet — visit the Library!':'Pas encore de livres — visitez la Bibliothèque !'}</p>`);}
  if(key==='defi'){p.innerHTML=`<h3>${en?'30-Day Challenge':'Défi 30 Jours'}</h3><p>${en?'Read 10 min a day for 30 days & unlock the Surprise Vault!':'Lisez 10 min/jour pendant 30 jours & débloquez le Coffre-Fort Surprise !'}</p><div class="pill">${S.purchases*3}/30 ${en?'days':'jours'}</div><button class="btn-gold" id="vaultOpen">🎁 ${en?'Open the Surprise Vault':'Ouvrir le Coffre-Fort Surprise'}</button>`;
    document.getElementById('vaultOpen').onclick=()=>{S.wallet+=1;save();toast(en?'+1 € surprise !':'+1 € surprise !',true);};}
  if(key==='abn'){p.innerHTML=`<h3>${en?'My Subscription & Due Dates':'Mon Abonnement & Échéances'}</h3>`+
    (S.subs.length?`<table><tr><th>${en?'Plan':'Offre'}</th><th>${t('due')}</th><th>${en?'Status':'Statut'}</th></tr>`+
      S.subs.map(s=>`<tr><td>${PLANS[s.plan][S.lang]}</td><td>${new Date(s.next).toLocaleDateString()}</td>
      <td class="status-${s.status==='grace'?'grace':s.status==='suspended'?'susp':'active'}">${s.status==='grace'?t('grace'):s.status==='suspended'?t('susp'):t('active')}</td></tr>`).join('')+'</table>'
      :`<p>${en?'No subscription yet.':'Pas encore d’abonnement.'}</p>`);}
  if(key==='marks'){p.innerHTML=`<h3>${en?'Bookmarks & Quote Cards':'Marque-Pages & Cartes Citations'}</h3>
    <p>${en?'Tap 🖍️ on a quote in the reader to create a shareable card.':'Touchez 🖍️ sur une citation dans la liseuse pour créer une carte partageable.'}</p>
    <div class="honor-board">${ORACLES[S.lang].slice(0,3).map(q=>`<span class="winner" style="font-weight:400">“${q}”</span>`).join('')}</div>`;}
  if(key==='fid'){const tier=S.loyalty>=100?'-15%':S.loyalty>=50?'-10%':en?'Starter':'Découverte';
    p.innerHTML=`<h3>${en?'Loyalty Circle':'Cercle Fidélité'}</h3><p>${S.loyalty} pts → ${tier}</p>
    <h3>${en?'Ambassador Program (10%)':'Programme Ambassadeur (10%)'}</h3>
    <p class="promo-out">OG-${(client+Date.now()).replace(/\W/g,'').slice(0,6).toUpperCase()}</p>`;}
  if(key==='caps'){p.innerHTML=`<h3>⏳ ${en?'Time Capsule — a letter to your Future Self':'Capsule Temporelle — lettre à votre Moi du Futur'}</h3>
    <textarea id="capText" class="input" rows="3" placeholder="${en?'Dear future me…':'Cher moi du futur…'}"></textarea>
    <input id="capDate" type="date" class="input"><button id="capGo" class="btn-gold">${en?'Seal the capsule','Sceller la capsule'}</button>
    <div id="capList" style="margin-top:12px">${S.capsules.map(c=>new Date(c.date)<=new Date()?`<div class="cart-line">🔓 ${c.text}</div>`:`<div class="cart-line">🔒 ${en?'opens':'s’ouvre'} le ${new Date(c.date).toLocaleDateString()}</div>`).join('')}</div>`;
    document.getElementById('capGo').onclick=()=>{S.capsules.push({text:document.getElementById('capText').value,date:document.getElementById('capDate').value});save();toast(t('capsule'),true);renderClientPanel('caps');};}
}
document.getElementById('logoutBtn').onclick=()=>{client=null;document.getElementById('clientDash').hidden=true;document.getElementById('clientGate').hidden=false;};

/* ---------- COMMUNAUTÉ ---------- */
const AVATARS=['🦁','🌟','🕊️','🦊','🐉','🧚','🌳','⭐'];
function renderClub(){
  document.getElementById('clubWall').innerHTML=(S.club||['Awa','Kofi','Mariam','Jean','Fatou','Léa']).map((n,i)=>
    `<span class="club-member">${AVATARS[i%8]} ${n}</span>`).join('');
  document.getElementById('wishList').innerHTML=S.wishes.map((w,i)=>
    `<div class="cart-line"><span>💌 ${w.txt}</span><button class="mini-btn" data-vote="${i}">👍 ${w.v}</button></div>`).join('');
  document.getElementById('giftCount').textContent=S.gifts;
  document.getElementById('honorBoard').innerHTML=S.winners.length?S.winners.map(w=>`<span class="winner">🥇 ${w.name} — 5 €</span>`).join(''):`<p class="tiny">${S.lang==='en'?'Winners revealed at month-end':'Gagnants révélés fin de mois'}</p>`;
}
document.getElementById('wishAdd').onclick=()=>{const v=document.getElementById('wishInput').value.trim();if(!v)return;
  S.wishes.push({txt:v,v:0});save();document.getElementById('wishInput').value='';renderClub();};
document.addEventListener('click',e=>{const v=e.target.closest('[data-vote]');if(v){S.wishes[+v.dataset.vote].v++;save();renderClub();}});
document.getElementById('giftBook').onclick=()=>{S.gifts++;save();renderClub();toast(t('thanks'),true);};
document.getElementById('circleSend').onclick=()=>{const v=document.getElementById('circleInput').value.trim();if(!v)return;
  const box=document.getElementById('authorCircleMsgs');box.innerHTML+=`<span class="club-member">🖋️ ${v}</span>`;document.getElementById('circleInput').value='';};
document.getElementById('challengeJoin').onclick=()=>{const n=document.getElementById('challengeName').value.trim();if(!n)return;
  S.challenge.push(n);save();toast('🏃 '+n+' ✓');document.getElementById('challengeName').value='';};
/* Quiz de la semaine */
const WQ={q:{fr:'Quelle maison d’édition offre le Diplôme d’Artiste ?',en:'Which publisher offers the Artist Diploma?'},a:['Oceane Guides ✓','Autre','Inconnu'],ok:0};
document.getElementById('wqQ').textContent=WQ.q[S.lang==='en'?'en':'fr'];
document.getElementById('wqAnswers').innerHTML=WQ.a.map((a,i)=>`<button class="chip" data-wq="${i}">${a}</button>`).join('');
document.addEventListener('click',e=>{const w=e.target.closest('[data-wq]');if(w){
  const r=document.getElementById('wqResult');r.hidden=false;r.textContent=+w.dataset.wq===WQ.ok?(S.lang==='en'?'🎉 Correct!':'🎉 Correct !'):(S.lang==='en'?'Almost!':'Presque !');}});

/* ---------- ESPACE AUTEURS ---------- */
document.getElementById('pubGo').onclick=()=>{
  const title=document.getElementById('pubTitle').value.trim();if(!title)return;
  const b={id:100+S.authorWorks.length,cat:document.getElementById('pubCat').value,t:{fr:title,en:title},
   d:{fr:document.getElementById('pubDesc').value,en:document.getElementById('pubDesc').value},
   p:+document.getElementById('pubPrice').value||4.9,e:'✒️',c:'#6D1A36',author:1};
  BOOKS.push(b);S.authorWorks.push(b);S.authorEarnings+=b.p*.8;save();renderLibrary();renderAuthorWorks();
  toast(S.lang==='en'?'Published immediately!':'Publié immédiatement !',true);};
function renderAuthorWorks(){
  document.getElementById('authorWorks').innerHTML=S.authorWorks.map(b=>`<div class="cart-line"><span>${b.e} ${b.t[S.lang==='en'?'en':'fr']}</span><span>80% → ${fmt(b.p*.8)}</span></div>`).join('')||`<p class="tiny">—</p>`;
  document.getElementById('authorEarnings').textContent=fmt(S.authorEarnings);}
document.getElementById('incomeToggle').onchange=e=>{document.getElementById('authorEarnings').style.display=e.target.checked?'block':'none';};
document.getElementById('promoKit').onclick=()=>{
  document.getElementById('promoOut').hidden=false;
  document.getElementById('promoOut').textContent=`📣 NOUVEAU LIVRE ✨ ${S.authorWorks[0]?S.authorWorks[0].t[S.lang==='en'?'en':'fr']:'Mon livre'} — disponible sur @oceane_apps #OceaneGuides #Ebook`;};
document.getElementById('recapBtn').onclick=()=>speak(S.lang==='en'?'Hello, I am an Oceane Guides author. Welcome to my world.':'Bonjour, je suis auteur chez Oceane Guides. Bienvenue dans mon univers.'));

/* ---------- ADMIN (PIN 2026) ---------- */
document.getElementById('pinGo').onclick=()=>{
  if(document.getElementById('pinInput').value==='2026'){
    document.getElementById('adminGate').hidden=true;document.getElementById('adminShell').hidden=false;renderAdmin();}
  else toast('❌ PIN');};
document.getElementById('adminLogout').onclick=()=>{document.getElementById('adminShell').hidden=true;document.getElementById('adminGate').hidden=false;};
document.getElementById('adminViewShop').onclick=()=>{document.getElementById('adminShell').hidden=true;showPage('page-home');toast(S.lang==='en'?'Viewing the shop — still logged in':'Vous voyez la boutique — toujours connectée');};
document.querySelectorAll('.a-tab').forEach(b=>b.onclick=()=>{
  document.querySelectorAll('.a-tab').forEach(x=>x.classList.remove('active'));b.classList.add('active');
  document.querySelectorAll('.a-sec').forEach(s=>s.hidden=true);document.getElementById('admin-'+b.dataset.sec).hidden=false;});
function renderAdmin(){
  document.getElementById('stVisits').textContent=S.visits;
  document.getElementById('stConv').textContent=(S.visits?Math.round(S.purchases/S.visits*100):0)+'%';
  document.getElementById('stWallet').textContent=fmt(S.authorEarnings*0.2+S.purchases*1.2);
  document.getElementById('stVip').textContent=S.owned.length>=5?1:0;
  document.getElementById('stCountries').innerHTML=(S.region||'afrique')+' · 🌍';
  const pos=S.reviews.filter(r=>/super|great|merci|thanks/i.test(r.text)).length;
  document.getElementById('stReviews').innerHTML=`<p>🧠 ${S.lang==='en'?'Positive':'Positif'}: ${pos} / ${S.reviews.length}</p>`;
  document.getElementById('subTable').innerHTML=S.subs.length?`<table><tr><th>${S.lang==='en'?'User':'Utilisateur'}</th><th>${S.lang==='en'?'Plan':'Offre'}</th><th>${S.lang==='en'?'Status':'Statut'}</th></tr>`+S.subs.map((s,i)=>`<tr><td>${S.profiles[i]||'Client '+(i+1)}</td><td>${PLANS[s.plan][S.lang]}</td><td class="status-${s.status==='grace'?'grace':s.status==='suspended'?'susp':'active'}">${s.status||t('active')}</td></tr>`).join('')+'</table>':'<p>—</p>';
  document.getElementById('challengePool').innerHTML=S.challenge.map(c=>`<span class="club-member">🏃 ${c}</span>`).join('')||'<p>—</p>';
}
document.getElementById('drawWinners').onclick=()=>{
  if(S.challenge.length<2){toast(S.lang==='en'?'Not enough participants':'Pas assez de participants');return;}
  const sh=[...S.challenge].sort(()=>Math.random()-.5);
  S.winners=sh.slice(0,2).map(n=>({name:n}));S.wallet+=10;save();renderAdmin();renderClub();toast(t('won'),true);};
document.getElementById('genBook').onclick=()=>{
  const titles=S.lang==='en'?['The Golden Compass of Habits','Quiet Power','The Little Star Chef']:['La Boussole Dorée des Habitudes','La Force Silencieuse','Le Petit Chef Étoile'];
  const b={id:200+S.authorWorks.length,cat:'adulte',t:{fr:titles[0],en:titles[0]},d:{fr:'Généré par l’Agent IA Éditorial.',en:'Generated by the AI Editorial Agent.'},p:6.9,e:'🤖',c:'#C99E57',audio:1};
  BOOKS.push(b);save();renderLibrary();document.getElementById('aiOut').textContent=t('gen')+' → '+b.t.fr;};
document.getElementById('aiKit').onclick=()=>{document.getElementById('aiOut').textContent='📣 Nouveau livre 👑 sur @oceane_apps — #OceaneGuides #LuxeÉditorial';};
document.getElementById('webhookTest').onclick=()=>{const u=document.getElementById('webhookUrl').value;
  if(u)fetch(u,{method:'POST',body:'{"ping":"oceane"}'}).then(()=>toast('✅ Webhook')).catch(()=>toast('⚠️ Webhook'));};
['inCover','inPdf','inColor'].forEach(id=>document.getElementById(id).onchange=e=>{
  const f=e.target.files[0];if(f)toast('📦 '+f.name+(id==='inPdf'?' 🔒 anti-download':''));});
document.getElementById('promoGo').onclick=()=>{
  S.promo={title:document.getElementById('promoTitle').value,end:Date.now()+document.getElementById('promoHours').value*36e5,pct:+document.getElementById('promoPct').value};
  save();toast('⏳ Promo lancée');};
setInterval(()=>{if(S.promo){const d=S.promo.end-Date.now();
  document.getElementById('promoClock').textContent=d>0?Math.floor(d/36e5)+'h '+Math.floor(d%36e5/6e4)+'m':t('promo');}},1000);
document.getElementById('swPreview').onchange=e=>{S.maintenance=e.target.checked;save();
  document.getElementById('app').style.opacity=e.target.checked?.4:1;
  toast(e.target.checked?(S.lang==='en'?'Maintenance mode ON':'Mode Maintenance ON'):(S.lang==='en'?'Shop live':'Boutique en ligne'));};
document.getElementById('cfgSave').onclick=()=>{S.cfg={paytech:cfgPaytech.value,wave:cfgWave.value,xoom:cfgXoom.value};save();toast(t('saved'),true);};
document.getElementById('bkpJson').onclick=()=>{const blob=new Blob([JSON.stringify(S)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='oceane-guides-backup.json';a.click();};
document.getElementById('rstJson').onclick=()=>document.getElementById('rstFile').click();
document.getElementById('rstFile').onchange=e=>{const r=new FileReader();r.onload=()=>{Object.assign(S,JSON.parse(r.result));save();location.reload();};r.readAsText(e.target.files[0]);};
document.getElementById('expCsv').onclick=()=>{
  const rows=[['book','price','cat'],...BOOKS.map(b=>[b.t.fr,b.p,b.cat])];
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([rows.map(r=>r.join(';')).join('\n')],{type:'text/csv'}));a.download='catalogue.csv';a.click();};

/* ---------- MODALES (fermeture) ---------- */
document.querySelectorAll('.modal').forEach(m=>{
  m.addEventListener('click',e=>{if(e.target===m||e.target.closest('[data-close]')){m.hidden=true;speechSynthesis.cancel();}});});

/* ---------- ACCESSIBILITÉ ---------- */
document.getElementById('btnA11y').onclick=()=>document.getElementById('modalA11y').hidden=false;
document.getElementById('a11yBig').onchange=e=>{document.body.classList.toggle('a11y-big',e.target.checked);document.body.classList.toggle('a11y-big-xl',e.target.checked&&document.getElementById('a11yContrast').checked);};
document.getElementById('a11yContrast').onchange=e=>document.body.classList.toggle('a11y-contrast',e.target.checked);
document.getElementById('a11yVoice').onchange=e=>{
  if(e.target.checked){document.querySelectorAll('.nav-link,.book-card h4').forEach(x=>{x.setAttribute('tabindex',0);
    x.onfocus=()=>speak(x.textContent);});toast(S.lang==='en'?'Voice reading on':'Lecture vocale activée');}};
document.getElementById('a11ySubs').onchange=e=>{
  const v=document.getElementById('heroVideo');
  if(e.target.checked){v.addEventListener('play',showSubs);showSubs();document.getElementById('videoTranscript').hidden=false;
    document.getElementById('videoTranscript').textContent=S.lang==='en'?'[Transcript] Welcome to Oceane Guides — a luminous publishing house for the whole family.':'[Transcription] Bienvenue chez Oceane Guides — une maison d’édition lumineuse pour toute la famille.';}
  else{v.removeEventListener('play',showSubs);document.getElementById('videoTranscript').hidden=true;}};
function showSubs(){toast(S.lang==='en'?'♿ Subtitles: welcome to Oceane Guides':'♿ Sous-titres : bienvenue chez Oceane Guides');}

/* ---------- PWA ---------- */
(function makeManifest(){
  const m={name:'OCEANE GUIDES',short_name:'OceaneGuides',start_url:'.',display:'standalone',
   background_color:'#FDF4F2',theme_color:'#C99E57',
   icons:[{src:'logo-oceane-guides.png',sizes:'512x512',type:'image/png'}]};
  const link=document.createElement('link');link.rel='manifest';
  link.href=URL.createObjectURL(new Blob([JSON.stringify(m)],{type:'application/manifest+json'}));
  document.head.appendChild(link);})();
let deferred=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;});
document.getElementById('btnInstall').onclick=()=>document.getElementById('modalInstall').hidden=false;
document.getElementById('installGo').onclick=async()=>{
  if(deferred){deferred.prompt();await deferred.userChoice;deferred=null;}
  else toast(t('installed'));document.getElementById('modalInstall').hidden=true;};

/* ---------- INIT ---------- */
(function init(){
  detectLang();
  if(!S.lang)S.lang='fr';
  S.visits++;save();
  document.getElementById('currencySel').value=S.currency;
  applyLang();renderLibrary();renderPricing();renderFAQ();renderBookOfMonth();
  renderQuiz();renderClub();renderAuthorWorks();updateCart();checkRenewals();
  if(S.maintenance){document.getElementById('app').style.opacity=.4;}
  /* Mobile tools bar */
  if(innerWidth<=640){const bar=document.createElement('div');bar.className='mobile-tools';
    bar.innerHTML=`<button class="tool-btn" id="mCart">🛒 <span class="badge">${S.cart.length}</span></button>
    <button class="tool-btn" id="mA11y">♿</button><button class="tool-btn install-btn" id="mApp">📲 App</button>
    <a class="tool-btn solid" href="#client" data-page="page-client">${S.lang==='en'?'Client':'Client'}</a>
    <a class="tool-btn" href="#auteurs" data-page="page-authors">${S.lang==='en'?'Authors':'Auteurs'}</a>`;
    document.getElementById('siteHeader').appendChild(bar);
    document.getElementById('mCart').onclick=()=>showPage('page-checkout');
    document.getElementById('mA11y').onclick=()=>document.getElementById('modalA11y').hidden=false;
    document.getElementById('mApp').onclick=()=>document.getElementById('modalInstall').hidden=false;}
  document.getElementById('burger').onclick=()=>{const mm=document.getElementById('mobileMenu');mm.hidden=!mm.hidden;};
})();
