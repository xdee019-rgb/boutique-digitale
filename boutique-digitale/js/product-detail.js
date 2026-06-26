// ============================================
// PRODUCT-DETAIL.JS - Page de détails produit
// ============================================

let currentProduct = null;
let currentReviews = [];
let lightboxImages = [];
let lightboxIndex = 0;

document.addEventListener('DOMContentLoaded', function() {
    loadProductDetail();
    displayPromo();
    displayPub();
    displaySettings();
    displayCurrentYear();
    updateClientUI();
});

// ========== CONNEXION CLIENT ==========
function openLoginModal() { document.getElementById('login-modal').classList.add('active'); }
function closeLoginModal() { document.getElementById('login-modal').classList.remove('active'); }
function skipLogin() { closeLoginModal(); }

function clientLogin() {
    const email = document.getElementById('client-email').value.trim();
    const err = document.getElementById('login-error');
    if (!email || !email.includes('@') || !email.includes('.')) {
        if (err) err.textContent = '❌ Email invalide';
        return;
    }
    setCurrentClient(email);
    closeLoginModal();
    updateClientUI();
    displayProductDetail();
    loadScreenshots();
    alert('✅ Connecté ! Vous pouvez maintenant acheter et commenter.');
}

function clientLogout() {
    clearCurrentClient();
    updateClientUI();
    displayProductDetail();
    loadScreenshots();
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

// ========== RÉGLAGES ==========
function displaySettings() {
    const s = getSettings();
    const logo = document.getElementById('site-logo');
    if (logo) logo.innerHTML = '🛍️ <span>' + s.siteName + '</span>';
    const footer = document.getElementById('footer-name');
    if (footer) footer.textContent = s.siteName;
}

// ========== CHARGER PRODUIT ==========
function loadProductDetail() {
    const params = new URLSearchParams(window.location.search);
    const productId = parseInt(params.get('id'));

    if (!productId) {
        document.getElementById('loading').innerHTML = '<p style="font-size:3rem;">❌</p><p>Produit non trouvé.</p><a href="index.html">Retour</a>';
        return;
    }

    const products = getProducts();
    currentProduct = products.find(p => p.id === productId);

    if (!currentProduct) {
        document.getElementById('loading').innerHTML = '<p style="font-size:3rem;">❌</p><p>Produit introuvable.</p><a href="index.html">Retour</a>';
        return;
    }

    currentReviews = getProductReviews(productId);
    displayProductDetail();
    displayRelatedProducts(products);
    loadScreenshots();
}

// ========== AFFICHAGE DÉTAILS ==========
function displayProductDetail() {
    const container = document.getElementById('product-details');
    const product = currentProduct;
    const isLogged = getCurrentClient() !== null;

    let economyHTML = '';
    if (product.oldPrice) {
        economyHTML = '<div class="economy">💰 Économisez ' + (product.oldPrice - product.price).toLocaleString() + ' FCFA</div>';
    }

    let badgeHTML = product.badge ? '<div class="badge">' + product.badge + '</div>' : '';
    let mainImageHTML = product.productImage ? '<img src="' + product.productImage + '" alt="' + product.name + '" style="max-width:200px; border-radius:12px;">' : '<span style="font-size:6rem;">' + (product.icon || '📦') + '</span>';

    // Screenshots
    let screenshotsHTML = '';
    if (product.screenshots && product.screenshots.length > 0) {
        screenshotsHTML = product.screenshots.map((img, i) =>
            '<div class="screenshot-thumb" onclick="openLightbox(' + i + ')">' +
            (img.dataUrl ? '<img src="' + img.dataUrl + '">' : '<span style="font-size:2rem;">📸</span>') +
            '</div>'
        ).join('');
    } else {
        screenshotsHTML = [1,2,3].map((_, i) =>
            '<div class="screenshot-thumb" onclick="openLightbox(' + i + ')"><span style="font-size:2rem;">📸</span></div>'
        ).join('');
    }

    // Bouton achat selon connexion
    let purchaseButtonHTML = '';
    if (isLogged) {
        purchaseButtonHTML = '<a href="' + product.link + '" target="_blank" rel="noopener" class="btn-purchase">🛒 Acheter sur Chariow</a>';
    } else {
        purchaseButtonHTML = '<a href="#" onclick="openLoginModal(); return false;" class="btn-purchase btn-need-login">🔐 S\'inscrire pour acheter</a>';
    }

    // Section avis
    let reviewsHTML = generateReviewsHTML();
    let addReviewHTML = '';
    if (isLogged) {
        addReviewHTML = `
            <div class="add-review-section">
                <h3>💬 Laisser un avis</h3>
                <form onsubmit="submitReview(event, ${product.id})">
                    <div class="form-group">
                        <label>Votre nom :</label>
                        <input type="text" id="reviewer-name" required>
                    </div>
                    <div class="form-group">
                        <label>Note :</label>
                        <div class="star-rating-input" id="star-rating">
                            <span class="star" onclick="setRating(1)">★</span>
                            <span class="star" onclick="setRating(2)">★</span>
                            <span class="star" onclick="setRating(3)">★</span>
                            <span class="star" onclick="setRating(4)">★</span>
                            <span class="star" onclick="setRating(5)">★</span>
                        </div>
                        <input type="hidden" id="review-rating" value="5">
                    </div>
                    <div class="form-group">
                        <label>Commentaire :</label>
                        <textarea id="review-text" rows="3" required></textarea>
                    </div>
                    <button type="submit" class="btn-submit">📝 Publier</button>
                </form>
            </div>
        `;
    } else {
        addReviewHTML = `
            <div class="add-review-section" style="text-align:center;">
                <p style="font-size:1.5rem;">🔒</p>
                <p><strong>Connectez-vous pour laisser un avis</strong></p>
                <button class="btn-submit" onclick="openLoginModal()" style="margin-top:1rem;">🔐 Se connecter</button>
            </div>
        `;
    }

    container.innerHTML = `
        <div class="product-detail-container">
            <div class="product-detail-header">
                <div class="product-icon">${mainImageHTML}</div>
                <h1>${product.name}</h1>
                ${badgeHTML}
            </div>
            <div class="product-detail-body">
                <div>
                    <div class="screenshots-section">
                        <h3>📸 Aperçus du produit</h3>
                        <div class="screenshots-grid">${screenshotsHTML}</div>
                    </div>
                    <div class="description-section">
                        <h3>📝 Description</h3>
                        <p>${product.description || 'Produit digital de qualité professionnelle.'}</p>
                        <ul class="features-list">
                            <li>Livraison instantanée par email</li>
                            <li>Accès à vie au produit</li>
                            <li>Support client inclus</li>
                            <li>Garantie satisfait ou remboursé</li>
                            <li>Format compatible tous appareils</li>
                        </ul>
                    </div>
                    <div class="reviews-section" id="reviews-section">${reviewsHTML}</div>
                    ${addReviewHTML}
                </div>
                <div>
                    <div class="purchase-section">
                        <p style="color:#999;">Prix</p>
                        <div class="price">${product.price.toLocaleString()} FCFA</div>
                        ${product.oldPrice ? '<div class="old-price">' + product.oldPrice.toLocaleString() + ' FCFA</div>' : ''}
                        ${economyHTML}
                        ${purchaseButtonHTML}
                        <p class="guarantee">
                            <span>🔒 Paiement sécurisé</span> | 
                            <span>📧 Livraison instantanée</span> | 
                            <span>✅ Garantie satisfait</span>
                        </p>
                    </div>
                </div>
            </div>
        </div>
    `;

    document.getElementById('loading').style.display = 'none';
    document.getElementById('related-products').style.display = 'block';
    setRating(5);
}

// ========== SCREENSHOTS / LIGHTBOX ==========
function loadScreenshots() {
    if (currentProduct.screenshots && currentProduct.screenshots.length > 0) {
        lightboxImages = currentProduct.screenshots.map(s => ({
            thumb: s.dataUrl || '📸',
            full: s.dataUrl || '📸',
            label: s.label || 'Screenshot'
        }));
    } else {
        lightboxImages = [
            { thumb: '📸', full: '📸', label: 'Aperçu 1' },
            { thumb: '🖼️', full: '🖼️', label: 'Aperçu 2' },
            { thumb: '🎯', full: '🎯', label: 'Aperçu 3' }
        ];
    }
}

function openLightbox(index) {
    lightboxIndex = index;
    const old = document.querySelector('.lightbox');
    if (old) old.remove();

    const img = lightboxImages[lightboxIndex];
    const lb = document.createElement('div');
    lb.className = 'lightbox active';
    lb.innerHTML = `
        <span class="close-lightbox" onclick="closeLightbox()">&times;</span>
        <span class="nav-lightbox prev" onclick="navigateLightbox(-1)">‹</span>
        <div style="text-align:center;">
            ${img.full && img.full.startsWith('data:') ? '<img src="' + img.full + '" style="max-width:90%; max-height:80vh; border-radius:12px;">' : '<span style="font-size:8rem;">' + img.full + '</span>'}
            <p style="color:white; margin-top:1rem;">${img.label}</p>
        </div>
        <span class="nav-lightbox next" onclick="navigateLightbox(1)">›</span>
    `;
    lb.addEventListener('click', function(e) { if (e.target === lb) closeLightbox(); });
    document.body.appendChild(lb);
}

function closeLightbox() {
    const lb = document.querySelector('.lightbox');
    if (lb) lb.remove();
}

function navigateLightbox(dir) {
    lightboxIndex = (lightboxIndex + dir + lightboxImages.length) % lightboxImages.length;
    closeLightbox();
    openLightbox(lightboxIndex);
}

// ========== AVIS ==========
function generateReviewsHTML() {
    if (currentReviews.length === 0) {
        return '<h3>⭐ Avis clients</h3><p style="color:#999; text-align:center; padding:2rem;">Aucun avis. Soyez le premier !</p>';
    }
    const total = currentReviews.reduce((s, r) => s + r.rating, 0);
    const average = (total / currentReviews.length).toFixed(1);
    const stars = '★'.repeat(Math.round(average)) + '☆'.repeat(5 - Math.round(average));

    return `
        <h3>⭐ Avis clients (${currentReviews.length})</h3>
        <div class="reviews-summary">
            <div>
                <div class="average-rating">${average}</div>
                <div class="stars-display">${stars}</div>
            </div>
        </div>
        ${currentReviews.slice().reverse().map(r => `
            <div class="review-card">
                <div class="review-header">
                    <strong>${r.name}</strong>
                    <span style="color:#999; font-size:0.85rem;">${new Date(r.date).toLocaleDateString('fr-FR')}</span>
                </div>
                <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</div>
                <p style="margin-top:0.5rem;">${r.text}</p>
                <p class="review-verified">✅ Achat vérifié</p>
            </div>
        `).join('')}
    `;
}

function setRating(r) {
    const hidden = document.getElementById('review-rating');
    if (hidden) hidden.value = r;
    document.querySelectorAll('#star-rating .star').forEach((s, i) => {
        s.classList.toggle('active', i < r);
    });
}

function submitReview(e, productId) {
    e.preventDefault();
    const review = {
        name: document.getElementById('reviewer-name').value.trim(),
        rating: parseInt(document.getElementById('review-rating').value),
        text: document.getElementById('review-text').value.trim(),
        date: new Date().toISOString()
    };
    if (!review.name || !review.text) { alert('Remplissez tous les champs.'); return; }
    
    currentReviews.push(review);
    saveProductReviews(productId, currentReviews);
    document.getElementById('reviews-section').innerHTML = generateReviewsHTML();
    document.getElementById('reviewer-name').value = '';
    document.getElementById('review-text').value = '';
    setRating(5);
    alert('✅ Avis publié ! Merci !');
}

// ========== PRODUITS SIMILAIRES ==========
function displayRelatedProducts(all) {
    const container = document.getElementById('related-container');
    const related = all.filter(p => p.id !== currentProduct.id).slice(0, 3);
    if (!container || related.length === 0) {
        document.getElementById('related-products').style.display = 'none';
        return;
    }
    container.innerHTML = related.map(p => `
        <div class="product-card" onclick="location.href='product.html?id=${p.id}'" style="cursor:pointer;">
            <div class="product-image">${p.productImage ? '<img src="'+p.productImage+'" style="width:100%;height:200px;object-fit:cover;">' : '<span style="font-size:4rem;">'+(p.icon||'📦')+'</span>'}</div>
            <div class="product-info">
                <h3>${p.name}</h3>
                <p class="price">${p.price.toLocaleString()} FCFA</p>
                <a href="product.html?id=${p.id}" class="btn-buy">Voir le produit</a>
            </div>
        </div>
    `).join('');
}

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

function displayCurrentYear() {
    const el = document.getElementById('current-year');
    if (el) el.textContent = new Date().getFullYear();
}

// Fermer avec Escape
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') closeLightbox();
});

// Fermer modal en cliquant dehors
document.addEventListener('click', function(e) {
    const modal = document.getElementById('login-modal');
    if (modal && e.target === modal) closeLoginModal();
});