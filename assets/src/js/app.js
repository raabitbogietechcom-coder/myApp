/**
 * Supermart Premium — front-end entry point (Vite manifest root).
 * -----------------------------------------------------------------------------
 * Boot order:
 *   1. Alpine.js  — stores, focus trapping, cart/quick-view state.
 *   2. UI         — Lucide icons, Notyf toasts, Tom Select, magnetic buttons.
 *   3. Sliders    — Swiper carousels + GLightbox galleries.
 *   4. Animations — Lenis smooth scroll, GSAP/ScrollTrigger, SplitType
 *                   (no-ops under prefers-reduced-motion).
 *
 * The compiled bundle is enqueued as a deferred ES module by
 * `inc/enqueue.php`, which reads the Vite manifest and localizes
 * `SupermartSettings` (Store API nonce + i18n) before this file executes.
 */

import '../css/app.css';
import { bootAlpine } from './alpine.js';
import { initAnimations } from './animations.js';
import { initSliders } from './sliders.js';
import { initUi } from './ui.js';

function boot() {
  bootAlpine();
  initUi();
  initSliders();
  initAnimations();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
