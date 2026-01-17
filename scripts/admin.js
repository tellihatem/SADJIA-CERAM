/**
 * Admin Dashboard JavaScript
 * Digital Showroom - Luxury Tiles
 */

'use strict';

/* ============================================
   ADMIN STATE
   ============================================ */
const AdminState = {
    products: [],
    editingProductId: null
};

/* ============================================
   INITIALIZE ADMIN
   ============================================ */
function initAdmin() {
    // Check authentication (demo only)
    if (localStorage.getItem('adminLoggedIn') !== 'true') {
        window.location.href = 'login.html';
        return;
    }

    initSidebar();
    initLogout();
    loadProducts();
    initSearch();
    initUpload();
}

/* ============================================
   SIDEBAR TOGGLE
   ============================================ */
function initSidebar() {
    const toggle = document.getElementById('sidebarToggle');
    const sidebar = document.getElementById('adminSidebar');

    if (!toggle || !sidebar) return;

    toggle.addEventListener('click', () => {
        sidebar.classList.toggle('open');
    });

    // Close sidebar on outside click (mobile)
    document.addEventListener('click', (e) => {
        if (window.innerWidth < 1024 &&
            !sidebar.contains(e.target) &&
            !toggle.contains(e.target)) {
            sidebar.classList.remove('open');
        }
    });
}

/* ============================================
   LOGOUT
   ============================================ */
function initLogout() {
    const logoutBtn = document.getElementById('logoutBtn');

    if (!logoutBtn) return;

    logoutBtn.addEventListener('click', () => {
        if (confirm('Êtes-vous sûr de vouloir vous déconnecter?')) {
            localStorage.removeItem('adminLoggedIn');
            window.location.href = 'login.html';
        }
    });
}

/* ============================================
   LOAD PRODUCTS
   ============================================ */
