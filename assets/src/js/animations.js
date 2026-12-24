/**
 * Motion layer: Lenis smooth scroll + GSAP/ScrollTrigger reveals +
 * SplitType text animations.
 *
 * Accessibility contract:
 *  • `prefers-reduced-motion: reduce` → this module no-ops entirely (and the
 *    CSS kill-switch in app.css flattens transitions); content renders
 *    statically because reveals use `gsap.from()` (never pre-hidden CSS).
 *  • `lockScroll()/unlockScroll()` are motion-independent so overlays
 *    (cart drawer, modals, mobile menu) still block background scrolling
 *    for everyone.
 */

import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import 'lenis/dist/lenis.css';
import SplitType from 'split-type';

/** @type {Lenis|null} */
let lenis = null;

/**
 * @returns {boolean} True when the user prefers reduced motion.
 */
export function isReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Block background scrolling (overlay open). Idempotent.
 */
export function lockScroll() {
  if (lenis) {
    lenis.stop();
  }
  document.documentElement.classList.add('is-scroll-locked');
}

/**
 * Restore background scrolling (overlay closed). Idempotent.
 */
export function unlockScroll() {
  if (lenis) {
    lenis.start();
  }
  document.documentElement.classList.remove('is-scroll-locked');
}

/**
 * Boot the motion layer. Safe to call once on DOM ready.
 */
export function initAnimations() {
  if (isReducedMotion()) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  initSmoothScroll();
  initScrollReveals();
  initSplitText();

  // Sliders/images settle after first paint — re-measure trigger positions.
  window.addEventListener('load', () => ScrollTrigger.refresh(), { once: true });
}

/* -------------------------------------------------------------------------- */

function initSmoothScroll() {
  lenis = new Lenis({
    lerp: 0.12,
    smoothWheel: true,
  });

  // Keep ScrollTrigger in sync with Lenis's virtual scroll position.
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);
}

function initScrollReveals() {
  // Grouped staggers: [data-reveal-group] > [data-reveal]
  document.querySelectorAll('[data-reveal-group]').forEach((group) => {
    const items = group.querySelectorAll('[data-reveal]');
    if (!items.length) {
      return;
    }

    gsap.from(items, {
      scrollTrigger: {
        trigger: group,
        start: 'top 85%',
        once: true,
      },
      y: 32,
      opacity: 0,
      duration: 0.8,
      ease: 'power3.out',
      stagger: 0.08,
    });
  });

  // Standalone reveals (skip anything already handled by a group).
  document.querySelectorAll('[data-reveal]').forEach((el) => {
    if (el.closest('[data-reveal-group]')) {
      return;
    }

    gsap.from(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        once: true,
      },
      y: 24,
      opacity: 0,
      duration: 0.7,
      ease: 'power3.out',
    });
  });
}

function initSplitText() {
  document.querySelectorAll('[data-split]').forEach((el) => {
    // Only split statically visible content (not x-show overlays).
    if (el.offsetParent === null && !el.getClientRects().length) {
      return;
    }

    const split = new SplitType(el, {
      types: 'lines,words',
      lineClass: 'split-line',
      wordClass: 'split-word',
    });

    if (!split.words.length) {
      return;
    }

    gsap.from(split.words, {
      scrollTrigger: {
        trigger: el,
        start: 'top 85%',
        once: true,
      },
      yPercent: 110,
      duration: 0.9,
      ease: 'power4.out',
      stagger: 0.03,
    });
  });
}
