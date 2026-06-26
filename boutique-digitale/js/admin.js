// ============================================
// ADMIN.JS - Logique de l'administration
// ============================================

const ADMIN_PASSWORD = 'fidel2010';
let currentProducts = [];
let currentCategories = [];

// ========== INITIALISATION ==========
document.addEventListener('DOMContentLoaded', function() {
    if (sessionStorage.getItem('digishop_admin_session') === 'true') {
        showAdminPanel();
        loadAllData();
    }
});

// ========== CONNEXION / DÉCONNEXION ==========
function loginAdmin() {
    const password = document.getElementById('admin-password').value;
    const errorDiv = document.getElementById('login-error');
    
    if (password === ADMIN_PASSWORD) {
        sessionStorage.setItem('digishop_admin_session', 'true');
        document.getElementById('login-screen').style.display = 'none';
        document.getElementById('admin-panel').style.display = 'block';
        if (errorDiv) errorDiv.textContent = '';
        loadAllData();
    } else {
        if (errorDiv) errorDiv.textContent = '❌ Mot de passe incorrect !';
    }
}

function logoutAdmin() {
    sessionStorage.removeItem('digishop_admin_session');
    document.getElementById('login-screen').style.display = 'flex';
    document.getElementById('admin-panel').style.display = 'none';
    document.getElementById('admin-password').value = '';
}

function showAdminPanel() {
    document.getElementById('login-screen').style.display = 'none';
    document.getElementById('admin-panel').style.display = 'block';
}

// ========== ONGLETS ==========
function switchTab(tabName) {
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.admin-tab-content').forEach(c => c.classList.remove('active'));
    
    const tabBtn = document.querySelector('.admin-tab[onclick*="' + tabName + '"]');
    if (tabBtn) tabBtn.classList.add('active');
    
    const tabContent = document.getElementById('tab-' + tabName);
    if (tabContent) tabContent.classList.add('active');
}

// ========== CHARGEMENT ==========
function loadAllData() {
    currentProducts = getProducts();
    currentCategories = getCategories();
    
    // Promo
    const promo = getPromo();
    document.getElementById('promo-text').value = promo.text || '';
    document.getElementById('promo-active').value = promo.active ? 'true' : 'false';
    
    // Pub
    const pub = getPub();
    document.getElementById('pub-text').value = pub.text || '';
    document.getElementById('pub-active').value = pub.active ? 'true' : 'false';
    
    // Réglages
    const settings = getSettings();
    document.getElementById('setting-site-name').value = settings.siteName || '';
    document.getElementById('setting-primary-color').value = settings.primaryColor || '#e94560';
    document.getElementById('setting-welcome-message').value = settings.welcomeMessage || '';
    document.getElementById('setting-contact-email').value = settings.contactEmail || '';
    document.getElementById('setting-phone').value = settings.phone || '';
    document.getElementById('setting-footer-text').value = settings.footerText || '';
    
    refreshProductList();
    refreshCategoryList();
    refreshClientList();
    loadCategorySelect();
}

// ========== SAUVEGARDES ==========
function savePromo() {
    savePromoData({
        text: document.getElementById('promo-text').value,
        active: document.getElementById('promo-active').value === 'true'
    });
    alert('✅ Promo sauvegardée !');
}

function savePub() {
    savePubData({
        text: document.getElementById('pub-text').value,
        active: document.getElementById('pub-active').value === 'true'
    });
    alert('✅ Pub sauvegardée !');
}

function saveSettings() {
    saveSettingsData({
        siteName: document.getElementById('setting-site-name').value,
        primaryColor: document.getElementById('setting-primary-color').value,
        welcomeMessage: document.getElementById('setting-welcome-message').value,
        contactEmail: document.getElementById('setting-contact-email').value,
        phone: document.getElementById('setting-phone').value,
        footerText: document.getElementById('setting-footer-text').value
    });
    alert('✅ Réglages sauvegardés !');
}

// ========== PRODUITS ==========
function loadCategorySelect() {
    const select = document.getElementById('prod-category');
    if (!select) return;
    select.innerHTML = '<option value="">Aucune</option>';
    currentCategories.forEach(cat => {
        select.innerHTML += '<option value="' + cat.id + '">' + (cat.icon || '') + ' ' + cat.name + '</option>';
    });
}

