/**
 * Product Details Page JavaScript
 * Digital Showroom - Luxury Tiles
 */

'use strict';

/* ============================================
   PRODUCT DETAILS STATE
   ============================================ */
const ProductDetails = {
    product: null,
    selectedDimension: null,
    area: 1,
    calculatedPrice: 0
};

/* ============================================
   INITIALIZE PRODUCT DETAILS PAGE
   ============================================ */
async function initProductDetails() {
    const productId = getProductIdFromURL();

    if (!productId) {
        showError('Produit non trouvé', 'L\'identifiant du produit est manquant.');
        return;
    }

    await loadProduct(productId);

    if (ProductDetails.product) {
        renderProduct();
        initGallery();
        initDimensionSelector();
        initCalculator();
        initAddToSelection();
        initLightbox();
    }
}

/* ============================================
   GET PRODUCT ID FROM URL
   ============================================ */
function getProductIdFromURL() {
    // Check hash first (for compatibility with local serve redirects)
    if (window.location.hash) {
        return window.location.hash.substring(1);
    }

    // Fallback to query param
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get('id');
}

/* ============================================
   LOAD PRODUCT DATA
   ============================================ */
async function loadProduct(productId) {
    try {
        const data = await App.fetchProducts();
        ProductDetails.product = data.products.find(p => p.id === productId);

        if (!ProductDetails.product) {
            showError('Produit non trouvé', 'Ce produit n\'existe pas ou a été supprimé.');
        } else {
            // Set default dimension
            ProductDetails.selectedDimension = ProductDetails.product.dimensions[0];
            updateCalculation();
        }
    } catch (error) {
        console.error('Error loading product:', error);
        showError('Erreur de chargement', 'Impossible de charger les détails du produit.');
    }
}

/* ============================================
   RENDER PRODUCT
   ============================================ */
function renderProduct() {
    const product = ProductDetails.product;

    // Update page title
    document.title = `${product.name} | Digital Showroom`;

    // Update breadcrumb
    const breadcrumbName = App.$('.product-breadcrumb-name');
    if (breadcrumbName) {
        breadcrumbName.textContent = App.sanitizeHTML(product.name);
    }

    // Update category badge
    const categoryBadge = App.$('.product-category-badge');
    if (categoryBadge) {
        categoryBadge.textContent = product.category === 'floor' ? 'Sol' : 'Mural';
    }

    // Update title
    const title = App.$('.product-title');
    if (title) {
        title.textContent = App.sanitizeHTML(product.name);
    }

    // Update description
    const description = App.$('.product-description');
    if (description) {
        description.textContent = App.sanitizeHTML(product.description);
    }

    // Update price
    const priceEl = App.$('.product-price');
    if (priceEl) {
        priceEl.innerHTML = `${App.formatPrice(product.pricePerM2)} <span class="product-price-unit">/ m²</span>`;
    }

    // Update main image
    const mainImage = App.$('.product-gallery-image');
    if (mainImage) {
        mainImage.src = product.image;
        mainImage.alt = product.name;
        mainImage.onerror = function () {
            this.style.backgroundColor = 'var(--color-beige-light)';
        };
    }

    // Update thumbnails
    renderThumbnails();

    // Update dimension buttons
    renderDimensionButtons();
}

/* ============================================
   RENDER THUMBNAILS
   ============================================ */
function renderThumbnails() {
    const product = ProductDetails.product;
    const container = App.$('.product-gallery-thumbs');

    if (!container || !product.gallery || product.gallery.length <= 1) return;

    container.innerHTML = product.gallery.map((img, index) => `
    <button 
      type="button" 
      class="product-gallery-thumb ${index === 0 ? 'active' : ''}"
      data-image="${App.sanitizeHTML(img)}"
      aria-label="Voir image ${index + 1}"
    >
      <img 
        src="${App.sanitizeHTML(img)}" 
        alt="${App.sanitizeHTML(product.name)} - Image ${index + 1}"
        loading="lazy"
      >
    </button>
  `).join('');
}

/* ============================================
   RENDER DIMENSION BUTTONS
   ============================================ */
function renderDimensionButtons() {
    const product = ProductDetails.product;
    const container = App.$('.dimension-pills');

    if (!container) return;

    container.innerHTML = product.dimensions.map(dim => `
    <button 
      type="button" 
      class="dimension-pill ${dim === ProductDetails.selectedDimension ? 'active' : ''}"
      data-dimension="${App.sanitizeHTML(dim)}"
    >
      ${App.sanitizeHTML(dim)} cm
    </button>
  `).join('');
}

/* ============================================
   GALLERY FUNCTIONALITY
   ============================================ */
function initGallery() {
    const thumbs = App.$$('.product-gallery-thumb');
    const mainImage = App.$('.product-gallery-image');

    thumbs.forEach(thumb => {
        thumb.addEventListener('click', () => {
            // Update active state
            thumbs.forEach(t => t.classList.remove('active'));
            thumb.classList.add('active');

            // Update main image with fade effect
            if (mainImage) {
                mainImage.classList.add('loading');

                const newImage = new Image();
                newImage.src = thumb.dataset.image;
                newImage.onload = () => {
                    mainImage.src = thumb.dataset.image;
                    mainImage.classList.remove('loading');
                };
            }
        });
    });
}

