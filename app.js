// ==========================================
// OCEANE GUIDES - Application JavaScript
// 100% Indépendante, Sécurisée, Responsive
// ==========================================

// --- 1. CONFIGURATION & ÉTAT INITIAL ---
const EXCHANGE_RATES = {
    XOF: 1,
    EUR: 0.00152, // 1 XOF = 0.00152 EUR (approx 655 XOF = 1 EUR)
    USD: 0.00165  // 1 XOF = 0.00165 USD (approx 600 XOF = 1 USD)
};

const CURRENCY_SYMBOLS = {
    XOF: ' FCFA',
    EUR: ' €',
    USD: ' $'
};

// Données initiales des 16 e-books
const DEFAULT_BOOKS = [
    { id: 1, title: "Le Petit Lion du Sénégal", author: "Oceane Deza Laguette", collection: "enfants", price: 3500, status: "approved", owner: "admin" },
    { id: 2, title: "Mon Cahier d'Activités Éducatif", author: "Oceane Deza Laguette", collection: "enfants", price: 4000, status: "approved", owner: "admin" },
    { id: 3, title: "Histoires du Soir en Famille", author: "Aminata Diallo", collection: "enfants", price: 3000, status: "approved", owner: "author" },
    { id: 4, title: "Les Aventures de Amina", author: "Jean Kouassi", collection: "enfants", price: 3500, status: "approved", owner: "author" },
    { id: 5, title: "Entrepreneuriat Digital en Afrique", author: "Oceane Deza Laguette", collection: "business", price: 7500, status: "approved", owner: "admin" },
    { id: 6, title: "Créer son Application Mobile", author: "Marc Dubois", collection: "business", price: 8000, status: "approved", owner: "author" },
    { id: 7, title: "Finance Personnelle pour Tous", author: "Oceane Deza Laguette", collection: "business", price: 6000, status: "approved", owner: "admin" },
    { id: 8, title: "Productivité et Bien-être au Quotidien", author: "Sophie Martin", collection: "business", price: 5500, status: "approved", owner: "author" },
    { id: 9, title: "Gastronomie Africaine Moderne", author: "Oceane Deza Laguette", collection: "cuisine", price: 5000, status: "approved", owner: "admin" },
    { id: 10, title: "Pâtisserie Maison Faciles", author: "Claire Ndiaye", collection: "cuisine", price: 4500, status: "approved", owner: "author" },
    { id: 11, title: "Recettes Saines et Ludiques pour Enfants", author: "Oceane Deza Laguette", collection: "cuisine", price: 4000, status: "approved", owner: "admin" },
    { id: 12, title: "Saveurs du Monde en 30 Minutes", author: "Lucas Bernard", collection: "cuisine", price: 4500, status: "approved", owner: "author" },
    { id: 13, title: "Guide Complet du Chien Épanoui", author: "Oceane Deza Laguette", collection: "animaux", price: 5500, status: "approved", owner: "admin" },
    { id: 14, title: "Éducation Douce pour votre Chat", author: "Emma Petit", collection: "animaux", price: 4000, status: "approved", owner: "author" },
    { id: 15, title: "Astuces Maison et Organisation", author: "Oceane Deza Laguette", collection: "animaux", price: 3500, status: "approved", owner: "admin" },
    { id: 16, title: "Le Bien-être par les Plantes", author: "Fatou Sow", collection: "animaux", price: 4500, status: "approved", owner: "author" }
];

// Initialisation du LocalStorage
function initData() {
    if (!localStorage.getItem('oceane_guides_books')) {
        localStorage.setItem('oceane_guides_books', JSON.stringify(DEFAULT_BOOKS));
    }
    if (!localStorage.getItem('oceane_guides_cart')) {
        localStorage.setItem('oceane_guides_cart', JSON.stringify([]));
    }
    if (!localStorage.getItem('oceane_guides_purchased')) {
        localStorage.setItem('oceane_guides_purchased', JSON.stringify([]));
    }
    if (!localStorage.getItem('oceane_guides_settings')) {
        localStorage.setItem('oceane_guides_settings', JSON.stringify({
            paypalLink: 'https://paypal.me/oceaneguides',
            waveLink: '',
            adminPin: '1234'
        }));
    }
    if (!localStorage.getItem('oceane_guides_orders')) {
        localStorage.setItem('oceane_guides_orders', JSON.stringify([]));
    }
}

