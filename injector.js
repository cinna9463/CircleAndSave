(function() {
  if (window.hasOverlay) return;
  window.hasOverlay = true;

  const s = document.createElement('script');
  s.src = chrome.runtime.getURL('overlay.js');
  document.documentElement.appendChild(s);
})();