/* ============================================
   DIMENSION SELECTOR
   ============================================ */
function initDimensionSelector() {
    const container = App.$('.dimension-pills');

    if (!container) return;

    container.addEventListener('click', (event) => {
        const pill = event.target.closest('.dimension-pill');
        if (!pill) return;

        // Update active state
        App.$$('.dimension-pill').forEach(p => p.classList.remove('active'));
        pill.classList.add('active');

        // Update selected dimension
        ProductDetails.selectedDimension = pill.dataset.dimension;

        // Micro-interaction feedback
        pill.style.transform = 'scale(0.95)';
        setTimeout(() => {
            pill.style.transform = '';
        }, 100);
    });
}

/* ============================================
   PRICE CALCULATOR
   ============================================ */
function initCalculator() {
    const input = App.$('.calculator-input');
    const resultValue = App.$('.calculator-result-value');

    if (!input) return;

    // Set initial value
    input.value = ProductDetails.area;

    // Debounced update
    const updateCalc = App.debounce(() => {
        const value = App.sanitizeNumber(input.value, 0.1, 10000);
        ProductDetails.area = value;
        updateCalculation();
    }, 150);

    input.addEventListener('input', updateCalc);

    // Prevent negative values and non-numeric
    input.addEventListener('keypress', (event) => {
        if (!/[\d.]/.test(event.key) && event.key !== 'Backspace') {
            event.preventDefault();
        }
    });

    // Format on blur
    input.addEventListener('blur', () => {
        const value = App.sanitizeNumber(input.value, 0.1, 10000);
        input.value = value;
        ProductDetails.area = value;
        updateCalculation();
    });
}

function updateCalculation() {
    const product = ProductDetails.product;
    if (!product) return;

    ProductDetails.calculatedPrice = product.pricePerM2 * ProductDetails.area;

    const resultValue = App.$('.calculator-result-value');
    if (resultValue) {
        App.animateCounter(resultValue, ProductDetails.calculatedPrice, 300);
    }
}

/* ============================================
   ADD TO SELECTION
   ============================================ */
function initAddToSelection() {
    const button = App.$('.btn-add-selection');

    if (!button) return;

    button.addEventListener('click', handleAddToSelection);
}

function handleAddToSelection(event) {
    event.preventDefault();

    const button = event.currentTarget;
    const product = ProductDetails.product;

    if (!product) return;

    // Add to selection
    App.Selection.addItem({
        id: product.id,
        name: product.name,
        pricePerM2: product.pricePerM2,
        dimension: ProductDetails.selectedDimension,
        area: ProductDetails.area,
        image: product.image
    });

    // Visual feedback
    const originalHTML = button.innerHTML;
    button.disabled = true;
    button.classList.add('btn-loading');

    setTimeout(() => {
        button.classList.remove('btn-loading');
        button.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
        <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
      </svg>
      Ajouté à la sélection!
    `;
        button.style.backgroundColor = 'var(--color-success)';
        button.style.borderColor = 'var(--color-success)';

        setTimeout(() => {
            button.disabled = false;
            button.innerHTML = originalHTML;
            button.style.backgroundColor = '';
            button.style.borderColor = '';
        }, 2000);
    }, 300);
}

/* ============================================
   LIGHTBOX / ZOOM
   ============================================ */
function initLightbox() {
    const zoomBtn = App.$('.product-gallery-zoom');
    const lightbox = App.$('.lightbox');
    const lightboxImage = App.$('.lightbox-image');
    const lightboxClose = App.$('.lightbox-close');
    const mainImage = App.$('.product-gallery-image');

    if (!zoomBtn || !lightbox) return;

    function openLightbox() {
        if (mainImage && lightboxImage) {
            lightboxImage.src = mainImage.src;
        }
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';
    }

    zoomBtn.addEventListener('click', openLightbox);

    if (lightboxClose) {
        lightboxClose.addEventListener('click', closeLightbox);
    }

    // Close on backdrop click
    lightbox.addEventListener('click', (event) => {
        if (event.target === lightbox) {
            closeLightbox();
        }
    });

    // Close on escape
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
}

/* ============================================
   ERROR STATE
   ============================================ */
function showError(title, message) {
    const container = App.$('.product-details-grid');

    if (container) {
        container.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
          </svg>
        </div>
        <h3 class="empty-state-title">${App.sanitizeHTML(title)}</h3>
        <p class="empty-state-text">${App.sanitizeHTML(message)}</p>
        <a href="products.html" class="btn btn-primary">
          Retour aux Produits
        </a>
      </div>
    `;
    }
}

/* ============================================
   INITIALIZE ON DOM READY
   ============================================ */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProductDetails);
} else {
    initProductDetails();
}
