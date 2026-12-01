// État global de l'application
const AppState = {
  currentSection: 'accueil',
  cart: [],
  deferredPrompt: null,
  activeModal: null
};

// Initialisation au chargement du DOM
document.addEventListener('DOMContentLoaded', () => {
  initializeApp();
  setupEventListeners();
  setupModals();
  setupPWAInstall();
});

// Initialisation de l'application
function initializeApp() {
  console.log('OCEANE GUIDES - Application initialisée');
  
  // Charger le panier depuis localStorage
  const savedCart = localStorage.getItem('oceane_cart');
  if (savedCart) {
    AppState.cart = JSON.parse(savedCart);
    updateCartBadge();
  }
  
  // Afficher la section par défaut
  showSection('accueil');
}

// Configuration des écouteurs d'événements
function setupEventListeners() {
  // Navigation par onglets
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const section = e.target.dataset.section;
      if (section) {
        showSection(section);
      }
    });
  });
  
  // Panier
  const cartIcon = document.querySelector('.cart-icon');
  if (cartIcon) {
    cartIcon.addEventListener('click', () => {
      openModal('cart-modal');
    });
  }
  
  // Boutons d'ajout au panier
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const bookId = e.target.dataset.bookId;
      addToCart(bookId);
    });
  });
  
  // Cartes de livres - Ouvrir la liseuse
  document.querySelectorAll('.book-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.classList.contains('add-to-cart')) {
        const bookId = card.dataset.bookId;
        openReader(bookId);
      }
    });
  });
  
  // Boutons de la liseuse
  const readerPrevBtn = document.querySelector('.reader-prev');
  const readerNextBtn = document.querySelector('.reader-next');
  const readerCloseBtn = document.querySelector('.reader-close');
  
  if (readerPrevBtn) readerPrevBtn.addEventListener('click', prevPage);
  if (readerNextBtn) readerNextBtn.addEventListener('click', nextPage);
  if (readerCloseBtn) readerCloseBtn.addEventListener('click', () => closeModal('reader-modal'));
  
  // Contrôles audio
  const audioPlayBtn = document.querySelector('.audio-play');
  const audioPauseBtn = document.querySelector('.audio-pause');
  
  if (audioPlayBtn) audioPlayBtn.addEventListener('click', playAudio);
  if (audioPauseBtn) audioPauseBtn.addEventListener('click', pauseAudio);
  
  // Espace client
  const clientLoginBtn = document.querySelector('.client-login');
  if (clientLoginBtn) {
    clientLoginBtn.addEventListener('click', () => {
      openModal('login-modal');
    });
  }
  
  // Admin
  const adminBtn = document.querySelector('.admin-access');
  if (adminBtn) {
    adminBtn.addEventListener('click', () => {
      openModal('admin-modal');
    });
  }
}

// Configuration des modales - CORRECTION MAJEURE
function setupModals() {
  // Fermer toutes les modales au démarrage
  document.querySelectorAll('.modal').forEach(modal => {
    modal.classList.remove('active');
    modal.style.display = 'none';
  });
  
  // Boutons de fermeture (croix ×)
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const modal = e.target.closest('.modal');
      if (modal) {
        closeModal(modal.id);
      }
    });
  });
  
  // Clic sur le fond sombre pour fermer
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        closeModal(modal.id);
      }
    });
  });
  
  // Touche Échap pour fermer
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && AppState.activeModal) {
      closeModal(AppState.activeModal);
    }
  });
  
  // Bouton d'installation PWA
  const installBtn = document.querySelector('.install-button');
  if (installBtn) {
    installBtn.addEventListener('click', handlePWAInstall);
  }
}

// Ouvrir une modale
function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    // Fermer toute modale active d'abord
    if (AppState.activeModal) {
      closeModal(AppState.activeModal);
    }
    
    modal.classList.add('active');
    modal.style.display = 'flex';
    document.body.classList.add('modal-open');
    AppState.activeModal = modalId;
    
    console.log(`Modale ouverte: ${modalId}`);
  }
}

// Fermer une modale - CORRECTION MAJEURE
function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
    modal.style.display = 'none';
    document.body.classList.remove('modal-open');
    
    if (AppState.activeModal === modalId) {
      AppState.activeModal = null;
    }
    
    console.log(`Modale fermée: ${modalId}`);
  }
}

// Configuration PWA - CORRECTION MAJEURE
function setupPWAInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    AppState.deferredPrompt = e;
    console.log('beforeinstallprompt capturé');
    
    // Afficher le bouton d'installation si caché
    const installBtn = document.querySelector('.install-button');
    if (installBtn) {
      installBtn.style.display = 'block';
    }
  });
  
  window.addEventListener('appinstalled', () => {
    console.log('PWA installée avec succès');
    AppState.deferredPrompt = null;
    showConfirmation('Application installée avec succès !');
  });
}