async function loadProducts() {
    try {
        const response = await fetch('../data/products.json');
        const data = await response.json();
        AdminState.products = data.products || [];
        renderProductsTable();
        updateStats();
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

/* ============================================
   RENDER PRODUCTS TABLE
   ============================================ */
function renderProductsTable() {
    const tbody = document.getElementById('productsTableBody');
    if (!tbody) return;

    tbody.innerHTML = AdminState.products.map(product => {
        const categoryName = product.category === 'floor' ? 'Sol' : 'Mural';
        const dimensions = product.dimensions.join(', ');

        return `
      <tr data-product-id="${sanitize(product.id)}">
        <td>
          <img 
            src="../${sanitize(product.image)}" 
            alt="${sanitize(product.name)}"
            class="admin-table-image"
            onerror="this.style.backgroundColor='var(--color-beige-light)'"
          >
        </td>
        <td><strong>${sanitize(product.name)}</strong></td>
        <td>${categoryName}</td>
        <td>${sanitize(dimensions)}</td>
        <td>${formatPrice(product.pricePerM2)}</td>
        <td>${product.featured ? '⭐' : '—'}</td>
        <td>
          <div class="admin-table-actions">
            <button 
              type="button" 
              class="admin-table-btn" 
              onclick="editProduct('${sanitize(product.id)}')"
              aria-label="Modifier"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" />
              </svg>
            </button>
            <button 
              type="button" 
              class="admin-table-btn delete" 
              onclick="deleteProduct('${sanitize(product.id)}')"
              aria-label="Supprimer"
            >
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
              </svg>
            </button>
          </div>
        </td>
      </tr>
    `;
    }).join('');
}

/* ============================================
   UPDATE STATS
   ============================================ */
function updateStats() {
    const totalEl = document.getElementById('totalProducts');
    const featuredEl = document.getElementById('featuredCount');

    if (totalEl) {
        totalEl.textContent = AdminState.products.length;
    }

    if (featuredEl) {
        featuredEl.textContent = AdminState.products.filter(p => p.featured).length;
    }
}

/* ============================================
   SEARCH FUNCTIONALITY
   ============================================ */
function initSearch() {
    const searchInput = document.getElementById('productSearch');
    if (!searchInput) return;

    searchInput.addEventListener('input', debounce((e) => {
        const query = e.target.value.toLowerCase();
        const rows = document.querySelectorAll('#productsTableBody tr');

        rows.forEach(row => {
            const name = row.querySelector('td:nth-child(2)').textContent.toLowerCase();
            row.style.display = name.includes(query) ? '' : 'none';
        });
    }, 300));
}

/* ============================================
   SHOW/HIDE ADD FORM
   ============================================ */
function showAddForm() {
    const form = document.getElementById('productForm');
    const title = document.getElementById('formTitle');

    if (form) {
        form.style.display = 'block';
        form.scrollIntoView({ behavior: 'smooth' });
    }

    if (title) {
        title.textContent = 'Ajouter un Produit';
    }

    // Clear form
    clearForm();
    AdminState.editingProductId = null;
}

function hideAddForm() {
    const form = document.getElementById('productForm');
    if (form) {
        form.style.display = 'none';
    }
    clearForm();
    AdminState.editingProductId = null;
}

function clearForm() {
    document.getElementById('productName').value = '';
    document.getElementById('productPrice').value = '';
    document.getElementById('productCategory').value = '';
    document.getElementById('productDescription').value = '';
    document.getElementById('productFeatured').checked = false;

    // Clear dimension checkboxes
    document.querySelectorAll('input[name="dimensions"]').forEach(cb => {
        cb.checked = false;
    });

    // Clear preview
    document.getElementById('uploadPreview').innerHTML = '';
}

/* ============================================
   EDIT PRODUCT
   ============================================ */
function editProduct(productId) {
    const product = AdminState.products.find(p => p.id === productId);
    if (!product) return;

    AdminState.editingProductId = productId;

    // Show form
    const form = document.getElementById('productForm');
    const title = document.getElementById('formTitle');

    if (form) {
        form.style.display = 'block';
        form.scrollIntoView({ behavior: 'smooth' });
    }

    if (title) {
        title.textContent = 'Modifier le Produit';
    }

    // Fill form
    document.getElementById('productName').value = product.name;
    document.getElementById('productPrice').value = product.pricePerM2;
    document.getElementById('productCategory').value = product.category;
    document.getElementById('productDescription').value = product.description || '';
    document.getElementById('productFeatured').checked = product.featured;

    // Set dimensions
    document.querySelectorAll('input[name="dimensions"]').forEach(cb => {
        cb.checked = product.dimensions.includes(cb.value);
    });

    // Show current image
    const preview = document.getElementById('uploadPreview');
    if (preview) {
        preview.innerHTML = `<img src="../${sanitize(product.image)}" alt="Current image">`;
    }
}

/* ============================================
   DELETE PRODUCT
   ============================================ */
function deleteProduct(productId) {
    if (!confirm('Êtes-vous sûr de vouloir supprimer ce produit?')) return;

    // In a real app, this would call an API
    AdminState.products = AdminState.products.filter(p => p.id !== productId);
    renderProductsTable();
    updateStats();

    // Show feedback
    alert('Produit supprimé (démo uniquement - les changements ne sont pas persistants)');
}

/* ============================================
   SAVE PRODUCT
   ============================================ */
function saveProduct() {
    const name = document.getElementById('productName').value.trim();
    const price = parseFloat(document.getElementById('productPrice').value);
    const category = document.getElementById('productCategory').value;
    const description = document.getElementById('productDescription').value.trim();
    const featured = document.getElementById('productFeatured').checked;

    // Get selected dimensions
    const dimensions = [];
    document.querySelectorAll('input[name="dimensions"]:checked').forEach(cb => {
        dimensions.push(cb.value);
    });

    // Validation
    if (!name || !price || !category || dimensions.length === 0) {
        alert('Veuillez remplir tous les champs obligatoires.');
        return;
    }

    const productData = {
        id: AdminState.editingProductId || `prod-${Date.now()}`,
        name,
        pricePerM2: price,
        category,
        dimensions,
        description,
        featured,
        image: 'assets/images/products/placeholder.jpg',
        gallery: ['assets/images/products/placeholder.jpg']
    };

    if (AdminState.editingProductId) {
        // Update existing
        const index = AdminState.products.findIndex(p => p.id === AdminState.editingProductId);
        if (index > -1) {
            // Preserve existing image
            productData.image = AdminState.products[index].image;
            productData.gallery = AdminState.products[index].gallery;
            AdminState.products[index] = productData;
        }
    } else {
        // Add new
        AdminState.products.push(productData);
    }

    renderProductsTable();
    updateStats();
    hideAddForm();

    alert('Produit enregistré (démo uniquement - les changements ne sont pas persistants)');
}

/* ============================================
   IMAGE UPLOAD
   ============================================ */
function initUpload() {
    const uploadArea = document.getElementById('uploadArea');
    const uploadInput = document.getElementById('productImage');
    const preview = document.getElementById('uploadPreview');

    if (!uploadArea || !uploadInput) return;

    // Click to upload
    uploadArea.addEventListener('click', () => {
        uploadInput.click();
    });

    // Drag and drop
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = 'var(--color-accent)';
    });

    uploadArea.addEventListener('dragleave', () => {
        uploadArea.style.borderColor = '';
    });

    uploadArea.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '';

        const file = e.dataTransfer.files[0];
        if (file && file.type.startsWith('image/')) {
            handleImageUpload(file);
        }
    });

    // Input change
    uploadInput.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (file) {
            handleImageUpload(file);
        }
    });
}

function handleImageUpload(file) {
    const preview = document.getElementById('uploadPreview');
    if (!preview) return;

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
        alert('L\'image doit faire moins de 5MB.');
        return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
        preview.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
}

/* ============================================
   UTILITIES
   ============================================ */
function sanitize(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

function formatPrice(amount) {
    return new Intl.NumberFormat('fr-DZ', {
        style: 'currency',
        currency: 'DZD'
    }).format(amount);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Make functions available globally
window.showAddForm = showAddForm;
window.hideAddForm = hideAddForm;
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;
window.saveProduct = saveProduct;

/* ============================================
   INITIALIZE ON DOM READY
   ============================================ */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAdmin);
} else {
    initAdmin();
}
