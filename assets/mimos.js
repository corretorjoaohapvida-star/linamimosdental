'use strict';
(() => {
  const config = window.OFERTA_CONFIG || {};
  const amounts = {checkoutMiniCalendario: 10, checkoutCompleto: 19.9};
  const notice = document.getElementById('purchase-notice');
  let timer;
  const destination = key => {
    const value = typeof config[key] === 'string' ? config[key].trim() : '';
    if (!value) return null;
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : null;
    } catch { return null; }
  };
  document.querySelectorAll('[data-destino]').forEach(link => {
    const target = destination(link.dataset.destino);
    if (target) { link.href = target; link.removeAttribute('aria-disabled'); }
    link.addEventListener('click', event => {
      const resolved = destination(link.dataset.destino);
      if (!resolved) {
        event.preventDefault();
        if (notice) {
          clearTimeout(timer);
          notice.textContent = 'As compras serão liberadas em breve. ♡';
          notice.hidden = false;
          timer = setTimeout(() => { notice.hidden = true; }, 5000);
        }
        return;
      }
      if (typeof window.fbq === 'function') {
        window.fbq('trackCustom', 'CheckoutSelected', {
          plan: link.dataset.destino, value: amounts[link.dataset.destino], currency: 'BRL'
        });
      }
    });
  });
  const tabs = [...document.querySelectorAll('[data-inside-tab]')];
  function activate(tab, focus = false) {
    tabs.forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      const panel = document.getElementById(item.getAttribute('aria-controls'));
      if (panel) panel.hidden = !active;
    });
    if (focus) tab.focus();
  }
  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activate(tab));
    tab.addEventListener('keydown', event => {
      let next;
      if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); activate(tabs[next], true); }
    });
  });
})();