// Gérer l'installation PWA - CORRECTION MAJEURE
function handlePWAInstall() {
  console.log('Bouton d\'installation cliqué');
  
  if (AppState.deferredPrompt) {
    // Déclencher l'installation native
    AppState.deferredPrompt.prompt();
    
    AppState.deferredPrompt.userChoice.then((choiceResult) => {
      if (choiceResult.outcome === 'accepted') {
        console.log('Installation acceptée');
        showConfirmation('Installation en cours...');
        closeModal('install-modal');
      } else {
        console.log('Installation refusée');
      }
      AppState.deferredPrompt = null;
    });
  } else {
    // Pas de beforeinstallprompt disponible
    console.log('beforeinstallprompt non disponible');
    showConfirmation('Raccourci prêt — suivez les 3 étapes ci-dessus sur votre navigateur');
    
    // Fermer la modale après 3 secondes
    setTimeout(() => {
      closeModal('install-modal');
    }, 3000);
  }
}

// Afficher un message de confirmation
function showConfirmation(message) {
  const confirmation = document.querySelector('.confirmation-message');
  if (confirmation) {
    confirmation.textContent = message;
    confirmation.classList.add('show');
    
    setTimeout(() => {
      confirmation.classList.remove('show');
    }, 5000);
  }
}

// Navigation entre sections
function showSection(sectionName) {
  // Masquer toutes les sections
  document.querySelectorAll('.section').forEach(section => {
    section.classList.remove('active');
  });
  
  // Désactiver tous les onglets
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  
  // Afficher la section demandée
  const targetSection = document.getElementById(sectionName);
  if (targetSection) {
    targetSection.classList.add('active');
  }
  
  // Activer l'onglet correspondant
  const targetTab = document.querySelector(`[data-section="${sectionName}"]`);
  if (targetTab) {
    targetTab.classList.add('active');
  }
  
  AppState.currentSection = sectionName;
  console.log(`Section affichée: ${sectionName}`);
}

// Gestion du panier
function addToCart(bookId) {
  const existingItem = AppState.cart.find(item => item.id === bookId);
  
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    AppState.cart.push({
      id: bookId,
      quantity: 1
    });
  }
  
  saveCart();
  updateCartBadge();
  showNotification('Livre ajouté au panier');
}

function removeFromCart(bookId) {
  AppState.cart = AppState.cart.filter(item => item.id !== bookId);
  saveCart();
  updateCartBadge();
  updateCartDisplay();
}

function saveCart() {
  localStorage.setItem('oceane_cart', JSON.stringify(AppState.cart));
}

function updateCartBadge() {
  const badge = document.querySelector('.cart-badge');
  if (badge) {
    const totalItems = AppState.cart.reduce((sum, item) => sum + item.quantity, 0);
    badge.textContent = totalItems;
    badge.style.display = totalItems > 0 ? 'flex' : 'none';
  }
}

function updateCartDisplay() {
  const cartItems = document.querySelector('.cart-items');
  if (cartItems) {
    cartItems.innerHTML = '';
    
    if (AppState.cart.length === 0) {
      cartItems.innerHTML = '<p>Votre panier est vide</p>';
      return;
    }
    
    AppState.cart.forEach(item => {
      const cartItem = document.createElement('div');
      cartItem.className = 'cart-item';
      cartItem.innerHTML = `
        <span>Livre ${item.id}</span>
        <span>Quantité: ${item.quantity}</span>
        <button class="btn btn-secondary" onclick="removeFromCart('${item.id}')">Supprimer</button>
      `;
      cartItems.appendChild(cartItem);
    });
  }
}

// Liseuse
let currentPage = 1;
const totalPages = 10;

function openReader(bookId) {
  currentPage = 1;
  updateReaderContent();
  openModal('reader-modal');
}

function updateReaderContent() {
  const readerContent = document.querySelector('.reader-content');
  if (readerContent) {
    readerContent.innerHTML = `
      <h2>Chapitre ${currentPage}</h2>
      <p>Contenu du livre - Page ${currentPage} sur ${totalPages}</p>
      <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.</p>
    `;
  }
  
  const pageInfo = document.querySelector('.page-info');
  if (pageInfo) {
    pageInfo.textContent = `Page ${currentPage} / ${totalPages}`;
  }
}

function nextPage() {
  if (currentPage < totalPages) {
    currentPage++;
    updateReaderContent();
  }
}

function prevPage() {
  if (currentPage > 1) {
    currentPage--;
    updateReaderContent();
  }
}

// Audio
let audioPlayer = null;

function playAudio() {
  if (!audioPlayer) {
    audioPlayer = new Audio();
    audioPlayer.src = 'sample-audio.mp3';
  }
  audioPlayer.play();
  console.log('Lecture audio démarrée');
}

function pauseAudio() {
  if (audioPlayer) {
    audioPlayer.pause();
    console.log('Lecture audio en pause');
  }
}

// Notifications
function showNotification(message) {
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--dore-champagne);
    color: white;
    padding: 1rem 2rem;
    border-radius: 8px;
    box-shadow: 0 4px 15px rgba(0,0,0,0.2);
    z-index: 10000;
    animation: slideInRight 0.3s ease;
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.style.animation = 'slideOutRight 0.3s ease';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

// Ajouter les animations CSS pour les notifications
const style = document.createElement('style');
style.textContent = `
  @keyframes slideInRight {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOutRight {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`;
document.head.appendChild(style);

// Export des fonctions pour utilisation globale
window.showSection = showSection;
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.openModal = openModal;
window.closeModal = closeModal;
window.nextPage = nextPage;
window.prevPage = prevPage;
window.playAudio = playAudio;
window.pauseAudio = pauseAudio;

console.log('OCEANE GUIDES - Tous les modules chargés');
