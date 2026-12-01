// ==========================================
// OCEANE GUIDES - Moteur Haute Couture (Avec Promo & Compte à Rebours)
// ==========================================

const EXCHANGE_RATES = { XOF: 1, EUR: 0.00152, USD: 0.00165 };
const CURRENCY_SYMBOLS = { XOF: ' FCFA', EUR: ' €', USD: ' $' };

const DEFAULT_BOOKS = [
    { id: 1, title: "Le Petit Lion du Sénégal", authorId: "admin", collection: "enfants", price: 3500, promoPrice: 2450, promoEndDate: new Date(Date.now() + 48 * 60 * 60 * 1000).toISOString(), status: "approved", chapters: ["Le réveil de la savane", "La rencontre avec la tortue", "Le retour au village"] },
    { id: 2, title: "Entrepreneuriat Digital en Afrique", authorId: "admin", collection: "business", price: 7500, status: "approved", chapters: ["Introduction", "Le marché local", "Passer à l'échelle"] },
    { id: 3, title: "Gastronomie Africaine Moderne", authorId: "admin", collection: "cuisine", price: 5000, status: "approved", chapters: ["Les bases des épices", "Le Thiéboudienne revisité", "Desserts traditionnels"] },
    { id: 4, title: "Guide Complet du Chien Épanoui", authorId: "admin", collection: "animaux", price: 5500, status: "approved", chapters: ["Comprendre son animal", "L'éducation positive", "La santé au quotidien"] }
];

const DEFAULT_AUTHORS = {
    "admin": { name: "Oceane Deza Laguette", country: "Sénégal", specialty: "Édition & Digital", bio: "Fondatrice de Oceane Guides.", verified: true, photo: "photo-oceane.png" }
};

function initData() {
    if (!localStorage.getItem('og_books')) localStorage.setItem('og_books', JSON.stringify(DEFAULT_BOOKS));
    if (!localStorage.getItem('og_authors')) localStorage.setItem('og_authors', JSON.stringify(DEFAULT_AUTHORS));
    if (!localStorage.getItem('og_cart')) localStorage.setItem('og_cart', JSON.stringify([]));
    if (!localStorage.getItem('og_users')) localStorage.setItem('og_users', JSON.stringify([]));
    if (!localStorage.getItem('og_orders')) localStorage.setItem('og_orders', JSON.stringify([]));
    if (!localStorage.getItem('og_config')) localStorage.setItem('og_config', JSON.stringify({ pin: "1234", wave: "+221 71 131 48 27", card: "", xoom: "", emailSupport: "Oceaneguides@gmail.com", emailFounder: "dezalaguette@gmail.com", whatsapp: "221777689603" }));
}

let currentUser = JSON.parse(sessionStorage.getItem('og_currentUser')) || null;
let isAdmin = sessionStorage.getItem('og_isAdmin') === 'true';
let currentCurrency = 'XOF';
let synth = window.speechSynthesis;
let voices = [];
let currentUtterance = null;
let sleepTimerInterval = null;
let currentReaderBook = null;
let currentFontSize = 1.3;

// --- 1. DÉTECTION AUTOMATIQUE DEVISE ---
function detectLocalCurrency() {
    try {
        const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
        const lang = navigator.language;
        if (timeZone.includes('Africa/Dakar') || timeZone.includes('Africa/Abidjan') || lang.includes('wo')) currentCurrency = 'XOF';
        else if (timeZone.includes('Europe/') || lang.includes('fr-FR') || lang.includes('de') || lang.includes('es')) currentCurrency = 'EUR';
        else currentCurrency = 'USD';
    } catch (e) { currentCurrency = 'XOF'; }
    document.getElementById('currency-selector').value = currentCurrency;
}

function formatPrice(priceInXOF) {
    const converted = Math.round(priceInXOF * EXCHANGE_RATES[currentCurrency]);
    return converted.toLocaleString() + CURRENCY_SYMBOLS[currentCurrency];
}

document.getElementById('currency-selector').addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    renderBooks(); renderCart();
    if (currentUser) renderClientDashboard();
});

