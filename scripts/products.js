/**
 * Products Page JavaScript
 * Digital Showroom - Luxury Tiles
 */

'use strict';

/* ============================================
   PRODUCTS PAGE STATE
   ============================================ */
const ProductsPage = {
  products: [],
  categories: [],
  dimensions: [],
  filters: {
    category: 'all',
    dimension: 'all'
  },
  pagination: {
    currentPage: 1,
    itemsPerPage: 8
  }
};

/* ============================================
   INITIALIZE PRODUCTS PAGE
   ============================================ */
async function initProductsPage() {
  // Get filter from URL params or hash
  const urlParams = new URLSearchParams(window.location.search);
  let categoryParam = urlParams.get('category');

  // Check hash if query param is missing (for local serve compatibility)
  if (!categoryParam && window.location.hash) {
    categoryParam = window.location.hash.substring(1);
  }

  if (categoryParam) {
    ProductsPage.filters.category = categoryParam;
  }

  await loadProducts();
  initFilters();
  renderProducts();
}

/* ============================================
   LOAD PRODUCTS DATA
   ============================================ */
async function loadProducts() {
  const grid = App.$('.products-grid');

  // Show loading skeleton
  if (grid) {
    grid.innerHTML = createLoadingSkeleton(8);
  }

  try {
    const data = await App.fetchProducts();
    ProductsPage.products = data.products || [];
    ProductsPage.categories = data.categories || [];
    ProductsPage.dimensions = data.dimensions || [];
  } catch (error) {
    console.error('Error loading products:', error);
    if (grid) {
      grid.innerHTML = createEmptyState('Erreur lors du chargement', 'Impossible de charger les produits. Veuillez réessayer.');
    }
  }
}

/* ============================================
   INITIALIZE FILTERS
   ============================================ */
function initFilters() {
  const categoryFilters = App.$$('[data-filter-category]');
  const dimensionFilters = App.$$('[data-filter-dimension]');

  // Set initial active state for category
  categoryFilters.forEach(btn => {
    if (btn.dataset.filterCategory === ProductsPage.filters.category) {
      btn.classList.add('active');
    }

    btn.addEventListener('click', () => {
      categoryFilters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      ProductsPage.filters.category = btn.dataset.filterCategory;
      ProductsPage.pagination.currentPage = 1; // Reset to page 1
      renderProducts();
      updateURL();
    });
  });

  // Set initial active state for dimension
  dimensionFilters.forEach(btn => {
    if (btn.dataset.filterDimension === ProductsPage.filters.dimension) {
      btn.classList.add('active');
    }

    btn.addEventListener('click', () => {
      dimensionFilters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      ProductsPage.filters.dimension = btn.dataset.filterDimension;
      ProductsPage.pagination.currentPage = 1; // Reset to page 1
      renderProducts();
    });
  });
}

/* ============================================
   UPDATE URL WITHOUT RELOAD
   ============================================ */
function updateURL() {
  const url = new URL(window.location);

  if (ProductsPage.filters.category !== 'all') {
    url.searchParams.set('category', ProductsPage.filters.category);
  } else {
    url.searchParams.delete('category');
  }

  window.history.replaceState({}, '', url);
}

/* ============================================
   GET FILTERED PRODUCTS
   ============================================ */
function getFilteredProducts() {
  let filtered = [...ProductsPage.products];

  // Filter by category
  if (ProductsPage.filters.category !== 'all') {
    filtered = filtered.filter(p => p.category === ProductsPage.filters.category);
  }

  // Filter by dimension
  if (ProductsPage.filters.dimension !== 'all') {
    filtered = filtered.filter(p => p.dimensions.includes(ProductsPage.filters.dimension));
  }

  return filtered;
}

/* ============================================
   RENDER PRODUCTS
   ============================================ */
