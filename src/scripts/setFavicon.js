/** @param {string} iconPath */
export function setFavicon(iconPath) {
  const link =
    /** @type {HTMLLinkElement | null} */ (document.querySelector("link[rel*='icon']")) ||
    document.createElement('link');
  link.type = 'image/x-icon';
  link.rel = 'shortcut icon';
  link.href = iconPath;
  document.getElementsByTagName('head')[0].appendChild(link);
}