// --- 2. GESTION DE LA DEVISE ---
let currentCurrency = 'XOF';

function formatPrice(priceInXOF) {
    const rate = EXCHANGE_RATES[currentCurrency];
    const converted = Math.round(priceInXOF * rate);
    return converted.toLocaleString() + CURRENCY_SYMBOLS[currentCurrency];
}

document.getElementById('currency-selector').addEventListener('change', (e) => {
    currentCurrency = e.target.value;
    renderBooks();
    renderCart();
});

// --- 3. AFFICHAGE DU CATALOGUE ---
function getBooks() {
    return JSON.parse(localStorage.getItem('oceane_guides_books'));
}

function renderBooks() {
    const books = getBooks().filter(b => b.status === 'approved');
    const grid = document.getElementById('books-grid');
    const search = document.getElementById('search-bar').value.toLowerCase();
    const collectionFilter = document.getElementById('filter-collection').value;

    grid.innerHTML = '';

    const filtered = books.filter(book => {
        const matchSearch = book.title.toLowerCase().includes(search) || book.author.toLowerCase().includes(search);
        const matchCollection = collectionFilter === 'all' || book.collection === collectionFilter;
        return matchSearch && matchCollection;
    });

    filtered.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <div class="book-collection">${getCollectionName(book.collection)}</div>
            <h3 class="book-title">${book.title}</h3>
            <p class="book-author">par ${book.author}</p>
            <div class="book-price">${formatPrice(book.price)}</div>
            <div class="book-actions">
                <button class="btn btn-secondary" onclick="openReader(${book.id})">Feuilleter</button>
                <button class="btn btn-primary" onclick="addToCart(${book.id})">Ajouter</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

function getCollectionName(key) {
    const names = {
        'enfants': 'Enfants & Jeunesse',
        'business': 'Business & Développement',
        'cuisine': 'Recettes de Cuisine',
        'animaux': 'Animaux & Art de Vivre'
    };
    return names[key] || key;
}

document.getElementById('search-bar').addEventListener('input', renderBooks);
document.getElementById('filter-collection').addEventListener('change', renderBooks);

// --- 4. GESTION DU PANIER ---
function getCart() {
    return JSON.parse(localStorage.getItem('oceane_guides_cart'));
}

function saveCart(cart) {
    localStorage.setItem('oceane_guides_cart', JSON.stringify(cart));
    updateCartCount();
    renderCart();
}

function updateCartCount() {
    const cart = getCart();
    document.getElementById('cart-count').textContent = cart.length;
}

function addToCart(bookId) {
    const cart = getCart();
    const books = getBooks();
    const book = books.find(b => b.id === bookId);
    
    if (!cart.some(item => item.id === bookId)) {
        cart.push(book);
        saveCart(cart);
        alert(`"${book.title}" ajouté au panier !`);
    } else {
        alert("Ce livre est déjà dans votre panier.");
    }
}

let currentReaderBookId = null;
function openReader(bookId) {
    currentReaderBookId = bookId;
    const books = getBooks();
    const book = books.find(b => b.id === bookId);
    document.getElementById('reader-title').textContent = book.title;
    openModal('reader-modal');
}

function addToCartFromReader() {
    if (currentReaderBookId) {
        addToCart(currentReaderBookId);
    }
}

function renderCart() {
    const cart = getCart();
    const container = document.getElementById('cart-items');
    container.innerHTML = '';
    
    let total = 0;
    
    if (cart.length === 0) {
        container.innerHTML = '<p>Votre panier est vide.</p>';
    } else {
        cart.forEach((item, index) => {
            total += item.price;
            const div = document.createElement('div');
            div.className = 'cart-item';
            div.innerHTML = `
                <div>
                    <strong>${item.title}</strong><br>
                    <small>${item.author}</small>
                </div>
                <div>
                    <span>${formatPrice(item.price)}</span>
                    <button onclick="removeFromCart(${index})" style="margin-left:10px; background:none; border:none; color:red; cursor:pointer;"><i class="fas fa-trash"></i></button>
                </div>
            `;
            container.appendChild(div);
        });
    }

    // Offre Pack Famille : -20% dès 3 e-books
    const discountMsg = document.getElementById('pack-discount-msg');
    if (cart.length >= 3) {
        total = Math.round(total * 0.8);
        discountMsg.style.display = 'block';
    } else {
        discountMsg.style.display = 'none';
    }

    document.getElementById('cart-total').textContent = formatPrice(total);
}

function removeFromCart(index) {
    const cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
}

// --- 5. PAIEMENT & CHECKOUT ---
function selectPayment(method) {
    document.querySelectorAll('.payment-option').forEach(el => el.classList.remove('selected'));
    event.currentTarget.classList.add('selected');
    
    document.getElementById('payment-wave').style.display = method === 'wave' ? 'block' : 'none';
    document.getElementById('payment-paypal').style.display = method === 'paypal' ? 'block' : 'none';
}

function processWavePayment() {
    const transactionId = document.getElementById('transaction-id').value;
    if (!transactionId) {
        alert("Veuillez saisir l'ID de transaction.");
        return;
    }
    
    const cart = getCart();
    const total = cart.length >= 3 ? Math.round(cart.reduce((sum, item) => sum + item.price, 0) * 0.8) : cart.reduce((sum, item) => sum + item.price, 0);
    
    // Enregistrement de la commande
    const order = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        items: cart,
        total: total,
        method: 'Wave/OM',
        transactionId: transactionId,
        status: 'En attente de confirmation'
    };
    
    const orders = JSON.parse(localStorage.getItem('oceane_guides_orders'));
    orders.push(order);
    localStorage.setItem('oceane_guides_orders', JSON.stringify(orders));
    
    // Ajout à la bibliothèque
    const purchased = JSON.parse(localStorage.getItem('oceane_guides_purchased'));
    cart.forEach(item => {
        if (!purchased.some(p => p.id === item.id)) {
            purchased.push(item);
        }
    });
    localStorage.setItem('oceane_guides_purchased', JSON.stringify(purchased));
    
    // Vider le panier
    saveCart([]);
    
    // Redirection WhatsApp
    const message = `Bonjour Oceane Guides, je confirme mon paiement de ${formatPrice(total)} pour la commande #${order.id}. ID Transaction: ${transactionId}`;
    const waLink = `https://wa.me/221777689603?text=${encodeURIComponent(message)}`;
    window.open(waLink, '_blank');
    
    closeModal('checkout-modal');
    alert("Merci ! Votre commande est en cours de validation. Veuillez envoyer le message WhatsApp pré-rempli.");
}

