/**
 * Selection Summary Page JavaScript
 * Digital Showroom - Luxury Tiles
 */

'use strict';

/* ============================================
   INITIALIZE SELECTION PAGE
   ============================================ */
function initSelectionPage() {
    renderSelection();
    initClearButton();

    // Listen for selection changes
    window.addEventListener('selectionChange', renderSelection);
}

/* ============================================
   RENDER SELECTION
   ============================================ */
function renderSelection() {
    const items = App.Selection.getItems();
    const container = App.$('.selection-layout');

    if (!container) return;

    if (items.length === 0) {
        renderEmptyState();
        return;
    }

    // Render items list
    const itemsListEl = App.$('.selection-items-list');
    if (itemsListEl) {
        itemsListEl.innerHTML = items.map(item => createItemCard(item)).join('');
    }

    // Update count
    const countEl = App.$('.selection-items-count');
    if (countEl) {
        countEl.textContent = `${items.length} produit${items.length > 1 ? 's' : ''}`;
    }

    // Update summary
    updateSummary(items);

    // Initialize item interactions
    initItemActions();
}

/* ============================================
   CREATE ITEM CARD HTML
   ============================================ */
function createItemCard(item) {
    const subtotal = item.pricePerM2 * item.area;

    return `
    <div class="selection-item" data-product-id="${App.sanitizeHTML(item.id)}" data-dimension="${App.sanitizeHTML(item.dimension)}">
      <div class="selection-item-image">
        <img 
          src="${App.sanitizeHTML(item.image)}" 
          alt="${App.sanitizeHTML(item.name)}"
          loading="lazy"
          onerror="this.style.backgroundColor='var(--color-beige-light)'"
        >
      </div>
      
      <div class="selection-item-details">
        <h3 class="selection-item-name">${App.sanitizeHTML(item.name)}</h3>
        <p class="selection-item-dimension">${App.sanitizeHTML(item.dimension)} cm</p>
        <p class="selection-item-price-per">${App.formatPrice(item.pricePerM2)} / m²</p>
      </div>
      
      <div class="selection-item-area">
        <label class="visually-hidden" for="area-${item.id}-${item.dimension}">Surface</label>
        <input 
          type="number" 
          id="area-${App.sanitizeHTML(item.id)}-${App.sanitizeHTML(item.dimension)}"
          class="selection-item-area-input"
          value="${item.area}"
          min="0.1"
          max="10000"
          step="0.1"
          data-product-id="${App.sanitizeHTML(item.id)}"
          data-dimension="${App.sanitizeHTML(item.dimension)}"
        >
        <span class="selection-item-area-suffix">m²</span>
      </div>
      
      <div class="selection-item-actions">
        <span class="selection-item-subtotal">${App.formatPrice(subtotal)}</span>
        <button 
          type="button" 
          class="selection-item-remove"
          data-product-id="${App.sanitizeHTML(item.id)}"
          data-dimension="${App.sanitizeHTML(item.dimension)}"
          aria-label="Supprimer ${App.sanitizeHTML(item.name)}"
        >
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  `;
}

/* ============================================
   UPDATE SUMMARY
   ============================================ */
function updateSummary(items) {
    const totalArea = items.reduce((sum, item) => sum + item.area, 0);
    const totalPrice = App.Selection.getTotal();

    // Update total area
    const areaEl = App.$('.summary-total-area');
    if (areaEl) {
        areaEl.textContent = `${totalArea.toFixed(2)} m²`;
    }

    // Update item count
    const countEl = App.$('.summary-item-count');
    if (countEl) {
        countEl.textContent = `${items.length} produit${items.length > 1 ? 's' : ''}`;
    }

    // Update total with animation
    const totalEl = App.$('.selection-summary-total-value');
    if (totalEl) {
        App.animateCounter(totalEl, totalPrice, 400);
    }
}

/* ============================================
   INITIALIZE ITEM ACTIONS
   ============================================ */
function initItemActions() {
    // Area input changes
    const areaInputs = App.$$('.selection-item-area-input');

    areaInputs.forEach(input => {
        const handleChange = App.debounce(() => {
            const productId = input.dataset.productId;
            const dimension = input.dataset.dimension;
            const area = App.sanitizeNumber(input.value, 0.1, 10000);

            input.value = area;
            App.Selection.updateItemArea(productId, dimension, area);

            // Update subtotal immediately
            const item = input.closest('.selection-item');
            if (item) {
                const items = App.Selection.getItems();
                const productItem = items.find(i => i.id === productId && i.dimension === dimension);
                if (productItem) {
                    const subtotalEl = item.querySelector('.selection-item-subtotal');
                    if (subtotalEl) {
                        subtotalEl.textContent = App.formatPrice(productItem.pricePerM2 * area);
                    }
                }
                updateSummary(items);
            }
        }, 300);

        input.addEventListener('input', handleChange);
        input.addEventListener('blur', handleChange);
    });

    // Remove buttons
    const removeButtons = App.$$('.selection-item-remove');

    removeButtons.forEach(button => {
        button.addEventListener('click', () => {
            const productId = button.dataset.productId;
            const dimension = button.dataset.dimension;

            // Animate out
            const item = button.closest('.selection-item');
            if (item) {
                item.style.transition = 'all 0.3s ease';
                item.style.opacity = '0';
                item.style.transform = 'translateX(-20px)';

                setTimeout(() => {
                    App.Selection.removeItem(productId, dimension);
                    renderSelection();
                }, 300);
            }
        });
    });
}

/* ============================================
   INITIALIZE CLEAR BUTTON
   ============================================ */
function initClearButton() {
    const clearButton = App.$('.selection-items-clear');

    if (!clearButton) return;

    clearButton.addEventListener('click', () => {
        if (confirm('Êtes-vous sûr de vouloir vider votre sélection?')) {
            App.Selection.clearAll();
            renderSelection();
        }
    });
}

/* ============================================
   RENDER EMPTY STATE
   ============================================ */
function renderEmptyState() {
    const container = App.$('.selection-layout');

    if (!container) return;

    container.innerHTML = `
    <div class="selection-empty reveal">
      <div class="selection-empty-icon">
        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
        </svg>
      </div>
      <h2 class="selection-empty-title">Votre sélection est vide</h2>
      <p class="selection-empty-text">
        Parcourez nos produits et ajoutez des carrelages à votre sélection pour obtenir une estimation de prix.
      </p>
      <a href="products.html" class="btn btn-primary btn-lg">
        Découvrir nos Produits
      </a>
    </div>
  `;

    // Trigger reveal animation
    setTimeout(() => {
        const emptyEl = App.$('.selection-empty');
        if (emptyEl) emptyEl.classList.add('visible');
    }, 100);
}

/* ============================================
   PRINT FUNCTIONALITY
   ============================================ */
function printSelection() {
    window.print();
}

// Make print function available globally
window.printSelection = printSelection;

/* ============================================
   INITIALIZE ON DOM READY
   ============================================ */
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSelectionPage);
} else {
    initSelectionPage();
}