function saveProduct() {
    const name = document.getElementById('prod-name').value.trim();
    const price = parseInt(document.getElementById('prod-price').value);
    const link = document.getElementById('prod-link').value.trim();

    if (!name || !price || !link) {
        alert('❌ Remplissez les champs obligatoires (*)');
        return;
    }

    const product = {
        id: Date.now(),
        categoryId: document.getElementById('prod-category').value ? parseInt(document.getElementById('prod-category').value) : null,
        name: name,
        description: document.getElementById('prod-desc').value.trim(),
        price: price,
        oldPrice: document.getElementById('prod-old-price').value ? parseInt(document.getElementById('prod-old-price').value) : null,
        icon: document.getElementById('prod-icon').value || '📦',
        badge: document.getElementById('prod-badge').value,
        link: link,
        createdAt: new Date().toISOString()
    };

    const editIndex = parseInt(document.getElementById('edit-index').value);
    if (editIndex >= 0) {
        product.id = currentProducts[editIndex].id;
        product.createdAt = currentProducts[editIndex].createdAt;
        currentProducts[editIndex] = product;
    } else {
        currentProducts.push(product);
    }

    saveProducts(currentProducts);
    refreshProductList();
    clearProductForm();
    alert('✅ Produit sauvegardé !');
}

function clearProductForm() {
    ['prod-name','prod-desc','prod-price','prod-old-price','prod-icon','prod-badge','prod-link'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
    document.getElementById('prod-category').value = '';
    document.getElementById('edit-index').value = '-1';
    document.getElementById('form-title').textContent = '➕ Ajouter un Produit';
    document.getElementById('btn-cancel-edit').style.display = 'none';
}

function cancelEdit() { clearProductForm(); }

function refreshProductList() {
    const list = document.getElementById('admin-products-list');
    const count = document.getElementById('product-count');
    if (count) count.textContent = currentProducts.length;
    if (!list) return;

    if (currentProducts.length === 0) {
        list.innerHTML = '<p style="text-align:center; color:#999; padding:2rem;">Aucun produit.</p>';
        return;
    }

    list.innerHTML = '';
    currentProducts.forEach((p, i) => {
        const cat = currentCategories.find(c => c.id === p.categoryId);
        const catName = cat ? cat.name : 'Sans catégorie';
        const div = document.createElement('div');
        div.style.cssText = 'display:flex; justify-content:space-between; align-items:center; padding:12px; border:1px solid #eee; border-radius:8px; margin-bottom:8px; background:#fafafa; flex-wrap:wrap; gap:10px;';
        div.innerHTML = `
            <div>
                <strong>${p.icon || '📦'} ${p.name}</strong>
                <span style="font-size:0.8rem; color:#999; margin-left:8px;">[${catName}]</span>
                <span style="color:var(--primary); margin-left:10px; font-weight:bold;">${p.price.toLocaleString()} FCFA</span>
                ${p.badge ? '<span style="background:var(--primary); color:white; padding:2px 8px; border-radius:10px; font-size:0.7rem; margin-left:5px;">'+p.badge+'</span>' : ''}
            </div>
            <div style="display:flex; gap:8px;">
                <button onclick="editProduct(${i})" style="background:#ffa500; color:white; border:none; padding:6px 12px; border-radius:5px; cursor:pointer;">✏️</button>
                <button onclick="deleteProduct(${i})" style="background:#ff4444; color:white; border:none; padding:6px 12px; border-radius:5px; cursor:pointer;">🗑️</button>
            </div>
        `;
        list.appendChild(div);
    });
}

function editProduct(index) {
    const p = currentProducts[index];
    document.getElementById('prod-name').value = p.name;
    document.getElementById('prod-category').value = p.categoryId || '';
    document.getElementById('prod-desc').value = p.description || '';
    document.getElementById('prod-price').value = p.price;
    document.getElementById('prod-old-price').value = p.oldPrice || '';
    document.getElementById('prod-icon').value = p.icon || '';
    document.getElementById('prod-badge').value = p.badge || '';
    document.getElementById('prod-link').value = p.link;
    document.getElementById('edit-index').value = index;
    document.getElementById('form-title').textContent = '✏️ Modifier le Produit';
    document.getElementById('btn-cancel-edit').style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function deleteProduct(index) {
    if (confirm('Supprimer "' + currentProducts[index].name + '" ?')) {
        currentProducts.splice(index, 1);
        saveProducts(currentProducts);
        refreshProductList();
    }
}

// ========== CATÉGORIES ==========
function saveCategory() {
    const name = document.getElementById('cat-name').value.trim();
    const icon = document.getElementById('cat-icon').value || '📂';
    if (!name) { alert('❌ Donnez un nom à la catégorie'); return; }
    
    currentCategories.push({ id: Date.now(), name: name, icon: icon });
    saveCategories(currentCategories);
    refreshCategoryList();
    loadCategorySelect();
    document.getElementById('cat-name').value = '';
    document.getElementById('cat-icon').value = '';
    alert('✅ Catégorie ajoutée !');
}

function refreshCategoryList() {
    const list = document.getElementById('admin-categories-list');
    const count = document.getElementById('category-count');
    if (count) count.textContent = currentCategories.length;
    if (!list) return;

    if (currentCategories.length === 0) {
        list.innerHTML = '<p style="text-align:center; color:#999; padding:2rem;">Aucune catégorie.</p>';
        return;
    }

    list.innerHTML = currentCategories.map((c, i) => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; border:1px solid #eee; border-radius:8px; margin-bottom:5px; background:#fafafa;">
            <span>${c.icon || '📂'} <strong>${c.name}</strong></span>
            <button onclick="deleteCategory(${i})" style="background:#ff4444; color:white; border:none; padding:4px 10px; border-radius:5px; cursor:pointer;">🗑️</button>
        </div>
    `).join('');
}

function deleteCategory(index) {
    if (confirm('Supprimer la catégorie "' + currentCategories[index].name + '" ?\nLes produits de cette catégorie ne seront pas supprimés.')) {
        currentCategories.splice(index, 1);
        saveCategories(currentCategories);
        refreshCategoryList();
        loadCategorySelect();
    }
}

// ========== CLIENTS ==========
function refreshClientList() {
    const list = document.getElementById('clients-list');
    const count = document.getElementById('client-count');
    const clients = getClients();
    if (count) count.textContent = clients.length;
    if (!list) return;

    if (clients.length === 0) {
        list.innerHTML = '<p style="text-align:center; color:#999; padding:2rem;">Aucun client.</p>';
        return;
    }

    list.innerHTML = clients.map(c => `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; border:1px solid #eee; border-radius:8px; margin-bottom:5px; background:#fafafa;">
            <div>
                <strong>📧 ${c.email}</strong>
                <div style="font-size:0.8rem; color:#999;">Visites: ${c.visitCount} | Dernière: ${new Date(c.lastVisit).toLocaleDateString('fr-FR')}</div>
            </div>
            <button onclick="deleteClient('${c.email}')" style="background:#ff4444; color:white; border:none; padding:4px 10px; border-radius:5px; cursor:pointer;">🗑️</button>
        </div>
    `).join('');
}

function deleteClient(email) {
    if (confirm('Supprimer "' + email + '" ?')) {
        let clients = getClients();
        clients = clients.filter(c => c.email !== email);
        saveClients(clients);
        refreshClientList();
    }
}

function clearAllClients() {
    if (confirm('⚠️ Supprimer TOUS les clients ?')) {
        saveClients([]);
        refreshClientList();
        alert('✅ Liste vidée.');
    }
}

function exportClients() {
    const clients = getClients();
    if (clients.length === 0) { alert('Aucun client.'); return; }
    const emails = clients.map(c => c.email).join('\n');
    const blob = new Blob([emails], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'clients-emails.txt';
    a.click();
    alert('✅ ' + clients.length + ' emails exportés !');
}

// ========== RESET ==========
function resetAllData() {
    if (confirm('⚠️ ATTENTION ! Réinitialiser TOUT le site ?\n\nProduits, catégories, promos, réglages...')) {
        if (confirm('CONFIRMEZ : Tout sera effacé !')) {
            resetAllToDefaults();
            currentProducts = getProducts();
            currentCategories = getCategories();
            loadAllData();
            alert('🔄 Site réinitialisé !');
        }
    }
}