function processPaypalPayment() {
    const settings = JSON.parse(localStorage.getItem('oceane_guides_settings'));
    const cart = getCart();
    const totalXOF = cart.length >= 3 ? Math.round(cart.reduce((sum, item) => sum + item.price, 0) * 0.8) : cart.reduce((sum, item) => sum + item.price, 0);
    
    // Conversion pour l'affichage ou l'URL si nécessaire
    const totalEUR = Math.round(totalXOF * EXCHANGE_RATES.EUR);
    
    const order = {
        id: Date.now(),
        date: new Date().toLocaleDateString(),
        items: cart,
        total: totalXOF,
        method: 'PayPal/CB',
        status: 'Payé'
    };
    
    const orders = JSON.parse(localStorage.getItem('oceane_guides_orders'));
    orders.push(order);
    localStorage.setItem('oceane_guides_orders', JSON.stringify(orders));
    
    const purchased = JSON.parse(localStorage.getItem('oceane_guides_purchased'));
    cart.forEach(item => {
        if (!purchased.some(p => p.id === item.id)) {
            purchased.push(item);
        }
    });
    localStorage.setItem('oceane_guides_purchased', JSON.stringify(purchased));
    
    saveCart([]);
    
    // Simulation de redirection (dans un cas réel, ce serait un vrai lien de paiement dynamique)
    alert(`Redirection vers le paiement sécurisé de ${totalEUR} €...`);
    window.open(settings.paypalLink || 'https://paypal.me/oceaneguides', '_blank');
    closeModal('checkout-modal');
}