// --- 2. NAVIGATION PLEIN ÉCRAN ---
function navigateTo(viewId) {
    document.querySelectorAll('.view-section').forEach(el => { el.classList.remove('active'); if (el.id === 'view-reader') el.style.display = 'none'; });
    const target = document.getElementById(viewId);
    if (target) {
        if (viewId === 'view-reader') { target.style.display = 'flex'; target.classList.add('active'); } 
        else { target.classList.add('active'); }
        window.scrollTo(0, 0);
    }
    const adminBanner = document.getElementById('admin-banner');
    adminBanner.style.display = (isAdmin && viewId !== 'view-admin-login') ? 'block' : 'none';
    if (viewId === 'view-catalog') renderBooks();
    if (viewId === 'view-client') renderClientView();
    if (viewId === 'view-cart') renderCart();
    if (viewId === 'view-admin' && isAdmin) renderAdminDashboard();
}

function filterAndGo(collection) {
    document.getElementById('filter-collection').value = collection;
    navigateTo('view-catalog');
    renderBooks();
}

// --- 3. UTILISATEUR & FIDÉLITÉ ---
function renderClientView() {
    if (currentUser) {
        document.getElementById('client-auth-view').style.display = 'none';
        document.getElementById('client-dashboard-view').style.display = 'block';
        renderClientDashboard();
    } else {
        document.getElementById('client-auth-view').style.display = 'block';
        document.getElementById('client-dashboard-view').style.display = 'none';
    }
}

document.getElementById('client-login-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('client-name').value;
    const email = document.getElementById('client-email').value;
    let users = JSON.parse(localStorage.getItem('og_users'));
    let user = users.find(u => u.email === email);
    if (!user) { user = { id: Date.now().toString(), name, email, purchases: [] }; users.push(user); localStorage.setItem('og_users', JSON.stringify(users)); }
    currentUser = user;
    sessionStorage.setItem('og_currentUser', JSON.stringify(currentUser));
    renderClientView();
});

function logoutClient() { currentUser = null; sessionStorage.removeItem('og_currentUser'); renderClientView(); }

function getLoyaltyDiscount() {
    if (!currentUser) return 0;
    const count = currentUser.purchases.length;
    if (count >= 5) return 0.15;
    if (count >= 2) return 0.10;
    return 0;
}

function renderClientDashboard() {
    document.getElementById('client-display-name').textContent = currentUser.name;
    const count = currentUser.purchases.length;
    let level = "Nouveau Lecteur", discountText = "0% de réduction";
    if (count >= 5) { level = "Lecteur Ambassadeur"; discountText = "-15% sur votre panier"; }
    else if (count >= 2) { level = "Lecteur Assidu"; discountText = "-10% sur votre panier"; }
    document.getElementById('loyalty-badge-luxe').textContent = level;
    document.getElementById('loyalty-text').textContent = `${count} achat(s) effectué(s). Prochain palier : ${discountText}`;

    const books = getBooks().filter(b => currentUser.purchases.includes(b.id));
    const grid = document.getElementById('my-books-grid');
    grid.innerHTML = books.length ? '' : '<p style="text-align:center; padding:40px; color:#777;">Votre bibliothèque est vide.</p>';
    books.forEach(book => {
        grid.innerHTML += `<div class="book-card-luxe"><div class="book-collection-luxe">${book.collection.toUpperCase()}</div><h4 class="book-title-luxe">${book.title}</h4><button class="btn-luxe-primary" style="width:100%; margin-top:15px;" onclick="openReader(${book.id})"><i class="fas fa-book-open"></i> Lire en ligne (Sécurisé)</button></div>`;
    });
}

// --- 4. CATALOGUE, AUTEURS & PROMO LOGIC ---
function getBooks() { return JSON.parse(localStorage.getItem('og_books')); }
function getAuthors() { return JSON.parse(localStorage.getItem('og_authors')); }

