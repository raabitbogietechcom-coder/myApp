/**
 * Sliders & galleries: Swiper (hero banners, product carousels) +
 * GLightbox (product image lightbox/zoom).
 *
 * Markup contract:
 *  • `<div class="swiper" data-swiper="hero">` — preset name, or a raw JSON
 *    object: `data-swiper='{"slidesPerView":1.2}'`.
 *  • Navigation/pagination elements are resolved SCOPED to each slider
 *    (`.swiper-button-next`, `[data-swiper-next]`, `.swiper-pagination`,
 *    `[data-swiper-pagination]`) so multiple sliders on one page never
 *    cross-bind.
 *  • Anchors with `data-glightbox` open GLightbox; group them with
 *    `data-gallery="…"`.
 */

import Swiper from 'swiper';
import {
  A11y,
  Autoplay,
  EffectFade,
  FreeMode,
  Keyboard,
  Navigation,
  Pagination,
} from 'swiper/modules';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import 'swiper/css/effect-fade';
import 'swiper/css/free-mode';
import GLightbox from 'glightbox';
import 'glightbox/dist/css/glightbox.css';
import { isReducedMotion, lockScroll, unlockScroll } from './animations.js';

const REDUCED_MOTION = isReducedMotion();

/**
 * Named slider presets. Navigation/pagination configs are intentionally
 * omitted here — they are bound to scoped DOM elements in initSwiper().
 */
const PRESETS = {
  default: {
    slidesPerView: 1,
    spaceBetween: 16,
    loop: false,
    speed: 500,
  },

  hero: {
    slidesPerView: 1,
    spaceBetween: 0,
    loop: true,
    speed: 900,
    effect: 'fade',
    fadeEffect: { crossFade: true },
    // Autoplay is motion — respect the OS reduced-motion preference.
    autoplay: REDUCED_MOTION
      ? false
      : {
          delay: 6000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        },
  },

  products: {
    slidesPerView: 1.15,
    spaceBetween: 16,
    loop: false,
    speed: 500,
    freeMode: { enabled: true, momentumRatio: 0.6 },
    breakpoints: {
      480: { slidesPerView: 1.6 },
      768: { slidesPerView: 2.4 },
      1024: { slidesPerView: 3.2 },
      1440: { slidesPerView: 4 },
    },
  },

  categories: {
    slidesPerView: 1.4,
    spaceBetween: 16,
    loop: false,
    speed: 500,
    freeMode: { enabled: true, momentumRatio: 0.6 },
    breakpoints: {
      640: { slidesPerView: 2.2 },
      1024: { slidesPerView: 3.4 },
      1440: { slidesPerView: 4.4 },
    },
  },

  testimonials: {
    slidesPerView: 1,
    spaceBetween: 24,
    loop: true,
    speed: 600,
    breakpoints: {
      768: { slidesPerView: 2 },
      1280: { slidesPerView: 3 },
    },
  },
};

/**
 * Boot every `[data-swiper]` instance and the GLightbox gallery.
 */
export function initSliders() {
  document.querySelectorAll('[data-swiper]').forEach(initSwiper);
  initGlightbox();
}

/**
 * @param {HTMLElement} el Slider root (`.swiper`).
 */
function initSwiper(el) {
  if (el.swiper) {
    return; // Already initialized.
  }

  const raw = (el.getAttribute('data-swiper') || 'default').trim();
  let config;

  if (raw.startsWith('{')) {
    try {
      config = { ...PRESETS.default, ...JSON.parse(raw) };
    } catch {
      config = { ...PRESETS.default };
    }
  } else {
    config = { ...(PRESETS[raw] || PRESETS.default) };
  }

  config.modules = [A11y, Keyboard, Navigation, Pagination, Autoplay, EffectFade, FreeMode];
  config.observer = true;
  config.observeParents = true;
  config.keyboard = { enabled: true, onlyInViewport: true, ...config.keyboard };
  config.a11y = { enabled: true, ...config.a11y };

  // Scoped navigation buttons (never document-wide selectors).
  if (config.navigation !== false) {
    const nextEl = el.querySelector('[data-swiper-next], .swiper-button-next');
    const prevEl = el.querySelector('[data-swiper-prev], .swiper-button-prev');

    if (nextEl || prevEl) {
      config.navigation = { ...config.navigation, nextEl, prevEl };
    }
  }

  // Scoped pagination container.
  if (config.pagination !== false) {
    const paginationEl = el.querySelector('[data-swiper-pagination], .swiper-pagination');

    if (paginationEl) {
      config.pagination = {
        clickable: true,
        ...config.pagination,
        el: paginationEl,
      };
    }
  }

  new Swiper(el, config);
}

function initGlightbox() {
  if (!document.querySelector('[data-glightbox]')) {
    return;
  }

  const lightbox = GLightbox({
    selector: '[data-glightbox]',
    loop: true,
    touchNavigation: true,
    keyboardNavigation: true,
    openEffect: 'fade',
    closeEffect: 'fade',
    zoomable: true,
  });

  // Pause Lenis while the lightbox owns the viewport.
  lightbox.on('open', lockScroll);
  lightbox.on('close', unlockScroll);
}
