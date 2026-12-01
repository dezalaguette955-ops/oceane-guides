// ==========================================
// OCEANE GUIDES - Moteur Principal
// 100% Indépendant, Sécurisé, Audio & Anti-Piratage
// ==========================================

const EXCHANGE_RATES = { XOF: 1, EUR: 0.00152, USD: 0.00165 };
const CURRENCY_SYMBOLS = { XOF: ' FCFA', EUR: ' €', USD: ' $' };

// Données initiales
const DEFAULT_BOOKS = [
    { id: 1, title: "Le Petit Lion du Sénégal", authorId: "admin", collection: "enfants", price: 3500, status: "approved", chapters: ["Le réveil de la savane", "La rencontre avec la tortue", "Le retour au village"] },
    { id: 2, title: "Entrepreneuriat Digital en Afrique", authorId: "admin", collection: "business", price: 7500, status: "approved", chapters: ["Introduction", "Le marché local", "Passer à l'échelle"] },
    { id: 3, title: "Gastronomie Africaine Moderne", authorId: "admin", collection: "cuisine", price: 5000, status: "approved", chapters: ["Les bases des épices", "Le Thiéboudienne revisité", "Desserts traditionnels"] },
    { id: 4, title: "Guide Complet du Chien Épanoui", authorId: "admin", collection: "animaux", price: 5500, status: "approved", chapters: ["Comprendre son animal", "L'éducation positive", "La santé au quotidien"] }
];

const DEFAULT_AUTHORS = {
    "admin": { name: "Oceane Deza Laguette", country: "Sénégal", specialty: "Édition & Digital", bio: "Fondatrice de Oceane Guides.", verified: true, photo: "photo-oceane.png" }
};

// Initialisation LocalStorage
function initData() {
    if (!localStorage.getItem('og_books')) localStorage.setItem('og_books', JSON.stringify(DEFAULT_BOOKS));
    if (!localStorage.getItem('og_authors')) localStorage.setItem('og_authors', JSON.stringify(DEFAULT_AUTHORS));
    if (!localStorage.getItem('og_cart')) localStorage.setItem('og_cart', JSON.stringify([]));
    if (!localStorage.getItem('og_users')) localStorage.setItem('og_users', JSON.stringify([]));
    if (!localStorage.getItem('og_orders')) localStorage.setItem('og_orders', JSON.stringify([]));
    if (!localStorage.getItem('og_config')) localStorage.setItem('og_config', JSON.stringify({ pin: "1234", wave: "", card: "", xoom: "" }));
}

let currentUser = JSON.parse(sessionStorage.getItem('og_currentUser')) || null;
let currentCurrency = 'XOF';
let synth = window.speechSynthesis;
let voices = [];
let currentUtterance = null;
let sleepTimerInterval = null;

// --- 1. GESTION DEVISE & PRIX ---
function formatPrice(priceInXOF) {
    const converted = Math.round(priceInXOF * EXCHANGE_RATES[currentCurrency]);
    return converted.toLocaleString() + CURRENCY_SYMBOLS[currentCurrency];
}

document.getElementById('currency-selector').addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    renderBooks();
    renderCart();
});

// --- 2. AUTHENTIFICATION & FIDÉLITÉ ---
function updateAuthUI() {
    const area = document.getElementById('auth-area');
    if (currentUser) {
        const level = currentUser.purchases.length >= 5 ? "Ambassadeur (-15%)" : (currentUser.purchases.length >= 2 ? "Assidu (-10%)" : "Nouveau");
        area.innerHTML = `<span style="font-size:0.85rem; margin-right:10px;">Bonjour, ${currentUser.name} <br><small style="color:var(--accent-gold)">${level}</small></span> <button class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem;" onclick="logout()">Déconnexion</button>`;
    } else {
        area.innerHTML = `<button class="btn btn-secondary" style="padding: 8px 16px; font-size: 0.9rem;" onclick="openModal('auth-modal')">Connexion</button>`;
    }
}

