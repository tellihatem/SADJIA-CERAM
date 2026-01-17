/**
 * Homepage JavaScript
 * Digital Showroom - Luxury Tiles
 */

'use strict';

/* ============================================
   HOMEPAGE INITIALIZATION
   ============================================ */
function initHomepage() {
  initParallaxShapes();
  loadFeaturedProducts();
  initSmoothScrollLinks();
}

/* ============================================
   PARALLAX FLOATING SHAPES
   ============================================ */
function initParallaxShapes() {
  const shapes = App.$$('.floating-shape');
  if (shapes.length === 0) return;

  let ticking = false;

  function updateShapes() {
    const scrollY = window.scrollY;

    shapes.forEach((shape, index) => {
      const speed = 0.1 + (index * 0.05);
      const yOffset = scrollY * speed;
      const rotation = scrollY * 0.02 * (index % 2 === 0 ? 1 : -1);

      shape.style.transform = `translateY(${yOffset}px) rotate(${rotation}deg)`;
    });

    ticking = false;
  }

  function onScroll() {
    if (!ticking) {
      requestAnimationFrame(updateShapes);
      ticking = true;
    }
  }

  window.addEventListener('scroll', onScroll, { passive: true });
}

/* ============================================
   LOAD FEATURED PRODUCTS
   ============================================ */
async function loadFeaturedProducts() {
  const container = App.$('.featured-products-grid');
  if (!container) return;

  // Show loading state
  container.innerHTML = `
    <div class="card skeleton skeleton-image"></div>
    <div class="card skeleton skeleton-image"></div>
    <div class="card skeleton skeleton-image"></div>
    <div class="card skeleton skeleton-image"></div>
  `;

  try {
    const data = await App.fetchProducts();
    const featured = data.products.filter(p => p.featured).slice(0, 4);

    if (featured.length === 0) {
      container.innerHTML = '<p class="text-center text-caption">Aucun produit en vedette disponible.</p>';
      return;
    }

    container.innerHTML = featured.map(product => createProductCard(product)).join('');

    // Initialize product card interactions
    initProductCardActions();

  } catch (error) {
    console.error('Error loading featured products:', error);
    container.innerHTML = '<p class="text-center text-caption">Erreur lors du chargement des produits.</p>';
  }
}

/* ============================================
   CREATE PRODUCT CARD HTML
   ============================================ */
function createProductCard(product) {
  const dimensionTags = product.dimensions
    .map(dim => `<span class="tag">${App.sanitizeHTML(dim)}</span>`)
    .join('');

  return `
    <article class="card card-elevated product-card reveal" data-product-id="${App.sanitizeHTML(product.id)}">
      ${product.featured ? '<span class="product-card-badge">Vedette</span>' : ''}
      <a href="product-details.html#${App.sanitizeHTML(product.id)}" class="card-image-container">
        <img 
          src="${App.sanitizeHTML(product.image)}" 
          alt="${App.sanitizeHTML(product.name)}"
          class="card-image"
          loading="lazy"
          onerror="this.src='assets/images/placeholder.jpg'"
        >
      </a>
      <div class="card-body">
        <h3 class="card-title">
          <a href="product-details.html#${App.sanitizeHTML(product.id)}">
            ${App.sanitizeHTML(product.name)}
          </a>
        </h3>
        <div class="product-card-dimensions">
          ${dimensionTags}
        </div>
        <div class="card-footer">
          <div class="product-card-price">
            ${App.formatPrice(product.pricePerM2)}
            <span class="product-card-price-unit">/ m²</span>
          </div>
          <button 
            type="button" 
            class="btn btn-sm btn-secondary btn-add-to-selection"
            data-product='${JSON.stringify({
    id: product.id,
    name: product.name,
    pricePerM2: product.pricePerM2,
    dimension: product.dimensions[0],
    image: product.image
  })}'
            aria-label="Ajouter ${App.sanitizeHTML(product.name)} à la sélection"
          >
            <span class="icon icon-sm">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
              </svg>
            </span>
            Ajouter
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
  const addButtons = App.$$('.btn-add-to-selection');

  addButtons.forEach(button => {
    button.addEventListener('click', handleAddToSelection);
  });
}

function handleAddToSelection(event) {
  event.preventDefault();
  const button = event.currentTarget;

  try {
    const productData = JSON.parse(button.dataset.product);

    // Add to selection
    App.Selection.addItem({
      ...productData,
      area: 1 // Default 1m²
    });

    // Visual feedback
    button.classList.add('btn-loading');
    button.disabled = true;

    setTimeout(() => {
      button.classList.remove('btn-loading');
      button.disabled = false;
      button.innerHTML = `
        <span class="icon icon-sm">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </span>
        Ajouté
      `;

      // Reset after delay
      setTimeout(() => {
        button.innerHTML = `
          <span class="icon icon-sm">
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
            </svg>
          </span>
          Ajouter
        `;
      }, 2000);
    }, 300);

  } catch (error) {
    console.error('Error adding product:', error);
  }
}

/* ============================================
   SMOOTH SCROLL LINKS
   ============================================ */
function initSmoothScrollLinks() {
  const scrollLinks = App.$$('a[href^="#"]');

  scrollLinks.forEach(link => {
    link.addEventListener('click', (event) => {
      const targetId = link.getAttribute('href');
      if (targetId && targetId !== '#') {
        event.preventDefault();
        App.smoothScrollTo(targetId);
      }
    });
  });
}

/* ============================================
   INITIALIZE ON DOM READY
   ============================================ */
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHomepage);
} else {
  initHomepage();
}