function renderProducts() {
  const grid = App.$('.products-grid');
  const countEl = App.$('.results-count-number');

  if (!grid) return;

  const filtered = getFilteredProducts();

  // Update count
  if (countEl) {
    countEl.textContent = filtered.length;
  }

  // No products found
  if (filtered.length === 0) {
    grid.innerHTML = createEmptyState(
      'Aucun produit trouvé',
      'Essayez de modifier vos filtres pour voir plus de produits.'
    );
    const paginationContainer = document.getElementById('pagination-container');
    if (paginationContainer) paginationContainer.innerHTML = '';
    return;
  }

  // Calculate pagination
  const totalItems = filtered.length;
  const itemsPerPage = ProductsPage.pagination.itemsPerPage;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (ProductsPage.pagination.currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const pagedProducts = filtered.slice(startIndex, endIndex);

  // Add fade-out animation
  grid.classList.add('fading');

  setTimeout(() => {
    grid.innerHTML = pagedProducts.map(product => createProductCard(product)).join('');
    grid.classList.remove('fading');

    // Initialize card actions
    initProductCardActions();

    // Render pagination
    renderPagination(totalPages);

    // Trigger reveal animations
    App.$$('.product-card').forEach((card, index) => {
      setTimeout(() => {
        card.classList.add('visible');
      }, index * 50);
    });
  }, 200);
}

/**
 * RENDER PAGINATION CONTROLS
 */
function renderPagination(totalPages) {
  const container = document.getElementById('pagination-container');
  if (!container) return;

  if (totalPages <= 1) {
    container.innerHTML = '';
    return;
  }

  let html = '';
  const currentPage = ProductsPage.pagination.currentPage;

  // Previous
  html += `
    <button type="button" class="pagination-btn" ${currentPage === 1 ? 'disabled' : ''} data-page="prev">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M15 18l-6-6 6-6" />
      </svg>
    </button>
  `;

  // Pages
  for (let i = 1; i <= totalPages; i++) {
    html += `
      <button type="button" class="pagination-btn ${currentPage === i ? 'active' : ''}" data-page="${i}">
        ${i}
      </button>
    `;
  }

  // Next
  html += `
    <button type="button" class="pagination-btn" ${currentPage === totalPages ? 'disabled' : ''} data-page="next">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M9 18l6-6-6-6" />
      </svg>
    </button>
  `;

  container.innerHTML = html;

  // Listeners
  container.querySelectorAll('.pagination-btn:not(:disabled)').forEach(btn => {
    btn.addEventListener('click', () => {
      const page = btn.dataset.page;
      if (page === 'prev') ProductsPage.pagination.currentPage--;
      else if (page === 'next') ProductsPage.pagination.currentPage++;
      else ProductsPage.pagination.currentPage = parseInt(page);

      renderProducts();
      window.scrollTo({ top: App.$('.products-section').offsetTop - 150, behavior: 'smooth' });
    });
  });
}

/* ============================================
   CREATE PRODUCT CARD HTML
   ============================================ */
function createProductCard(product) {
  const categoryName = product.category === 'floor' ? 'Sol' : 'Mural';

  const dimensionTags = product.dimensions
    .map(dim => `<span class="product-card-dimension">${App.sanitizeHTML(dim)}</span>`)
    .join('');

  return `
    <article class="product-card reveal-scale" data-product-id="${App.sanitizeHTML(product.id)}">
      ${product.featured ? '<span class="product-card-badge">Vedette</span>' : ''}
      
      <a href="product-details.html#${App.sanitizeHTML(product.id)}" class="product-card-link">
        <div class="product-card-image-wrapper">
          <img 
            src="${App.sanitizeHTML(product.image)}" 
            alt="${App.sanitizeHTML(product.name)}"
            class="product-card-image"
            loading="lazy"
            onerror="this.style.backgroundColor='var(--color-beige-light)'; this.style.minHeight='200px';"
          >
          <div class="product-card-overlay"></div>
          <span class="product-card-quick-view">Voir Détails</span>
        </div>
      </a>
      
      <div class="product-card-info">
        <span class="product-card-category">${categoryName}</span>
        <h3 class="product-card-name">
          <a href="product-details.html#${App.sanitizeHTML(product.id)}">
            ${App.sanitizeHTML(product.name)}
          </a>
        </h3>
        <div class="product-card-dimensions">
          ${dimensionTags}
        </div>
        <div class="product-card-footer">
          <div class="product-card-price">
            ${App.formatPrice(product.pricePerM2)}
            <span class="product-card-price-unit">/ m²</span>
          </div>
          <button 
            type="button" 
            class="product-card-add"
            data-product='${JSON.stringify({
    id: product.id,
    name: product.name,
    pricePerM2: product.pricePerM2,
    dimension: product.dimensions[0],
    image: product.image
  })}'
            aria-label="Ajouter ${App.sanitizeHTML(product.name)} à la sélection"
          >
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  `;
}

/* ============================================
   PRODUCT CARD ACTIONS
   ============================================ */
function initProductCardActions() {
  const addButtons = App.$$('.product-card-add');

  addButtons.forEach(button => {
    button.addEventListener('click', handleAddToSelection);
  });
}

function handleAddToSelection(event) {
  event.preventDefault();
  event.stopPropagation();

  const button = event.currentTarget;

  try {
    const productData = JSON.parse(button.dataset.product);

    // Add to selection with 1m² default
    App.Selection.addItem({
      ...productData,
      area: 1
    });

    // Visual feedback
    const originalHTML = button.innerHTML;
    button.disabled = true;
    button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    `;
    button.style.backgroundColor = 'var(--color-success)';

    setTimeout(() => {
      button.disabled = false;
      button.innerHTML = originalHTML;
      button.style.backgroundColor = '';
    }, 1500);

  } catch (error) {
    console.error('Error adding product:', error);
  }
}

/* ============================================
   CREATE LOADING SKELETON
   ============================================ */
function createLoadingSkeleton(count = 8) {
  let html = '';

  for (let i = 0; i < count; i++) {
    html += `
      <div class="loading-card">
        <div class="loading-card-image skeleton"></div>
        <div class="loading-card-info">
          <div class="loading-card-title skeleton"></div>
          <div class="loading-card-tags">
            <div class="loading-card-tag skeleton"></div>
            <div class="loading-card-tag skeleton"></div>
          </div>
          <div class="loading-card-price skeleton"></div>
        </div>
      </div>
    `;
  }

  return html;
}

/* ============================================
   CREATE EMPTY STATE
   ============================================ */
function createEmptyState(title, message) {
  return `
    <div class="empty-state" style="grid-column: 1 / -1;">
      <div class="empty-state-icon">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      </div>
      <h3 class="empty-state-title">${App.sanitizeHTML(title)}</h3>
      <p class="empty-state-text">${App.sanitizeHTML(message)}</p>
      <button type="button" class="btn btn-secondary" onclick="resetFilters()">
        Réinitialiser les filtres
      </button>
    </div>
  `;
}

/* ============================================
   RESET FILTERS
   ============================================ */
function resetFilters() {
  ProductsPage.filters.category = 'all';
  ProductsPage.filters.dimension = 'all';

  // Update UI
  App.$$('[data-filter-category]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filterCategory === 'all');
  });

  App.$$('[data-filter-dimension]').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filterDimension === 'all');
  });

  updateURL();
  renderProducts();
}

// Make resetFilters available globally
window.resetFilters = resetFilters;

/* ============================================
   INITIALIZE ON DOM READY
   ============================================ */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initProductsPage);
} else {
  initProductsPage();
}
