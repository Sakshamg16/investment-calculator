export function setFavicon(iconPath: string) {
  const link =
    document.querySelector<HTMLLinkElement>("link[rel*='icon']") || document.createElement('link');
  link.type = 'image/x-icon';
  link.rel = 'shortcut icon';
  link.href = iconPath;
  document.getElementsByTagName('head')[0].appendChild(link);
}
