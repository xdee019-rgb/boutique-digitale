// ============================================
// DATA.JS - Gestion des données et localStorage
// ============================================

const STORAGE_KEYS = {
    PRODUCTS: 'digishop_products',
    CATEGORIES: 'digishop_categories',
    PROMO: 'digishop_promo',
    PUB: 'digishop_pub',
    CLIENTS: 'digishop_clients',
    CURRENT_CLIENT: 'digishop_current_client',
    SETTINGS: 'digishop_settings'
};

const DEFAULT_CATEGORIES = [
    { id: 1, name: 'Trading', icon: '📊' },
    { id: 2, name: 'Crypto', icon: '💎' },
    { id: 3, name: 'Design', icon: '🎨' },
    { id: 4, name: 'Formation', icon: '📚' }
];

const DEFAULT_PRODUCTS = [
    { id: 1, categoryId: 1, name: 'Guide Trading Débutant', description: 'PDF complet de 50 pages pour maîtriser les bases du trading.', price: 5000, oldPrice: 10000, icon: '📊', badge: 'PROMO', link: 'https://chariow.com/test-1', createdAt: new Date().toISOString() },
    { id: 2, categoryId: 2, name: 'Formation Crypto Master', description: 'Formation vidéo complète sur les cryptomonnaies.', price: 15000, oldPrice: null, icon: '💎', badge: 'BESTSELLER', link: 'https://chariow.com/test-2', createdAt: new Date().toISOString() },
    { id: 3, categoryId: 3, name: 'Pack Icônes Pro 2024', description: '1000 icônes modernes pour vos projets web et mobile.', price: 3000, oldPrice: 6000, icon: '🎨', badge: '', link: 'https://chariow.com/test-3', createdAt: new Date().toISOString() }
];

const DEFAULT_PROMO = { text: '', active: false };
const DEFAULT_PUB = { text: '', active: false };
const DEFAULT_SETTINGS = {
    siteName: 'DigiShop',
    primaryColor: '#e94560',
    welcomeMessage: 'Bienvenue sur notre boutique de produits digitaux ! 🚀',
    contactEmail: '',
    phone: '',
    footerText: 'DigiShop - Tous droits réservés'
};

// ========== PRODUITS ==========
function getProducts() {
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return data ? JSON.parse(data) : [...DEFAULT_PRODUCTS];
}
function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

// ========== CATÉGORIES ==========
function getCategories() {
    const data = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
    return data ? JSON.parse(data) : [...DEFAULT_CATEGORIES];
}
function saveCategories(categories) {
    localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(categories));
}

// ========== PROMO ==========
function getPromo() {
    const data = localStorage.getItem(STORAGE_KEYS.PROMO);
    return data ? JSON.parse(data) : { ...DEFAULT_PROMO };
}
function savePromoData(promo) {
    localStorage.setItem(STORAGE_KEYS.PROMO, JSON.stringify(promo));
}

// ========== PUB ==========
function getPub() {
    const data = localStorage.getItem(STORAGE_KEYS.PUB);
    return data ? JSON.parse(data) : { ...DEFAULT_PUB };
}
function savePubData(pub) {
    localStorage.setItem(STORAGE_KEYS.PUB, JSON.stringify(pub));
}

// ========== CLIENTS ==========
function getClients() {
    const data = localStorage.getItem(STORAGE_KEYS.CLIENTS);
    return data ? JSON.parse(data) : [];
}
function saveClients(clients) {
    localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
}
function addClient(email) {
    const clients = getClients();
    const exists = clients.find(c => c.email === email);
    if (!exists) {
        clients.push({ email, firstVisit: new Date().toISOString(), lastVisit: new Date().toISOString(), visitCount: 1 });
    } else {
        exists.lastVisit = new Date().toISOString();
        exists.visitCount++;
    }
    saveClients(clients);
    return clients;
}

// ========== CLIENT ACTUEL ==========
function getCurrentClient() {
    return sessionStorage.getItem(STORAGE_KEYS.CURRENT_CLIENT);
}
function setCurrentClient(email) {
    sessionStorage.setItem(STORAGE_KEYS.CURRENT_CLIENT, email);
    addClient(email);
}
function clearCurrentClient() {
    sessionStorage.removeItem(STORAGE_KEYS.CURRENT_CLIENT);
}

// ========== RÉGLAGES ==========
function getSettings() {
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : { ...DEFAULT_SETTINGS };
}
function saveSettingsData(settings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
}

// ========== AVIS ==========
function getProductReviews(productId) {
    const all = JSON.parse(localStorage.getItem('digishop_reviews')) || {};
    return all[productId] || [];
}
function saveProductReviews(productId, reviews) {
    const all = JSON.parse(localStorage.getItem('digishop_reviews')) || {};
    all[productId] = reviews;
    localStorage.setItem('digishop_reviews', JSON.stringify(all));
}

// ========== RESET ==========
function resetAllToDefaults() {
    saveProducts([...DEFAULT_PRODUCTS]);
    saveCategories([...DEFAULT_CATEGORIES]);
    savePromoData({ ...DEFAULT_PROMO });
    savePubData({ ...DEFAULT_PUB });
    saveSettingsData({ ...DEFAULT_SETTINGS });
}