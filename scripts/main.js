/**
 * Main JavaScript - Shared Utilities
 * Digital Showroom - Luxury Tiles
 */

'use strict';

/* ============================================
   DOM UTILITIES
   ============================================ */
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];

/* ============================================
   SCROLL REVEAL OBSERVER
   ============================================ */
function initScrollReveal() {
  const revealElements = $$('.reveal, .reveal-left, .reveal-right, .reveal-scale, .reveal-stagger');

  if (revealElements.length === 0) return;

  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -50px 0px', // Trigger slightly before it hits the viewport
    threshold: 0 // More reliable for mobile and large elements
  };

  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        // Stop observing once visible to save resources
        revealObserver.unobserve(entry.target);
      }
    });
  }, observerOptions);

  revealElements.forEach(el => revealObserver.observe(el));

  // Safety trigger for elements already in viewport on load
  function checkInitialReveal() {
    revealElements.forEach(el => {
      const rect = el.getBoundingClientRect();
      const windowHeight = window.innerHeight || document.documentElement.clientHeight;

      // If element is partially in view
      if (rect.top <= windowHeight && rect.bottom >= 0) {
        el.classList.add('visible');
        revealObserver.unobserve(el);
      }
    });
  }

  // Run initial check after a short delay to ensure layout is ready
  setTimeout(checkInitialReveal, 200);

  // Re-check on orientation change or significant resize
  window.addEventListener('resize', debounce(checkInitialReveal, 200));
}

/* ============================================
   HEADER SCROLL EFFECT
   ============================================ */
function initHeaderScroll() {
  const header = $('.header');
  if (!header) return;

  let lastScroll = 0;
  const scrollThreshold = 50;

  function handleScroll() {
    const currentScroll = window.scrollY;

    // Add shadow when scrolled
    if (currentScroll > scrollThreshold) {
      header.classList.add('header-scrolled');
    } else {
      header.classList.remove('header-scrolled');
    }

    lastScroll = currentScroll;
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll(); // Initial check
}

/* ============================================
   MOBILE NAVIGATION
   ============================================ */
function initMobileNav() {
  const menuToggle = $('.menu-toggle');
  const mobileNav = $('.nav-mobile');
  const mobileLinks = $$('.nav-mobile-link');

  if (!menuToggle || !mobileNav) return;

  function toggleMenu() {
    const isOpen = menuToggle.classList.toggle('active');
    mobileNav.classList.toggle('active');
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeMenu() {
    menuToggle.classList.remove('active');
    mobileNav.classList.remove('active');
    document.body.style.overflow = '';
  }

  menuToggle.addEventListener('click', toggleMenu);

  mobileLinks.forEach(link => {
    link.addEventListener('click', closeMenu);
  });

  // Close on escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileNav.classList.contains('active')) {
      closeMenu();
    }
  });
}

/* ============================================
   SELECTION / CART MANAGEMENT
   ============================================ */
const Selection = {
  STORAGE_KEY: 'tileShowroom_selection',

  getItems() {
    try {
      const data = localStorage.getItem(this.STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Error reading selection:', e);
      return [];
    }
  },

  saveItems(items) {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(items));
      this.updateBadge();
      this.dispatchChangeEvent();
    } catch (e) {
      console.error('Error saving selection:', e);
    }
  },

  addItem(product) {
    const items = this.getItems();
    const existingIndex = items.findIndex(item =>
      item.id === product.id && item.dimension === product.dimension
    );

    if (existingIndex > -1) {
      // Update existing item
      items[existingIndex].area += product.area || 1;
    } else {
      // Add new item
      items.push({
        id: product.id,
        name: product.name,
        dimension: product.dimension,
        pricePerM2: product.pricePerM2,
        area: product.area || 1,
        image: product.image
      });
    }

    this.saveItems(items);
    return items;
  },

  removeItem(productId, dimension) {
    const items = this.getItems().filter(item =>
      !(item.id === productId && item.dimension === dimension)
    );
    this.saveItems(items);
    return items;
  },

  updateItemArea(productId, dimension, area) {
    const items = this.getItems();
    const item = items.find(item =>
      item.id === productId && item.dimension === dimension
    );

    if (item) {
      item.area = Math.max(0.1, area);
      this.saveItems(items);
    }
    return items;
  },

  clearAll() {
    this.saveItems([]);
  },

  getTotal() {
    return this.getItems().reduce((total, item) => {
      return total + (item.pricePerM2 * item.area);
    }, 0);
  },

  getItemCount() {
    return this.getItems().length;
  },

  updateBadge() {
    const badges = $$('.nav-cart-count');
    const count = this.getItemCount();

    badges.forEach(badge => {
      badge.textContent = count;
      badge.style.display = count > 0 ? 'flex' : 'none';
    });
  },

  dispatchChangeEvent() {
    window.dispatchEvent(new CustomEvent('selectionChange', {
      detail: { items: this.getItems(), total: this.getTotal() }
    }));
  }
};

/* ============================================
   PRICE FORMATTING
   ============================================ */
function formatPrice(amount) {
  return new Intl.NumberFormat('fr-DZ', {
    style: 'currency',
    currency: 'DZD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(amount);
}

/* ============================================
   ANIMATED COUNTER
   ============================================ */
function animateCounter(element, targetValue, duration = 500) {
  const startValue = parseFloat(element.textContent.replace(/[^0-9.-]/g, '')) || 0;
  const startTime = performance.now();

  function update(currentTime) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Easing function (ease-out)
    const easeOut = 1 - Math.pow(1 - progress, 3);
    const currentValue = startValue + (targetValue - startValue) * easeOut;

    element.textContent = formatPrice(currentValue);

    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }

  requestAnimationFrame(update);
}

/* ============================================
   PRODUCT DATA FETCHING
   ============================================ */
async function fetchProducts() {
  try {
    const response = await fetch('data/products.json');
    if (!response.ok) throw new Error('Failed to fetch products');
    return await response.json();
  } catch (error) {
    console.error('Error fetching products:', error);
    return { products: [], categories: [], dimensions: [] };
  }
}

/* ============================================
   INPUT SANITIZATION (Security)
   ============================================ */
function sanitizeHTML(str) {
  const temp = document.createElement('div');
  temp.textContent = str;
  return temp.innerHTML;
}

function sanitizeNumber(value, min = 0, max = Infinity) {
  const num = parseFloat(value);
  if (isNaN(num)) return min;
  return Math.min(Math.max(num, min), max);
}

/* ============================================
   DEBOUNCE UTILITY
   ============================================ */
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

/* ============================================
   SMOOTH SCROLL TO ELEMENT
   ============================================ */
function smoothScrollTo(target, offset = 80) {
  const element = typeof target === 'string' ? $(target) : target;
  if (!element) return;

  const elementPosition = element.getBoundingClientRect().top;
  const offsetPosition = elementPosition + window.scrollY - offset;

  window.scrollTo({
    top: offsetPosition,
    behavior: 'smooth'
  });
}

/* ============================================
   PAGE INITIALIZATION
   ============================================ */
function initPage() {
  initScrollReveal();
  initHeaderScroll();
  initMobileNav();
  Selection.updateBadge();

  // Add page enter animation
  document.body.classList.add('page-enter');
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initPage);
} else {
  initPage();
}

/* ============================================
   EXPORTS (for other scripts)
   ============================================ */
window.App = {
  $,
  $$,
  Selection,
  formatPrice,
  animateCounter,
  fetchProducts,
  sanitizeHTML,
  sanitizeNumber,
  debounce,
  smoothScrollTo
};
