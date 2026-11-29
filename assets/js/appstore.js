/*
 * App Store links: campaign tokens + click tracking.
 *
 * Every link to the DyslexiaBuddy App Store page gets:
 *   pt  = our App Store Connect provider token (PROVIDER_TOKEN below)
 *   ct  = "web-<page>-<placement>", so App Store Connect shows which page and
 *         which button led to an install (App Analytics > Acquisition > Campaigns)
 *   mt  = 8 (App Store media type)
 * and sends a GA4 event "app_store_click" with the page and placement.
 *
 * Without this script the links still work; they just have no tokens.
 */
(() => {
  // From App Store Connect > App Analytics > Campaigns > "Generate a campaign link".
  // Empty = add ct/mt only (Apple ignores ct without pt, but clicks are still tracked in GA).
  const PROVIDER_TOKEN = '';
  const APP_ID = 'id1565832172';

  const slug = (() => {
    const path = location.pathname.replace(/\.html$/, '').replace(/\/+$/, '');
    const last = path.split('/').pop();
    return last ? last : 'home';
  })();

  const placementOf = (link) => {
    if (link.dataset.placement) return link.dataset.placement;
    if (link.closest('.nav-edge, header.site-header, nav')) return 'nav';
    if (link.closest('.app-strip')) return 'top';
    if (link.closest('.post-cta')) return 'end';
    if (link.closest('.h-hero')) return 'hero';
    if (link.closest('footer')) return 'footer';
    return 'inline';
  };

  const shorten = (s) => s.toLowerCase().replace(/[^a-z0-9-]+/g, '-').slice(0, 40).replace(/-+$/, '');

  document.querySelectorAll(`a[href*="apps.apple.com"][href*="${APP_ID}"]`).forEach((link) => {
    const placement = placementOf(link);
    const campaign = shorten(`web-${slug}-${placement}`);
    try {
      const url = new URL(link.href);
      if (PROVIDER_TOKEN) url.searchParams.set('pt', PROVIDER_TOKEN);
      url.searchParams.set('ct', campaign);
      url.searchParams.set('mt', '8');
      link.href = url.toString();
    } catch (e) { /* keep the original link */ }

    link.addEventListener('click', () => {
      if (typeof window.gtag !== 'function') return;
      window.gtag('event', 'app_store_click', {
        placement,
        campaign,
        page_slug: slug,
        transport_type: 'beacon',
      });
    });
  });
})();
