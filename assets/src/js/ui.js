/**
 * UI primitives: Lucide icons, Notyf toasts, Tom Select dropdowns,
 * and GSAP magnetic buttons.
 *
 * Brand/social glyphs (Facebook, Instagram, …) are intentionally absent —
 * Lucide dropped brand icons; footer socials ship as inline SVGs (Step 4).
 */

import TomSelect from 'tom-select';
import 'tom-select/dist/css/tom-select.default.css';
import { Notyf } from 'notyf';
import 'notyf/notyf.min.css';
import gsap from 'gsap';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  createIcons,
  Eye,
  Gift,
  Heart,
  Info,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  Menu,
  Minus,
  Package,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  Store,
  Trash2,
  Truck,
  User,
  X,
} from 'lucide';
import { isReducedMotion } from './animations.js';

/* -------------------------------------------------------------------------- */
/* Lucide icons                                                               */
/* -------------------------------------------------------------------------- */

/** Curated icon set — `data-lucide="shopping-cart"` → ShoppingCart, etc. */
const ICONS = {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BadgePercent,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Eye,
  Gift,
  Heart,
  Info,
  LoaderCircle,
  Lock,
  Mail,
  MapPin,
  Menu,
  Minus,
  Package,
  Phone,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  SlidersHorizontal,
  Star,
  Store,
  Trash2,
  Truck,
  User,
  X,
};

/**
 * Replace every `<i data-lucide>` placeholder with its inline SVG.
 *
 * Re-runnable: Lucide copies the `data-lucide` attribute onto the SVG it
 * generates, which would make a second pass rewrite every icon in the
 * document. Stripping the attribute afterwards leaves only genuine
 * placeholders, so later calls (after Alpine clones an `x-for` template, for
 * example) cost one query instead of a full re-render.
 */
export function renderIcons() {
  createIcons({
    icons: ICONS,
    attrs: {
      'stroke-width': 1.75,
      'aria-hidden': 'true',
    },
  });

  document.querySelectorAll('svg[data-lucide]').forEach((svg) => {
    svg.removeAttribute('data-lucide');
  });
}

/* -------------------------------------------------------------------------- */
/* Toast notifications (Notyf)                                                */
/* -------------------------------------------------------------------------- */

const notyf = new Notyf({
  duration: 3500,
  dismissible: true,
  ripple: true,
  position: { x: 'right', y: 'bottom' },
  types: [
    {
      type: 'info',
      background: '#0ea5e9',
      dismissible: true,
    },
  ],
});

/**
 * Sleek toast notifications — "Added to cart", errors, free-shipping unlocked.
 * Messages are rendered as plain text (never HTML).
 */
export const notify = {
  /** @param {string} message */
  success: (message) => notyf.success(String(message)),
  /** @param {string} message */
  error: (message) => notyf.error(String(message)),
  /** @param {string} message */
  info: (message) => notyf.open({ type: 'info', message: String(message) }),
};

/* -------------------------------------------------------------------------- */
/* Tom Select enhanced dropdowns                                              */
/* -------------------------------------------------------------------------- */

/**
 * Upgrade every `<select data-tom-select>` (filters, country/region, orderby).
 * Configuration via data attributes:
 *   data-ts-placeholder="…"  data-ts-max-items="n"  data-ts-allow-empty
 */
export function initTomSelects(scope = document) {
  scope.querySelectorAll('[data-tom-select]').forEach((el) => {
    if (el.tomselect) {
      return;
    }

    new TomSelect(el, {
      maxItems: Number(el.dataset.tsMaxItems || 1),
      create: false,
      placeholder: el.dataset.tsPlaceholder || '',
      allowEmptyOption: el.hasAttribute('data-ts-allow-empty'),
      dropdownClass: 'ts-dropdown-supermart',
      controlClass: 'ts-control-supermart',
      optionClass: 'ts-option-supermart',
    });
  });
}

/* -------------------------------------------------------------------------- */
/* Magnetic buttons (GSAP)                                                    */
/* -------------------------------------------------------------------------- */

/**
 * Pointer-following micro-interaction for `[data-magnetic]` elements.
 * `data-magnetic="0.4"` tunes strength; disabled for coarse pointers and
 * users who prefer reduced motion.
 */
export function initMagnetic(scope = document) {
  if (
    isReducedMotion() ||
    !window.matchMedia('(hover: hover) and (pointer: fine)').matches
  ) {
    return;
  }

  scope.querySelectorAll('[data-magnetic]').forEach((el) => {
    const strength = Number(el.dataset.magnetic) || 0.35;

    el.addEventListener('mousemove', (event) => {
      const rect = el.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;

      gsap.to(el, {
        x: x * strength,
        y: y * strength,
        duration: 0.4,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    });

    el.addEventListener('mouseleave', () => {
      gsap.to(el, {
        x: 0,
        y: 0,
        duration: 0.7,
        ease: 'elastic.out(1, 0.4)',
        overwrite: 'auto',
      });
    });
  });
}

/* -------------------------------------------------------------------------- */

/** Boot all UI primitives (called once from app.js). */
/**
 * Let the skip link actually move focus.
 *
 * A bare fragment link only moves the *sequential focus navigation point*;
 * without `tabindex="-1"` the next Tab press can jump back into the header.
 * Templates cannot set tabindex on a core group block, so it is added here.
 */
export function initSkipTarget() {
  const main = document.getElementById('supermart-main');

  if (main && !main.hasAttribute('tabindex')) {
    main.setAttribute('tabindex', '-1');
  }
}

/**
 * Keep the footer copyright year current without touching the markup.
 * Every `[data-current-year]` element is filled with the visitor's year.
 */
export function initCopyrightYear() {
  const year = String(new Date().getFullYear());

  document.querySelectorAll('[data-current-year]').forEach((node) => {
    node.textContent = year;
  });
}

export function initUi() {
  renderIcons();
  initTomSelects();
  initMagnetic();
  initSkipTarget();
  initCopyrightYear();
}