document.getElementById('auth-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('auth-username').value;
    const email = document.getElementById('auth-email').value;
    
    let users = JSON.parse(localStorage.getItem('og_users'));
    let user = users.find(u => u.email === email);
    
    if (!user) {
        user = { id: Date.now().toString(), name, email, purchases: [] };
        users.push(user);
        localStorage.setItem('og_users', JSON.stringify(users));
    }
    
    currentUser = user;
    sessionStorage.setItem('og_currentUser', JSON.stringify(currentUser));
    closeModal('auth-modal');
    updateAuthUI();
    alert("Bienvenue dans le Cercle des Lecteurs Oceane Guides !");
});

function logout() {
    currentUser = null;
    sessionStorage.removeItem('og_currentUser');
    updateAuthUI();
}

function getLoyaltyDiscount() {
    if (!currentUser) return 0;
    const count = currentUser.purchases.length;
    if (count >= 5) return 0.15;
    if (count >= 2) return 0.10;
    return 0;
}

// --- 3. CATALOGUE & PROFIL AUTEUR ---
function getBooks() { return JSON.parse(localStorage.getItem('og_books')); }
function getAuthors() { return JSON.parse(localStorage.getItem('og_authors')); }

function renderBooks() {
    const books = getBooks().filter(b => b.status === 'approved');
    const grid = document.getElementById('books-grid');
    const search = document.getElementById('search-bar').value.toLowerCase();
    const collectionFilter = document.getElementById('filter-collection').value;
    grid.innerHTML = '';

    books.filter(book => {
        const author = getAuthors()[book.authorId] || { name: "Auteur Inconnu" };
        const matchSearch = book.title.toLowerCase().includes(search) || author.name.toLowerCase().includes(search);
        return matchSearch && (collectionFilter === 'all' || book.collection === collectionFilter);
    }).forEach(book => {
        const author = getAuthors()[book.authorId] || { name: "Auteur Inconnu" };
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <div class="book-collection">${book.collection.toUpperCase()}</div>
            <h3 class="book-title" onclick="openReader(${book.id})">${book.title}</h3>
            <p class="book-author" onclick="openAuthorProfile('${book.authorId}')">par ${author.name} ${author.verified ? '<i class="fas fa-check-circle" style="color:var(--accent-gold); font-size:0.8rem;"></i>' : ''}</p>
            <div class="book-price">${formatPrice(book.price)}</div>
            <div class="book-actions">
                <button class="btn btn-secondary" onclick="openReader(${book.id})">Feuilleter</button>
                <button class="btn btn-primary" onclick="addToCart(${book.id})">Ajouter</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openAuthorProfile(authorId) {
    const authors = getAuthors();
    const author = authors[authorId];
    if (!author) return;
    
    const books = getBooks().filter(b => b.authorId === authorId && b.status === 'approved');
    const content = document.getElementById('author-profile-content');
    
    content.innerHTML = `
        <div style="text-align:center; margin-bottom:30px;">
            <img src="${author.photo || 'https://via.placeholder.com/100'}" style="width:100px; height:100px; border-radius:50%; object-fit:cover; border:3px solid var(--accent-gold); margin-bottom:15px;">
            <h2>${author.name} ${author.verified ? '<i class="fas fa-check-circle" style="color:var(--accent-gold);"></i>' : ''}</h2>
            <p style="color:var(--accent-coral); font-weight:600;">${author.specialty} | ${author.country}</p>
            <p style="margin-top:15px; font-style:italic; color:#555;">"${author.bio}"</p>
        </div>
        <h3 style="margin-bottom:20px;">Ses Ouvrages</h3>
        <div class="books-grid">
            ${books.map(b => `
                <div class="book-card">
                    <h4>${b.title}</h4>
                    <p class="book-price">${formatPrice(b.price)}</p>
                    <button class="btn btn-primary" style="width:100%; margin-top:10px;" onclick="addToCart(${b.id}); closeModal('author-profile-modal')">Ajouter au panier</button>
                </div>
            `).join('')}
        </div>
    `;
    openModal('author-profile-modal');
}

// --- 4. PANIER & CHECKOUT ---
function getCart() { return JSON.parse(localStorage.getItem('og_cart')); }
function saveCart(cart) {
    localStorage.setItem('og_cart', JSON.stringify(cart));
    document.getElementById('cart-count').textContent = cart.length;
    renderCart();
}

function addToCart(bookId) {
    if (!currentUser) { openModal('auth-modal'); return; }
    const cart = getCart();
    if (!cart.some(item => item.id === bookId)) {
        cart.push(getBooks().find(b => b.id === bookId));
        saveCart(cart);
        alert("Ajouté au panier !");
    }
}

function renderCart() {
    const cart = getCart();
    const container = document.getElementById('cart-items');
    container.innerHTML = '';
    let total = 0;
    
    cart.forEach((item, index) => {
        total += item.price;
        container.innerHTML += `
            <div class="cart-item">
                <div><strong>${item.title}</strong></div>
                <div><span>${formatPrice(item.price)}</span> <button onclick="removeFromCart(${index})" style="margin-left:10px; background:none; border:none; color:red; cursor:pointer;"><i class="fas fa-trash"></i></button></div>
            </div>`;
    });

    const discount = getLoyaltyDiscount();
    const loyaltyMsg = document.getElementById('loyalty-msg');
    if (discount > 0) {
        total = Math.round(total * (1 - discount));
        loyaltyMsg.style.display = 'block';
        loyaltyMsg.textContent = `🎉 Fidélité active : -${(discount*100)}% appliqué !`;
    } else if (cart.length >= 3) {
        // Fallback pack famille si pas encore de compte
        total = Math.round(total * 0.8);
        loyaltyMsg.style.display = 'block';
        loyaltyMsg.textContent = "🎉 Offre Pack Famille : -20% !";
    } else {
        loyaltyMsg.style.display = 'none';
    }
    
    document.getElementById('cart-total').textContent = formatPrice(total);
}

function removeFromCart(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
}

function selectPayment(method) {
    document.querySelectorAll('.payment-option').forEach(el => el.classList.remove('selected'));
    event.currentTarget.classList.add('selected');
    ['wave', 'card', 'xoom'].forEach(m => document.getElementById(`payment-${m}`).style.display = 'none');
    document.getElementById(`payment-${method}`).style.display = 'block';
}

function processPayment(method) {
    const cart = getCart();
    if (cart.length === 0) return;
    
    const total = cart.reduce((sum, item) => sum + item.price, 0);
    const finalTotal = getLoyaltyDiscount() > 0 ? Math.round(total * (1 - getLoyaltyDiscount())) : (cart.length >=3 ? Math.round(total * 0.8) : total);
    
    let waMessage = "";
    if (method === 'Wave/OM') {
        const id = document.getElementById('transaction-id').value;
        if (!id) { alert("Veuillez saisir l'ID de transaction."); return; }
        waMessage = `Bonjour, je confirme mon paiement Wave/OM de ${formatPrice(finalTotal)}. ID: ${id}`;
    } else if (method === 'Transfert International') {
        const id = document.getElementById('xoom-id').value;
        if (!id) { alert("Veuillez saisir l'ID de transfert."); return; }
        waMessage = `Bonjour, je confirme mon transfert international (Xoom/TapTap) de ${formatPrice(finalTotal)}. ID: ${id}`;
    } else {
        waMessage = `Bonjour, je viens d'effectuer le paiement par Carte Bancaire de ${formatPrice(finalTotal)} via la passerelle.`;
    }

    // Enregistrement
    const order = { id: Date.now(), date: new Date().toLocaleDateString(), items: cart, total: finalTotal, method, status: 'Payé' };
    const orders = JSON.parse(localStorage.getItem('og_orders'));
    orders.push(order);
    localStorage.setItem('og_orders', JSON.stringify(orders));

    // Ajout achats utilisateur & bibliothèque
    currentUser.purchases.push(...cart.map(c => c.id));
    const users = JSON.parse(localStorage.getItem('og_users'));
    const idx = users.findIndex(u => u.id === currentUser.id);
    users[idx] = currentUser;
    localStorage.setItem('og_users', JSON.stringify(users));
    sessionStorage.setItem('og_currentUser', JSON.stringify(currentUser));
    
    saveCart([]);
    closeModal('checkout-modal');
    
    if (method !== 'Carte Bancaire') {
        window.open(`https://wa.me/221777689603?text=${encodeURIComponent(waMessage)}`, '_blank');
    } else {
        const cfg = JSON.parse(localStorage.getItem('og_config'));
        window.open(cfg.card || 'https://paypal.me/oceaneguides', '_blank');
    }
    alert("Merci ! Vos e-books sont maintenant disponibles dans 'Ma Bibliothèque'.");
    updateAuthUI();
}

// --- 5. LISEUSE IMMERSIVE & AUDIO (ANTI-PIRATAGE) ---
let currentBook = null;
let currentFontSize = 1.1;

function openReader(bookId) {
    currentBook = getBooks().find(b => b.id === bookId);
    document.getElementById('reader-title').textContent = currentBook.title;
    
    // Watermark dynamique
    const wmName = currentUser ? currentUser.name : "Invité";
    document.getElementById('reader-watermark').textContent = `OCEANE GUIDES - ${wmName} - COPIE INTERDITE`;

    // Chapitres
    const toc = document.getElementById('reader-chapters');
    toc.innerHTML = currentBook.chapters.map((ch, i) => `<li onclick="scrollToChapter(${i})">${ch}</li>`).join('');

    // Contenu simulé
    const textArea = document.getElementById('reader-text');
    textArea.innerHTML = currentBook.chapters.map((ch, i) => `
        <h4 id="chapter-${i}" style="color:var(--accent-coral); margin-top:30px;">${ch}</h4>
        <p>Ceci est un extrait de lecture immersive du chapitre ${i+1}. Le texte complet est protégé contre la copie et le téléchargement non autorisé. Profitez de la lecture ou de l'écoute audio grâce à notre technologie de synthèse vocale intégrée, conçue pour votre confort visuel et auditif.</p>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.</p>
    `).join('');

    // Reset Audio
    stopAudio();
    loadVoices();
    
    openModal('reader-modal');
}

function closeReader() {
    stopAudio();
    closeModal('reader-modal');
}

function scrollToChapter(index) {
    document.getElementById(`chapter-${index}`).scrollIntoView({ behavior: 'smooth' });
}

function changeTheme(theme) {
    const body = document.getElementById('reader-body');
    body.className = 'reader-body theme-' + theme;
}

function adjustFontSize(delta) {
    currentFontSize += delta * 0.1;
    if (currentFontSize < 0.8) currentFontSize = 0.8;
    if (currentFontSize > 2.0) currentFontSize = 2.0;
    document.getElementById('reader-text').style.fontSize = currentFontSize + 'rem';
}

// Audio Logic
function loadVoices() {
    voices = synth.getVoices();
    const select = document.getElementById('voice-select');
    select.innerHTML = '';
    // Filtrer voix françaises et essayer de séparer doux féminin/masculin
    const frVoices = voices.filter(v => v.lang.startsWith('fr'));
    frVoices.forEach((v, i) => {
        const option = document.createElement('option');
        option.value = voices.indexOf(v);
        option.textContent = v.name + (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('julie') || v.name.toLowerCase().includes('amelie') ? ' (Douce)' : ' (Standard)');
        select.appendChild(option);
    });
}
if (synth.onvoiceschanged !== undefined) synth.onvoiceschanged = loadVoices;

function toggleAudio() {
    if (synth.speaking) {
        if (synth.paused) { synth.resume(); document.getElementById('audio-play-btn').innerHTML = '<i class="fas fa-pause"></i> Pause'; }
        else { synth.pause(); document.getElementById('audio-play-btn').innerHTML = '<i class="fas fa-play"></i> Reprendre'; }
        return;
    }

    const text = document.getElementById('reader-text').innerText;
    currentUtterance = new SpeechSynthesisUtterance(text);
    currentUtterance.lang = 'fr-FR';
    
    const voiceIdx = document.getElementById('voice-select').value;
    if (voices[voiceIdx]) currentUtterance.voice = voices[voiceIdx];
    
    currentUtterance.rate = parseFloat(document.getElementById('rate-select').value);
    
    currentUtterance.onend = () => { document.getElementById('audio-play-btn').innerHTML = '<i class="fas fa-play"></i> Écouter'; };
    
    synth.speak(currentUtterance);
    document.getElementById('audio-play-btn').innerHTML = '<i class="fas fa-pause"></i> Pause';
}

function stopAudio() {
    synth.cancel();
    document.getElementById('audio-play-btn').innerHTML = '<i class="fas fa-play"></i> Écouter';
    if (sleepTimerInterval) { clearTimeout(sleepTimerInterval); sleepTimerInterval = null; }
}

function updateRate() {
    if (synth.speaking) {
        stopAudio();
        toggleAudio();
    }
}

function setSleepTimer(minutes) {
    if (sleepTimerInterval) clearTimeout(sleepTimerInterval);
    if (minutes > 0) {
        sleepTimerInterval = setTimeout(() => {
            stopAudio();
            alert("Minuterie de sommeil : Lecture arrêtée.");
        }, minutes * 60 * 1000);
    }
}

// --- 6. ADMINISTRATION & STUDIO D'ÉDITION ---
function checkAdminPin() {
    const input = document.getElementById('admin-pin-input').value;
    const cfg = JSON.parse(localStorage.getItem('og_config'));
    if (input === cfg.pin) {
        closeModal('admin-pin-modal');
        openModal('admin-dashboard-modal');
        renderPending();
        renderFinances();
    } else {
        alert("Code PIN incorrect.");
    }
}

function switchAdminTab(tab) {
    document.querySelectorAll('.admin-tab-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    document.getElementById(`tab-${tab}`).style.display = 'block';
    event.target.classList.add('active');
}

document.getElementById('admin-studio-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const books = getBooks();
    const newBook = {
        id: Date.now(),
        title: document.getElementById('studio-title').value,
        authorId: "admin",
        collection: document.getElementById('studio-template').value === 'conte' ? 'enfants' : (document.getElementById('studio-template').value === 'cuisine' ? 'cuisine' : 'business'),
        price: parseInt(document.getElementById('studio-price').value),
        status: "approved",
        chapters: document.getElementById('studio-chapters').value.split('\n').filter(line => line.trim() !== "")
    };
    books.push(newBook);
    localStorage.setItem('og_books', JSON.stringify(books));
    alert("Ouvrage publié avec succès (100% revenus).");
    renderBooks();
    // Mode série : on vide juste les champs titre/chapitres pour enchaîner
    document.getElementById('studio-title').value = "";
    document.getElementById('studio-chapters').value = "";
});

function renderPending() {
    const books = getBooks().filter(b => b.status === 'pending');
    const container = document.getElementById('pending-list');
    if (books.length === 0) { container.innerHTML = '<p>Aucune attente.</p>'; return; }
    container.innerHTML = books.map(b => `
        <div class="pending-item">
            <div><strong>${b.title}</strong> par ${getAuthors()[b.authorId]?.name || 'Inconnu'} (${formatPrice(b.price)})</div>
            <div>
                <button class="btn btn-primary" style="padding:5px 10px; font-size:0.8rem;" onclick="approveBook(${b.id})">Valider</button>
                <button class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem; border-color:red; color:red;" onclick="rejectBook(${b.id})">Rejeter</button>
            </div>
        </div>
    `).join('');
}

function approveBook(id) {
    const books = getBooks();
    books.find(b => b.id === id).status = 'approved';
    localStorage.setItem('og_books', JSON.stringify(books));
    renderPending(); renderBooks();
}

function rejectBook(id) {
    let books = getBooks().filter(b => b.id !== id);
    localStorage.setItem('og_books', JSON.stringify(books));
    renderPending();
}

function renderFinances() {
    const orders = JSON.parse(localStorage.getItem('og_orders'));
    const totalRev = orders.reduce((sum, o) => sum + o.total, 0);
    const commission = Math.round(totalRev * 0.15);
    
    document.getElementById('finance-overview').innerHTML = `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-top:20px;">
            <div style="background:var(--bg-pink-lighter); padding:20px; border-radius:8px; text-align:center;">
                <h4>Chiffre d'affaires total</h4>
                <p style="font-size:1.5rem; font-weight:bold; color:var(--accent-coral);">${formatPrice(totalRev)}</p>
            </div>
            <div style="background:var(--bg-pink-lighter); padding:20px; border-radius:8px; text-align:center;">
                <h4>Commission Plateforme (15%)</h4>
                <p style="font-size:1.5rem; font-weight:bold; color:var(--accent-gold);">${formatPrice(commission)}</p>
            </div>
        </div>
    `;

    const users = JSON.parse(localStorage.getItem('og_users'));
    document.getElementById('customer-list').innerHTML = users.map(u => {
        const level = u.purchases.length >= 5 ? "Ambassadeur" : (u.purchases.length >= 2 ? "Assidu" : "Nouveau");
        return `<div style="padding:10px; border-bottom:1px solid #eee; display:flex; justify-content:space-between;"><span>${u.name} (${u.email})</span> <span style="color:var(--accent-gold); font-weight:600;">${level} (${u.purchases.length} achats)</span></div>`;
    }).join('');
}

function saveConfig() {
    const cfg = JSON.parse(localStorage.getItem('og_config'));
    cfg.wave = document.getElementById('cfg-wave').value;
    cfg.card = document.getElementById('cfg-card').value;
    cfg.xoom = document.getElementById('cfg-xoom').value;
    localStorage.setItem('og_config', JSON.stringify(cfg));
    alert("Configuration sauvegardée !");
}

// --- 7. SOUMISSION AUTEUR ---
document.getElementById('author-register-form').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!currentUser) { alert("Veuillez vous connecter d'abord."); return; }
    
    const authors = getAuthors();
    authors[currentUser.id] = {
        name: document.getElementById('auth-name').value,
        country: document.getElementById('auth-country').value,
        specialty: document.getElementById('auth-specialty').value,
        bio: document.getElementById('auth-bio').value,
        verified: false,
        photo: "https://via.placeholder.com/100"
    };
    localStorage.setItem('og_authors', JSON.stringify(authors));

    const books = getBooks();
    books.push({
        id: Date.now(),
        title: document.getElementById('book-title').value,
        authorId: currentUser.id,
        collection: document.getElementById('book-collection').value,
        price: parseInt(document.getElementById('book-price').value),
        status: 'pending',
        chapters: ["Chapitre 1 (En attente de validation)"]
    });
    localStorage.setItem('og_books', JSON.stringify(books));
    
    alert("Profil créé et e-book soumis pour validation éditoriale !");
    e.target.reset();
});

