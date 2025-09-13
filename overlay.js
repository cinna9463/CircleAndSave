(function() {
  if (window.__rectOverlayInjected) return;
  window.__rectOverlayInjected = true;

  let startX, startY, rect;
  const overlay = document.createElement('div');
  Object.assign(overlay.style, {
    position: 'fixed',
    top: 0, left: 0, right: 0, bottom: 0,
    background: 'rgba(0,0,0,0.05)',
    cursor: 'crosshair',
    zIndex: 2147483647
  });
  document.body.appendChild(overlay);

  overlay.addEventListener('mousedown', e => {
    startX = e.clientX;
    startY = e.clientY;

    rect = document.createElement('div');
    Object.assign(rect.style, {
      position: 'fixed',
      border: '2px dashed red',
      left: startX + 'px',
      top: startY + 'px',
      zIndex: 2147483648
    });
    document.body.appendChild(rect);

    function onMove(ev) {
      rect.style.width = Math.abs(ev.clientX - startX) + 'px';
      rect.style.height = Math.abs(ev.clientY - startY) + 'px';
      rect.style.left = Math.min(ev.clientX, startX) + 'px';
      rect.style.top = Math.min(ev.clientY, startY) + 'px';
    }

    function onUp(ev) {
      overlay.removeEventListener('mousemove', onMove);
      overlay.removeEventListener('mouseup', onUp);
      captureText(rect.getBoundingClientRect());
      document.body.removeChild(rect);
    }

    overlay.addEventListener('mousemove', onMove);
    overlay.addEventListener('mouseup', onUp);
  });

  overlay.addEventListener('keydown', e => {
    if (e.key === 'Escape') cleanup();
  });

  function cleanup() {
    if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
    window.hasOverlay = false;
  }

  function captureText(box) {
    const elements = document.querySelectorAll('p, span, div, li, h1, h2, h3, h4, h5, h6');
    const captured = [];
    elements.forEach(el => {
      const r = el.getBoundingClientRect();
      if (!(r.bottom < box.top || r.top > box.bottom || r.right < box.left || r.left > box.right)) {
        const text = el.innerText.trim();
        if (text) captured.push({ text, tag: el.tagName });
      }
    });
    if (captured.length) {
      chrome.storage.local.get({captures: []}, data => {
        const updated = data.captures;
        updated.push({ url: location.href, ts: new Date().toLocaleString(), items: captured });
        chrome.storage.local.set({captures: updated});
      });
    }
    cleanup();
  }
})();