// ============================================
// PUBLIC.JS - Logique de la vitrine publique
// ============================================

let currentProducts = [];
let currentCategory = 'all';

document.addEventListener('DOMContentLoaded', function() {
    initPublicSite();
});

function initPublicSite() {
    currentProducts = getProducts();
    displayCategories();
    displayProducts(currentProducts);
    displayPromo();
    displayPub();
    displaySettings();
    displayCurrentYear();
    updateClientUI();
}

// ========== CONNEXION CLIENT ==========
function openLoginModal() {
    document.getElementById('login-modal').classList.add('active');
    document.getElementById('client-email').focus();
}
function closeLoginModal() {
    document.getElementById('login-modal').classList.remove('active');
    document.getElementById('client-email').value = '';
    const err = document.getElementById('login-error');
    if (err) err.textContent = '';
}
function skipLogin() { closeLoginModal(); }

function clientLogin() {
    const email = document.getElementById('client-email').value.trim();
    const errorDiv = document.getElementById('login-error');
    if (!email || !email.includes('@') || !email.includes('.')) {
        if (errorDiv) errorDiv.textContent = '❌ Veuillez entrer un email valide';
        return;
    }
    setCurrentClient(email);
    closeLoginModal();
    updateClientUI();
    displayProducts(currentProducts);
    alert('✅ Bienvenue ' + email + ' ! Vous pouvez maintenant acheter.');
}
function clientLogout() {
    if (confirm('Se déconnecter ?')) {
        clearCurrentClient();
        updateClientUI();
        displayProducts(currentProducts);
    }
}
function updateClientUI() {
    const email = getCurrentClient();
    const banner = document.getElementById('client-banner');
    const span = document.getElementById('client-banner-email');
    const btn = document.getElementById('nav-login-btn');
    if (email) {
        if (banner) banner.style.display = 'block';
        if (span) span.textContent = email;
        if (btn) btn.textContent = '👤 ' + email.split('@')[0];
    } else {
        if (banner) banner.style.display = 'none';
        if (btn) btn.textContent = '🔐 Connexion';
    }
}

// ========== AFFICHAGE PRODUITS ==========
function displayProducts(products) {
    const container = document.getElementById('products-container');
    const noResults = document.getElementById('no-results');
    if (!container) return;
    container.innerHTML = '';
    if (products.length === 0) {
        container.style.display = 'none';
        if (noResults) noResults.style.display = 'block';
        return;
    }
    container.style.display = 'grid';
    if (noResults) noResults.style.display = 'none';
    products.forEach((p, i) => {
        const card = createProductCard(p);
        card.style.animationDelay = (i * 0.1) + 's';
        container.appendChild(card);
    });
}

function createProductCard(product) {
    const card = document.createElement('div');
    card.className = 'product-card';
    card.onclick = function() { window.location.href = 'product.html?id=' + product.id; };
    const badgeHTML = product.badge ? '<div class="product-badge">' + product.badge + '</div>' : '';
    const oldPriceHTML = product.oldPrice ? '<span class="old-price">' + product.oldPrice.toLocaleString() + ' FCFA</span>' : '';
    const imageHTML = product.productImage ? '<img src="' + product.productImage + '" alt="' + product.name + '" style="width:100%;height:200px;object-fit:cover;">' : (product.icon || '📦');
    const isLogged = getCurrentClient() !== null;
    card.innerHTML = `
        <div class="product-image">${imageHTML}${badgeHTML}</div>
        <div class="product-info">
            <h3>${product.name}</h3>
            <p class="description">${product.description || ''}</p>
            <p class="price">${product.price.toLocaleString()} FCFA ${oldPriceHTML}</p>
            <a href="product.html?id=${product.id}" class="btn-buy ${!isLogged ? 'btn-need-login' : ''}" onclick="event.stopPropagation();">
                ${isLogged ? '🛒 Voir le produit' : '🔐 S\'inscrire pour acheter'}
            </a>
        </div>
    `;
    return card;
}

