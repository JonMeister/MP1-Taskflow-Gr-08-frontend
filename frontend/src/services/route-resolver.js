/**
 * Route Resolver
 * Rewrites anchor hrefs according to environment.
 * Usage in HTML:
 *   <a data-prod="/login" data-dev="/src/views/login.html">Login</a>
 * Include this script as type="module" in the page.
 */

function resolveHref(prodHref, devHref) {
  const isDev = (import.meta.env && import.meta.env.DEV);
  return isDev ? devHref : prodHref;
}

function applyRouteResolution() {
  const anchors = document.querySelectorAll('a[data-prod][data-dev]');
  anchors.forEach(a => {
    const prod = a.getAttribute('data-prod');
    const dev = a.getAttribute('data-dev');
    if (prod && dev) {
      a.setAttribute('href', resolveHref(prod, dev));
    }
  });
}

document.addEventListener('DOMContentLoaded', applyRouteResolution);