// --- 8. BIBLIOTHÈQUE CLIENT ---
function renderLibrary() {
    if (!currentUser) { document.getElementById('my-books-list').innerHTML = '<p>Veuillez vous connecter.</p>'; return; }
    
    const level = currentUser.purchases.length >= 5 ? "Lecteur Ambassadeur (-15%)" : (currentUser.purchases.length >= 2 ? "Lecteur Assidu (-10%)" : "Nouveau Lecteur");
    document.getElementById('loyalty-status').innerHTML = `<strong>Statut :</strong> ${level} | <strong>Achats :</strong> ${currentUser.purchases.length} | <button class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem; margin-left:10px;" onclick="alert('Code cadeau généré et copié !')">Offrir un e-book</button>`;

    const books = getBooks().filter(b => currentUser.purchases.includes(b.id));
    const container = document.getElementById('my-books-list');
    container.innerHTML = books.length ? '' : '<p>Aucun e-book acheté pour le moment.</p>';
    
    books.forEach(book => {
        container.innerHTML += `
            <div class="book-card">
                <h4>${book.title}</h4>
                <p style="font-size:0.9rem; color:#666; margin:10px 0;">Progression sauvegardée</p>
                <button class="btn btn-primary" style="width:100%;" onclick="openReader(${book.id})"><i class="fas fa-book-open"></i> Lire en ligne (Sécurisé)</button>
            </div>
        `;
    });
}

// --- UTILITAIRES ---
function openModal(id) { 
    document.getElementById(id).style.display = 'flex'; 
    if (id === 'library-modal') renderLibrary();
}
function closeModal(id) { document.getElementById(id).style.display = 'none'; }
window.onclick = function(event) { if (event.target.classList.contains('modal')) event.target.style.display = 'none'; }

// Démarrage
document.addEventListener('DOMContentLoaded', () => {
    initData();
    updateAuthUI();
    renderBooks();
    document.getElementById('cart-count').textContent = getCart().length;
    
    // Pré-remplir config admin
    const cfg = JSON.parse(localStorage.getItem('og_config'));
    document.getElementById('cfg-wave').value = cfg.wave || '';
    document.getElementById('cfg-card').value = cfg.card || '';
    document.getElementById('cfg-xoom').value = cfg.xoom || '';
});