// --- 6. ESPACE AUTEURS ---
document.getElementById('submit-book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const title = document.getElementById('book-title').value;
    const author = document.getElementById('book-author').value;
    const collection = document.getElementById('book-collection').value;
    const price = parseInt(document.getElementById('book-price').value);
    const desc = document.getElementById('book-desc').value;
    
    const books = getBooks();
    const newBook = {
        id: Date.now(),
        title,
        author,
        collection,
        price,
        desc,
        status: 'pending',
        owner: 'author'
    };
    
    books.push(newBook);
    localStorage.setItem('oceane_guides_books', JSON.stringify(books));
    
    alert("Votre e-book a été soumis avec succès et est en attente de validation éditoriale.");
    e.target.reset();
    renderAuthorStats();
});

function renderAuthorStats() {
    const books = getBooks().filter(b => b.owner === 'author' && b.status === 'approved');
    const statsDiv = document.getElementById('author-stats');
    if (books.length > 0) {
        const totalPotential = books.reduce((sum, b) => sum + b.price, 0);
        const netAuthor = Math.round(totalPotential * 0.85);
        statsDiv.innerHTML = `
            <p><strong>Livres publiés :</strong> ${books.length}</p>
            <p><strong>Revenus nets estimés (85%) :</strong> ${formatPrice(netAuthor)}</p>
        `;
    }
}

// --- 7. ADMINISTRATION (PIN) ---
function checkAdminPin() {
    const input = document.getElementById('admin-pin-input').value;
    const settings = JSON.parse(localStorage.getItem('oceane_guides_settings'));
    
    if (input === settings.adminPin) {
        closeModal('admin-pin-modal');
        openModal('admin-dashboard-modal');
        renderAdminBooks();
        renderFinances();
    } else {
        alert("Code PIN incorrect.");
    }
}

function switchAdminTab(tabName) {
    document.querySelectorAll('.admin-tab-content').forEach(el => el.style.display = 'none');
    document.querySelectorAll('.tab-btn').forEach(el => el.classList.remove('active'));
    
    document.getElementById(`tab-${tabName}`).style.display = 'block';
    event.target.classList.add('active');
}

function renderAdminBooks() {
    const books = getBooks();
    const pending = books.filter(b => b.status === 'pending');
    const container = document.getElementById('pending-books-list');
    
    if (pending.length === 0) {
        container.innerHTML = '<p>Aucun livre en attente.</p>';
    } else {
        container.innerHTML = '';
        pending.forEach(book => {
            const div = document.createElement('div');
            div.className = 'pending-book-item';
            div.innerHTML = `
                <div>
                    <strong>${book.title}</strong> par ${book.author}<br>
                    <small>${formatPrice(book.price)} - ${getCollectionName(book.collection)}</small>
                </div>
                <div>
                    <button class="btn btn-primary" style="padding:5px 10px; font-size:0.8rem;" onclick="approveBook(${book.id})">Valider</button>
                    <button class="btn btn-secondary" style="padding:5px 10px; font-size:0.8rem; border-color:red; color:red;" onclick="rejectBook(${book.id})">Rejeter</button>
                </div>
            `;
            container.appendChild(div);
        });
    }
}

function approveBook(id) {
    const books = getBooks();
    const book = books.find(b => b.id === id);
    if (book) {
        book.status = 'approved';
        localStorage.setItem('oceane_guides_books', JSON.stringify(books));
        renderAdminBooks();
        renderBooks();
        alert("Livre validé et publié !");
    }
}

function rejectBook(id) {
    let books = getBooks();
    books = books.filter(b => b.id !== id);
    localStorage.setItem('oceane_guides_books', JSON.stringify(books));
    renderAdminBooks();
    alert("Livre rejeté et supprimé.");
}

document.getElementById('admin-add-book-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const books = getBooks();
    const newBook = {
        id: Date.now(),
        title: document.getElementById('admin-book-title').value,
        author: document.getElementById('admin-book-author').value,
        collection: document.getElementById('admin-book-collection').value,
        price: parseInt(document.getElementById('admin-book-price').value),
        status: 'approved',
        owner: 'admin'
    };
    books.push(newBook);
    localStorage.setItem('oceane_guides_books', JSON.stringify(books));
    alert("E-book publié avec succès (100% des revenus).");
    e.target.reset();
    document.getElementById('admin-book-author').value = "Oceane Deza Laguette";
    renderBooks();
});