function getActivePromo(book) {
    if (!book.promoPrice || !book.promoEndDate) return null;
    const now = new Date().getTime();
    const end = new Date(book.promoEndDate).getTime();
    if (now < end && book.promoPrice < book.price) {
        const discount = Math.round(((book.price - book.promoPrice) / book.price) * 100);
        return { price: book.promoPrice, discount, endTime: end };
    }
    return null;
}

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
        const promo = getActivePromo(book);
        const displayPrice = promo ? promo.price : book.price;
        
        let priceHTML = `<div class="book-price-luxe">${formatPrice(displayPrice)}</div>`;
        let promoHTML = '';
        
        if (promo) {
            promoHTML = `
                <div class="promo-badge">-${promo.discount}%</div>
                <div class="price-container">
                    <span class="old-price">${formatPrice(book.price)}</span>
                    <span class="book-price-luxe">${formatPrice(displayPrice)}</span>
                </div>
                <div class="countdown-timer" data-end="${promo.endTime}">
                    <i class="fas fa-clock"></i> <span class="countdown-display" id="countdown-${book.id}">Calcul...</span>
                </div>
            `;
        }

        const card = document.createElement('div');
        card.className = 'book-card-luxe';
        card.innerHTML = `
            ${promoHTML}
            <div class="book-collection-luxe">${book.collection.toUpperCase()}</div>
            <h3 class="book-title-luxe" onclick="openReader(${book.id})">${book.title}</h3>
            <p class="book-author-luxe" onclick="showAuthorProfile('${book.authorId}')">par ${author.name} ${author.verified ? '<i class="fas fa-check-circle" style="color:var(--gold); font-size:0.8rem;"></i>' : ''}</p>
            ${!promo ? `<div class="book-price-luxe">${formatPrice(displayPrice)}</div>` : ''}
            <div class="book-actions-luxe">
                <button class="btn-luxe-outline" onclick="openReader(${book.id})">Feuilleter</button>
                <button class="btn-luxe-primary" onclick="addToCart(${book.id})">Ajouter</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Compte à rebours en temps réel
setInterval(() => {
    document.querySelectorAll('.countdown-timer').forEach(timer => {
        const endTime = parseInt(timer.dataset.end);
        const now = new Date().getTime();
        const diff = endTime - now;
        const bookId = timer.querySelector('.countdown-display').id.replace('countdown-', '');
        
        if (diff <= 0) {
            timer.querySelector('.countdown-display').textContent = "Promotion terminée";
            // Re-render pour retirer l'UI promo et revenir au prix normal
            renderBooks(); renderCart();
        } else {
            const d = Math.floor(diff / (1000 * 60 * 60 * 24));
            const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
            const s = Math.floor((diff % (1000 * 60)) / 1000);
            timer.querySelector('.countdown-display').textContent = `${d}j : ${h}h : ${m}m : ${s}s`;
        }
    });
}, 1000);

function showAuthorProfile(authorId) {
    const author = getAuthors()[authorId];
    if (!author) return;
    alert(`Profil de ${author.name}\nSpécialité: ${author.specialty}\nPays: ${author.country}\n\n"${author.bio}"`);
}

document.getElementById('search-bar').addEventListener('input', renderBooks);
document.getElementById('filter-collection').addEventListener('change', renderBooks);

document.getElementById('author-profile-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const tempId = currentUser ? currentUser.id : "temp_" + Date.now();
    const authors = getAuthors();
    authors[tempId] = { name: document.getElementById('auth-name').value, country: document.getElementById('auth-country').value, specialty: document.getElementById('auth-specialty').value, bio: document.getElementById('auth-bio').value, verified: false, photo: "https://via.placeholder.com/100" };
    localStorage.setItem('og_authors', JSON.stringify(authors));
    alert("Profil auteur enregistré avec succès !");
});

document.getElementById('author-book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const tempId = currentUser ? currentUser.id : "temp_" + Date.now();
    const books = getBooks();
    books.push({ id: Date.now(), title: document.getElementById('book-title').value, authorId: tempId, collection: document.getElementById('book-collection').value, price: parseInt(document.getElementById('book-price').value), status: 'pending', chapters: ["Chapitre 1 (En attente de validation)"] });
    localStorage.setItem('og_books', JSON.stringify(books));
    alert("E-book soumis pour validation éditoriale.");
    e.target.reset();
});

function generateSnapBadge() { alert("Badge 'Snap' généré ! Copiez ce lien pour le partager sur vos réseaux : https://oceane-guides.com/author/" + (currentUser ? currentUser.id : 'new')); }

// --- 5. PANIER & CHECKOUT (Avec Prix Promo) ---
function getCart() { return JSON.parse(localStorage.getItem('og_cart')); }
function saveCart(cart) { localStorage.setItem('og_cart', JSON.stringify(cart)); document.getElementById('cart-count').textContent = cart.length; renderCart(); }

function addToCart(bookId) {
    if (!currentUser) { alert("Veuillez vous connecter dans 'Mon Espace' pour ajouter des livres."); navigateTo('view-client'); return; }
    const cart = getCart();
    if (!cart.some(item => item.id === bookId)) {
        cart.push(getBooks().find(b => b.id === bookId));
        saveCart(cart);
        alert("Ajouté au panier avec élégance.");
    }
}

function renderCart() {
    const cart = getCart();
    const container = document.getElementById('cart-items-container');
    container.innerHTML = '';
    let total = 0;
    
    cart.forEach((item, index) => {
        const promo = getActivePromo(item);
        const displayPrice = promo ? promo.price : item.price;
        total += displayPrice;
        
        let priceDisplay = `<div style="font-weight:700; color:var(--coral);">${formatPrice(displayPrice)}</div>`;
        if (promo) {
            priceDisplay = `<div style="text-decoration:line-through; color:#999; font-size:0.85rem;">${formatPrice(item.price)}</div><div style="font-weight:700; color:var(--coral);">${formatPrice(displayPrice)}</div>`;
        }

        container.innerHTML += `
            <div class="cart-item-luxe">
                <div><strong style="font-family:'Playfair Display', serif; font-size:1.1rem;">${item.title}</strong><br><small style="color:#777;">${getAuthors()[item.authorId]?.name || 'Auteur'}</small></div>
                <div style="text-align:right;">${priceDisplay}<button onclick="removeFromCart(${index})" style="background:none; border:none; color:#999; cursor:pointer; font-size:0.8rem; margin-top:5px;">Retirer</button></div>
            </div>`;
    });

    const discount = getLoyaltyDiscount();
    const discountDisplay = document.getElementById('loyalty-discount-display');
    if (discount > 0) {
        total = Math.round(total * (1 - discount));
        discountDisplay.textContent = `🎉 Fidélité active : -${(discount*100)}% appliqué !`;
    } else if (cart.length >= 3) {
        total = Math.round(total * 0.8);
        discountDisplay.textContent = "🎉 Offre Pack Famille : -20% !";
    } else {
        discountDisplay.textContent = "";
    }
    document.getElementById('cart-total-luxe').textContent = formatPrice(total);
}

function removeFromCart(index) { const cart = getCart(); cart.splice(index, 1); saveCart(cart); }

function selectPaymentMethod(method) {
    document.querySelectorAll('.payment-btn-luxe').forEach(el => el.classList.remove('selected'));
    event.currentTarget.classList.add('selected');
    ['wave', 'card', 'xoom'].forEach(m => document.getElementById(`payment-${m}-details`).style.display = 'none');
    document.getElementById(`payment-${method}-details`).style.display = 'block';
}

function processPayment(method) {
    const cart = getCart();
    if (cart.length === 0) return;
    
    // Calculer le total réel en tenant compte des promos dans le panier
    let totalXOF = 0;
    cart.forEach(item => { const promo = getActivePromo(item); totalXOF += (promo ? promo.price : item.price); });
    
    const discount = getLoyaltyDiscount();
    const finalTotal = discount > 0 ? Math.round(totalXOF * (1 - discount)) : (cart.length >=3 ? Math.round(totalXOF * 0.8) : totalXOF);
    
    let waMessage = "";
    const cfg = JSON.parse(localStorage.getItem('og_config'));
    
    if (method === 'Wave/OM') {
        const id = document.getElementById('wave-trans-id').value;
        if (!id) { alert("Veuillez saisir l'ID de transaction."); return; }
        waMessage = `Bonjour Oceane Guides, je confirme mon paiement Wave/OM de ${formatPrice(finalTotal)}. ID: ${id}`;
    } else if (method === 'Transfert International') {
        const id = document.getElementById('xoom-trans-id').value;
        if (!id) { alert("Veuillez saisir l'ID de transfert."); return; }
        waMessage = `Bonjour, je confirme mon transfert international de ${formatPrice(finalTotal)}. ID: ${id}`;
    } else {
        waMessage = `Bonjour, je viens d'effectuer le paiement par Carte Bancaire de ${formatPrice(finalTotal)} via la passerelle.`;
    }

    const order = { id: Date.now(), date: new Date().toLocaleDateString(), items: cart, total: finalTotal, method, status: 'Payé' };
    const orders = JSON.parse(localStorage.getItem('og_orders'));
    orders.push(order);
    localStorage.setItem('og_orders', JSON.stringify(orders));

    currentUser.purchases.push(...cart.map(c => c.id));
    const users = JSON.parse(localStorage.getItem('og_users'));
    const idx = users.findIndex(u => u.id === currentUser.id);
    users[idx] = currentUser;
    localStorage.setItem('og_users', JSON.stringify(users));
    sessionStorage.setItem('og_currentUser', JSON.stringify(currentUser));
    
    saveCart([]);
    if (method !== 'Carte Bancaire') window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(waMessage)}`, '_blank');
    else window.open(cfg.card || 'https://paypal.me/oceaneguides', '_blank');
    
    alert("Merci ! Vos e-books sont maintenant disponibles dans 'Mon Espace Lecteur'.");
    navigateTo('view-client');
}

// --- 6. LECTEUR IMMERSIF & AUDIO ---
function openReader(bookId) {
    currentReaderBook = getBooks().find(b => b.id === bookId);
    document.getElementById('reader-book-title').textContent = currentReaderBook.title;
    const wmName = currentUser ? currentUser.name : "Invité";
    document.getElementById('reader-watermark').textContent = `OCEANE GUIDES - ${wmName} - COPIE INTERDITE`;

    const toc = document.getElementById('reader-chapters-list');
    toc.innerHTML = currentReaderBook.chapters.map((ch, i) => `<li onclick="scrollToChapter(${i})">${ch}</li>`).join('');

    const textArea = document.getElementById('reader-text-content');
    textArea.innerHTML = currentReaderBook.chapters.map((ch, i) => `
        <h4 id="chapter-${i}" style="color:var(--coral); margin-top:40px; margin-bottom:20px; font-family:'Playfair Display', serif;">${ch}</h4>
        <p>Ceci est un extrait de lecture immersive du chapitre ${i+1}. Le texte complet est protégé contre la copie et le téléchargement non autorisé. Profitez de la lecture ou de l'écoute audio grâce à notre technologie de synthèse vocale intégrée.</p>
        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
    `).join('');

    stopAudio(); loadVoices(); navigateTo('view-reader');
}

function scrollToChapter(index) { document.getElementById(`chapter-${index}`).scrollIntoView({ behavior: 'smooth' }); }
function setReaderTheme(theme) { document.getElementById('reader-body').className = 'reader-body-luxe theme-' + theme; }
function changeReaderFontSize(delta) {
    currentFontSize += delta * 0.1;
    if (currentFontSize < 0.8) currentFontSize = 0.8;
    if (currentFontSize > 2.5) currentFontSize = 2.5;
    document.getElementById('reader-text-content').style.fontSize = currentFontSize + 'rem';
}

function loadVoices() {
    voices = synth.getVoices();
    const select = document.getElementById('voice-select');
    select.innerHTML = '';
    const frVoices = voices.filter(v => v.lang.startsWith('fr'));
    frVoices.forEach((v, i) => {
        const option = document.createElement('option');
        option.value = voices.indexOf(v);
        option.textContent = v.name + (v.name.toLowerCase().includes('female') || v.name.toLowerCase().includes('julie') ? ' (Douce)' : ' (Standard)');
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
    const text = document.getElementById('reader-text-content').innerText;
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
function updateAudioRate() { if (synth.speaking) { stopAudio(); toggleAudio(); } }
function setSleepTimer(minutes) {
    if (sleepTimerInterval) clearTimeout(sleepTimerInterval);
    if (minutes > 0) sleepTimerInterval = setTimeout(() => { stopAudio(); alert("Minuterie : Lecture arrêtée."); }, minutes * 60 * 1000);
}

document.addEventListener('keydown', function(e) {
    if (document.getElementById('view-reader').classList.contains('active')) {
        if ((e.ctrlKey || e.metaKey) && (e.key === 'c' || e.key === 'p' || e.key === 's')) {
            e.preventDefault(); alert("La copie et l'impression sont désactivées pour protéger les droits d'auteur.");
        }
    }
});

// --- 7. ADMINISTRATION ---
function checkAdminPin() {
    const input = document.getElementById('admin-pin-input').value;
    const cfg = JSON.parse(localStorage.getItem('og_config'));
    if (input === cfg.pin) {
        isAdmin = true; sessionStorage.setItem('og_isAdmin', 'true');
        document.getElementById('admin-pin-input').value = '';
        navigateTo('view-admin');
    } else { alert("Code PIN incorrect."); }
}

function logoutAdmin() { isAdmin = false; sessionStorage.removeItem('og_isAdmin'); navigateTo('view-home'); }

function switchAdminTab(tabId) {
    document.querySelectorAll('.admin-tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.admin-nav-btn').forEach(el => el.classList.remove('active'));
    document.getElementById(`admin-tab-${tabId}`).classList.add('active');
    event.currentTarget.classList.add('active');
    if (['overview', 'payouts', 'clients'].includes(tabId)) renderAdminDashboard();
}

function renderAdminDashboard() {
    const orders = JSON.parse(localStorage.getItem('og_orders'));
    const books = getBooks();
    const users = JSON.parse(localStorage.getItem('og_users'));
    const totalRev = orders.reduce((sum, o) => sum + o.total, 0);
    const commission = Math.round(totalRev * 0.15);
    const ownRevenue = totalRev - commission;

    document.getElementById('admin-stats-grid').innerHTML = `
        <div class="stat-card-luxe"><h4>Chiffre d'affaires Total</h4><div class="value">${formatPrice(totalRev)}</div></div>
        <div class="stat-card-luxe"><h4>Revenus Propres (100%)</h4><div class="value" style="color:var(--gold)">${formatPrice(ownRevenue)}</div></div>
        <div class="stat-card-luxe"><h4>Commissions (15%)</h4><div class="value">${formatPrice(commission)}</div></div>
        <div class="stat-card-luxe"><h4>Clients Inscrits</h4><div class="value">${users.length}</div></div>
    `;

    const pending = books.filter(b => b.status === 'pending');
    document.getElementById('admin-pending-list').innerHTML = pending.length ? pending.map(b => `
        <div class="pending-item-luxe">
            <div><strong>${b.title}</strong> par ${getAuthors()[b.authorId]?.name || 'Inconnu'} (${formatPrice(b.price)})</div>
            <div>
                <button class="btn-luxe-primary" style="padding:8px 15px; font-size:0.8rem;" onclick="approveBook(${b.id})">Valider</button>
                <button class="btn-luxe-outline" style="padding:8px 15px; font-size:0.8rem; border-color:red; color:red;" onclick="rejectBook(${b.id})">Rejeter</button>
            </div>
        </div>
    `).join('') : '<p>Aucune attente.</p>';

    const authorBooks = books.filter(b => b.status === 'approved' && b.authorId !== 'admin' && !b.authorId.startsWith('temp_'));
    document.getElementById('admin-payouts-list').innerHTML = authorBooks.length ? authorBooks.map(b => {
        const net = Math.round(b.price * 0.85);
        return `<div class="pending-item-luxe"><div><strong>${b.title}</strong> (${getAuthors()[b.authorId]?.name})</div><div style="color:var(--coral); font-weight:bold;">À reverser: ${formatPrice(net)} / vente</div></div>`;
    }).join('') : '<p>Aucun auteur externe validé pour le moment.</p>';

    document.getElementById('admin-clients-list').innerHTML = users.map(u => {
        const level = u.purchases.length >= 5 ? "Ambassadeur" : (u.purchases.length >= 2 ? "Assidu" : "Nouveau");
        return `<div class="client-item-luxe"><div><strong>${u.name}</strong> (${u.email})</div><div style="color:var(--gold); font-weight:600;">${level} (${u.purchases.length} achats)</div></div>`;
    }).join('');
    
    const cfg = JSON.parse(localStorage.getItem('og_config'));
    document.getElementById('cfg-card').value = cfg.card || '';
    document.getElementById('cfg-wave').value = cfg.wave || '+221 71 131 48 27';
    document.getElementById('cfg-xoom').value = cfg.xoom || '';
    document.getElementById('cfg-email-support').value = cfg.emailSupport || 'Oceaneguides@gmail.com';
    document.getElementById('cfg-email-founder').value = cfg.emailFounder || 'dezalaguette@gmail.com';
    document.getElementById('cfg-whatsapp').value = cfg.whatsapp || '221777689603';
}

document.getElementById('admin-studio-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const books = getBooks();
    const template = document.getElementById('studio-template').value;
    const price = parseInt(document.getElementById('studio-price').value);
    const promoPriceInput = document.getElementById('studio-promo-price').value;
    const duration = parseInt(document.getElementById('studio-promo-duration').value);
    
    let promoData = {};
    if (promoPriceInput && duration > 0) {
        const pPrice = parseInt(promoPriceInput);
        if (pPrice < price) {
            const endDate = new Date(Date.now() + duration * 60 * 60 * 1000).toISOString();
            promoData = { promoPrice: pPrice, promoEndDate: endDate };
        }
    }

    books.push({
        id: Date.now(), title: document.getElementById('studio-title').value, authorId: "admin",
        collection: template === 'conte' ? 'enfants' : (template === 'cuisine' ? 'cuisine' : 'business'),
        price: price, status: "approved",
        chapters: document.getElementById('studio-chapters').value.split('\n').filter(line => line.trim() !== ""),
        ...promoData
    });
    localStorage.setItem('og_books', JSON.stringify(books));
    alert("Ouvrage publié avec succès (100% revenus).");
    document.getElementById('studio-title').value = "";
    document.getElementById('studio-chapters').value = "";
    document.getElementById('studio-promo-price').value = "";
});

function approveBook(id) { const books = getBooks(); books.find(b => b.id === id).status = 'approved'; localStorage.setItem('og_books', JSON.stringify(books)); renderAdminDashboard(); }
function rejectBook(id) { let books = getBooks().filter(b => b.id !== id); localStorage.setItem('og_books', JSON.stringify(books)); renderAdminDashboard(); }

function saveAdminConfig() {
    const cfg = JSON.parse(localStorage.getItem('og_config'));
    cfg.card = document.getElementById('cfg-card').value;
    cfg.wave = document.getElementById('cfg-wave').value;
    cfg.xoom = document.getElementById('cfg-xoom').value;
    cfg.emailSupport = document.getElementById('cfg-email-support').value;
    cfg.emailFounder = document.getElementById('cfg-email-founder').value;
    cfg.whatsapp = document.getElementById('cfg-whatsapp').value;
    localStorage.setItem('og_config', JSON.stringify(cfg));
    alert("Configuration sauvegardée avec succès !");
}

function simulateAIAnalysis() {
    const res = document.getElementById('ai-analysis-result');
    res.style.display = 'block';
    res.innerHTML = "<i class='fas fa-spinner fa-spin'></i> Analyse en cours...";
    setTimeout(() => {
        res.innerHTML = "📊 <strong>Tendances détectées :</strong> Forte demande pour les 'Recettes de Cuisine Africaine Moderne' et les 'Guides d'Éducation Positive'. Les clients plébiscitent les promotions de 48h. Recommandation : Lancer une collection 'Bien-être en Famille' avec un prix d'appel promotionnel.";
    }, 1500);
}

function exportCSV() {
    const users = JSON.parse(localStorage.getItem('og_users'));
    let csvContent = "data:text/csv;charset=utf-8,Nom,Email,Achats,Statut\n";
    users.forEach(u => {
        const level = u.purchases.length >= 5 ? "Ambassadeur" : (u.purchases.length >= 2 ? "Assidu" : "Nouveau");
        csvContent += `${u.name},${u.email},${u.purchases.length},${level}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "clients_oceane_guides.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function toggleFaq(btn) {
    btn.classList.toggle('active');
    const answer = btn.nextElementSibling;
    answer.classList.toggle('open');
}

// --- INITIALISATION ---
document.addEventListener('DOMContentLoaded', () => {
    initData();
    detectLocalCurrency();
    navigateTo('view-home');
    document.getElementById('cart-count').textContent = getCart().length;
});
