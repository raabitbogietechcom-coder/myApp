/**
 * Sticky header behaviour.
 *
 * Adds two state attributes consumed by `.site-header` in app.css:
 *  • `data-scrolled` — the page has scrolled past the top edge (elevation
 *    + collapsing announcement strip).
 *  • `data-hidden`   — the header is tucked away while scrolling down.
 *
 * Design rules
 *  • The header never hides while an overlay (cart drawer, quick view, mobile
 *    menu) is open — `is-scroll-locked` on <html> is the single source of
 *    truth, driven by the Alpine effect in alpine.js.
 *  • It never hides within the first `REVEAL_TOP` pixels, so a small upward
 *    nudge near the top always brings the full header back.
 *  • Scroll work is throttled to one `requestAnimationFrame` per frame and the
 *    listener is passive, so it never blocks scrolling.
 */

const SHOW_TOP = 72;
const HIDE_AFTER = 220;

/** Whether an overlay currently owns the viewport. */
function isOverlayOpen() {
  return document.documentElement.classList.contains('is-scroll-locked');
}

/**
 * Wire the sticky header. Safe to call when no header exists.
 */
export function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) {
    return;
  }

  let lastY = Math.max(0, window.scrollY);
  let queued = false;

  const update = () => {
    const y = Math.max(0, window.scrollY);
    const scrollingUp = y < lastY;

    header.dataset.scrolled = y > 8 ? 'true' : 'false';

    if (y <= SHOW_TOP || scrollingUp || isOverlayOpen()) {
      header.dataset.hidden = 'false';
    } else if (y > HIDE_AFTER) {
      header.dataset.hidden = 'true';
    }

    lastY = y;
    queued = false;
  };

  const onScroll = () => {
    if (queued) {
      return;
    }

    queued = true;
    window.requestAnimationFrame(update);
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });

  update();

  // Close the mobile menu as soon as the desktop navigation becomes visible.
  const desktop = window.matchMedia('(min-width: 64rem)');

  const onBreakpoint = (event) => {
    if (event.matches) {
      window.Alpine?.store('menu')?.close();
    }
  };

  if (typeof desktop.addEventListener === 'function') {
    desktop.addEventListener('change', onBreakpoint);
  }
}