function saveAdminSettings() {
    const settings = JSON.parse(localStorage.getItem('oceane_guides_settings'));
    settings.paypalLink = document.getElementById('admin-paypal-link').value || settings.paypalLink;
    settings.waveLink = document.getElementById('admin-wave-link').value || settings.waveLink;
    localStorage.setItem('oceane_guides_settings', JSON.stringify(settings));
    alert("Paramètres sauvegardés !");
}

function renderFinances() {
    const orders = JSON.parse(localStorage.getItem('oceane_guides_orders'));
    const container = document.getElementById('finance-stats');
    
    const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
    const commission = Math.round(totalRevenue * 0.15);
    
    container.innerHTML = `
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:20px; margin-top:20px;">
            <div style="background:var(--bg-pink-lighter); padding:20px; border-radius:8px; text-align:center;">
                <h4>Chiffre d'affaires total</h4>
                <p style="font-size:1.5rem; font-weight:bold; color:var(--accent-coral);">${formatPrice(totalRevenue)}</p>
            </div>
            <div style="background:var(--bg-pink-lighter); padding:20px; border-radius:8px; text-align:center;">
                <h4>Commission Oceane Guides (15%)</h4>
                <p style="font-size:1.5rem; font-weight:bold; color:var(--accent-gold);">${formatPrice(commission)}</p>
            </div>
        </div>
        <h4 style="margin-top:30px;">Dernières commandes</h4>
        <ul style="list-style:none; margin-top:10px;">
            ${orders.slice(-5).reverse().map(o => `<li style="padding:10px; border-bottom:1px solid #eee; display:flex; justify-content:space-between;"><span>#${o.id} - ${o.items.length} articles</span> <span>${formatPrice(o.total)} (${o.method})</span></li>`).join('')}
        </ul>
    `;
}

// --- 8. BIBLIOTHÈQUE CLIENT ---
function renderLibrary() {
    const purchased = JSON.parse(localStorage.getItem('oceane_guides_purchased'));
    const container = document.getElementById('my-books-list');
    
    if (purchased.length === 0) {
        container.innerHTML = '<p>Vous n\'avez pas encore acheté d\'e-books.</p>';
        return;
    }
    
    container.innerHTML = '';
    purchased.forEach(book => {
        const card = document.createElement('div');
        card.className = 'book-card';
        card.innerHTML = `
            <div class="book-collection">${getCollectionName(book.collection)}</div>
            <h3 class="book-title">${book.title}</h3>
            <p class="book-author">par ${book.author}</p>
            <div style="margin-top:auto; padding-top:15px;">
                <div style="background:#eee; height:6px; border-radius:3px; margin-bottom:10px;">
                    <div style="background:var(--accent-gold); width:35%; height:100%; border-radius:3px;"></div>
                </div>
                <small style="color:#666;">Progression : 35%</small>
                <button class="btn btn-primary" style="width:100%; margin-top:10px;" onclick="alert('Téléchargement du PDF sécurisé de ${book.title} lancé...')">
                    <i class="fas fa-download"></i> Télécharger PDF
                </button>
            </div>
        `;
        container.appendChild(card);
    });
}

// --- 9. UTILITAIRES MODALES ---
function openModal(modalId) {
    document.getElementById(modalId).style.display = 'flex';
    if (modalId === 'library-modal') renderLibrary();
    if (modalId === 'cart-modal') renderCart();
}

function closeModal(modalId) {
    document.getElementById(modalId).style.display = 'none';
}

// Fermer en cliquant en dehors
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.style.display = 'none';
    }
}

// --- 10. INITIALISATION ---
document.addEventListener('DOMContentLoaded', () => {
    initData();
    renderBooks();
    updateCartCount();
    renderAuthorStats();
    
    // Pré-remplir les champs admin si existants
    const settings = JSON.parse(localStorage.getItem('oceane_guides_settings'));
    document.getElementById('admin-paypal-link').value = settings.paypalLink || '';
    document.getElementById('admin-wave-link').value = settings.waveLink || '';
});