// ========== CATÉGORIES ==========
function displayCategories() {
    const container = document.getElementById('categories-container');
    const filterSelect = document.getElementById('category-filter');
    const categories = getCategories();
    if (container) {
        container.innerHTML = '<button class="category-btn active" onclick="filterByCategoryBtn(\'all\', this)">📋 Tous</button>';
        categories.forEach(cat => {
            container.innerHTML += '<button class="category-btn" onclick="filterByCategoryBtn(\'' + cat.id + '\', this)">' + (cat.icon || '📂') + ' ' + cat.name + '</button>';
        });
    }
    if (filterSelect) {
        filterSelect.innerHTML = '<option value="all">Toutes les catégories</option>';
        categories.forEach(cat => {
            filterSelect.innerHTML += '<option value="' + cat.id + '">' + cat.name + '</option>';
        });
    }
}
function filterByCategoryBtn(catId, btn) {
    currentCategory = catId;
    document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
    if (btn) btn.classList.add('active');
    document.getElementById('category-filter').value = catId;
    applyFilters();
}
function filterByCategory() {
    currentCategory = document.getElementById('category-filter').value;
    document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
    const activeBtn = document.querySelector('.category-btn[onclick*="' + currentCategory + '"]');
    if (activeBtn) activeBtn.classList.add('active');
    applyFilters();
}
function applyFilters() {
    let filtered = [...currentProducts];
    if (currentCategory !== 'all') {
        filtered = filtered.filter(p => p.categoryId == currentCategory);
    }
    const search = document.getElementById('search-input').value.toLowerCase();
    if (search) {
        filtered = filtered.filter(p => p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search));
    }
    const sort = document.getElementById('sort-select').value;
    if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
    if (sort === 'name') filtered.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'newest') filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    displayProducts(filtered);
}

// ========== RECHERCHE ET TRI ==========
function filterProducts() { applyFilters(); }
function sortProducts() { applyFilters(); }

// ========== BANDEAUX ==========
function displayPromo() {
    const b = document.getElementById('promo-banner');
    if (!b) return;
    const p = getPromo();
    b.style.display = p.active && p.text ? 'block' : 'none';
    if (p.active && p.text) b.textContent = '🔥 ' + p.text + ' 🔥';
}
function displayPub() {
    const b = document.getElementById('pub-banner');
    if (!b) return;
    const p = getPub();
    b.style.display = p.active && p.text ? 'block' : 'none';
    if (p.active && p.text) b.textContent = '📣 ' + p.text;
}

// ========== RÉGLAGES ==========
function displaySettings() {
    const s = getSettings();
    document.getElementById('site-logo').innerHTML = '🛍️ <span>' + s.siteName + '</span>';
    document.getElementById('footer-name').textContent = s.siteName;
    const welcome = document.getElementById('welcome-message');
    if (welcome && s.welcomeMessage) welcome.innerHTML = '<p style="font-size:1.1rem; color:#666;">' + s.welcomeMessage + '</p>';
    document.documentElement.style.setProperty('--primary', s.primaryColor);
    document.documentElement.style.setProperty('--primary-hover', s.primaryColor + 'dd');
}

// ========== UTILITAIRES ==========
function scrollToProducts() {
    document.getElementById('products-section').scrollIntoView({ behavior: 'smooth' });
}
function scrollToCategories() {
    document.getElementById('categories-section').scrollIntoView({ behavior: 'smooth' });
}
function displayCurrentYear() {
    const el = document.getElementById('current-year');
    if (el) el.textContent = new Date().getFullYear();
}

document.addEventListener('click', function(e) {
    const modal = document.getElementById('login-modal');
    if (modal && e.target === modal) closeLoginModal();
});
document.addEventListener('keydown', function(e) {
    if (e.key === 'Enter') {
        const modal = document.getElementById('login-modal');
        if (modal && modal.classList.contains('active')) clientLogin();
    }
});